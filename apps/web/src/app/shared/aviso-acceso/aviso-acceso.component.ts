import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IconoComponent } from '../iconos';

export type TipoIconoAvisoAcceso = 'correo' | 'hecho' | 'aviso';

/**
 * Aviso dentro de las pantallas de acceso según DESIGN.md §8.31 (T399, RF-249, RF-251, RF-255).
 * - Caja melocoton-suave, radio rounded-lg, relleno 14 px (p-3.5), sin borde, ancho completo.
 * - Icono decorativo de 20 px en tinta dentro de celda de 38 x 38 px (size-9.5) con fondo melocoton y radio 11 px.
 * - Título en body-md peso 600 tinta; texto en body-sm texto-2.
 * - Acción opcional: botón secundario de 40 px de alto y body-sm peso 600, a 10 px del texto.
 * - Anunciado con role="status" (aria-live="polite"), sin mover el foco al aparecer.
 */
@Component({
  selector: 'app-aviso-acceso',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconoComponent],
  template: `
    <div
      role="status"
      aria-live="polite"
      class="w-full rounded-lg bg-melocoton-suave p-3.5 flex items-start gap-3"
    >
      <!-- Celda de 38x38 px y radio 11 px fijados en DESIGN.md §8.31 -->
      <div
        aria-hidden="true"
        class="size-9.5 rounded-[11px] bg-melocoton text-tinta flex items-center justify-center shrink-0"
      >
        <app-icono [nombre]="icono()" clase="size-5" />
      </div>

      <div class="flex flex-col min-w-0 flex-1">
        <p class="text-body-md font-semibold text-tinta">
          {{ titulo() }}
        </p>
        <p class="text-body-sm text-texto-2 mt-0.5">
          {{ texto() }}
        </p>

        @if (textoAccion(); as etiquetaAccion) {
          <button
            type="button"
            [disabled]="enviando() || accionDeshabilitada()"
            (click)="accion.emit()"
            class="mt-2.5 w-fit h-10 px-4 rounded-full bg-tarjeta border border-tinta text-tinta text-body-sm font-semibold inline-flex items-center justify-center transition-colors hover:bg-melocoton-suave focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="btn-accion-aviso-acceso"
          >
            {{ enviando() ? 'Enviando…' : etiquetaAccion }}
          </button>
        }
      </div>
    </div>
  `,
})
export class AvisoAccesoComponent {
  readonly icono = input.required<TipoIconoAvisoAcceso>();
  readonly titulo = input.required<string>();
  readonly texto = input.required<string>();
  readonly textoAccion = input<string | null>(null);
  readonly enviando = input<boolean>(false);
  readonly accionDeshabilitada = input<boolean>(false);

  readonly accion = output<void>();
}
