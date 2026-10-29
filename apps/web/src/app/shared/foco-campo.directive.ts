import { Directive, inject } from '@angular/core';
import { NgControl } from '@angular/forms';

import { entrarEnCampo, salirDelCampo } from './validacion';

/**
 * Avisa a la validación de qué campo tiene el foco (BU-011), para no enseñar un error nuevo mientras se
 * escribe y mantener el que ya estaba visible hasta que el campo sea correcto. Se aplica solo a cualquier
 * campo con formControlName o formControl; usa focusin/focusout para que también valgan los controles
 * compuestos (como el selector de categorías).
 */
@Directive({
  selector: '[formControlName], [formControl]',
  standalone: true,
  host: {
    '(focusin)': 'alEntrar()',
    '(focusout)': 'alSalir()',
  },
})
export class FocoCampoDirective {
  private readonly ngControl = inject(NgControl, { self: true });

  alEntrar(): void {
    const control = this.ngControl.control;
    if (control) entrarEnCampo(control);
  }

  alSalir(): void {
    const control = this.ngControl.control;
    if (control) salirDelCampo(control);
  }
}
