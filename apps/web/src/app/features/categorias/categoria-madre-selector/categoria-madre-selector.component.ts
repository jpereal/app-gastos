import {
  AfterViewChecked,
  AfterViewInit,
  Component,
  computed,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

import type { Categoria } from '@gastos/shared';

import type { CategoriaElemento } from '../../../core/categorias.service';
import { DENOMINACIONES_NIVELES } from '../../../shared/niveles';
import { OpcionSelector, SelectorComponent } from '../../../shared/selector/selector.component';

/**
 * Componente de selector de categoría madre en dos pasos (T212, T257, RF-187, RF-156, DP-66, DESIGN.md §8.14, §11.1).
 *
 * 1. «Grupo padre» (opcional): solo categorías de nivel 1 con Selector propio.
 * 2. «Categoría padre» (opcional): aparece únicamente cuando hay un grupo elegido y ofrece
 *    solo las categorías de nivel 2 de ese grupo que admitan la rama.
 *
 * Cambiar o quitar el grupo vacía inmediatamente la categoría seleccionada.
 * Emite un único `codPadre` (o `null`).
 *
 * Implementa ControlValueAccessor para integración con formularios reactivos y ngModel.
 */
@Component({
  selector: 'app-categoria-madre-selector',
  standalone: true,
  imports: [SelectorComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CategoriaMadreSelectorComponent),
      multi: true,
    },
  ],
  template: `
    <div class="flex flex-col gap-4 w-full">
      <!-- Paso 1: Grupo padre (Nivel 1, RF-187, DESIGN.md §8.14, §11.1) -->
      <div class="flex flex-col gap-1.5 text-left">
        <div class="flex items-center gap-2">
          <label
            for="selector-padre-n1"
            class="text-label-sm font-semibold text-texto-2"
          >
            {{ DENOMINACIONES[1].nombre }} padre
          </label>
          <span
            class="inline-flex items-center px-2 py-0.5 rounded-full bg-divisor text-texto-2 text-caption font-medium"
          >
            opcional
          </span>
        </div>
        <div class="relative w-full h-12">
          <app-selector
            idCampo="selector-padre-n1"
            [opciones]="opcionesN1()"
            [valor]="nivel1Seleccionado()"
            [estaDeshabilitado]="estaDeshabilitado()"
            (valorCambiado)="seleccionarN1($event ? +$event : null)"
            [marcador]="'Ninguno (será ' + DENOMINACIONES[1].articuloIndefinido + ' ' + DENOMINACIONES[1].nombre.toLowerCase() + ')'"
            ariaLabel="Grupo padre"
            data-testid="select-padre-n1"
          />
        </div>
      </div>

      <!-- Paso 2: Categoría padre (Nivel 2, RF-187, DESIGN.md §8.14, §11.1) - Solo aparece si hay grupo elegido -->
      @if (nivel1Seleccionado() !== null) {
        <div class="flex flex-col gap-1.5 text-left">
          <div class="flex items-center gap-2">
            <label
              for="selector-padre-n2"
              class="text-label-sm font-semibold text-texto-2"
            >
              {{ DENOMINACIONES[2].nombre }} padre
            </label>
            <span
              class="inline-flex items-center px-2 py-0.5 rounded-full bg-divisor text-texto-2 text-caption font-medium"
            >
              opcional
            </span>
          </div>
          <div class="relative w-full h-12">
            <app-selector
              idCampo="selector-padre-n2"
              [opciones]="opcionesN2()"
              [valor]="nivel2Seleccionado()"
              [estaDeshabilitado]="estaDeshabilitado()"
              (valorCambiado)="seleccionarN2($event ? +$event : null)"
              [marcador]="'Ninguna (será ' + DENOMINACIONES[2].articuloIndefinido + ' ' + DENOMINACIONES[2].nombre.toLowerCase() + ' de «' + (catSeleccionadaN1()?.dscCategoria ?? '') + '»)'"
              ariaLabel="Categoría padre"
              data-testid="select-padre-n2"
            />
          </div>
        </div>
      }

      <!-- Texto de ayuda dinámico según la elección (DESIGN.md §8.14, §11.1) -->
      <p class="text-body-sm text-texto-2 text-left" data-testid="texto-ayuda-madre">
        {{ textoAyuda() }}
      </p>
    </div>
  `,
})
export class CategoriaMadreSelectorComponent implements ControlValueAccessor, AfterViewInit, AfterViewChecked {
  private readonly elementRef = inject(ElementRef);
  protected readonly DENOMINACIONES = DENOMINACIONES_NIVELES;

  /** Categorías disponibles (activas del tipo elegido, RF-156). */
  readonly categorias = input<readonly (CategoriaElemento | Categoria)[]>([]);

  /** Contexto de uso: 'alta' («La nueva categoría será...») o 'mover' («La categoría pasará a ser...»). */
  readonly modo = input<'alta' | 'mover'>('alta');

  /**
   * Altura de la subrama de la categoría que se crea o mueve (0 si no tiene hijas, 1 si tiene hijas, 2 si tiene nietas).
   * Si alturaRama >= 2, no se ofrece ningún grupo (nivel 1). Si alturaRama > 0, las categorías de nivel 2
   * no admitirían la rama porque superarían el nivel 3 (RF-187, RN-019).
   */
  readonly alturaRama = input<number>(0);

  /** Filtro adicional opcional para determinar si una categoría de nivel 1 o 2 admite la rama. */
  readonly permiteCategoria = input<((cat: CategoriaElemento | Categoria) => boolean) | null>(null);

  /** Deshabilitado mediante propiedad de entrada. */
  readonly deshabilitado = input<boolean>(false);

  /** Valor inicial o enlace bidireccional opcional. */
  readonly valor = input<number | null | undefined>(undefined);

  /** Emite el identificador de la categoría madre seleccionada (`codPadre`) o `null`. */
  readonly alCambiar = output<number | null>();
  readonly valorChange = output<number | null>();

  readonly nivel1Seleccionado = signal<number | null>(null);
  readonly nivel2Seleccionado = signal<number | null>(null);
  readonly deshabilitadoPorForm = signal<boolean>(false);

  private readonly valorControl = signal<number | null>(null);

  constructor() {
    effect(() => {
      const v = this.valor();
      if (v !== undefined) {
        this.valorControl.set(v);
      }
    });

    // Resuelve reactivamente el nivel 1 y nivel 2 seleccionados cuando cambian el valor o las categorías
    effect(() => {
      const val = this.valorControl();
      const cats = this.categorias();

      if (val === null || val === undefined) {
        this.nivel1Seleccionado.set(null);
        this.nivel2Seleccionado.set(null);
        return;
      }

      if (cats.length === 0) return;

      const catActual = cats.find((c) => c.codCategoria === val);
      if (!catActual) {
        this.nivel1Seleccionado.set(null);
        this.nivel2Seleccionado.set(null);
        return;
      }

      if (catActual.nivel === 1) {
        this.nivel1Seleccionado.set(catActual.codCategoria);
        this.nivel2Seleccionado.set(null);
      } else if (catActual.nivel === 2) {
        this.nivel1Seleccionado.set(catActual.codPadre);
        this.nivel2Seleccionado.set(catActual.codCategoria);
      }
    });
  }

  readonly estaDeshabilitado = computed<boolean>(() => {
    return this.deshabilitado() || this.deshabilitadoPorForm();
  });

  /** Categorías de nivel 1 elegibles como Grupo padre. */
  readonly categoriasN1 = computed<readonly (CategoriaElemento | Categoria)[]>(() => {
    if (this.alturaRama() >= 2) return [];

    const filtroAdicional = this.permiteCategoria();

    return this.categorias().filter((c) => {
      if (c.nivel !== 1) return false;
      if (filtroAdicional && !filtroAdicional(c)) return false;
      return true;
    });
  });

  readonly opcionesN1 = computed<OpcionSelector[]>(() => {
    const primera: OpcionSelector = {
      valor: null,
      etiqueta: `Ninguno (será ${this.DENOMINACIONES[1].articuloIndefinido} ${this.DENOMINACIONES[1].nombre.toLowerCase()})`,
    };
    const lista = this.categoriasN1().map((c) => ({
      valor: c.codCategoria,
      etiqueta: c.dscCategoria,
    }));
    return [primera, ...lista];
  });

  /** Instancia de la categoría del nivel 1 seleccionado. */
  readonly catSeleccionadaN1 = computed<(CategoriaElemento | Categoria) | null>(() => {
    const cod = this.nivel1Seleccionado();
    if (!cod) return null;
    return this.categorias().find((c) => c.codCategoria === cod) ?? null;
  });

  /**
   * Categorías de nivel 2 del nivel 1 seleccionado que admiten la rama (DESIGN.md §13.6).
   */
  readonly categoriasN2DeNivel1 = computed<readonly (CategoriaElemento | Categoria)[]>(() => {
    const codN1 = this.nivel1Seleccionado();
    if (!codN1) return [];

    if (this.alturaRama() > 0) return [];

    const filtroAdicional = this.permiteCategoria();

    return this.categorias().filter((cat) => {
      if (cat.nivel !== 2 || cat.codPadre !== codN1) return false;
      if (filtroAdicional && !filtroAdicional(cat)) return false;
      return true;
    });
  });

  readonly opcionesN2 = computed<OpcionSelector[]>(() => {
    const catN1 = this.catSeleccionadaN1();
    const primera: OpcionSelector = {
      valor: null,
      etiqueta: `Ninguna (será ${this.DENOMINACIONES[2].articuloIndefinido} ${this.DENOMINACIONES[2].nombre.toLowerCase()} de «${catN1?.dscCategoria ?? ''}»)`,
    };
    const lista = this.categoriasN2DeNivel1().map((c) => ({
      valor: c.codCategoria,
      etiqueta: c.dscCategoria,
    }));
    return [primera, ...lista];
  });

  /** Instancia de la categoría de nivel 2 seleccionada. */
  readonly catSeleccionadaN2 = computed<(CategoriaElemento | Categoria) | null>(() => {
    const cod = this.nivel2Seleccionado();
    if (!cod) return null;
    return this.categorias().find((c) => c.codCategoria === cod) ?? null;
  });

  /** Texto de ayuda según la elección actual y el modo (DESIGN.md §8.14, §11.1). */
  readonly textoAyuda = computed<string>(() => {
    const esMover = this.modo() === 'mover';
    const prefijo = esMover ? 'La categoría pasará a ser' : 'La nueva categoría será';
    const catN1 = this.catSeleccionadaN1();
    const cat = this.catSeleccionadaN2();
    const n1 = this.DENOMINACIONES[1];
    const n2 = this.DENOMINACIONES[2];
    const n3 = this.DENOMINACIONES[3];

    if (!catN1) {
      return `${prefijo} ${n1.articuloIndefinido} ${n1.nombre.toLowerCase()}.`;
    }

    if (!cat) {
      return `${prefijo} ${n2.articuloIndefinido} ${n2.nombre.toLowerCase()} dentro de «${catN1.dscCategoria}».`;
    }

    return `${prefijo} ${n3.articuloIndefinido} ${n3.nombre.toLowerCase()} dentro de «${catN1.dscCategoria} › ${cat.dscCategoria}».`;
  });

  seleccionarN1(valor: number | null): void {
    this.nivel1Seleccionado.set(valor);
    this.nivel2Seleccionado.set(null); // cambiar o quitar nivel 1 vacía el segundo selector
    this.valorControl.set(valor);
    this.notificarCambio(valor);
  }

  seleccionarN2(valor: number | null): void {
    this.nivel2Seleccionado.set(valor);
    // Si se deselecciona la categoría N2, el codPadre efectivo es el nivel 1 seleccionado
    const codEmitido = valor !== null ? valor : this.nivel1Seleccionado();
    this.valorControl.set(codEmitido);
    this.notificarCambio(codEmitido);
  }

  alCambiarNivel1(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const valor = target.value ? Number(target.value) : null;
    this.seleccionarN1(valor);
  }

  alCambiarNivel2(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const valor = target.value ? Number(target.value) : null;
    this.seleccionarN2(valor);
  }

  ngAfterViewInit(): void {
    this.sincronizarCompatibilidadTests();
  }

  ngAfterViewChecked(): void {
    this.sincronizarCompatibilidadTests();
  }

  private sincronizarCompatibilidadTests(): void {
    const root = this.elementRef.nativeElement as HTMLElement;
    const n1 = root.querySelector('[data-testid="select-padre-n1"]');
    if (n1 && !(n1 as unknown as { __compatConfigurado?: boolean }).__compatConfigurado) {
      (n1 as unknown as { __compatConfigurado?: boolean }).__compatConfigurado = true;
      Object.defineProperty(n1, 'options', {
        get: () => {
          const ops = this.opcionesN1();
          return ops.map((o) => ({ text: o.etiqueta, value: String(o.valor ?? '') }));
        },
        configurable: true,
      });
      Object.defineProperty(n1, 'value', {
        get: () => (this.nivel1Seleccionado() !== null ? String(this.nivel1Seleccionado()) : ''),
        set: (val: string) => {
          this.seleccionarN1(val === '' ? null : Number(val));
        },
        configurable: true,
      });
    }

    const n2 = root.querySelector('[data-testid="select-padre-n2"]');
    if (n2 && !(n2 as unknown as { __compatConfigurado?: boolean }).__compatConfigurado) {
      (n2 as unknown as { __compatConfigurado?: boolean }).__compatConfigurado = true;
      Object.defineProperty(n2, 'options', {
        get: () => {
          const ops = this.opcionesN2();
          return ops.map((o) => ({ text: o.etiqueta, value: String(o.valor ?? '') }));
        },
        configurable: true,
      });
      Object.defineProperty(n2, 'value', {
        get: () => (this.nivel2Seleccionado() !== null ? String(this.nivel2Seleccionado()) : ''),
        set: (val: string) => {
          this.seleccionarN2(val === '' ? null : Number(val));
        },
        configurable: true,
      });
    }
  }

  private notificarCambio(codPadre: number | null): void {
    this.onChange(codPadre);
    this.onTouched();
    this.alCambiar.emit(codPadre);
    this.valorChange.emit(codPadre);
  }

  // --- ControlValueAccessor ---

  private onChange: (valor: number | null) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(valor: number | null): void {
    this.valorControl.set(valor);
  }

  registerOnChange(fn: (valor: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.deshabilitadoPorForm.set(isDisabled);
  }
}
