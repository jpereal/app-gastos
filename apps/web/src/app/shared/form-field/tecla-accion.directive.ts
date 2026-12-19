import { computed, Directive, ElementRef, inject, input } from '@angular/core';
import { VistaService } from '../../core/ui/vista.service';

export type ConductaTeclaAccion = 'siguiente' | 'enviar' | 'cerrar' | 'buscar';

const MAPA_ENTERKEYHINT: Record<ConductaTeclaAccion, 'next' | 'go' | 'done' | 'search'> = {
  siguiente: 'next',
  enviar: 'go',
  cerrar: 'done',
  buscar: 'search',
};

const SELECTOR_CAMPOS_TEXTO = [
  'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="file"]):not(:disabled):not([readonly])',
  'textarea:not(:disabled):not([readonly])',
].join(', ');

/**
 * Directiva para la tecla de acción del teclado móvil (T370, RF-243, D-68, DESIGN.md §8.12).
 * - En vista móvil (`!vista.esEscritorio()`): asigna `enterkeyhint` y trata la tecla Intro
 *   según la conducta (`siguiente`, `enviar`, `cerrar`, `buscar`), ignorando la composición IME.
 * - En vista de escritorio (`vista.esEscritorio()`): no añade `enterkeyhint` ni intercepta Intro.
 */
@Directive({
  selector: '[appTeclaAccion]',
  standalone: true,
  host: {
    '[attr.enterkeyhint]': 'enterkeyhint()',
    '(keydown.enter)': 'alPulsarIntro($event)',
  },
})
export class TeclaAccionDirective {
  private readonly el = inject<ElementRef<HTMLInputElement | HTMLTextAreaElement>>(ElementRef);
  private readonly vista = inject(VistaService);

  readonly appTeclaAccion = input.required<ConductaTeclaAccion>();

  protected readonly enterkeyhint = computed(() =>
    this.vista.esEscritorio() ? null : MAPA_ENTERKEYHINT[this.appTeclaAccion()],
  );

  protected alPulsarIntro(evento: Event): void {
    const kbEvent = evento as KeyboardEvent;
    if (this.vista.esEscritorio() || kbEvent.isComposing) {
      return;
    }

    const conducta = this.appTeclaAccion();
    if (conducta === 'enviar') {
      return;
    }

    kbEvent.preventDefault();

    if (conducta === 'cerrar' || conducta === 'buscar') {
      this.el.nativeElement.blur();
      return;
    }

    this.enfocarSiguienteCampo();
  }

  private enfocarSiguienteCampo(): void {
    const elemento = this.el.nativeElement;
    const formulario = elemento.form ?? elemento.closest('form');
    if (!formulario) {
      return;
    }

    const campos = Array.from(formulario.querySelectorAll<HTMLElement>(SELECTOR_CAMPOS_TEXTO));
    const indice = campos.indexOf(elemento);
    if (indice >= 0 && indice + 1 < campos.length) {
      campos[indice + 1].focus();
    }
  }
}
