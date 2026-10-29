import { FormControl, Validators } from '@angular/forms';
import { afterEach, describe, expect, it } from 'vitest';

import {
  campoVacio,
  debeMostrarError,
  entrarEnCampo,
  salirDelCampo,
  visibilidadConFoco,
} from './validacion';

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

  describe('con el campo enfocado (BU-011)', () => {
    const controles: FormControl[] = [];
    const crear = (valor: string) => {
      const control = obligatorio(valor);
      controles.push(control);
      return control;
    };
    afterEach(() => {
      for (const c of controles.splice(0)) salirDelCampo(c);
    });

    it('si el error no estaba visible al entrar, se oculta mientras se escribe y sale al salir', () => {
      const control = crear('');
      control.markAsTouched(); // se pasó antes por el campo vacío
      expect(debeMostrarError(control, false)).toBe(false);

      entrarEnCampo(control);
      control.setValue('texto demasiado largo');
      expect(debeMostrarError(control, false)).toBe(false);

      salirDelCampo(control);
      expect(debeMostrarError(control, false)).toBe(true);
    });

    it('si el error ya estaba visible al entrar, se mantiene mientras se corrige y se suelta al ser correcto', () => {
      const control = crear('demasiado largo');
      control.markAsTouched();
      expect(debeMostrarError(control, false)).toBe(true);

      entrarEnCampo(control);
      expect(debeMostrarError(control, false)).toBe(true);
      control.setValue('todavía largo');
      expect(debeMostrarError(control, false)).toBe(true);

      control.setValue('ok');
      expect(debeMostrarError(control, false)).toBe(false);
    });

    it('una vez corregido, si vuelve a quedar mal en la misma visita no reaparece hasta salir', () => {
      const control = crear('demasiado largo');
      control.markAsTouched();
      expect(debeMostrarError(control, false)).toBe(true);

      entrarEnCampo(control);
      control.setValue('ok');
      expect(debeMostrarError(control, false)).toBe(false);

      control.setValue('otra vez demasiado largo');
      expect(debeMostrarError(control, false)).toBe(false);

      salirDelCampo(control);
      expect(debeMostrarError(control, false)).toBe(true);
    });

    it('tras un intento de envío, el error de un campo vacío se mantiene y desaparece al escribir', () => {
      const control = crear('');
      expect(debeMostrarError(control, true)).toBe(true);

      entrarEnCampo(control);
      expect(debeMostrarError(control, true)).toBe(true);

      control.setValue('a');
      expect(debeMostrarError(control, true)).toBe(false);
    });

    it('el foco en un campo no afecta al error de otro', () => {
      const a = crear('demasiado largo');
      const b = crear('también demasiado largo');
      a.markAsTouched();
      b.markAsTouched();
      expect(debeMostrarError(a, false)).toBe(true);
      expect(debeMostrarError(b, false)).toBe(true);

      entrarEnCampo(a);
      a.setValue('ok');
      expect(debeMostrarError(a, false)).toBe(false);
      expect(debeMostrarError(b, false)).toBe(true);
    });

    it('los avisos cruzados con clave propia siguen la misma regla sin mezclarse con el del campo', () => {
      const control = crear('ok');
      control.markAsTouched();

      expect(visibilidadConFoco(control, true, 'identica')).toBe(true);
      expect(visibilidadConFoco(control, false, 'otra')).toBe(false);

      entrarEnCampo(control);
      expect(visibilidadConFoco(control, true, 'identica')).toBe(true); // ya estaba visible
      expect(visibilidadConFoco(control, true, 'otra')).toBe(false); // no lo estaba: se oculta al escribir

      expect(visibilidadConFoco(control, false, 'identica')).toBe(false); // se corrigió
      expect(visibilidadConFoco(control, true, 'identica')).toBe(false); // no reaparece en la visita
    });
  });

});
