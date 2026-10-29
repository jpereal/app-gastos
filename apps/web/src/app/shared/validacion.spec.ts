import { FormControl, Validators } from '@angular/forms';
import { describe, expect, it } from 'vitest';

import { campoVacio, debeMostrarError } from './validacion';

describe('validacion (BU-010)', () => {
  const obligatorio = (valor: string | null = '') =>
    new FormControl<string | null>(valor, [Validators.required, Validators.maxLength(5)]);

  describe('campoVacio', () => {
    it('considera vacíos nulo, indefinido, cadena vacía y solo espacios', () => {
      for (const v of [null, undefined, '', '   ', '\t']) {
        expect(campoVacio(v), String(v)).toBe(true);
      }
    });

    it('considera con contenido lo que tiene algo escrito, incluido el cero', () => {
      for (const v of ['a', ' a ', '0', 0, 20000]) {
        expect(campoVacio(v), String(v)).toBe(false);
      }
    });
  });

  describe('debeMostrarError', () => {
    it('no muestra nada en un campo vacío que solo ha perdido el foco', () => {
      const control = obligatorio('');
      control.markAsTouched();
      expect(control.invalid).toBe(true);
      expect(debeMostrarError(control, false)).toBe(false);
    });

    it('no muestra nada si el campo es válido, aunque se haya intentado enviar', () => {
      const control = obligatorio('abc');
      control.markAsTouched();
      expect(debeMostrarError(control, true)).toBe(false);
    });

    it('muestra el error de un campo con contenido inválido al salir de él', () => {
      const control = obligatorio('demasiado largo');
      expect(debeMostrarError(control, false)).toBe(false); // todavía no ha salido

      control.markAsTouched();
      expect(debeMostrarError(control, false)).toBe(true);
    });

    it('trata los espacios solos como vacío', () => {
      const control = obligatorio('   ');
      control.markAsTouched();
      expect(debeMostrarError(control, false)).toBe(false);
    });

    it('tras intentar enviar muestra el error aunque el campo esté vacío y sin tocar', () => {
      const control = obligatorio('');
      expect(debeMostrarError(control, true)).toBe(true);
    });

    it('escribir y luego borrar deja el campo vacío y sin error hasta enviar', () => {
      const control = obligatorio('');
      control.setValue('texto largo');
      control.markAsTouched();
      expect(debeMostrarError(control, false)).toBe(true);

      control.setValue('');
      expect(debeMostrarError(control, false)).toBe(false);
      expect(debeMostrarError(control, true)).toBe(true);
    });
  });
});
