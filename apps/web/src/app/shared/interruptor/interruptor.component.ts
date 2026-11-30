import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

let siguienteId = 0;

/**
 * Componente Interruptor (DESIGN.md §8.23, RF-208).
 * Control de encendido y apagado accesible (<button role="switch"> con aria-checked),
 * animación de 150 ms sin movimiento reducido, fila interactiva de al menos 44 px
 * y compatibilidad con formularios reactivos vía ControlValueAccessor.
 */
@Component({
  selector: 'app-interruptor',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InterruptorComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="flex items-center justify-between min-h-11 py-2 cursor-pointer select-none"
      [class.cursor-not-allowed]="deshabilitado()"
      [class.opacity-50]="deshabilitado()"
      (click)="onFilaClick()"
    >
      <span [id]="idEtiqueta" class="text-label-md text-tinta font-semibold">
        {{ etiqueta() }}
      </span>

      <button
        type="button"
        role="switch"
        [id]="idBoton"
        [attr.aria-checked]="checked()"
        [attr.aria-labelledby]="idEtiqueta"
        [disabled]="deshabilitado()"
        [class]="clasesCarril()"
        (click)="onButtonClick($event)"
        (keydown.space)="onKeydownSpace($event)"
        (keydown.enter)="onKeydownEnter($event)"
      >
        <span [class]="clasesCirculo()"></span>
      </button>
    </div>
  `,
})
export class InterruptorComponent implements ControlValueAccessor {
  private readonly instanciaId = ++siguienteId;
  readonly idEtiqueta = `interruptor-label-${this.instanciaId}`;
  readonly idBoton = `interruptor-btn-${this.instanciaId}`;

  /** Texto visible de la etiqueta a la izquierda */
  readonly etiqueta = input.required<string>();

  /** Deshabilitado explícito vía input */
  readonly disabled = input<boolean>(false);

  /** Emite el nuevo estado booleano */
  readonly cambio = output<boolean>();

  /** Estado encendido/apagado */
  readonly checked = signal<boolean>(false);

  /** Deshabilitado por formulario reactivo */
  private readonly formDisabled = signal<boolean>(false);

  readonly deshabilitado = computed(() => this.disabled() || this.formDisabled());

  readonly clasesCarril = computed(() => {
    const base =
      'relative inline-flex items-center w-11 h-[26px] px-[2px] shrink-0 rounded-full transition-colors duration-150 ease-out motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta focus-visible:ring-offset-2 disabled:cursor-not-allowed';
    if (this.checked()) {
      return `${base} bg-tinta border border-tinta cursor-pointer`;
    }
    return `${base} bg-divisor border border-borde cursor-pointer`;
  });

  readonly clasesCirculo = computed(() => {
    const base =
      'inline-block w-5 h-5 rounded-full bg-tarjeta shadow-menu pointer-events-none transition-transform duration-150 ease-out motion-reduce:transition-none';
    if (this.checked()) {
      return `${base} translate-x-[18px]`;
    }
    return `${base} translate-x-0`;
  });

  private onChange: (valor: boolean) => void = () => {};
  private onTouched: () => void = () => {};

  toggle(): void {
    if (this.deshabilitado()) {
      return;
    }
    const nuevoValor = !this.checked();
    this.checked.set(nuevoValor);
    this.onChange(nuevoValor);
    this.onTouched();
    this.cambio.emit(nuevoValor);
  }

  onFilaClick(): void {
    this.toggle();
  }

  onButtonClick(event: MouseEvent): void {
    event.stopPropagation();
    this.toggle();
  }

  onKeydownSpace(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.toggle();
  }

  onKeydownEnter(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.toggle();
  }

  // --- ControlValueAccessor ---

  writeValue(valor: unknown): void {
    this.checked.set(Boolean(valor));
  }

  registerOnChange(fn: (valor: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }
}
