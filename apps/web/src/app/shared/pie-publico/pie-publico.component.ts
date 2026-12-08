import { Component, inject } from '@angular/core';

import { VistaService } from '../../core/ui/vista.service';
import { IconoComponent } from '../iconos';

/**
 * Pie de página de las pantallas públicas: portada, inicio de sesión y alta de cuenta
 * (RF-237, DESIGN.md §8.28, §11.5, T343).
 *
 * - Sin divisor, sin fondo propio y sin borde.
 * - Móvil (`!esEscritorio()`): texto corto en una línea centrado y los dos iconos centrados debajo.
 * - Escritorio (`esEscritorio()`): texto largo centrado en la página y los dos iconos a la derecha.
 * - Nunca se muestra con la sesión iniciada.
 */
@Component({
  selector: 'app-pie-publico',
  standalone: true,
  imports: [IconoComponent],
  template: `
    <footer
      data-testid="pie-publico"
      class="w-full max-w-360 mx-auto text-body-sm text-texto-2"
      [class]="
        esEscritorio()
          ? 'pt-3 pb-4'
          : 'pt-4 pb-[calc(12px+env(safe-area-inset-bottom,0px))]'
      "
    >
      @if (esEscritorio()) {
        <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          <div aria-hidden="true"></div>
          <p data-testid="pie-publico-texto" class="text-center">
            © 2026 Jesús Pérez Algaba • Proyecto académico Punto Claro
          </p>
          <div class="flex items-center justify-self-end gap-1">
            <a
              href="https://www.linkedin.com/in/jes%C3%BAs-p%C3%A9rez-algaba-006592143/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn de Jesús Pérez Algaba (se abre en una pestaña nueva)"
              class="inline-flex items-center justify-center size-11 rounded-full text-texto-2 hover:text-tinta hover:bg-melocoton-suave transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
            >
              <app-icono nombre="linkedin" clase="size-4.5" />
            </a>
            <a
              href="https://github.com/jpereal"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub de Jesús Pérez Algaba (se abre en una pestaña nueva)"
              class="inline-flex items-center justify-center size-11 rounded-full text-texto-2 hover:text-tinta hover:bg-melocoton-suave transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
            >
              <app-icono nombre="github" clase="size-4.5" />
            </a>
          </div>
        </div>
      } @else {
        <div class="flex flex-col items-center gap-1">
          <p data-testid="pie-publico-texto" class="text-center whitespace-nowrap">
            © 2026 Jesús Pérez Algaba • Punto Claro
          </p>
          <div class="flex items-center justify-center gap-1">
            <a
              href="https://www.linkedin.com/in/jes%C3%BAs-p%C3%A9rez-algaba-006592143/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn de Jesús Pérez Algaba (se abre en una pestaña nueva)"
              class="inline-flex items-center justify-center size-11 rounded-full text-texto-2 hover:text-tinta hover:bg-melocoton-suave transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
            >
              <app-icono nombre="linkedin" clase="size-4.5" />
            </a>
            <a
              href="https://github.com/jpereal"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub de Jesús Pérez Algaba (se abre en una pestaña nueva)"
              class="inline-flex items-center justify-center size-11 rounded-full text-texto-2 hover:text-tinta hover:bg-melocoton-suave transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta"
            >
              <app-icono nombre="github" clase="size-4.5" />
            </a>
          </div>
        </div>
      }
    </footer>
  `,
})
export class PiePublicoComponent {
  protected readonly esEscritorio = inject(VistaService).esEscritorio;
}
