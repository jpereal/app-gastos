import type { Periodicidad } from '@gastos/shared';

export interface ParametrosRecurrenteFechas {
  periodicidad: Periodicidad | 'MENSUAL' | 'SEMANAL';
  fechaInicio: string;
  fechaFin?: string | null;
}

export function esBisiesto(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

export function diasEnMes(year: number, month: number): number {
  switch (month) {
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
      return esBisiesto(year) ? 29 : 28;
    default:
      throw new Error(`Mes inválido: ${month}`);
  }
}

function parsearFecha(fechaIso: string): { year: number; month: number; day: number } {
  const partes = fechaIso.split('-');
  return {
    year: parseInt(partes[0], 10),
    month: parseInt(partes[1], 10),
    day: parseInt(partes[2], 10),
  };
}

function formatearFecha(year: number, month: number, day: number): string {
  const y = String(year).padStart(4, '0');
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function diasAbsolutos(fechaIso: string): number {
  const { year, month, day } = parsearFecha(fechaIso);
  const y = year - 1;
  let dias = y * 365 + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400);
  for (let m = 1; m < month; m++) {
    dias += diasEnMes(year, m);
  }
  dias += day;
  return dias;
}

function avanzarDias(fechaIso: string, diasASumar: number): string {
  let { year, month, day } = parsearFecha(fechaIso);
  day += diasASumar;
  while (day > diasEnMes(year, month)) {
    day -= diasEnMes(year, month);
    month++;
    if (month > 12) {
      month = 1;
      year++;
    }
  }
  return formatearFecha(year, month, day);
}

/**
 * Calcula las fechas que tocan para un recurrente en el intervalo (desdeExclusive, hastaInclusive].
 * RN-028, CE-015, D-47.
 *
 * Trabaja exclusivamente con cadenas YYYY-MM-DD y aritmética entera sobre año/mes/día.
 * No utiliza Date ni dependencias externas de fecha.
 */
export function fechasQueTocan(
  recurrente: ParametrosRecurrenteFechas,
  desdeExclusive: string,
  hastaInclusive: string,
): string[] {
  if (desdeExclusive >= hastaInclusive) {
    return [];
  }
  if (hastaInclusive < recurrente.fechaInicio) {
    return [];
  }
  if (recurrente.fechaFin && desdeExclusive >= recurrente.fechaFin) {
    return [];
  }
  if (recurrente.fechaFin && recurrente.fechaFin < recurrente.fechaInicio) {
    return [];
  }

  const { periodicidad, fechaInicio, fechaFin } = recurrente;
  const fechas: string[] = [];

  if (periodicidad === 'MENSUAL') {
    const { day: diaObjetivo } = parsearFecha(fechaInicio);

    let currentYear: number;
    let currentMonth: number;

    if (desdeExclusive > fechaInicio) {
      const parsedDesde = parsearFecha(desdeExclusive);
      currentYear = parsedDesde.year;
      currentMonth = parsedDesde.month;
    } else {
      const parsedInicio = parsearFecha(fechaInicio);
      currentYear = parsedInicio.year;
      currentMonth = parsedInicio.month;
    }

    while (true) {
      const maxDias = diasEnMes(currentYear, currentMonth);
      const diaEfectivo = Math.min(diaObjetivo, maxDias);
      const candidata = formatearFecha(currentYear, currentMonth, diaEfectivo);

      if (candidata > hastaInclusive) {
        break;
      }
      if (fechaFin && candidata > fechaFin) {
        break;
      }

      if (candidata > desdeExclusive && candidata >= fechaInicio) {
        fechas.push(candidata);
      }

      currentMonth++;
      if (currentMonth > 12) {
        currentMonth = 1;
        currentYear++;
      }
    }
  } else if (periodicidad === 'SEMANAL') {
    let fechaActual = fechaInicio;

    if (desdeExclusive > fechaInicio) {
      const diffDias = diasAbsolutos(desdeExclusive) - diasAbsolutos(fechaInicio);
      const semanasSaltar = Math.floor(diffDias / 7);
      fechaActual = avanzarDias(fechaInicio, semanasSaltar * 7);
      if (fechaActual <= desdeExclusive) {
        fechaActual = avanzarDias(fechaActual, 7);
      }
    }

    while (true) {
      if (fechaActual > hastaInclusive) {
        break;
      }
      if (fechaFin && fechaActual > fechaFin) {
        break;
      }

      if (fechaActual > desdeExclusive && fechaActual >= fechaInicio) {
        fechas.push(fechaActual);
      }

      fechaActual = avanzarDias(fechaActual, 7);
    }
  } else {
    throw new Error(`Periodicidad no soportada: ${periodicidad}`);
  }

  return fechas;
}
