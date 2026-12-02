const NOMBRES_MESES = [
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

export const MESES_ABREVIADOS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

/**
 * Formatea una fecha en formato ISO 'YYYY-MM-DD' como cabecera de día '24 oct 2026' (RF-068, D-28).
 * Opera exclusivamente sobre la cadena sin instanciar Date para evitar desfases por zona horaria.
 */
export function formatearCabeceraDia(fechaIso: string): string {
  const partes = fechaIso.split('-');
  if (partes.length < 3) {
    return fechaIso;
  }
  const anio = partes[0];
  const mesIndex = parseInt(partes[1], 10) - 1;
  const diaRaw = partes[2].split('T')[0];
  const dia = parseInt(diaRaw, 10);
  const mesAbreviado = MESES_ABREVIADOS[mesIndex];

  if (!mesAbreviado || isNaN(dia)) {
    return fechaIso;
  }

  return `${dia} ${mesAbreviado} ${anio}`;
}

/**
 * Fecha actual del dispositivo en formato ISO 'YYYY-MM-DD' (RF-076, RF-077, RN-003, EM-033).
 */
export function obtenerFechaHoy(fecha: Date = new Date()): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

/**
 * Obtiene el nombre del mes capitalizado en castellano a partir de una fecha ISO 'YYYY-MM-DD' o actual (DESIGN.md §12.5).
 */
export function obtenerNombreMes(fechaIso: string = obtenerFechaHoy()): string {
  const match = /^(\d{4})-(\d{2})(?:-\d{2})?$/.exec(fechaIso);
  const mesNum = match ? Number(match[2]) : NaN;
  if (!match || mesNum < 1 || mesNum > 12) {
    throw new Error(`Fecha no válida para obtener el mes: ${fechaIso}`);
  }
  return NOMBRES_MESES[mesNum - 1];
}

/**
 * Obtiene el año como cadena a partir de una fecha ISO 'YYYY-MM-DD' o actual (DESIGN.md §12.5).
 */
export function obtenerAnio(fechaIso: string = obtenerFechaHoy()): string {
  const match = /^(\d{4})(?:-\d{2}-\d{2})?$/.exec(fechaIso);
  if (!match) {
    throw new Error(`Fecha no válida para obtener el año: ${fechaIso}`);
  }
  return match[1];
}

/**
 * Convierte una fecha ISO 'YYYY-MM-DD' a un objeto Date local sin desfase UTC (T239, D-40).
 * No utiliza Date(string) para no verse afectado por el huso horario ni toISOString.
 * Si la fecha no es válida, devuelve null.
 */
export function isoAFechaLocal(fechaIso: string | null | undefined): Date | null {
  if (!fechaIso) return null;
  const partes = fechaIso.split('-');
  if (partes.length < 3) return null;
  const anio = parseInt(partes[0], 10);
  const mes = parseInt(partes[1], 10) - 1;
  const dia = parseInt(partes[2], 10);
  if (isNaN(anio) || isNaN(mes) || isNaN(dia)) return null;
  const d = new Date(anio, mes, dia);
  if (d.getFullYear() !== anio || d.getMonth() !== mes || d.getDate() !== dia) {
    return null;
  }
  return d;
}

/**
 * Convierte un objeto Date local a cadena ISO 'YYYY-MM-DD' sin desfase UTC (T239, D-40).
 * No utiliza toISOString() para no alterar el día por la diferencia horaria.
 */
export function fechaLocalAIso(fecha: Date | null | undefined): string {
  if (!fecha || !(fecha instanceof Date) || isNaN(fecha.getTime())) return '';
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}
