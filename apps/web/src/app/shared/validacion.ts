import type { AbstractControl } from '@angular/forms';

/** Un valor está vacío si es nulo, indefinido o solo tiene espacios (BU-010). */
export function campoVacio(valor: unknown): boolean {
  return valor === null || valor === undefined || String(valor).trim().length === 0;
}

/**
 * Criterio único para mostrar el error de un campo (BU-010). Un campo inválido lo muestra si:
 * 1. se ha intentado enviar el formulario, aunque el campo esté vacío; o
 * 2. se ha salido del campo y tiene algo escrito.
 * Pasar el foco por un campo vacío no es un error, y tampoco se avisa mientras se escribe.
 */
export function debeMostrarError(control: AbstractControl, intentoEnvio: boolean): boolean {
  if (!control.invalid) return false;
  return intentoEnvio || (control.touched && !campoVacio(control.value));
}
