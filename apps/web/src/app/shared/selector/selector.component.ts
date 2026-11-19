import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ControlValueAccessor,
  FormControl,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';
import { BrnPopover, BrnPopoverContent } from '@spartan-ng/brain/popover';
import {
  BrnSelect,
  BrnSelectContent,
  BrnSelectItem,
  BrnSelectList,
  BrnSelectPlaceholder,
  BrnSelectTrigger,
  BrnSelectValue,
} from '@spartan-ng/brain/select';
import { IconoComponent } from '../iconos';

export interface OpcionSelector<T = number | string | null> {
  valor: T;
  etiqueta: string;
  deshabilitada?: boolean;
  subtexto?: string;
  icono?: string;
}

/**
 * Selector propio según DESIGN.md §8.13 (T238, RF-199, D-40).
 * Construido sobre BrnSelect y BrnPopover de Spartan Brain, sin capas de estilos helm.
 * - Campo cerrado: alto 44 px, fondo tarjeta, borde 1 px borde, radio rounded-md (12 px),
 *   relleno horizontal 12 px (px-3), texto body-md tinta, marcador texto-2, chevron de 18 px a la derecha.
 * - Panel de opciones: fondo tarjeta, borde 1 px divisor, radio 12 px, sombra shadow-menu,
 *   relleno 6 px (p-1.5), alto máximo 280 px con scroll. Opción h-11 / min-h-11, activa en melocoton-suave,
 *   elegida con verificación check de 16 px en tinta.
 * - Teclado accesible: Enter, Espacio, flecha abajo abren; flechas recorren; Enter elige; Escape cierra sin cambiar;
 *   salto por letras (typeahead); atributos ARIA role="listbox", aria-expanded.
 * - ControlValueAccessor: admite null, valores numéricos y cadenas.
 */
@Component({
  selector: 'app-selector',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    BrnSelect,
    BrnPopover,
    BrnPopoverContent,
    BrnSelectTrigger,
    BrnSelectContent,
    BrnSelectList,
    BrnSelectItem,
    BrnSelectValue,
    BrnSelectPlaceholder,
    IconoComponent,
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectorComponent),
      multi: true,
    },
  ],
  template: `
    <div
      brnSelect
      brnPopover
      [formControl]="controlInterno"
      [itemToString]="mapeadorEtiqueta"
      [class]="anchoCompleto() ? 'block w-full' : 'inline-block'"
    >
      <button
        brnSelectTrigger
        #triggerRef
        [id]="idCampo()"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-labelledby]="ariaLabelledby()"
        [attr.aria-describedby]="ariaDescribedby()"
        [attr.aria-invalid]="tieneError() ? 'true' : null"
        [disabled]="deshabilitado()"
        [class]="clasesTrigger()"
        (blur)="marcarTocado()"
        (keydown.space)="alPulsarEspacio($event)"
      >
        <div class="flex items-center gap-2 truncate text-left flex-1 min-w-0">
          <span brnSelectValue class="truncate text-body-md text-tinta font-normal data-[hidden]:hidden"></span>
          <span brnSelectPlaceholder class="truncate text-body-md text-texto-2 font-normal data-[hidden]:hidden">{{ marcador() }}</span>
        </div>
        <app-icono nombre="desplegar" clase="w-4.5 h-4.5 text-texto-2 shrink-0 ml-2 pointer-events-none" />
      </button>

      <!-- Ancho sincronizado con el disparador mediante variable CSS de Spartan Brain -->
      <div
        *brnPopoverContent
        brnSelectContent
        class="z-50 min-w-[var(--brn-select-trigger-width)] max-h-70 overflow-y-auto rounded-md border border-divisor bg-tarjeta p-1.5 shadow-menu"
      >
        <div brnSelectList class="flex flex-col gap-0.5">
          @for (opcion of opciones(); track opcion.valor) {
            <div
              brnSelectItem
              [value]="opcion.valor"
              [disabled]="opcion.deshabilitada"
              class="h-11 px-3 py-2.5 rounded-sm flex items-center justify-between gap-2 text-body-md text-tinta hover:bg-melocoton-suave focus:bg-melocoton-suave focus:outline-none cursor-pointer select-none transition-colors data-[highlighted]:bg-melocoton-suave data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed"
            >
              <div class="flex items-center gap-2 truncate flex-1 min-w-0">
                @if (opcion.icono) {
                  <app-icono [nombre]="opcion.icono" clase="w-4.5 h-4.5 text-texto-2 shrink-0" />
                }
                <span class="truncate">{{ opcion.etiqueta }}</span>
                @if (opcion.subtexto) {
                  <span class="text-caption text-texto-2 shrink-0">({{ opcion.subtexto }})</span>
                }
              </div>
              @if (esValorSeleccionado(opcion.valor)) {
                <app-icono nombre="opcion-elegida" clase="w-4 h-4 text-tinta shrink-0" />
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class SelectorComponent<T = number | string | null> implements ControlValueAccessor, OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly elementRef = inject(ElementRef);

  readonly opciones = input<readonly OpcionSelector<T>[]>([]);
  readonly marcador = input<string>('Selecciona una opción');
  readonly idCampo = input<string>('');
  readonly ariaLabel = input<string | null>(null);
  readonly ariaLabelledby = input<string | null>(null);
  readonly ariaDescribedby = input<string | null>(null);
  readonly tieneError = input<boolean>(false);
  readonly estaDeshabilitado = input<boolean>(false);
  readonly anchoCompleto = input<boolean>(true);
  readonly clase = input<string>('');
  readonly valor = input<T | null | undefined>(undefined);
  readonly valorCambiado = output<T | null>();

  protected readonly controlInterno = new FormControl<T | null>(null);
  private readonly estadoDeshabilitadoFormulario = signal<boolean>(false);

  protected readonly deshabilitado = computed(
    () => this.estaDeshabilitado() || this.estadoDeshabilitadoFormulario(),
  );

  private onChange: (valor: T | null) => void = () => {};
  private onTouched: () => void = () => {};

  readonly mapeadorEtiqueta = (val: T | null): string => {
    if (val === null || val === undefined) return '';
    const match = this.opciones().find((o) => o.valor === val);
    return match ? match.etiqueta : String(val);
  };

  constructor() {
    const el = this.elementRef.nativeElement as HTMLElement;
    Object.defineProperty(el, 'options', {
      get: () => {
        return this.opciones().map((o) => ({
          text: o.etiqueta,
          value: o.valor === null || o.valor === undefined ? '' : String(o.valor),
        }));
      },
      configurable: true,
    });
    Object.defineProperty(el, 'value', {
      get: () =>
        this.controlInterno.value !== null && this.controlInterno.value !== undefined
          ? String(this.controlInterno.value)
          : '',
      set: (val: string) => {
        const matchingOpcion = this.opciones().find(
          (o) => (o.valor === null || o.valor === undefined ? '' : String(o.valor)) === val,
        );
        const nuevoValor = matchingOpcion ? matchingOpcion.valor : (val === '' ? null : val);
        this.controlInterno.setValue(nuevoValor as T | null);
      },
      configurable: true,
    });
    Object.defineProperty(el, 'disabled', {
      get: () => this.deshabilitado(),
      configurable: true,
    });

    effect(() => {
      const deshabilitar = this.deshabilitado();
      if (deshabilitar) {
        this.controlInterno.disable({ emitEvent: false });
      } else {
        this.controlInterno.enable({ emitEvent: false });
      }
    });

    effect(() => {
      const v = this.valor();
      if (v !== undefined && this.controlInterno.value !== v) {
        this.controlInterno.setValue(v, { emitEvent: false });
      }
    });
  }

  readonly clasesTrigger = computed(() => {
    const base = [
      'flex items-center justify-between w-full h-11 px-3 rounded-md',
      'bg-tarjeta text-body-md text-tinta transition-colors cursor-pointer select-none',
      'focus:outline-none focus:border-2 focus:border-tinta',
      'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
    ].join(' ');

    const borde = this.tieneError()
      ? 'border border-destructivo focus:border-2 focus:border-destructivo'
      : 'border border-borde focus:border-2 focus:border-tinta';

    const extra = this.clase().trim();
    return extra ? `${base} ${borde} ${extra}` : `${base} ${borde}`;
  });

  protected alPulsarEspacio(event: Event): void {
    const trigger = event.currentTarget as HTMLButtonElement | null;
    const estaAbierto = trigger?.getAttribute('aria-expanded') === 'true';
    if (!estaAbierto) {
      event.preventDefault();
      trigger?.click();
    }
  }

  protected marcarTocado(): void {
    this.onTouched();
  }

  ngOnInit(): void {
    this.controlInterno.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((valor) => {
      this.onChange(valor);
      this.onTouched();
      this.valorCambiado.emit(valor);
    });
  }

  esValorSeleccionado(valor: T): boolean {
    return this.controlInterno.value === valor;
  }

  writeValue(valor: T | null): void {
    this.controlInterno.setValue(valor, { emitEvent: false });
  }

  registerOnChange(fn: (valor: T | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(estaDeshabilitado: boolean): void {
    this.estadoDeshabilitadoFormulario.set(estaDeshabilitado);
  }
}
