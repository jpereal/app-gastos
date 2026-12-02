import type { Periodicidad } from '@gastos/shared';

export interface ParametrosRecurrenteFechas {
  periodicidad: Periodicidad;
  fechaInicio: string;
  fechaFin?: string | null;
}

export function esBisiesto(anio: number): boolean {
  return (anio % 4 === 0 && anio % 100 !== 0) || (anio % 400 === 0);
}

export function diasEnMes(anio: number, mes: number): number {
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
  const partes = fechaIso.split('-');
  return {
    anio: parseInt(partes[0], 10),
    mes: parseInt(partes[1], 10),
    dia: parseInt(partes[2], 10),
  };
}

function formatearFecha(anio: number, mes: number, dia: number): string {
  const a = String(anio).padStart(4, '0');
  const m = String(mes).padStart(2, '0');
  const d = String(dia).padStart(2, '0');
  return `${a}-${m}-${d}`;
}

function diasAbsolutos(fechaIso: string): number {
  const { anio, mes, dia } = parsearFecha(fechaIso);
  const a = anio - 1;
  let dias = a * 365 + Math.floor(a / 4) - Math.floor(a / 100) + Math.floor(a / 400);
  for (let m = 1; m < mes; m++) {
    dias += diasEnMes(anio, m);
  }
  dias += dia;
  return dias;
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

  if (periodicidad === 'mensual') {
    const { dia: diaObjetivo } = parsearFecha(fechaInicio);

    let anioActual: number;
    let mesActual: number;

    if (desdeExclusive > fechaInicio) {
      const desdeParseado = parsearFecha(desdeExclusive);
      anioActual = desdeParseado.anio;
      mesActual = desdeParseado.mes;
    } else {
      const inicioParseado = parsearFecha(fechaInicio);
      anioActual = inicioParseado.anio;
      mesActual = inicioParseado.mes;
    }

    while (true) {
      const maxDias = diasEnMes(anioActual, mesActual);
      const diaEfectivo = Math.min(diaObjetivo, maxDias);
      const candidata = formatearFecha(anioActual, mesActual, diaEfectivo);

      if (candidata > hastaInclusive) {
        break;
      }
      if (fechaFin && candidata > fechaFin) {
        break;
      }

      if (candidata > desdeExclusive && candidata >= fechaInicio) {
        fechas.push(candidata);
      }

      mesActual++;
      if (mesActual > 12) {
        mesActual = 1;
        anioActual++;
      }
    }
  } else if (periodicidad === 'semanal') {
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
