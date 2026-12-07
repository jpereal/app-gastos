import { Agrupacion, TipoMovimiento } from '@gastos/shared';

import {
  fechaLocalAIso,
  isoAFechaLocal,
  MESES_ABREVIADOS,
  obtenerFechaHoy,
} from './fechas';

/**
 * Tipos de temporalidad admitidos en la interfaz de usuario (DESIGN.md §8.6).
 */
export type Temporalidad = 'trimestral' | 'mensual' | 'diaria';

/**
 * Temporalidad flexible que acepta tanto los nombres de la interfaz como las agrupaciones del API.
 */
export type TemporalidadAnalisis = Temporalidad | Agrupacion;

/**
 * Parámetros de consulta calculados para las llamadas de análisis (RN-026, D-46, openapi.yaml).
 */
export interface VentanaAnalisis {
  desde: string;
  hasta: string;
  agrupar: Agrupacion;
}

/**
 * Rango de periodo en el formato de la temporalidad elegida (D-52):
 * - trimestral: 'YYYY-TN' (ej. '2025-T3')
 * - mensual: 'YYYY-MM' (ej. '2026-01')
 * - diaria: 'YYYY-MM-DD' (ej. '2026-11-05')
 */
export interface RangoPeriodo {
  desde: string;
  hasta: string;
}

export interface OpcionPeriodo {
  valor: string;
  etiqueta: string;
  etiquetaCorta?: string;
}

export type MotivoErrorPeriodo =
  | 'formato'
  | 'orden'
  | 'maximo'
  | 'futuro'
  | 'anterior';

export interface ResultadoValidacionPeriodo {
  valido: boolean;
  error?: MotivoErrorPeriodo;
  mensajeError?: string;
  cantidad?: number;
}

export interface EstadoTablonParametros {
  tipo: TipoMovimiento;
  temporalidad: Temporalidad;
  desde: string;
  hasta: string;
}

export const MAXIMOS_PERIODO: Record<Temporalidad, number> = {
  trimestral: 8,
  mensual: 12,
  diaria: 31,
};

const NOMBRES_MESES_MINUSCULAS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

const NOMBRES_MESES_CAPITALIZADOS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
] as const;

const ORDINALES_TRIMESTRE = ['primer', 'segundo', 'tercer', 'cuarto'] as const;

export function normalizarTemporalidad(
  temporalidad: TemporalidadAnalisis,
): Temporalidad {
  if (temporalidad === 'trimestre' || temporalidad === 'trimestral') {
    return 'trimestral';
  }
  if (temporalidad === 'mes' || temporalidad === 'mensual') {
    return 'mensual';
  }
  return 'diaria';
}

export function temporalidadAAgrupacion(temporalidad: Temporalidad): Agrupacion {
  if (temporalidad === 'trimestral') return 'trimestre';
  if (temporalidad === 'mensual') return 'mes';
  return 'dia';
}

function esBisiesto(anio: number): boolean {
  return (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
}

function diasEnMes(anio: number, mes: number): number {
  if (mes === 2) return esBisiesto(anio) ? 29 : 28;
  if (mes === 4 || mes === 6 || mes === 9 || mes === 11) return 30;
  return 31;
}

function parsearFechaSegura(fechaIso: string): {
  anio: number;
  mes: number;
  dia: number;
} {
  const fechaObj = isoAFechaLocal(fechaIso);
  if (!fechaObj) {
    throw new Error(`Fecha de dispositivo no válida: ${fechaIso}`);
  }
  return {
    anio: fechaObj.getFullYear(),
    mes: fechaObj.getMonth() + 1,
    dia: fechaObj.getDate(),
  };
}

function parsearTrimestre(valor: string): { anio: number; trimestre: number } | null {
  const match = /^(\d{4})-T([1-4])$/.exec(valor);
  if (!match) return null;
  return { anio: Number(match[1]), trimestre: Number(match[2]) };
}

function parsearMes(valor: string): { anio: number; mes: number } | null {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(valor);
  if (!match) return null;
  return { anio: Number(match[1]), mes: Number(match[2]) };
}

function parsearDia(
  valor: string,
): { anio: number; mes: number; dia: number } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return null;
  const d = isoAFechaLocal(valor);
  if (!d) return null;
  return { anio: d.getFullYear(), mes: d.getMonth() + 1, dia: d.getDate() };
}

function indiceTrimestre(anio: number, trimestre: number): number {
  return anio * 4 + (trimestre - 1);
}

function indiceMes(anio: number, mes: number): number {
  return anio * 12 + (mes - 1);
}

function indiceDia(anio: number, mes: number, dia: number): number {
  const y = mes <= 2 ? anio - 1 : anio;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const doy =
    Math.floor((153 * (mes + (mes > 2 ? -3 : 9)) + 2) / 5) + dia - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

function formatearTrimestre(anio: number, trimestre: number): string {
  return `${anio}-T${trimestre}`;
}

function formatearMes(anio: number, mes: number): string {
  return `${anio}-${String(mes).padStart(2, '0')}`;
}

/**
 * Convierte una fecha ISO 'YYYY-MM-DD' al identificador de periodo de la temporalidad dada.
 */
export function fechaAPeriodo(
  temporalidad: TemporalidadAnalisis,
  fechaIso: string,
): string {
  const { anio, mes } = parsearFechaSegura(fechaIso);
  const temp = normalizarTemporalidad(temporalidad);
  if (temp === 'trimestral') {
    const trimestre = Math.floor((mes - 1) / 3) + 1;
    return formatearTrimestre(anio, trimestre);
  }
  if (temp === 'mensual') {
    return formatearMes(anio, mes);
  }
  return fechaIso;
}

/**
 * Devuelve el periodo por defecto (desde, hasta) para cada temporalidad según RN-026:
 * - Trimestral: 6 últimos trimestres naturales
 * - Mensual: 12 últimos meses naturales
 * - Diaria: 30 últimos días
 */
export function obtenerPeriodoPorDefecto(
  temporalidad: TemporalidadAnalisis,
  diaDispositivo: string = obtenerFechaHoy(),
): RangoPeriodo {
  const { anio, mes } = parsearFechaSegura(diaDispositivo);
  const temp = normalizarTemporalidad(temporalidad);

  if (temp === 'trimestral') {
    const trimestreActual = Math.floor((mes - 1) / 3) + 1;
    const idxFin = indiceTrimestre(anio, trimestreActual);
    const idxIni = idxFin - 5;
    const anioIni = Math.floor(idxIni / 4);
    const triIni = (((idxIni % 4) + 4) % 4) + 1;
    return {
      desde: formatearTrimestre(anioIni, triIni),
      hasta: formatearTrimestre(anio, trimestreActual),
    };
  }

  if (temp === 'mensual') {
    const idxFin = indiceMes(anio, mes);
    const idxIni = idxFin - 11;
    const anioIni = Math.floor(idxIni / 12);
    const mesIni = (((idxIni % 12) + 12) % 12) + 1;
    return {
      desde: formatearMes(anioIni, mesIni),
      hasta: formatearMes(anio, mes),
    };
  }

  const fechaObj = isoAFechaLocal(diaDispositivo)!;
  fechaObj.setDate(fechaObj.getDate() - 29);
  return {
    desde: fechaLocalAIso(fechaObj),
    hasta: diaDispositivo,
  };
}

/**
 * Calcula los límites mínimo y máximo permitidos para una temporalidad según RN-031.
 */
export function obtenerLimitesPeriodo(
  temporalidad: TemporalidadAnalisis,
  fechaMasAntigua: string | null,
  diaDispositivo: string = obtenerFechaHoy(),
): { min: string; max: string } {
  const temp = normalizarTemporalidad(temporalidad);
  const defecto = obtenerPeriodoPorDefecto(temp, diaDispositivo);
  const max = fechaAPeriodo(temp, diaDispositivo);

  if (!fechaMasAntigua) {
    return { min: defecto.desde, max };
  }

  const periodoAntiguo = fechaAPeriodo(temp, fechaMasAntigua);
  const min = periodoAntiguo < defecto.desde ? periodoAntiguo : defecto.desde;
  return { min, max };
}

/**
 * Convierte un periodo elegido (`desde`, `hasta`) en los parámetros de consulta para la API.
 * Si la ventana incluye el periodo en curso, `hasta` llega hasta `diaDispositivo` (RN-026).
 */
export function calcularVentanaParaPeriodo(
  temporalidad: TemporalidadAnalisis,
  desde: string,
  hasta: string,
  diaDispositivo: string = obtenerFechaHoy(),
): VentanaAnalisis {
  parsearFechaSegura(diaDispositivo);
  const temp = normalizarTemporalidad(temporalidad);
  const agrupar = temporalidadAAgrupacion(temp);
  const periodoActual = fechaAPeriodo(temp, diaDispositivo);

  if (temp === 'trimestral') {
    const pDesde = parsearTrimestre(desde);
    const pHasta = parsearTrimestre(hasta);
    if (!pDesde || !pHasta) {
      throw new Error(`Periodo trimestral no válido: ${desde} - ${hasta}`);
    }
    const mesInicio = (pDesde.trimestre - 1) * 3 + 1;
    const fechaDesde = `${pDesde.anio}-${String(mesInicio).padStart(2, '0')}-01`;

    let fechaHasta: string;
    if (hasta >= periodoActual) {
      fechaHasta = diaDispositivo;
    } else {
      const mesFin = pHasta.trimestre * 3;
      const diaFin = diasEnMes(pHasta.anio, mesFin);
      fechaHasta = `${pHasta.anio}-${String(mesFin).padStart(2, '0')}-${String(diaFin).padStart(2, '0')}`;
    }

    return { desde: fechaDesde, hasta: fechaHasta, agrupar };
  }

  if (temp === 'mensual') {
    const pDesde = parsearMes(desde);
    const pHasta = parsearMes(hasta);
    if (!pDesde || !pHasta) {
      throw new Error(`Periodo mensual no válido: ${desde} - ${hasta}`);
    }
    const fechaDesde = `${pDesde.anio}-${String(pDesde.mes).padStart(2, '0')}-01`;

    let fechaHasta: string;
    if (hasta >= periodoActual) {
      fechaHasta = diaDispositivo;
    } else {
      const diaFin = diasEnMes(pHasta.anio, pHasta.mes);
      fechaHasta = `${pHasta.anio}-${String(pHasta.mes).padStart(2, '0')}-${String(diaFin).padStart(2, '0')}`;
    }

    return { desde: fechaDesde, hasta: fechaHasta, agrupar };
  }

  const pDesde = parsearDia(desde);
  const pHasta = parsearDia(hasta);
  if (!pDesde || !pHasta) {
    throw new Error(`Periodo diario no válido: ${desde} - ${hasta}`);
  }

  return { desde, hasta, agrupar };
}

/**
 * Calcula la ventana temporal de análisis por defecto para el balance y reparto según RN-026 y D-46.
 */
export function calcularVentanaAnalisis(
  temporalidad: TemporalidadAnalisis,
  diaDispositivo: string = obtenerFechaHoy(),
): VentanaAnalisis {
  const { desde, hasta } = obtenerPeriodoPorDefecto(temporalidad, diaDispositivo);
  return calcularVentanaParaPeriodo(temporalidad, desde, hasta, diaDispositivo);
}

/**
 * Cuenta cuántos periodos hay entre `desde` y `hasta` (ambos incluidos).
 * Devuelve <= 0 si `hasta` es anterior a `desde`, o `null` si el formato no es válido.
 */
export function contarPeriodos(
  temporalidad: TemporalidadAnalisis,
  desde: string,
  hasta: string,
): number | null {
  const temp = normalizarTemporalidad(temporalidad);

  if (temp === 'trimestral') {
    const pDesde = parsearTrimestre(desde);
    const pHasta = parsearTrimestre(hasta);
    if (!pDesde || !pHasta) return null;
    return (
      indiceTrimestre(pHasta.anio, pHasta.trimestre) -
      indiceTrimestre(pDesde.anio, pDesde.trimestre) +
      1
    );
  }

  if (temp === 'mensual') {
    const pDesde = parsearMes(desde);
    const pHasta = parsearMes(hasta);
    if (!pDesde || !pHasta) return null;
    return (
      indiceMes(pHasta.anio, pHasta.mes) -
      indiceMes(pDesde.anio, pDesde.mes) +
      1
    );
  }

  const pDesde = parsearDia(desde);
  const pHasta = parsearDia(hasta);
  if (!pDesde || !pHasta) return null;
  return (
    indiceDia(pHasta.anio, pHasta.mes, pHasta.dia) -
    indiceDia(pDesde.anio, pDesde.mes, pDesde.dia) +
    1
  );
}

/**
 * Valida un rango de periodo elegido frente a RN-031 y devuelve los textos de error de §11.4.
 */
export function validarPeriodoAnalisis(
  temporalidad: TemporalidadAnalisis,
  desde: string,
  hasta: string,
  fechaMasAntigua: string | null,
  diaDispositivo: string = obtenerFechaHoy(),
): ResultadoValidacionPeriodo {
  const temp = normalizarTemporalidad(temporalidad);
  const cantidad = contarPeriodos(temp, desde, hasta);

  if (cantidad === null) {
    return { valido: false, error: 'formato' };
  }

  if (cantidad <= 0) {
    return {
      valido: false,
      error: 'orden',
      mensajeError: '«Hasta» no puede ser anterior a «Desde».',
      cantidad,
    };
  }

  const { min, max } = obtenerLimitesPeriodo(
    temp,
    fechaMasAntigua,
    diaDispositivo,
  );

  if (hasta > max || desde > max) {
    return { valido: false, error: 'futuro', cantidad };
  }

  if (desde < min) {
    return { valido: false, error: 'anterior', cantidad };
  }

  const maximo = MAXIMOS_PERIODO[temp];
  if (cantidad > maximo) {
    const unidad =
      temp === 'trimestral'
        ? 'trimestres'
        : temp === 'mensual'
          ? 'meses'
          : 'días';
    return {
      valido: false,
      error: 'maximo',
      mensajeError: `Puedes ver hasta ${maximo} ${unidad}.`,
      cantidad,
    };
  }

  return { valido: true, cantidad };
}

/**
 * Genera la lista de opciones válidas para los desplegables de trimestral y mensual
 * en el panel de periodo, del más reciente al más antiguo (DESIGN.md §8.25, §11.4).
 */
export function listarPeriodosDisponibles(
  temporalidad: 'trimestral' | 'mensual',
  fechaMasAntigua: string | null,
  diaDispositivo: string = obtenerFechaHoy(),
): OpcionPeriodo[] {
  const { min, max } = obtenerLimitesPeriodo(
    temporalidad,
    fechaMasAntigua,
    diaDispositivo,
  );
  const opciones: OpcionPeriodo[] = [];

  if (temporalidad === 'trimestral') {
    const pMin = parsearTrimestre(min)!;
    const pMax = parsearTrimestre(max)!;
    const idxMin = indiceTrimestre(pMin.anio, pMin.trimestre);
    const idxMax = indiceTrimestre(pMax.anio, pMax.trimestre);

    for (let idx = idxMax; idx >= idxMin; idx--) {
      const anio = Math.floor(idx / 4);
      const tri = (((idx % 4) + 4) % 4) + 1;
      opciones.push({
        valor: formatearTrimestre(anio, tri),
        etiqueta: `T${tri} ${anio}`,
      });
    }
    return opciones;
  }

  const pMin = parsearMes(min)!;
  const pMax = parsearMes(max)!;
  const idxMin = indiceMes(pMin.anio, pMin.mes);
  const idxMax = indiceMes(pMax.anio, pMax.mes);

  for (let idx = idxMax; idx >= idxMin; idx--) {
    const anio = Math.floor(idx / 12);
    const mes = (((idx % 12) + 12) % 12) + 1;
    opciones.push({
      valor: formatearMes(anio, mes),
      etiqueta: `${NOMBRES_MESES_CAPITALIZADOS[mes - 1]} ${anio}`,
      etiquetaCorta: `${MESES_ABREVIADOS[mes - 1]} ${anio}`,
    });
  }
  return opciones;
}

/**
 * Texto corto del periodo para el botón y la cabecera del tablón (DESIGN.md §11.4).
 */
export function formatearPeriodoCorto(
  temporalidad: TemporalidadAnalisis,
  desde: string,
  hasta: string,
): string {
  const temp = normalizarTemporalidad(temporalidad);

  if (temp === 'trimestral') {
    const pDesde = parsearTrimestre(desde);
    const pHasta = parsearTrimestre(hasta);
    if (!pDesde || !pHasta) return `${desde} – ${hasta}`;
    if (desde === hasta) return `T${pDesde.trimestre} ${pDesde.anio}`;
    if (pDesde.anio === pHasta.anio) {
      return `T${pDesde.trimestre} – T${pHasta.trimestre} ${pDesde.anio}`;
    }
    return `T${pDesde.trimestre} ${pDesde.anio} – T${pHasta.trimestre} ${pHasta.anio}`;
  }

  if (temp === 'mensual') {
    const pDesde = parsearMes(desde);
    const pHasta = parsearMes(hasta);
    if (!pDesde || !pHasta) return `${desde} – ${hasta}`;
    const mesDesde = MESES_ABREVIADOS[pDesde.mes - 1];
    const mesHasta = MESES_ABREVIADOS[pHasta.mes - 1];
    if (desde === hasta) return `${mesDesde} ${pDesde.anio}`;
    if (pDesde.anio === pHasta.anio) {
      return `${mesDesde} – ${mesHasta} ${pDesde.anio}`;
    }
    return `${mesDesde} ${pDesde.anio} – ${mesHasta} ${pHasta.anio}`;
  }

  const pDesde = parsearDia(desde);
  const pHasta = parsearDia(hasta);
  if (!pDesde || !pHasta) return `${desde} – ${hasta}`;
  const mesDesde = MESES_ABREVIADOS[pDesde.mes - 1];
  const mesHasta = MESES_ABREVIADOS[pHasta.mes - 1];
  if (desde === hasta) return `${pDesde.dia} ${mesDesde} ${pDesde.anio}`;
  if (pDesde.anio === pHasta.anio && pDesde.mes === pHasta.mes) {
    return `${pDesde.dia} – ${pHasta.dia} ${mesDesde} ${pDesde.anio}`;
  }
  if (pDesde.anio === pHasta.anio) {
    return `${pDesde.dia} ${mesDesde} – ${pHasta.dia} ${mesHasta} ${pDesde.anio}`;
  }
  return `${pDesde.dia} ${mesDesde} ${pDesde.anio} – ${pHasta.dia} ${mesHasta} ${pHasta.anio}`;
}

export function etiquetaTemporalidad(temporalidad: TemporalidadAnalisis): string {
  const temp = normalizarTemporalidad(temporalidad);
  if (temp === 'trimestral') return 'Trimestral';
  if (temp === 'mensual') return 'Mensual';
  return 'Diario';
}

/**
 * Texto visible del botón de filtro de periodo (DESIGN.md §11.4).
 */
export function formatearEtiquetaBotonPeriodo(
  temporalidad: TemporalidadAnalisis,
  desde: string,
  hasta: string,
): string {
  return `${etiquetaTemporalidad(temporalidad)} · ${formatearPeriodoCorto(temporalidad, desde, hasta)}`;
}

/**
 * Texto completo del periodo para lector de pantalla y `caption` (DESIGN.md §11.4).
 */
export function formatearPeriodoCompleto(
  temporalidad: TemporalidadAnalisis,
  desde: string,
  hasta: string,
): string {
  const temp = normalizarTemporalidad(temporalidad);

  if (temp === 'trimestral') {
    const pDesde = parsearTrimestre(desde);
    const pHasta = parsearTrimestre(hasta);
    if (!pDesde || !pHasta) return `${desde} – ${hasta}`;
    const ordDesde = ORDINALES_TRIMESTRE[pDesde.trimestre - 1];
    const ordHasta = ORDINALES_TRIMESTRE[pHasta.trimestre - 1];
    if (desde === hasta) {
      return `del ${ordDesde} trimestre de ${pDesde.anio}`;
    }
    if (pDesde.anio === pHasta.anio) {
      return `del ${ordDesde} trimestre al ${ordHasta} de ${pDesde.anio}`;
    }
    return `del ${ordDesde} trimestre de ${pDesde.anio} al ${ordHasta} de ${pHasta.anio}`;
  }

  if (temp === 'mensual') {
    const pDesde = parsearMes(desde);
    const pHasta = parsearMes(hasta);
    if (!pDesde || !pHasta) return `${desde} – ${hasta}`;
    const mesDesde = NOMBRES_MESES_MINUSCULAS[pDesde.mes - 1];
    const mesHasta = NOMBRES_MESES_MINUSCULAS[pHasta.mes - 1];
    if (desde === hasta) return `de ${mesDesde} de ${pDesde.anio}`;
    if (pDesde.anio === pHasta.anio) {
      return `de ${mesDesde} a ${mesHasta} de ${pDesde.anio}`;
    }
    return `de ${mesDesde} de ${pDesde.anio} a ${mesHasta} de ${pHasta.anio}`;
  }

  const pDesde = parsearDia(desde);
  const pHasta = parsearDia(hasta);
  if (!pDesde || !pHasta) return `${desde} – ${hasta}`;
  const mesDesde = NOMBRES_MESES_MINUSCULAS[pDesde.mes - 1];
  const mesHasta = NOMBRES_MESES_MINUSCULAS[pHasta.mes - 1];
  if (desde === hasta) {
    return `del ${pDesde.dia} de ${mesDesde} de ${pDesde.anio}`;
  }
  if (pDesde.anio === pHasta.anio && pDesde.mes === pHasta.mes) {
    return `del ${pDesde.dia} al ${pHasta.dia} de ${mesDesde} de ${pDesde.anio}`;
  }
  if (pDesde.anio === pHasta.anio) {
    return `del ${pDesde.dia} de ${mesDesde} al ${pHasta.dia} de ${mesHasta} de ${pDesde.anio}`;
  }
  return `del ${pDesde.dia} de ${mesDesde} de ${pDesde.anio} al ${pHasta.dia} de ${mesHasta} de ${pHasta.anio}`;
}

/**
 * `aria-label` del botón de filtro de periodo (DESIGN.md §11.4).
 */
export function formatearAriaLabelBotonPeriodo(
  temporalidad: TemporalidadAnalisis,
  desde: string,
  hasta: string,
): string {
  const tempMin = etiquetaTemporalidad(temporalidad).toLowerCase();
  const completo = formatearPeriodoCompleto(temporalidad, desde, hasta);
  return `Periodo: ${tempMin}, ${completo}. Cambiar periodo`;
}

/**
 * Texto de ayuda debajo de los campos «Desde» y «Hasta» (DESIGN.md §11.4).
 */
export function formatearAyudaPeriodo(
  temporalidad: TemporalidadAnalisis,
  cantidad: number,
): string {
  const temp = normalizarTemporalidad(temporalidad);
  const maximo = MAXIMOS_PERIODO[temp];
  if (temp === 'trimestral') {
    const unidad = cantidad === 1 ? 'trimestre' : 'trimestres';
    return `${cantidad} ${unidad}. Puedes ver hasta ${maximo}.`;
  }
  if (temp === 'mensual') {
    const unidad = cantidad === 1 ? 'mes' : 'meses';
    return `${cantidad} ${unidad}. Puedes ver hasta ${maximo}.`;
  }
  const unidad = cantidad === 1 ? 'día' : 'días';
  return `${cantidad} ${unidad}. Puedes ver hasta ${maximo}.`;
}

/**
 * Interpreta y valida los parámetros de consulta de la ruta del tablón (D-52, RF-225).
 * Si falta algún parámetro o no cumple RN-031, devuelve gastos con mensual y su periodo por defecto.
 */
export function leerParametrosTablon(
  params: Record<string, string | null | undefined>,
  fechaMasAntigua: string | null,
  diaDispositivo: string = obtenerFechaHoy(),
): EstadoTablonParametros {
  const defecto = (): EstadoTablonParametros => {
    const rango = obtenerPeriodoPorDefecto('mensual', diaDispositivo);
    return {
      tipo: 'gasto',
      temporalidad: 'mensual',
      desde: rango.desde,
      hasta: rango.hasta,
    };
  };

  const tipo = params['tipo'];
  if (tipo !== 'gasto' && tipo !== 'ingreso') {
    return defecto();
  }

  const temporalidad = params['temporalidad'];
  if (
    temporalidad !== 'trimestral' &&
    temporalidad !== 'mensual' &&
    temporalidad !== 'diaria'
  ) {
    return defecto();
  }

  const desde = params['desde'];
  const hasta = params['hasta'];
  if (!desde || !hasta) {
    return defecto();
  }

  const validacion = validarPeriodoAnalisis(
    temporalidad,
    desde,
    hasta,
    fechaMasAntigua,
    diaDispositivo,
  );
  if (!validacion.valido) {
    return defecto();
  }

  return {
    tipo,
    temporalidad,
    desde,
    hasta,
  };
}

/**
 * Serializa el estado del tablón a los cuatro parámetros de consulta de su dirección (D-52, RF-225).
 */
export function escribirParametrosTablon(
  estado: EstadoTablonParametros,
): Record<string, string> {
  return {
    tipo: estado.tipo,
    temporalidad: estado.temporalidad,
    desde: estado.desde,
    hasta: estado.hasta,
  };
}
