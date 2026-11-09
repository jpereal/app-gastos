import {
  Component,
  computed,
  effect,
  forwardRef,
  input,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

import type { Categoria } from '@gastos/shared';

import type { CategoriaElemento } from '../../../core/categorias.service';
import { DENOMINACIONES_NIVELES } from '../../../shared/niveles';

/**
 * Componente de selector de categoría madre en dos pasos (T212, RF-187, RF-156, DP-66, DESIGN.md §13.6).
 *
 * 1. «Grupo padre» (opcional): solo categorías de nivel 1.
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
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CategoriaMadreSelectorComponent),
      multi: true,
    },
  ],
  template: `
    <div class="flex flex-col gap-4 w-full">
      <!-- Paso 1: Grupo padre (Nivel 1, RF-187, DESIGN.md §13.6) -->
      <div class="flex flex-col gap-1.5 text-left">
        <div class="flex items-center gap-2">
          <label
            for="selector-padre-n1"
            class="font-label-md text-label-md text-on-surface font-medium"
          >
            {{ DENOMINACIONES[1].nombre }} padre
          </label>
          <span
            class="px-2 py-0.5 rounded-full bg-surface-container-high text-on-tertiary-fixed-variant font-caption text-caption font-normal"
          >
            opcional
          </span>
        </div>
        <div
          class="relative flex items-center h-12 bg-surface-container-lowest rounded-xl shadow-sm px-4 border border-outline focus-within:border-[1.5px] focus-within:border-primary transition-all"
          [class.opacity-45]="estaDeshabilitado()"
          [class.pointer-events-none]="estaDeshabilitado()"
        >
          <select
            id="selector-padre-n1"
            [disabled]="estaDeshabilitado()"
            [value]="nivel1Seleccionado() ?? ''"
            (change)="alCambiarNivel1($event)"
            class="w-full h-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface appearance-none focus:ring-0 cursor-pointer pr-8 disabled:cursor-not-allowed"
            data-testid="select-padre-n1"
          >
            <option value="" [selected]="nivel1Seleccionado() === null">
              Ninguno (será {{ DENOMINACIONES[1].articuloIndefinido }} {{ DENOMINACIONES[1].nombre.toLowerCase() }})
            </option>
            @for (grupo of categoriasN1(); track grupo.codCategoria) {
              <option
                [value]="grupo.codCategoria"
                [selected]="grupo.codCategoria === nivel1Seleccionado()"
              >
                {{ grupo.dscCategoria }}
              </option>
            }
          </select>
          <svg
            class="w-5 h-5 stroke-current fill-none stroke-[1.75] text-tertiary pointer-events-none absolute right-3"
            viewBox="0 0 24 24"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </div>
      </div>

      <!-- Paso 2: Categoría padre (Nivel 2, RF-187, DESIGN.md §13.6) - Solo aparece si hay grupo elegido -->
      @if (nivel1Seleccionado() !== null) {
        <div class="flex flex-col gap-1.5 text-left">
          <div class="flex items-center gap-2">
            <label
              for="selector-padre-n2"
              class="font-label-md text-label-md text-on-surface font-medium"
            >
              {{ DENOMINACIONES[2].nombre }} padre
            </label>
            <span
              class="px-2 py-0.5 rounded-full bg-surface-container-high text-on-tertiary-fixed-variant font-caption text-caption font-normal"
            >
              opcional
            </span>
          </div>
          <div
            class="relative flex items-center h-12 bg-surface-container-lowest rounded-xl shadow-sm px-4 border border-outline focus-within:border-[1.5px] focus-within:border-primary transition-all"
            [class.opacity-45]="estaDeshabilitado()"
            [class.pointer-events-none]="estaDeshabilitado()"
          >
            <select
              id="selector-padre-n2"
              [disabled]="estaDeshabilitado()"
              [value]="nivel2Seleccionado() ?? ''"
              (change)="alCambiarNivel2($event)"
              class="w-full h-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface appearance-none focus:ring-0 cursor-pointer pr-8 disabled:cursor-not-allowed"
              data-testid="select-padre-n2"
            >
              <option value="" [selected]="nivel2Seleccionado() === null">
                Ninguna (será {{ DENOMINACIONES[2].articuloIndefinido }} {{ DENOMINACIONES[2].nombre.toLowerCase() }} de «{{ catSeleccionadaN1()?.dscCategoria }}»)
              </option>
              @for (cat of categoriasN2DelGrupo(); track cat.codCategoria) {
                <option
                  [value]="cat.codCategoria"
                  [selected]="cat.codCategoria === nivel2Seleccionado()"
                >
                  {{ cat.dscCategoria }}
                </option>
              }
            </select>
            <svg
              class="w-5 h-5 stroke-current fill-none stroke-[1.75] text-tertiary pointer-events-none absolute right-3"
              viewBox="0 0 24 24"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </div>
        </div>
      }

      <!-- Texto de ayuda dinámico según la elección (DESIGN.md §13.6) -->
      <p class="font-body-sm text-body-sm text-tertiary text-left" data-testid="texto-ayuda-madre">
        {{ textoAyuda() }}
      </p>
    </div>
  `,
})
export class CategoriaMadreSelectorComponent implements ControlValueAccessor {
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
    // Si la rama que se crea o mueve tiene altura >= 2 (tiene nietas), ningún nivel 1 puede ser madre
    // porque dejaría la rama en nivel 4 (madre.nivel 1 + 1 + 2 = 4 > 3, RF-156, RN-019)
    if (this.alturaRama() >= 2) return [];

    const filtroAdicional = this.permiteCategoria();

    return this.categorias().filter((c) => {
      if (c.nivel !== 1) return false;
      if (filtroAdicional && !filtroAdicional(c)) return false;
      return true;
    });
  });

  /** Instancia de la categoría del nivel 1 seleccionado. */
  readonly catSeleccionadaN1 = computed<(CategoriaElemento | Categoria) | null>(() => {
    const cod = this.nivel1Seleccionado();
    if (!cod) return null;
    return this.categorias().find((c) => c.codCategoria === cod) ?? null;
  });

  /**
   * Categorías de nivel 2 del nivel 1 seleccionado que admiten la rama (DESIGN.md §13.6).
   * Si la rama que se crea o mueve no cabría (alturaRama > 0), se excluyen todas las N2.
   */
  readonly categoriasN2DelGrupo = computed<readonly (CategoriaElemento | Categoria)[]>(() => {
    const codN1 = this.nivel1Seleccionado();
    if (!codN1) return [];

    // Si la rama resultante superaría el nivel 3 (madre.nivel 2 + 1 + alturaRama > 3), ninguna N2 admite la rama
    if (this.alturaRama() > 0) return [];

    const filtroAdicional = this.permiteCategoria();

    return this.categorias().filter((cat) => {
      if (cat.nivel !== 2 || cat.codPadre !== codN1) return false;
      if (filtroAdicional && !filtroAdicional(cat)) return false;
      return true;
    });
  });

  /** Instancia de la categoría de nivel 2 seleccionada. */
  readonly catSeleccionadaN2 = computed<(CategoriaElemento | Categoria) | null>(() => {
    const cod = this.nivel2Seleccionado();
    if (!cod) return null;
    return this.categorias().find((c) => c.codCategoria === cod) ?? null;
  });

  /** Texto de ayuda según la elección actual y el modo (DESIGN.md §13.6). */
  readonly textoAyuda = computed<string>(() => {
    const esMover = this.modo() === 'mover';
    const prefijo = esMover ? 'La categoría pasará a ser' : 'La nueva categoría será';
    const grupo = this.catSeleccionadaN1();
    const cat = this.catSeleccionadaN2();
    const n1 = this.DENOMINACIONES[1];
    const n2 = this.DENOMINACIONES[2];
    const n3 = this.DENOMINACIONES[3];

    if (!grupo) {
      return `${prefijo} ${n1.articuloIndefinido} ${n1.nombre.toLowerCase()}.`;
    }

    if (!cat) {
      return `${prefijo} ${n2.articuloIndefinido} ${n2.nombre.toLowerCase()} dentro de «${grupo.dscCategoria}».`;
    }

    return `${prefijo} ${n3.articuloIndefinido} ${n3.nombre.toLowerCase()} dentro de «${grupo.dscCategoria} › ${cat.dscCategoria}».`;
  });

  alCambiarNivel1(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const valor = target.value ? Number(target.value) : null;
    this.nivel1Seleccionado.set(valor);
    this.nivel2Seleccionado.set(null); // cambiar o quitar nivel 1 vacía el segundo selector
    this.valorControl.set(valor);
    this.notificarCambio(valor);
  }

  alCambiarNivel2(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const valor = target.value ? Number(target.value) : null;
    this.nivel2Seleccionado.set(valor);
    // Si se deselecciona la categoría N2, el codPadre efectivo es el nivel 1 seleccionado
    const codEmitido = valor !== null ? valor : this.nivel1Seleccionado();
    this.valorControl.set(codEmitido);
    this.notificarCambio(codEmitido);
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
