import { Component, input, output } from '@angular/core';

import { IconoComponent } from '../iconos';

export type TipoMensaje = 'error' | 'exito';

/**
 * Componente reutilizable de notificación según DESIGN.md §8.20 (T241, RF-130).
 *
 * Características:
 * - Mensaje breve abajo en el centro (móvil) o abajo a la derecha (escritorio).
 * - Fondo tinta, texto body-md en sobre-tinta, radio rounded-md, sombra shadow-menu.
 * - Anunciado con aria-live="polite".
 * - Desaparece con los mismos tiempos que ahora (gestionado por NotificacionService).
 * - Sin color de éxito ni de error: lo dice el texto.
 */
@Component({
  selector: 'app-mensaje',
  standalone: true,
  imports: [IconoComponent],
  template: `
    @if (texto()) {
      <div
        [attr.role]="tipo() === 'error' ? 'alert' : 'status'"
        aria-live="polite"
        class="pointer-events-auto inline-flex items-center gap-3 px-4.5 py-3 rounded-md bg-tinta text-sobre-tinta text-body-md shadow-menu max-w-md animate-fundido-150"
      >
        <p class="leading-normal">
          {{ texto() }}
        </p>

        @if (esCerrable()) {
          <button
            type="button"
            aria-label="Cerrar mensaje"
            class="relative size-7 rounded-full flex items-center justify-center text-sobre-tinta/80 hover:text-sobre-tinta transition-colors cursor-pointer shrink-0 after:absolute after:-inset-2"
            (click)="cerrado.emit()"
          >
            <app-icono nombre="cerrar" clase="size-4" />
          </button>
        }
      </div>
    }
  `,
})
export class MensajeComponent {
  readonly tipo = input<TipoMensaje>('error');
  readonly texto = input<string | null>(null);
  readonly esCerrable = input<boolean>(false);

  readonly cerrado = output<void>();
}
