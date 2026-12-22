import { Component, computed, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/**
 * Componente de entrada de importe según DESIGN.md §8.12 (T235):
 * - Bloque de fondo melocoton-suave, radio rounded-lg, relleno 16 × 18 px (py-4 px-[18px]).
 * - Etiqueta «Importe del gasto» o «Importe del ingreso» en label-sm y texto-2.
 * - Cifra en numeric-hero con símbolo de la moneda como sufijo en 20 px y texto-2.
 * - Teclado decimal (inputmode="decimal").
 * - Modo consulta (readOnly, fondo lienzo o melocoton-suave sin edición).
 * - ControlValueAccessor para integración con formularios reactivos.
 */
@Component({
  selector: 'app-entrada-importe',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => EntradaImporteComponent),
      multi: true,
    },
  ],
  template: `
    <div
      class="campo-compuesto rounded-lg py-4 px-4.5 flex flex-col items-center justify-center transition-colors w-full"
      [class.bg-melocoton-suave]="!modoConsulta()"
      [class.bg-lienzo]="modoConsulta()"
      [class.border]="tieneError()"
      [class.border-destructivo]="tieneError()"
      [class.focus-within:border-2]="!modoConsulta()"
      [class.focus-within:border-tinta]="!tieneError() && !modoConsulta()"
      [class.focus-within:border-destructivo]="tieneError() && !modoConsulta()"
    >
      <label [attr.for]="idCampo()" class="text-label-sm text-texto-2 font-semibold mb-1 text-center select-none">
        {{ etiquetaCalculada() }}
      </label>

      <div class="flex items-baseline justify-center gap-1.5 w-full">
        <input
          [id]="idCampo()"
          [name]="name()"
          [attr.autocomplete]="autocomplete()"
          type="text"
          inputmode="decimal"
          [placeholder]="placeholder()"
          [value]="valorInterno()"
          [readOnly]="modoConsulta()"
          [disabled]="deshabilitado()"
          [attr.aria-label]="etiquetaCalculada()"
          [attr.aria-describedby]="idError()"
          [attr.aria-invalid]="tieneError() ? 'true' : null"
          (input)="alModificar($event)"
          (blur)="alPerderFoco()"
          class="w-full text-center bg-transparent border-0 outline-none text-tinta text-numeric-hero font-bold tabular-nums placeholder:text-texto-2/40 p-0 focus:ring-0 focus:outline-none"
        />
        <!-- Símbolo de moneda de 20px según DESIGN.md §8.12 (no existe token tipográfico de 20px) -->
        <span class="text-[20px] leading-none text-texto-2 font-semibold select-none shrink-0 pointer-events-none">
          {{ simboloMoneda() }}
        </span>
      </div>

      @if (tieneError()) {
        <p [id]="idError()" role="alert" class="text-body-sm text-destructivo text-center mt-2 font-normal">
          {{ mensajeError() }}
        </p>
      }
    </div>
  `,
})
export class EntradaImporteComponent implements ControlValueAccessor {
  readonly tipo = input<'gasto' | 'ingreso'>('gasto');
  readonly etiqueta = input<string | null>(null);
  readonly simboloMoneda = input<string>('€');
  readonly idCampo = input<string>('campo-importe');
  readonly name = input<string>('importe');
  readonly autocomplete = input<string>('off');
  readonly placeholder = input<string>('0,00');
  readonly modoConsulta = input<boolean>(false);
  readonly mensajeError = input<string | null>(null);

  protected readonly valorInterno = signal<string>('');
  protected readonly deshabilitado = signal<boolean>(false);

  private onChange: (valor: string) => void = () => {};
  private onTouched: () => void = () => {};

  readonly etiquetaCalculada = computed(() => {
    const et = this.etiqueta();
    if (et) return et;
    return this.tipo() === 'ingreso' ? 'Importe del ingreso' : 'Importe del gasto';
  });

  readonly tieneError = computed(() => {
    const error = this.mensajeError();
    return typeof error === 'string' && error.trim().length > 0;
  });

  readonly idError = computed(() => {
    return this.tieneError() ? `${this.idCampo()}-error` : null;
  });

  writeValue(valor: unknown): void {
    this.valorInterno.set(valor !== null && valor !== undefined ? String(valor) : '');
  }

  registerOnChange(fn: (valor: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(estaDeshabilitado: boolean): void {
    this.deshabilitado.set(estaDeshabilitado);
  }

  protected alModificar(evento: Event): void {
    const inputElement = evento.target as HTMLInputElement;
    const nuevoValor = inputElement.value;
    this.valorInterno.set(nuevoValor);
    this.onChange(nuevoValor);
  }

  protected alPerderFoco(): void {
    this.onTouched();
  }
}
