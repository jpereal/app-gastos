import { Component, computed, input, output } from '@angular/core';

export type TipoMensaje = 'error' | 'exito';

/**
 * Componente reutilizable de mensaje / aviso con iconografía SVG en línea de contorno
 * de 1.75px según DESIGN.md §3, §8 y §10 (T052, RF-130, RF-134).
 */
@Component({
  selector: 'app-mensaje',
  template: `
    @if (texto()) {
      <div
        [attr.role]="tipo() === 'error' ? 'alert' : 'status'"
        [class]="clasesContenedor()"
      >
        <span class="shrink-0" [class]="clasesIcono()" aria-hidden="true">
          @if (tipo() === 'error') {
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          } @else {
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          }
        </span>

        <p class="flex-1 font-body-sm text-body-sm leading-snug">
          {{ texto() }}
        </p>

        @if (esCerrable()) {
          <button
            type="button"
            aria-label="Cerrar mensaje"
            class="flex items-center justify-center min-w-[44px] min-h-[44px] -my-2 -mr-2 rounded-full transition-colors cursor-pointer"
            (click)="cerrado.emit()"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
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

  readonly clasesContenedor = computed(() => {
    const base =
      'flex items-center gap-space-sm w-full p-space-md rounded-xl shadow-card';
    if (this.tipo() === 'error') {
      return `${base} bg-error-container text-on-error-container`;
    }
    return `${base} bg-secondary-container text-on-secondary-container`;
  });

  readonly clasesIcono = computed(() =>
    this.tipo() === 'error' ? 'text-error' : 'text-secondary',
  );
}
