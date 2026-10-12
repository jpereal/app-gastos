import { Component, computed, input } from '@angular/core';

/**
 * Clases estándar para controles de entrada y selectores según DESIGN.md §8 y §9:
 * - Alto 48px (h-12), radio 12px (rounded-xl), relleno horizontal 16px (px-4).
 * - Borde 1px solid outline (#8c716c) para contraste >= 4.3:1.
 * - Foco 1.5px solid primary, sin resplandor.
 * - Error 1.5px solid error.
 * - Deshabilitado: opacidad 0.45 y cursor no permitido (nunca oculto).
 */
export function obtenerClasesControlFormulario(tieneError = false): string {
  const base =
    'w-full h-12 px-space-md rounded-xl bg-surface-container-lowest font-body-md text-body-md text-on-surface placeholder:text-outline transition-colors focus:outline-none disabled:opacity-45 disabled:cursor-not-allowed';

  if (tieneError) {
    return `${base} border-[1.5px] border-error focus:border-[1.5px] focus:border-error`;
  }

  return `${base} border border-outline focus:border-[1.5px] focus:border-primary`;
}

/**
 * Contenedor de campo de formulario reutilizable según DESIGN.md §8 y §9 (T052, RF-134).
 * Presenta etiqueta, distintivo opcional, el control proyectado, texto de ayuda y mensaje de validación.
 */
@Component({
  selector: 'app-form-field',
  template: `
    <div class="flex flex-col gap-space-xs w-full" [class.opacity-45]="estaDeshabilitado()">
      @if (etiqueta()) {
        <div class="flex items-center justify-between">
          <label [attr.for]="idCampo()" class="font-label-md text-label-md text-on-surface">
            {{ etiqueta() }}
          </label>
          @if (esOpcional()) {
            <span
              class="px-space-sm py-0.5 rounded-full font-caption text-caption bg-surface-container-high text-tertiary"
            >
              opcional
            </span>
          }
        </div>
      }

      <div class="relative w-full">
        <ng-content />
      </div>

      @if (tieneError()) {
        <p role="alert" class="px-space-xs font-body-sm text-body-sm text-on-error-container">
          {{ mensajeError() }}
        </p>
      } @else if (ayuda()) {
        <p class="px-space-xs font-body-sm text-body-sm text-tertiary">
          {{ ayuda() }}
        </p>
      }
    </div>
  `,
})
export class FormFieldComponent {
  readonly etiqueta = input<string>('');
  readonly idCampo = input<string>('');
  readonly esOpcional = input<boolean>(false);
  readonly ayuda = input<string | null>(null);
  readonly mensajeError = input<string | null>(null);
  readonly estaDeshabilitado = input<boolean>(false);

  readonly tieneError = computed(() => {
    const error = this.mensajeError();
    return typeof error === 'string' && error.trim().length > 0;
  });
}
