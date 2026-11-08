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
            for="selector-grupo-padre"
            class="font-label-md text-label-md text-on-surface font-medium"
          >
            Grupo padre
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
            id="selector-grupo-padre"
            [disabled]="estaDeshabilitado()"
            [value]="grupoSeleccionado() ?? ''"
            (change)="alCambiarGrupo($event)"
            class="w-full h-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface appearance-none focus:ring-0 cursor-pointer pr-8 disabled:cursor-not-allowed"
            data-testid="select-grupo-padre"
          >
            <option value="" [selected]="grupoSeleccionado() === null">
              Ninguno (será un grupo)
            </option>
            @for (grupo of categoriasN1(); track grupo.codCategoria) {
              <option
                [value]="grupo.codCategoria"
                [selected]="grupo.codCategoria === grupoSeleccionado()"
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
      @if (grupoSeleccionado() !== null) {
        <div class="flex flex-col gap-1.5 text-left">
          <div class="flex items-center gap-2">
            <label
              for="selector-categoria-padre"
              class="font-label-md text-label-md text-on-surface font-medium"
            >
              Categoría padre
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
              id="selector-categoria-padre"
              [disabled]="estaDeshabilitado()"
              [value]="categoriaSeleccionada() ?? ''"
              (change)="alCambiarCategoria($event)"
              class="w-full h-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface appearance-none focus:ring-0 cursor-pointer pr-8 disabled:cursor-not-allowed"
              data-testid="select-categoria-padre"
            >
              <option value="" [selected]="categoriaSeleccionada() === null">
                Ninguna (será una categoría de «{{ catGrupoSeleccionado()?.dscCategoria }}»)
              </option>
              @for (cat of categoriasN2DelGrupo(); track cat.codCategoria) {
                <option
                  [value]="cat.codCategoria"
                  [selected]="cat.codCategoria === categoriaSeleccionada()"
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
  /** Categorías disponibles (activas del tipo elegido, RF-156). */
  readonly categorias = input<readonly (CategoriaElemento | Categoria)[]>([]);

  /** Contexto de uso: 'alta' («La nueva categoría será...») o 'mover' («La categoría pasará a ser...»). */
  readonly modo = input<'alta' | 'mover'>('alta');

  /**
   * Altura de la subrama de la categoría que se crea o mueve (0 si no tiene hijas, 1 si tiene hijas, 2 si tiene nietas).
   * Si altura > 0, las categorías de nivel 2 no admitirían la rama porque superarían el nivel 3 (RF-187, RN-019).
   */
  readonly alturaRama = input<number>(0);

  /** Filtro adicional opcional para determinar si una categoría de nivel 2 admite la rama. */
  readonly permiteCategoria = input<((cat: CategoriaElemento | Categoria) => boolean) | null>(null);

  /** Deshabilitado mediante propiedad de entrada. */
  readonly deshabilitado = input<boolean>(false);

  /** Valor inicial o enlace bidireccional opcional. */
  readonly valor = input<number | null | undefined>(undefined);

  /** Emite el identificador de la categoría madre seleccionada (`codPadre`) o `null`. */
  readonly alCambiar = output<number | null>();
  readonly valorChange = output<number | null>();

  readonly grupoSeleccionado = signal<number | null>(null);
  readonly categoriaSeleccionada = signal<number | null>(null);
  readonly deshabilitadoPorForm = signal<boolean>(false);

  private readonly valorControl = signal<number | null>(null);

  constructor() {
    effect(() => {
      const v = this.valor();
      if (v !== undefined) {
        this.valorControl.set(v);
      }
    });

    // Resuelve reactivamente el grupo y categoría seleccionados cuando cambian el valor o las categorías
    effect(() => {
      const val = this.valorControl();
      const cats = this.categorias();

      if (val === null || val === undefined) {
        this.grupoSeleccionado.set(null);
        this.categoriaSeleccionada.set(null);
        return;
      }

      if (cats.length === 0) return;

      const catActual = cats.find((c) => c.codCategoria === val);
      if (!catActual) {
        this.grupoSeleccionado.set(null);
        this.categoriaSeleccionada.set(null);
        return;
      }

      if (catActual.nivel === 1) {
        this.grupoSeleccionado.set(catActual.codCategoria);
        this.categoriaSeleccionada.set(null);
      } else if (catActual.nivel === 2) {
        this.grupoSeleccionado.set(catActual.codPadre);
        this.categoriaSeleccionada.set(catActual.codCategoria);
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

  /** Instancia de la categoría del grupo seleccionado. */
  readonly catGrupoSeleccionado = computed<(CategoriaElemento | Categoria) | null>(() => {
    const cod = this.grupoSeleccionado();
    if (!cod) return null;
    return this.categorias().find((c) => c.codCategoria === cod) ?? null;
  });

  /**
   * Categorías de nivel 2 del grupo seleccionado que admiten la rama (DESIGN.md §13.6).
   * Si la rama que se crea o mueve no cabría (alturaRama > 0), se excluyen todas las N2.
   */
  readonly categoriasN2DelGrupo = computed<readonly (CategoriaElemento | Categoria)[]>(() => {
    const codGrupo = this.grupoSeleccionado();
    if (!codGrupo) return [];

    // Si la rama resultante superaría el nivel 3 (madre.nivel 2 + 1 + alturaRama > 3), ninguna N2 admite la rama
    if (this.alturaRama() > 0) return [];

    const filtroAdicional = this.permiteCategoria();

    return this.categorias().filter((cat) => {
      if (cat.nivel !== 2 || cat.codPadre !== codGrupo) return false;
      if (filtroAdicional && !filtroAdicional(cat)) return false;
      return true;
    });
  });

  /** Instancia de la categoría de nivel 2 seleccionada. */
  readonly catCategoriaSeleccionada = computed<(CategoriaElemento | Categoria) | null>(() => {
    const cod = this.categoriaSeleccionada();
    if (!cod) return null;
    return this.categorias().find((c) => c.codCategoria === cod) ?? null;
  });

  /** Texto de ayuda según la elección actual y el modo (DESIGN.md §13.6). */
  readonly textoAyuda = computed<string>(() => {
    const esMover = this.modo() === 'mover';
    const prefijo = esMover ? 'La categoría pasará a ser' : 'La nueva categoría será';
    const grupo = this.catGrupoSeleccionado();
    const cat = this.catCategoriaSeleccionada();

    if (!grupo) {
      return `${prefijo} un grupo.`;
    }

    if (!cat) {
      return `${prefijo} una categoría dentro de «${grupo.dscCategoria}».`;
    }

    return `${prefijo} una subcategoría dentro de «${grupo.dscCategoria} › ${cat.dscCategoria}».`;
  });

  alCambiarGrupo(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const valor = target.value ? Number(target.value) : null;
    this.grupoSeleccionado.set(valor);
    this.categoriaSeleccionada.set(null); // cambiar o quitar grupo vacía el segundo selector
    this.valorControl.set(valor);
    this.notificarCambio(valor);
  }

  alCambiarCategoria(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const valor = target.value ? Number(target.value) : null;
    this.categoriaSeleccionada.set(valor);
    // Si se deselecciona la categoría N2, el codPadre efectivo es el grupo seleccionado
    const codEmitido = valor !== null ? valor : this.grupoSeleccionado();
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
