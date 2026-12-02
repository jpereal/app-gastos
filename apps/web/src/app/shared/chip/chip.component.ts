import { Component, computed, input, output } from '@angular/core';
import { IconoComponent } from '../iconos';

export type TipoChip = 'gasto' | 'ingreso' | null;

/**
 * Chip reutilizable según DESIGN.md §8.11 (T236, RF-135).
 * Píldora con borde 1 px borde, fondo tarjeta, relleno 6 × 14 px, alto mínimo 36 px.
 * Con flecha de tipo de 14 px cuando corresponde.
 * Estado seleccionado: fondo tinta, texto sobre-tinta y aria-pressed="true".
 * Estado deshabilitado: opacidad 0.50 y cursor no permitido.
 */
@Component({
  selector: 'app-chip',
  standalone: true,
  imports: [IconoComponent],
  template: `
    <button
      type="button"
      [attr.role]="rol() === 'radio' ? 'radio' : null"
      [attr.tabindex]="rol() === 'radio' ? (seleccionado() ? 0 : -1) : null"
      [disabled]="deshabilitado()"
      [attr.aria-pressed]="rol() === 'button' ? seleccionado() : null"
      [attr.aria-checked]="rol() === 'radio' ? seleccionado() : null"
      [attr.aria-label]="ariaLabel()"
      [class]="clases()"
      (click)="alPulsar()"
      (keydown)="alPulsarTecla($event)"
    >
      @if (tipo() === 'ingreso') {
        <app-icono
          nombre="ingreso"
          [clase]="'w-3.5 h-3.5 shrink-0 transition-colors ' + (seleccionado() ? 'text-sobre-tinta' : 'text-ingreso')"
        />
      } @else if (tipo() === 'gasto') {
        <app-icono
          nombre="gasto"
          [clase]="'w-3.5 h-3.5 shrink-0 transition-colors ' + (seleccionado() ? 'text-sobre-tinta' : 'text-gasto')"
        />
      }
      <span class="truncate">
        <ng-content />
      </span>
    </button>
  `,
})
export class ChipComponent {
  readonly seleccionado = input<boolean>(false);
  readonly rol = input<'button' | 'radio'>('button');
  readonly tipo = input<TipoChip>(null);
  readonly deshabilitado = input<boolean>(false);
  readonly ariaLabel = input<string | null>(null);

  readonly pulsado = output<boolean>();

  readonly clases = computed(() => {
    const base = [
      'relative inline-flex items-center justify-center gap-1.5',
      'min-h-9 px-3.5 py-1.5 rounded-full',
      'after:absolute after:-inset-1.5',
      'text-label-md font-medium transition-colors select-none cursor-pointer',
      'active:scale-98',
      'focus-visible:outline-2 focus-visible:outline-tinta focus-visible:outline-offset-2',
      'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none disabled:active:scale-100',
    ].join(' ');

    if (this.seleccionado()) {
      return `${base} bg-tinta text-sobre-tinta border border-transparent`;
    }

    return `${base} bg-tarjeta text-tinta border border-borde hover:bg-melocoton-suave`;
  });

  protected alPulsar(): void {
    if (!this.deshabilitado()) {
      this.pulsado.emit(!this.seleccionado());
    }
  }

  protected alPulsarTecla(event: KeyboardEvent): void {
    if (this.rol() !== 'radio' || this.deshabilitado()) {
      return;
    }

    let delta = 0;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      delta = 1;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      delta = -1;
    } else {
      return;
    }

    const botonActual = event.currentTarget as HTMLElement | null;
    const grupo = botonActual?.closest('[role="radiogroup"]');
    if (!grupo || !botonActual) {
      return;
    }

    const radios = Array.from(
      grupo.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)'),
    );
    const indice = radios.indexOf(botonActual as HTMLButtonElement);
    if (indice === -1 || radios.length <= 1) {
      return;
    }

    event.preventDefault();
    const siguienteIndice = (indice + delta + radios.length) % radios.length;
    const siguiente = radios[siguienteIndice];
    siguiente.focus();
    siguiente.click();
  }
}
