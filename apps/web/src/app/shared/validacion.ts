import { signal } from '@angular/core';
import type { AbstractControl, ValidationErrors } from '@angular/forms';

/** Un valor está vacío si es nulo, indefinido o solo tiene espacios (BU-010). */
export function campoVacio(valor: unknown): boolean {
  return valor === null || valor === undefined || String(valor).trim().length === 0;
}

export function validarCampoNoVacio(control: AbstractControl): ValidationErrors | null {
  return campoVacio(control.value) ? { required: true } : null;
}

/** Último resultado «visible» de cada aviso (por control y clave) mientras el campo no tenía el foco. */
const ultimoVisible = new WeakMap<AbstractControl, Map<string, boolean>>();

interface Foco {
  readonly control: AbstractControl;
  /** Avisos que ya estaban visibles al entrar y se mantienen mientras se corrigen. */
  readonly mantener: Map<string, boolean>;
}

/** Campo que tiene el foco ahora. Es una señal para que las plantillas se actualicen al entrar y salir. */
const foco = signal<Foco | null>(null);

/** Al recibir el foco un campo, se guarda qué avisos suyos estaban visibles en ese momento (BU-011). */
export function entrarEnCampo(control: AbstractControl): void {
  foco.set({ control, mantener: new Map(ultimoVisible.get(control)) });
}

export function salirDelCampo(control: AbstractControl): void {
  if (foco()?.control === control) foco.set(null);
}

/**
 * Aplica a un aviso la regla del foco (BU-011). "bruto" es si el aviso se mostraría sin tener en cuenta
 * el foco. "clave" distingue varios avisos de un mismo campo (el error del campo, uno cruzado…).
 * - Sin el foco en el campo: el aviso es "bruto" y se recuerda.
 * - Con el foco en el campo: si el aviso ya estaba visible al entrar se mantiene mientras se corrige, y se
 *   suelta cuando el campo es correcto, sin reaparecer en esa visita. Si no estaba visible, no se enseña
 *   mientras se escribe.
 */
export function visibilidadConFoco(control: AbstractControl, bruto: boolean, clave = ''): boolean {
  const actual = foco();
  if (actual?.control === control) {
    if (!bruto) actual.mantener.set(clave, false);
    return bruto && actual.mantener.get(clave) === true;
  }

  let claves = ultimoVisible.get(control);
  if (!claves) {
    claves = new Map();
    ultimoVisible.set(control, claves);
  }
  claves.set(clave, bruto);
  return bruto;
}

/**
 * Criterio único para mostrar el error de un campo (BU-010, BU-011). Un campo inválido lo muestra si:
 * 1. se ha intentado enviar el formulario, aunque el campo esté vacío; o
 * 2. se ha salido del campo y tiene algo escrito.
 * Pasar el foco por un campo vacío no es un error. Y no se avisa mientras se escribe, salvo que el error
 * ya estuviera visible al entrar en el campo: entonces se mantiene hasta que el campo sea correcto.
 */
export function debeMostrarError(control: AbstractControl, intentoEnvio: boolean): boolean {
  const bruto = control.invalid && (intentoEnvio || (control.touched && !campoVacio(control.value)));
  return visibilidadConFoco(control, bruto);
}
