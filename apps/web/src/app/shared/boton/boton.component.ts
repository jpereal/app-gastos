import { Component, computed, input, output } from '@angular/core';
import { IconoComponent } from '../iconos';

export type VarianteBoton =
  | 'primario'
  | 'secundario'
  | 'texto'
  | 'destructivo-contorno'
  | 'destructivo-relleno'
  | 'destructivo';

export type TipoBoton = 'button' | 'submit' | 'reset';

/**
 * Botón reutilizable según DESIGN.md §8.8 (T234, RF-135).
 * Cinco variantes, píldora (rounded-full), alto mínimo 44 px,
 * relleno horizontal 22 px, tipografía label-md y estados de interacción.
 */
@Component({
  selector: 'app-boton',
  standalone: true,
  imports: [IconoComponent],
  template: `
    <button
      [type]="tipo()"
      [disabled]="estaDeshabilitado() || enCurso()"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-busy]="enCurso() ? 'true' : null"
      [class]="clasesBoton()"
      (click)="alPulsar($event)"
    >
      @if (icono() && !enCurso()) {
        <!-- Icono de 17px según DESIGN.md §8.8 (sin equivalente en escala estándar de 4px) -->
        <app-icono [nombre]="icono()!" clase="w-[17px] h-[17px] shrink-0" />
      }
      <ng-content select="[icono]" />
      @if (enCurso() && textoEnCurso()) {
        <span>{{ textoEnCurso() }}</span>
      } @else {
        <ng-content />
      }
    </button>
  `,
})
export class BotonComponent {
  readonly variante = input<VarianteBoton>('primario');
  readonly tipo = input<TipoBoton>('button');
  readonly estaDeshabilitado = input<boolean>(false);
  readonly ariaLabel = input<string | null>(null);
  readonly enCurso = input<boolean>(false);
  readonly textoEnCurso = input<string | null>(null);
  readonly icono = input<string | null>(null);
  readonly anchoCompleto = input<boolean>(true);
  readonly clase = input<string>('');

  readonly pulsado = output<MouseEvent>();

  readonly clasesBoton = computed(() => {
    const base = [
      'inline-flex items-center justify-center gap-1.5',
      this.anchoCompleto() ? 'w-full' : 'w-auto',
      'min-h-11 px-5.5 py-2.5 rounded-full',
      'text-label-md font-semibold transition-colors cursor-pointer select-none',
      'active:scale-98',
      'focus-visible:outline-2 focus-visible:outline-tinta focus-visible:outline-offset-2',
      'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none disabled:active:scale-100',
    ].join(' ');

    let estiloVariante = '';
    switch (this.variante()) {
      case 'primario':
        estiloVariante = 'bg-tinta text-sobre-tinta border border-transparent hover:bg-tinta/90';
        break;
      case 'secundario':
        estiloVariante = 'bg-tarjeta text-tinta border border-tinta hover:bg-melocoton-suave';
        break;
      case 'texto':
        estiloVariante = 'bg-transparent text-tinta border border-transparent hover:bg-melocoton-suave';
        break;
      case 'destructivo-contorno':
        estiloVariante = 'bg-tarjeta text-destructivo border border-destructivo hover:bg-destructivo-suave';
        break;
      case 'destructivo-relleno':
      case 'destructivo':
        estiloVariante = 'bg-destructivo text-sobre-tinta border border-transparent hover:bg-destructivo/90';
        break;
    }

    const claseAdicional = this.clase().trim();
    return claseAdicional ? `${base} ${estiloVariante} ${claseAdicional}` : `${base} ${estiloVariante}`;
  });

  alPulsar(evento: MouseEvent): void {
    if (!this.estaDeshabilitado() && !this.enCurso()) {
      this.pulsado.emit(evento);
    }
  }
}
