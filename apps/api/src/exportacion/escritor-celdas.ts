import type { CellObject } from 'write-excel-file/node';

const FORMATO_IMPORTE = '#,##0.00';
const FORMATO_PORCENTAJE = '0.00" %"';
const FORMATO_FECHA = 'dd/mm/yyyy';
const DIAS_UNIX_A_EXCEL = 25569;
const DIAS_POR_MES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

function esBisiesto(anio: number): boolean {
  return (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0;
}

function diasDelMes(anio: number, mes: number): number {
  if (mes === 2 && esBisiesto(anio)) {
    return 29;
  }
  return DIAS_POR_MES[mes - 1];
}

function diasDesdeEpocaUnix(anio: number, mes: number, dia: number): number {
  const y = mes <= 2 ? anio - 1 : anio;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const doy =
    Math.floor((153 * (mes + (mes > 2 ? -3 : 9)) + 2) / 5) + dia - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

/**
 * Convierte una fecha `YYYY-MM-DD` al número de serie de Excel (sistema 1900)
 * usando aritmética entera pura, sin `Date` (D-50).
 */
export function fechaASerieExcel(fecha: string): number {
  const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (!coincidencia) {
    throw new Error(`Fecha inválida para Excel: ${fecha}`);
  }

  const anio = parseInt(coincidencia[1], 10);
  const mes = parseInt(coincidencia[2], 10);
  const dia = parseInt(coincidencia[3], 10);

  if (mes < 1 || mes > 12 || dia < 1 || dia > diasDelMes(anio, mes)) {
    throw new Error(`Fecha fuera de calendario para Excel: ${fecha}`);
  }

  if (anio < 1900 || (anio === 1900 && mes < 3)) {
    throw new Error(
      `Fecha anterior al 1900-03-01 no soportada en Excel: ${fecha}`,
    );
  }

  return diasDesdeEpocaUnix(anio, mes, dia) + DIAS_UNIX_A_EXCEL;
}

/**
 * Única función de la API que convierte un importe decimal en cadena a `number`
 * para escribir la celda de un fichero Excel (constitución 1.4.0, D-50).
 */
export function celdaImporte(cadena: string): CellObject {
  if (!/^-?\d+(\.\d+)?$/.test(cadena)) {
    throw new Error(`Importe inválido para Excel: ${cadena}`);
  }
  const numero = Number(cadena);
  if (!Number.isFinite(numero)) {
    throw new Error(`Importe no finito para Excel: ${cadena}`);
  }
  return {
    type: Number,
    value: numero,
    format: FORMATO_IMPORTE,
  };
}

/**
 * Escribe una fecha `YYYY-MM-DD` como número de serie de Excel con formato `dd/mm/yyyy`.
 */
export function celdaFecha(fecha: string): CellObject {
  return {
    type: Number,
    value: fechaASerieExcel(fecha),
    format: FORMATO_FECHA,
  };
}

/**
 * Escribe una cadena siempre como celda de texto (`String`), nunca como fórmula (RF-230).
 */
export function celdaTexto(valor: string): CellObject {
  return {
    type: String,
    value: valor,
  };
}

/**
 * Escribe un porcentaje en cadena (p. ej. "38.20") como número con formato `0.00" %"` sin dividir entre 100 (D-50).
 */
export function celdaPorcentaje(cadena: string): CellObject {
  if (!/^-?\d+(\.\d+)?$/.test(cadena)) {
    throw new Error(`Porcentaje inválido para Excel: ${cadena}`);
  }
  const numero = Number(cadena);
  if (!Number.isFinite(numero)) {
    throw new Error(`Porcentaje no finito para Excel: ${cadena}`);
  }
  return {
    type: Number,
    value: numero,
    format: FORMATO_PORCENTAJE,
  };
}
