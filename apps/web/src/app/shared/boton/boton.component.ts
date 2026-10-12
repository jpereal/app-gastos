import { Component, computed, input, output } from '@angular/core';

export type VarianteBoton = 'primario' | 'secundario' | 'texto' | 'destructivo';
export type TipoBoton = 'button' | 'submit' | 'reset';

/**
 * Botón reutilizable según DESIGN.md §8 (T052, RF-134, RF-135).
 * Ancho completo en móvil, alto 48px (objetivo táctil >= 44px), active:scale-95.
 */
@Component({
  selector: 'app-boton',
  template: `
    <button
      [type]="tipo()"
      [disabled]="estaDeshabilitado()"
      [attr.aria-label]="ariaLabel()"
      [class]="clasesBoton()"
      (click)="alPulsar($event)"
    >
      <ng-content />
    </button>
  `,
})
export class BotonComponent {
  readonly variante = input<VarianteBoton>('primario');
  readonly tipo = input<TipoBoton>('button');
  readonly estaDeshabilitado = input<boolean>(false);
  readonly ariaLabel = input<string | null>(null);

  readonly pulsado = output<MouseEvent>();

  readonly clasesBoton = computed(() => {
    const base =
      'flex items-center justify-center gap-space-sm w-full min-h-[44px] h-12 px-space-md rounded-xl font-label-md text-label-md transition-all cursor-pointer active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-45 disabled:cursor-not-allowed disabled:active:scale-100';

    switch (this.variante()) {
      case 'primario':
        return `${base} bg-primary text-on-primary active:bg-primary-container`;
      case 'secundario':
        return `${base} bg-surface-container-lowest text-on-surface shadow-card active:bg-surface-container`;
      case 'texto':
        return `${base} bg-transparent text-tertiary active:text-on-surface`;
      case 'destructivo':
        return `${base} bg-error text-on-error`;
    }
  });

  alPulsar(evento: MouseEvent): void {
    if (!this.estaDeshabilitado()) {
      this.pulsado.emit(evento);
    }
  }
}
