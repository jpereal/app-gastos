import type { Periodicidad } from '@gastos/shared';

const DIAS_SEMANA_PLURAL = [
  'domingos',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábados',
] as const;

/**
 * Extrae año, mes (1..12) y día (1..31) de una cadena 'YYYY-MM-DD' sin usar Date.
 */
function partirFechaIso(fechaIso: string): {
  anio: number;
  mes: number;
  dia: number;
} | null {
  const partes = fechaIso.split('-');
  if (partes.length < 3) return null;
  const anio = parseInt(partes[0], 10);
  const mes = parseInt(partes[1], 10);
  const dia = parseInt(partes[2].split('T')[0], 10);
  if (
    !Number.isInteger(anio) ||
    !Number.isInteger(mes) ||
    !Number.isInteger(dia) ||
    mes < 1 ||
    mes > 12 ||
    dia < 1 ||
    dia > 31
  ) {
    return null;
  }
  return { anio, mes, dia };
}

/**
 * Calcula el día de la semana (0 = domingo .. 6 = sábado) con el algoritmo de Sakamoto,
 * operando exclusivamente sobre enteros para no depender de Date ni de la zona horaria.
 */
function calcularDiaSemana(anio: number, mes: number, dia: number): number {
  const tabla = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
  const y = mes < 3 ? anio - 1 : anio;
  return (
    (y +
      Math.floor(y / 4) -
      Math.floor(y / 100) +
      Math.floor(y / 400) +
      tabla[mes - 1] +
      dia) %
    7
  );
}

/**
 * Texto de periodicidad para las filas de «Mis recurrentes» (DESIGN.md §11.3).
 */
export function formatearPeriodicidadLista(
  periodicidad: Periodicidad,
  fechaInicio: string,
): string {
  const partes = partirFechaIso(fechaInicio);
  if (!partes) {
    return periodicidad === 'mensual' ? 'Cada mes' : 'Cada semana';
  }
  if (periodicidad === 'mensual') {
    return `Cada mes, el día ${partes.dia}`;
  }
  const diaSemana =
    DIAS_SEMANA_PLURAL[calcularDiaSemana(partes.anio, partes.mes, partes.dia)];
  return `Cada semana, los ${diaSemana}`;
}

/**
 * Texto de ayuda bajo la periodicidad en los formularios de movimiento y recurrente (DESIGN.md §11.3).
 */
export function formatearAyudaPeriodicidad(
  periodicidad: Periodicidad,
  fechaInicio: string,
): string {
  const partes = partirFechaIso(fechaInicio);
  if (!partes) {
    return '';
  }
  if (periodicidad === 'mensual') {
    if (partes.dia >= 29) {
      return `Se repetirá cada mes, el día ${partes.dia} o el último del mes si no lo tiene.`;
    }
    return `Se repetirá cada mes, el día ${partes.dia}.`;
  }
  const diaSemana =
    DIAS_SEMANA_PLURAL[calcularDiaSemana(partes.anio, partes.mes, partes.dia)];
  return `Se repetirá cada semana, los ${diaSemana}.`;
}
