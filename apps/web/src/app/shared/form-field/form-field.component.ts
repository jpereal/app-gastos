import {
  AfterViewChecked,
  AfterViewInit,
  Component,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { FormGroupDirective } from '@angular/forms';

/**
 * Clases estándar para controles de entrada según DESIGN.md §8.12 (T235):
 * - Alto 44px (h-11, o h-12 en autenticación), radio 12px (rounded-md), relleno horizontal 12px (px-3).
 * - Fondo tarjeta (bg-tarjeta), texto body-md tinta (text-tinta), marcador texto-2 (placeholder:text-texto-2).
 * - Borde 1px borde (border-borde).
 * - Foco: borde de 2 px en tinta (focus:border-2 focus:border-tinta, focus:outline-none).
 * - Error: borde en destructivo (border-destructivo focus:border-2 focus:border-destructivo).
 * - Modo consulta: sin borde y fondo lienzo (bg-lienzo border-transparent).
 * - Deshabilitado: opacidad 0.50 y cursor no permitido.
 */
export function obtenerClasesControlFormulario(
  tieneError = false,
  opciones?: { modoConsulta?: boolean; autenticacion?: boolean },
): string {
  if (opciones?.modoConsulta) {
    return 'campo-foco w-full h-11 px-3 rounded-md bg-lienzo text-body-lg lg:text-body-md text-tinta border border-transparent transition-colors focus:outline-none';
  }

  const altura = opciones?.autenticacion ? 'h-12' : 'h-11 min-h-11';
  const base =
    `campo-foco w-full ${altura} px-3 rounded-md bg-tarjeta text-body-lg lg:text-body-md text-tinta placeholder:text-texto-2 transition-colors focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed`;

  if (tieneError) {
    return `${base} border border-destructivo focus:border-2 focus:border-destructivo text-destructivo`;
  }

  return `${base} border border-borde focus:border-2 focus:border-tinta`;
}

/**
 * Lleva el foco al primer campo con error dentro de un formulario o contenedor (DESIGN.md §8.12, T235).
 */
export function enfocarPrimerError(contenedor: Element): HTMLElement | null {
  const selector = [
    'input[aria-invalid="true"]',
    'select[aria-invalid="true"]',
    'textarea[aria-invalid="true"]',
    'input.ng-invalid',
    'select.ng-invalid',
    'textarea.ng-invalid',
    '[aria-invalid="true"]',
  ].join(', ');

  const primerInvalido = contenedor.querySelector(selector) as HTMLElement | null;
  if (primerInvalido) {
    primerInvalido.focus();
    return primerInvalido;
  }
  return null;
}

/**
 * Directiva que enfoca automáticamente el primer campo con error al enviar un formulario (DESIGN.md §8.12, T235).
 */
@Directive({
  selector: 'form[formGroup], form[appFocoPrimerError]',
  standalone: true,
  host: {
    '(submit)': 'alEnviar()',
  },
})
export class FocoPrimerErrorDirective {
  private readonly el = inject(ElementRef<HTMLFormElement>);
  private readonly formGroupDirective = inject(FormGroupDirective, { optional: true });

  alEnviar(): void {
    if (this.formGroupDirective && this.formGroupDirective.invalid) {
      setTimeout(() => enfocarPrimerError(this.el.nativeElement), 0);
    }
  }
}

/**
 * Contenedor de campo de formulario reutilizable según DESIGN.md §8.12 (T235, RF-135).
 * Presenta etiqueta asociada, indicador opcional, control proyectado, ayuda y error enlazado con aria-describedby.
 */
@Component({
  selector: 'app-form-field',
  standalone: true,
  template: `
    <div class="flex flex-col gap-1.5 w-full" [class.opacity-50]="estaDeshabilitado()">
      @if (etiqueta()) {
        <div class="flex items-center justify-between mb-0.5">
          <label [attr.for]="idCampo()" class="text-label-sm text-texto-2 font-semibold">
            {{ etiqueta() }}
          </label>
          @if (esOpcional()) {
            <span class="text-caption text-texto-2 font-normal">
              opcional
            </span>
          }
        </div>
      }

      <div class="relative w-full" [class.bg-lienzo]="modoConsulta()">
        <ng-content />
      </div>

      @if (tieneError()) {
        <p [id]="idError()" role="alert" class="text-body-sm text-destructivo mt-1 font-normal">
          {{ mensajeError() }}
        </p>
      } @else if (ayuda()) {
        <p [id]="idAyuda()" class="text-body-sm text-texto-2 mt-1 font-normal">
          {{ ayuda() }}
        </p>
      }
    </div>
  `,
})
export class FormFieldComponent implements AfterViewInit, AfterViewChecked {
  private readonly el = inject(ElementRef<HTMLElement>);

  readonly etiqueta = input<string>('');
  readonly idCampo = input<string>('');
  readonly esOpcional = input<boolean>(false);
  readonly ayuda = input<string | null>(null);
  readonly mensajeError = input<string | null>(null);
  readonly estaDeshabilitado = input<boolean>(false);
  readonly modoConsulta = input<boolean>(false);

  readonly tieneError = computed(() => {
    const error = this.mensajeError();
    return typeof error === 'string' && error.trim().length > 0;
  });

  readonly idError = computed(() => {
    const id = this.idCampo();
    return id ? `${id}-error` : null;
  });

  readonly idAyuda = computed(() => {
    const id = this.idCampo();
    return id ? `${id}-ayuda` : null;
  });

  ngAfterViewInit(): void {
    this.sincronizarAria();
  }

  ngAfterViewChecked(): void {
    this.sincronizarAria();
  }

  private sincronizarAria(): void {
    const control = this.el.nativeElement.querySelector('input, select, textarea') as HTMLElement | null;
    if (!control) return;

    if (this.tieneError()) {
      const idErr = this.idError();
      if (idErr) {
        control.setAttribute('aria-describedby', idErr);
        control.setAttribute('aria-invalid', 'true');
      }
    } else if (this.ayuda()) {
      const idAyuda = this.idAyuda();
      if (idAyuda) {
        control.setAttribute('aria-describedby', idAyuda);
        control.removeAttribute('aria-invalid');
      }
    } else {
      const desc = control.getAttribute('aria-describedby');
      if (desc && (desc.endsWith('-error') || desc.endsWith('-ayuda'))) {
        control.removeAttribute('aria-describedby');
      }
      control.removeAttribute('aria-invalid');
    }
  }
}
