import { Component, computed, input } from '@angular/core';

/**
 * Logotipo de la marca Punto Claro según DESIGN.md §2.2 y §8.1 (T237, RF-188).
 * - Símbolo pequeño en línea con aria-hidden="true".
 * - Seguido de «Punto Claro» como texto en headline-sm peso 700 y tinta, separado 8 px.
 * - Tamaños: 26 px (móvil) y 30 px (escritorio).
 */
@Component({
  selector: 'app-logo',
  standalone: true,
  template: `
    <div class="inline-flex items-center gap-2 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 256 256"
        [attr.width]="tamano()"
        [attr.height]="tamano()"
        [class]="claseSvg()"
        aria-hidden="true"
      >
        <g>
          <path
            fill="var(--color-tinta, #0E3F4A)"
            fill-rule="evenodd"
            d="M60 0 H196 A60 60 0 0 1 256 60 V196 A60 60 0 0 1 196 256 H60 A60 60 0 0 1 0 196 V60 A60 60 0 0 1 60 0 Z M167.64 71.37 A70 70 0 1 0 167.64 184.63 L147.66 157.12 A36 36 0 1 1 147.66 98.88 Z M179.5 108 A20 20 0 1 0 179.51 108 Z"
          />
          <path
            fill="var(--color-melocoton, #F7DFD0)"
            d="M167.64 71.37 A70 70 0 1 0 167.64 184.63 L147.66 157.12 A36 36 0 1 1 147.66 98.88 Z M179.5 108 A20 20 0 1 0 179.51 108 Z"
          />
        </g>
      </svg>
      <span class="text-headline-sm font-bold text-tinta tracking-tight">Punto Claro</span>
    </div>
  `,
})
export class LogoComponent {
  readonly tamano = input<26 | 30 | number>(26);

  readonly claseSvg = computed(() => {
    return this.tamano() === 30 ? 'w-[30px] h-[30px] shrink-0' : 'w-[26px] h-[26px] shrink-0';
  });
}
