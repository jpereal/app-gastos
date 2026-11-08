import {
  Component,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

import type { Categoria, TipoMovimiento } from '@gastos/shared';

import { CatalogosService } from '../../../core/catalogos.service';
import { CategoriasService } from '../../../core/categorias.service';
import {
  filtrarCategoriasPorPadre,
  obtenerIcono,
} from '../../../shared/iconos';
import { DENOMINACIONES_NIVELES } from '../../../shared/niveles';

/**
 * Componente de selectores de categoría en cascada (T073, T143, RF-071, RF-072, RF-073, RF-081).
 * Resuelve la jerarquía de tres niveles enteramente en memoria sobre el catálogo precargado (RF-072).
 * Nivel 1 es obligatorio, niveles 2 y 3 son opcionales (RF-071).
 * Modificar un nivel descarta inmediatamente las selecciones de los niveles inferiores (RF-073).
 * Filtra las categorías por el tipo del movimiento fijado (RF-071, RF-081).
 * Implementa ControlValueAccessor para integración directa con formularios reactivos clásicos.
 */
@Component({
  selector: 'app-categoria-selector',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CategoriaSelectorComponent),
      multi: true,
    },
  ],
  template: `
    <div class="flex flex-col gap-4 w-full">
      <!-- Selector Nivel 1: Grupo (Obligatorio, RF-071, RN-023) -->
      <div class="flex flex-col gap-1.5">
        <div class="flex items-center gap-2">
          <label
            for="cat-nivel-1"
            class="font-label-md text-label-md text-on-surface font-medium"
          >
            {{ DENOMINACIONES[1].nombre }}
          </label>
          @if (esDesactivada(catSeleccionadaN1())) {
            <span
              class="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container text-on-tertiary-fixed-variant font-caption text-caption font-medium shrink-0"
              data-testid="pildora-desactivada"
            >
              Desactivada
            </span>
          }
        </div>
        <div
          class="relative flex items-center h-12 bg-surface-container-lowest rounded-xl shadow-sm px-4 border border-outline focus-within:border-[1.5px] focus-within:border-primary transition-all"
          [class.opacity-45]="estaDeshabilitado()"
          [class.pointer-events-none]="estaDeshabilitado()"
        >
          <!-- Icono representativo de la categoría seleccionada (DESIGN.md §8, §10, §12.3) -->
          <div
            class="w-7 h-7 rounded-full flex items-center justify-center mr-3 shrink-0 bg-surface-container text-tertiary"
            aria-hidden="true"
          >
            <svg
              class="w-4 h-4 stroke-current fill-none stroke-[1.75]"
              viewBox="0 0 24 24"
              stroke-linecap="round"
              stroke-linejoin="round"
              [innerHTML]="sanitizarSvg(codIconoN1())"
            ></svg>
          </div>

          <select
            id="cat-nivel-1"
            [disabled]="estaDeshabilitado()"
            [value]="codN1() ?? ''"
            (change)="alCambiarNivel1($event)"
            class="w-full h-full bg-transparent border-none outline-none font-body-md text-body-md appearance-none focus:ring-0 cursor-pointer pr-8 disabled:cursor-not-allowed"
            [class.text-tertiary]="esDesactivada(catSeleccionadaN1())"
            [class.text-on-surface]="!esDesactivada(catSeleccionadaN1())"
            data-testid="select-categoria-n1"
          >
            <option value="" [selected]="codN1() === null">Selecciona un {{ DENOMINACIONES[1].nombre.toLowerCase() }}</option>
            @for (cat of categoriasN1(); track cat.codCategoria) {
              <option
                [value]="cat.codCategoria"
                [selected]="cat.codCategoria === codN1()"
                [disabled]="esDesactivada(cat)"
              >
                {{ cat.dscCategoria }}{{ esDesactivada(cat) ? ' (Desactivada)' : '' }}
              </option>
            }
          </select>

          <!-- Chevron decorativo -->
          <svg
            class="w-5 h-5 stroke-current fill-none stroke-[1.75] text-tertiary pointer-events-none absolute right-3"
            viewBox="0 0 24 24"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </div>
      </div>

      <!-- Selector Nivel 2: Categoría (Opcional, habilitada con N1, RF-071, RF-072, RN-023) -->
      @if (!soloConsulta() || codN2()) {
        <div class="flex flex-col gap-1.5">
          <div class="flex items-center gap-2">
            <label
              for="cat-nivel-2"
              class="font-label-md text-label-md text-on-surface font-medium"
            >
              {{ DENOMINACIONES[2].nombre }}
            </label>
            @if (!soloConsulta()) {
              <span
                class="px-2 py-0.5 rounded-full bg-surface-container-high text-on-tertiary-fixed-variant font-caption text-caption font-normal"
              >
                opcional
              </span>
            }
            @if (esDesactivada(catSeleccionadaN2())) {
              <span
                class="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container text-on-tertiary-fixed-variant font-caption text-caption font-medium shrink-0"
                data-testid="pildora-desactivada"
              >
                Desactivada
              </span>
            }
          </div>
          <div
            class="relative flex items-center h-12 bg-surface-container-lowest rounded-xl shadow-sm px-4 border border-outline focus-within:border-[1.5px] focus-within:border-primary transition-all"
            [class.opacity-45]="estaDeshabilitado() || !codN1() || categoriasN2().length === 0"
            [class.pointer-events-none]="estaDeshabilitado() || !codN1() || categoriasN2().length === 0"
          >
            <select
              id="cat-nivel-2"
              [disabled]="estaDeshabilitado() || !codN1() || categoriasN2().length === 0"
              [value]="codN2() ?? ''"
              (change)="alCambiarNivel2($event)"
              class="w-full h-full bg-transparent border-none outline-none font-body-md text-body-md appearance-none focus:ring-0 cursor-pointer pr-8 disabled:cursor-not-allowed"
              [class.text-tertiary]="esDesactivada(catSeleccionadaN2())"
              [class.text-on-surface]="!esDesactivada(catSeleccionadaN2())"
              data-testid="select-categoria-n2"
            >
              <option value="" [selected]="codN2() === null">
                {{ categoriasN2().length === 0 && codN1() ? ('Sin ' + DENOMINACIONES[2].plural.toLowerCase()) : ('Selecciona una ' + DENOMINACIONES[2].nombre.toLowerCase() + ' (opcional)') }}
              </option>
              @for (cat of categoriasN2(); track cat.codCategoria) {
                <option
                  [value]="cat.codCategoria"
                  [selected]="cat.codCategoria === codN2()"
                  [disabled]="esDesactivada(cat)"
                >
                  {{ cat.dscCategoria }}{{ esDesactivada(cat) ? ' (Desactivada)' : '' }}
                </option>
              }
            </select>

            <svg
              class="w-5 h-5 stroke-current fill-none stroke-[1.75] text-tertiary pointer-events-none absolute right-3"
              viewBox="0 0 24 24"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </div>
        </div>
      }

      <!-- Selector Nivel 3: Subcategoría (Opcional, habilitada con N2, RF-071, RF-072, RN-023) -->
      @if (!soloConsulta() || codN3()) {
        <div class="flex flex-col gap-1.5">
          <div class="flex items-center gap-2">
            <label
              for="cat-nivel-3"
              class="font-label-md text-label-md text-on-surface font-medium"
            >
              {{ DENOMINACIONES[3].nombre }}
            </label>
            @if (!soloConsulta()) {
              <span
                class="px-2 py-0.5 rounded-full bg-surface-container-high text-on-tertiary-fixed-variant font-caption text-caption font-normal"
              >
                opcional
              </span>
            }
            @if (esDesactivada(catSeleccionadaN3())) {
              <span
                class="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container text-on-tertiary-fixed-variant font-caption text-caption font-medium shrink-0"
                data-testid="pildora-desactivada"
              >
                Desactivada
              </span>
            }
          </div>
          <div
            class="relative flex items-center h-12 bg-surface-container-lowest rounded-xl shadow-sm px-4 border border-outline focus-within:border-[1.5px] focus-within:border-primary transition-all"
            [class.opacity-45]="estaDeshabilitado() || !codN2() || categoriasN3().length === 0"
            [class.pointer-events-none]="estaDeshabilitado() || !codN2() || categoriasN3().length === 0"
          >
            <select
              id="cat-nivel-3"
              [disabled]="estaDeshabilitado() || !codN2() || categoriasN3().length === 0"
              [value]="codN3() ?? ''"
              (change)="alCambiarNivel3($event)"
              class="w-full h-full bg-transparent border-none outline-none font-body-md text-body-md appearance-none focus:ring-0 cursor-pointer pr-8 disabled:cursor-not-allowed"
              [class.text-tertiary]="esDesactivada(catSeleccionadaN3())"
              [class.text-on-surface]="!esDesactivada(catSeleccionadaN3())"
              data-testid="select-categoria-n3"
            >
              <option value="" [selected]="codN3() === null">
                {{ categoriasN3().length === 0 && codN2() ? ('Sin ' + DENOMINACIONES[3].plural.toLowerCase()) : ('Selecciona una ' + DENOMINACIONES[3].nombre.toLowerCase() + ' (opcional)') }}
              </option>
              @for (cat of categoriasN3(); track cat.codCategoria) {
                <option
                  [value]="cat.codCategoria"
                  [selected]="cat.codCategoria === codN3()"
                  [disabled]="esDesactivada(cat)"
                >
                  {{ cat.dscCategoria }}{{ esDesactivada(cat) ? ' (Desactivada)' : '' }}
                </option>
              }
            </select>

            <svg
              class="w-5 h-5 stroke-current fill-none stroke-[1.75] text-tertiary pointer-events-none absolute right-3"
              viewBox="0 0 24 24"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </div>
        </div>
      }
    </div>
  `,
})
export class CategoriaSelectorComponent implements ControlValueAccessor, OnInit {
  readonly DENOMINACIONES = DENOMINACIONES_NIVELES;
  private readonly categoriasService = inject(CategoriasService, { optional: true });
  private readonly catalogosService = inject(CatalogosService, { optional: true });
  private readonly sanitizer = inject(DomSanitizer);

  readonly estaDeshabilitadoPorEntrada = input<boolean>(false, { alias: 'deshabilitado' });
  /** Vista de detalle (BU-003): sin etiquetas «opcional» y solo los niveles con dato guardado. */
  readonly soloConsulta = input<boolean>(false);
  readonly alSeleccionar = output<number | null>();
  readonly tipo = input<TipoMovimiento>('gasto');
  /** Indica si la categoría asignada al movimiento está activa o desactivada (RF-099). */
  readonly activa = input<boolean | null>(null);

  readonly codN1 = signal<number | null>(null);
  readonly codN2 = signal<number | null>(null);
  readonly codN3 = signal<number | null>(null);
  readonly estaDeshabilitadoPorForm = signal<boolean>(false);

  /** Valor original del control, necesario para conservar la categoría desactivada asignada. */
  private readonly valorControl = signal<number | null>(null);
  private readonly valorAResolver = signal<number | null>(null);

  constructor() {
    effect(() => {
      const valor = this.valorAResolver();
      const todas = this.todasLasCategorias();
      if (!valor) {
        return;
      }
      this.resolverJerarquia(valor, todas);
    });
  }

  ngOnInit(): void {
    void this.categoriasService?.cargarPropias?.();
    void this.categoriasService?.cargarSistema?.();
  }

  readonly estaDeshabilitado = computed(
    () => this.estaDeshabilitadoPorEntrada() || this.estaDeshabilitadoPorForm(),
  );

  /** Categorías activas disponibles para alta/edición (sistema + propias activas, RF-071, RF-170, RF-175). */
  private readonly categoriasDisponibles = computed<readonly Categoria[]>(() => {
    if (this.categoriasService) {
      return this.tipo() === 'ingreso'
        ? this.categoriasService.categoriasAltaEdicionIngresos()
        : this.categoriasService.categoriasAltaEdicionGastos();
    }
    return this.catalogosService?.categorias() ?? [];
  });

  /** Todas las categorías (para resolución de jerarquía en writeValue). */
  private readonly todasLasCategorias = computed<readonly Categoria[]>(() => {
    if (this.categoriasService) {
      return this.categoriasService.todas();
    }
    return this.catalogosService?.categorias() ?? [];
  });

  // Categorías de primer nivel (nivel === 1, codPadre === null) filtradas por tipo y ordenadas
  readonly categoriasN1 = computed<readonly Categoria[]>(() => {
    const activas = filtrarCategoriasPorPadre(this.categoriasDisponibles(), 1, null, this.tipo());
    const cod = this.codN1();
    if (!cod) return activas;
    if (!activas.some((c) => c.codCategoria === cod)) {
      const catDesactivada = this.todasLasCategorias().find((c) => c.codCategoria === cod);
      if (catDesactivada && catDesactivada.nivel === 1 && catDesactivada.tipoMovimiento === this.tipo()) {
        return [...activas, catDesactivada];
      }
    }
    return activas;
  });

  readonly codIconoN1 = computed<number | null>(() => {
    const cod = this.codN1();
    if (!cod) return null;
    const cat = this.todasLasCategorias().find((c) => c.codCategoria === cod);
    return cat?.codIcono ?? null;
  });

  // Categorías de segundo nivel (nivel === 2, codPadre === codN1) filtradas por tipo
  readonly categoriasN2 = computed<readonly Categoria[]>(() => {
    const padre = this.codN1();
    if (!padre) return [];
    const activas = filtrarCategoriasPorPadre(this.categoriasDisponibles(), 2, padre, this.tipo());
    const cod = this.codN2();
    if (!cod) return activas;
    if (!activas.some((c) => c.codCategoria === cod)) {
      const catDesactivada = this.todasLasCategorias().find((c) => c.codCategoria === cod);
      if (catDesactivada && catDesactivada.nivel === 2 && catDesactivada.codPadre === padre) {
        return [...activas, catDesactivada];
      }
    }
    return activas;
  });

  // Categorías de tercer nivel (nivel === 3, codPadre === codN2) filtradas por tipo
  readonly categoriasN3 = computed<readonly Categoria[]>(() => {
    const padre = this.codN2();
    if (!padre) return [];
    const activas = filtrarCategoriasPorPadre(this.categoriasDisponibles(), 3, padre, this.tipo());
    const cod = this.codN3();
    if (!cod) return activas;
    if (!activas.some((c) => c.codCategoria === cod)) {
      const catDesactivada = this.todasLasCategorias().find((c) => c.codCategoria === cod);
      if (catDesactivada && catDesactivada.nivel === 3 && catDesactivada.codPadre === padre) {
        return [...activas, catDesactivada];
      }
    }
    return activas;
  });

  readonly catSeleccionadaN1 = computed<Categoria | null>(() => {
    const cod = this.codN1();
    if (!cod) return null;
    return this.todasLasCategorias().find((c) => c.codCategoria === cod) ?? null;
  });

  readonly catSeleccionadaN2 = computed<Categoria | null>(() => {
    const cod = this.codN2();
    if (!cod) return null;
    return this.todasLasCategorias().find((c) => c.codCategoria === cod) ?? null;
  });

  readonly catSeleccionadaN3 = computed<Categoria | null>(() => {
    const cod = this.codN3();
    if (!cod) return null;
    return this.todasLasCategorias().find((c) => c.codCategoria === cod) ?? null;
  });

  esDesactivada(cat: Categoria | null | undefined): boolean {
    if (!cat) return false;
    if ('activo' in cat && (cat as { activo?: boolean }).activo === false) return true;
    if ('activa' in cat && (cat as { activa?: boolean }).activa === false) return true;
    if (this.activa() === false && cat.codCategoria === this.valorControl()) return true;
    return false;
  }

  private onChange: (valor: number | null) => void = () => {};
  private onTouched: () => void = () => {};

  alCambiarNivel1(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const valor = select.value ? parseInt(select.value, 10) : null;

    // Actualiza nivel 1 y descarta niveles 2 y 3 (RF-073)
    this.codN1.set(valor);
    this.codN2.set(null);
    this.codN3.set(null);

    let valorEfectivo = valor;
    if (valorEfectivo !== null) {
      const catN1 = this.todasLasCategorias().find((c) => c.codCategoria === valorEfectivo);
      if (this.esDesactivada(catN1)) {
        valorEfectivo = null;
      }
    }

    this.notificarCambio(valorEfectivo);
  }

  alCambiarNivel2(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const valor = select.value ? parseInt(select.value, 10) : null;

    // Actualiza nivel 2 y descarta nivel 3 (RF-073)
    this.codN2.set(valor);
    this.codN3.set(null);

    let valorEfectivo = valor;
    if (valorEfectivo === null) {
      const catN1 = this.catSeleccionadaN1();
      valorEfectivo = catN1 && !this.esDesactivada(catN1) ? catN1.codCategoria : null;
    } else {
      const catN2 = this.todasLasCategorias().find((c) => c.codCategoria === valorEfectivo);
      if (this.esDesactivada(catN2)) {
        valorEfectivo = null;
      }
    }

    this.notificarCambio(valorEfectivo);
  }

  alCambiarNivel3(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const valor = select.value ? parseInt(select.value, 10) : null;

    this.codN3.set(valor);

    let valorEfectivo = valor;
    if (valorEfectivo === null) {
      const catN2 = this.catSeleccionadaN2();
      if (catN2) {
        valorEfectivo = !this.esDesactivada(catN2) ? catN2.codCategoria : null;
      } else {
        const catN1 = this.catSeleccionadaN1();
        valorEfectivo = catN1 && !this.esDesactivada(catN1) ? catN1.codCategoria : null;
      }
    } else {
      const catN3 = this.todasLasCategorias().find((c) => c.codCategoria === valorEfectivo);
      if (this.esDesactivada(catN3)) {
        valorEfectivo = null;
      }
    }

    this.notificarCambio(valorEfectivo);
  }

  private notificarCambio(valor: number | null): void {
    this.valorAResolver.set(valor);
    this.onTouched();
    this.onChange(valor);
    this.alSeleccionar.emit(valor);
  }

  sanitizarSvg(codIcono?: number | null): SafeHtml {
    const icono = obtenerIcono(codIcono);
    return this.sanitizer.bypassSecurityTrustHtml(icono.paths);
  }

  private resolverJerarquia(valor: number, todas: readonly Categoria[]): void {
    const categoria = todas.find((c) => c.codCategoria === valor);
    if (!categoria) {
      this.codN1.set(null);
      this.codN2.set(null);
      this.codN3.set(null);
      return;
    }

    if (categoria.nivel === 3) {
      this.codN3.set(categoria.codCategoria);
      const padre = todas.find((c) => c.codCategoria === categoria.codPadre);
      if (padre) {
        this.codN2.set(padre.codCategoria);
        const abuelo = todas.find((c) => c.codCategoria === padre.codPadre);
        this.codN1.set(abuelo ? abuelo.codCategoria : null);
      } else {
        this.codN2.set(null);
        this.codN1.set(null);
      }
    } else if (categoria.nivel === 2) {
      this.codN3.set(null);
      this.codN2.set(categoria.codCategoria);
      const padre = todas.find((c) => c.codCategoria === categoria.codPadre);
      this.codN1.set(padre ? padre.codCategoria : null);
    } else if (categoria.nivel === 1) {
      this.codN3.set(null);
      this.codN2.set(null);
      this.codN1.set(categoria.codCategoria);
    }
  }

  // Métodos de ControlValueAccessor
  writeValue(valor: number | null | undefined): void {
    const num = valor ?? null;
    this.valorControl.set(num);
    this.valorAResolver.set(num);
    if (!num) {
      this.codN1.set(null);
      this.codN2.set(null);
      this.codN3.set(null);
      return;
    }

    this.resolverJerarquia(num, this.todasLasCategorias());
  }

  registerOnChange(fn: (valor: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(estaDeshabilitado: boolean): void {
    this.estaDeshabilitadoPorForm.set(estaDeshabilitado);
  }
}
