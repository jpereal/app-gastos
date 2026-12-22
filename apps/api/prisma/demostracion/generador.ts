import type { TipoMovimiento } from '@gastos/shared';
import {
  PERFILES_DEMOSTRACION,
  type PerfilDemostracion,
  type ReferenciaCategoria,
} from './perfiles';

export const FECHA_INICIO_DEMOSTRACION = '2026-01-01';

export interface MovimientoGenerado {
  tipoMovimiento: TipoMovimiento;
  dscMovimiento: string;
  /** Importe decimal positivo en cadena, exacto al céntimo (Principio III). */
  importe: string;
  categoria: ReferenciaCategoria;
  /** Fecha en formato YYYY-MM-DD (D-47). */
  fechaMovimiento: string;
}

function esBisiesto(anio: number): boolean {
  return (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
}

function diasEnMes(anio: number, mes: number): number {
  switch (mes) {
    case 1:
    case 3:
    case 5:
    case 7:
    case 8:
    case 10:
    case 12:
      return 31;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    case 2:
      return esBisiesto(anio) ? 29 : 28;
    default:
      throw new Error(`Mes inválido: ${mes}`);
  }
}

function parsearFecha(fechaIso: string): { anio: number; mes: number; dia: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaIso);
  if (!match) {
    throw new Error(`Formato de fecha inválido (esperado YYYY-MM-DD): ${fechaIso}`);
  }
  const anio = parseInt(match[1], 10);
  const mes = parseInt(match[2], 10);
  const dia = parseInt(match[3], 10);
  const maxDias = diasEnMes(anio, mes);
  if (dia < 1 || dia > maxDias) {
    throw new Error(`Día fuera de rango para ${anio}-${mes}: ${dia}`);
  }
  return { anio, mes, dia };
}

function formatearFecha(anio: number, mes: number, dia: number): string {
  const a = String(anio).padStart(4, '0');
  const m = String(mes).padStart(2, '0');
  const d = String(dia).padStart(2, '0');
  return `${a}-${m}-${d}`;
}

function avanzarDias(fechaIso: string, diasASumar: number): string {
  let { anio, mes, dia } = parsearFecha(fechaIso);
  dia += diasASumar;
  while (dia > diasEnMes(anio, mes)) {
    dia -= diasEnMes(anio, mes);
    mes++;
    if (mes > 12) {
      mes = 1;
      anio++;
    }
  }
  return formatearFecha(anio, mes, dia);
}

/**
 * Generador pseudoaleatorio entero de 32 bits (xorshift32), sin coma flotante.
 */
function crearGeneradorEnteros(semilla: number): () => number {
  let estado = semilla >>> 0 || 1;
  return (): number => {
    estado ^= estado << 13;
    estado ^= estado >>> 17;
    estado ^= estado << 5;
    return estado >>> 0;
  };
}

/**
 * Convierte un entero positivo de céntimos a cadena decimal 'EE.DD' sin coma flotante.
 */
export function formatearCentimos(centimos: number): string {
  if (!Number.isInteger(centimos) || centimos <= 0) {
    throw new Error(`Importe en céntimos inválido: ${centimos}`);
  }
  const decimales = centimos % 100;
  const enteros = (centimos - decimales) / 100;
  return `${enteros}.${String(decimales).padStart(2, '0')}`;
}

function calcularImporteCentimos(
  base: number,
  variacion: number,
  siguienteEntero: () => number,
): number {
  if (variacion <= 0) {
    return base;
  }
  const rango = variacion * 2 + 1;
  const desplazamiento = (siguienteEntero() % rango) - variacion;
  const resultado = base + desplazamiento;
  return resultado > 0 ? resultado : 1;
}

/**
 * Genera de forma determinista los movimientos de demostración desde el 1 de enero de 2026
 * hasta `hastaFecha` (inclusive), sin usar `Date` ni coma flotante.
 */
export function generarMovimientosDemostracion(
  perfil: PerfilDemostracion,
  hastaFecha: string,
): MovimientoGenerado[] {
  parsearFecha(hastaFecha);
  if (hastaFecha < FECHA_INICIO_DEMOSTRACION) {
    return [];
  }

  const definicion = PERFILES_DEMOSTRACION[perfil];
  const siguienteEntero = crearGeneradorEnteros(definicion.semilla);
  const { anio: anioFin, mes: mesFin } = parsearFecha(hastaFecha);
  const inicio = parsearFecha(FECHA_INICIO_DEMOSTRACION);

  const movimientos: MovimientoGenerado[] = [];

  for (const tipico of definicion.movimientosTipicos) {
    if (tipico.frecuencia === 'mensual') {
      let anio = inicio.anio;
      let mes = inicio.mes;

      while (anio < anioFin || (anio === anioFin && mes <= mesFin)) {
        const diaEfectivo = Math.min(tipico.dia, diasEnMes(anio, mes));
        const fecha = formatearFecha(anio, mes, diaEfectivo);

        if (fecha <= hastaFecha) {
          const centimos = calcularImporteCentimos(
            tipico.importeCentimos,
            tipico.variacionCentimos,
            siguienteEntero,
          );
          movimientos.push({
            tipoMovimiento: tipico.tipoMovimiento,
            dscMovimiento: tipico.dscMovimiento,
            importe: formatearCentimos(centimos),
            categoria: tipico.categoria,
            fechaMovimiento: fecha,
          });
        }

        mes++;
        if (mes > 12) {
          mes = 1;
          anio++;
        }
      }
    } else {
      let fecha = formatearFecha(inicio.anio, inicio.mes, tipico.dia);
      while (fecha <= hastaFecha) {
        const centimos = calcularImporteCentimos(
          tipico.importeCentimos,
          tipico.variacionCentimos,
          siguienteEntero,
        );
        movimientos.push({
          tipoMovimiento: tipico.tipoMovimiento,
          dscMovimiento: tipico.dscMovimiento,
          importe: formatearCentimos(centimos),
          categoria: tipico.categoria,
          fechaMovimiento: fecha,
        });
        fecha = avanzarDias(fecha, 7);
      }
    }
  }

  return movimientos;
}
