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
  const partes = fechaIso.split('-');
  const mesIndex = parseInt(partes[1] || '1', 10) - 1;
  return NOMBRES_MESES[mesIndex] ?? 'Enero';
}

/**
 * Obtiene el año como cadena a partir de una fecha ISO 'YYYY-MM-DD' o actual (DESIGN.md §12.5).
 */
export function obtenerAnio(fechaIso: string = obtenerFechaHoy()): string {
  return fechaIso.split('-')[0] || '2026';
}
