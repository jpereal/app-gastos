/**
 * Fecha actual del dispositivo en formato ISO 'YYYY-MM-DD' (RF-076, RF-077, RN-003, EM-033).
 */
export function obtenerFechaHoy(fecha: Date = new Date()): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}
