import { Component, input } from '@angular/core';

/**
 * Insignia según DESIGN.md §8.17 (T236).
 * Píldora con fondo divisor, texto en caption y texto-2.
 * Usada principalmente para el estado «Desactivada» en detalle, filtros y categorías.
 * Se comprende sin depender exclusivamente del color.
 */
@Component({
  selector: 'app-insignia',
  standalone: true,
  template: `
    <span
      class="inline-flex items-center px-2 py-0.5 rounded-full text-caption font-semibold bg-divisor text-texto-2 select-none"
    >
      {{ texto() }}
    </span>
  `,
})
export class InsigniaComponent {
  readonly texto = input<string>('Desactivada');
}
