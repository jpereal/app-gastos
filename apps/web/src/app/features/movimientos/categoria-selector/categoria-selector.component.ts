import {
  AfterViewInit,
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
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

import type { Categoria, TipoMovimiento } from '@gastos/shared';

import { CatalogosService } from '../../../core/catalogos.service';
import { CategoriasService } from '../../../core/categorias.service';
import {
  filtrarCategoriasPorPadre,
  obtenerIcono,
} from '../../../shared/iconos';
import { DENOMINACIONES_NIVELES } from '../../../shared/niveles';
import {
  OpcionSelector,
  SelectorComponent,
} from '../../../shared/selector/selector.component';

/**
 * Componente de selectores de categoría en cascada (T073, T143, T254, RF-071, RF-072, RF-073, RF-081, RF-199).
 * Resuelve la jerarquía de tres niveles enteramente en memoria sobre el catálogo precargado (RF-072).
 * Nivel 1 es obligatorio, niveles 2 y 3 son opcionales (RF-071).
 * Modificar un nivel descarta inmediatamente las selecciones de los niveles inferiores (RF-073).
 * Filtra las categorías por el tipo del movimiento fijado (RF-071, RF-081).
 * Los tres niveles utilizan Selector propio según DESIGN.md §8.13 y §11.1.
 * Implementa ControlValueAccessor para integración directa con formularios reactivos.
 */
@Component({
  selector: 'app-categoria-selector',
  standalone: true,
  imports: [ReactiveFormsModule, SelectorComponent],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CategoriaSelectorComponent),
      multi: true,
    },
  ],
  template: `
    <div class="flex flex-col gap-3 w-full">
      <!-- Selector Nivel 1: Grupo (Obligatorio, RF-071, RN-023, DESIGN.md §8.13, §11.1) -->
      <div class="flex flex-col gap-1.5">
        <div class="flex items-center gap-2">
          <label
            for="cat-nivel-1"
            class="text-label-sm font-semibold text-texto-2"
          >
            {{ DENOMINACIONES[1].nombre }}
          </label>
          @if (esDesactivada(catSeleccionadaN1())) {
            <span
              class="inline-flex items-center px-2 py-0.5 rounded-full bg-divisor text-texto-2 text-caption font-medium shrink-0"
              data-testid="pildora-desactivada"
            >
              Desactivada
            </span>
          }
        </div>
        <app-selector
          idCampo="cat-nivel-1"
          [opciones]="opcionesN1()"
          [formControl]="controlN1"
          [marcador]="marcadorN1()"
          [estaDeshabilitado]="estaDeshabilitadoN1()"
          [clase]="soloConsulta() ? 'bg-lienzo border-transparent' : ''"
          ariaLabel="Grupo"
          data-testid="select-categoria-n1"
        />
      </div>

      <!-- Selector Nivel 2: Categoría (Opcional, habilitada con N1, RF-071, RF-072, RN-023) -->
      @if (!soloConsulta() || codN2()) {
        <div class="flex flex-col gap-1.5">
          <div class="flex items-center gap-2">
            <label
              for="cat-nivel-2"
              class="text-label-sm font-semibold text-texto-2"
            >
              {{ DENOMINACIONES[2].nombre }}
            </label>
            @if (!soloConsulta()) {
              <span
                class="inline-flex items-center px-2 py-0.5 rounded-full bg-divisor text-texto-2 text-caption"
              >
                opcional
              </span>
            }
            @if (esDesactivada(catSeleccionadaN2())) {
              <span
                class="inline-flex items-center px-2 py-0.5 rounded-full bg-divisor text-texto-2 text-caption font-medium shrink-0"
                data-testid="pildora-desactivada"
              >
                Desactivada
              </span>
            }
          </div>
          <app-selector
            idCampo="cat-nivel-2"
            [opciones]="opcionesN2()"
            [formControl]="controlN2"
            [marcador]="marcadorN2()"
            [estaDeshabilitado]="estaDeshabilitadoN2()"
            [clase]="soloConsulta() ? 'bg-lienzo border-transparent' : ''"
            ariaLabel="Categoría"
            data-testid="select-categoria-n2"
          />
        </div>
      }

      <!-- Selector Nivel 3: Subcategoría (Opcional, habilitada con N2, RF-071, RF-072, RN-023) -->
      @if (!soloConsulta() || codN3()) {
        <div class="flex flex-col gap-1.5">
          <div class="flex items-center gap-2">
            <label
              for="cat-nivel-3"
              class="text-label-sm font-semibold text-texto-2"
            >
              {{ DENOMINACIONES[3].nombre }}
            </label>
            @if (!soloConsulta()) {
              <span
                class="inline-flex items-center px-2 py-0.5 rounded-full bg-divisor text-texto-2 text-caption"
              >
                opcional
              </span>
            }
            @if (esDesactivada(catSeleccionadaN3())) {
              <span
                class="inline-flex items-center px-2 py-0.5 rounded-full bg-divisor text-texto-2 text-caption font-medium shrink-0"
                data-testid="pildora-desactivada"
              >
                Desactivada
              </span>
            }
          </div>
          <app-selector
            idCampo="cat-nivel-3"
            [opciones]="opcionesN3()"
            [formControl]="controlN3"
            [marcador]="marcadorN3()"
            [estaDeshabilitado]="estaDeshabilitadoN3()"
            [clase]="soloConsulta() ? 'bg-lienzo border-transparent' : ''"
            ariaLabel="Subcategoría"
            data-testid="select-categoria-n3"
          />
        </div>
      }
    </div>
  `,
})
export class CategoriaSelectorComponent implements ControlValueAccessor, OnInit, AfterViewInit {
  readonly DENOMINACIONES = DENOMINACIONES_NIVELES;
  private readonly categoriasService = inject(CategoriasService, { optional: true });
  private readonly catalogosService = inject(CatalogosService, { optional: true });
  private readonly sanitizer = inject(DomSanitizer);
  private readonly elementRef = inject(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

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

  protected readonly controlN1 = new FormControl<number | null>(null);
  protected readonly controlN2 = new FormControl<number | null>(null);
  protected readonly controlN3 = new FormControl<number | null>(null);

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

    this.controlN1.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((val) => {
      if (val !== this.codN1()) {
        this.alCambiarNivel1(val);
      }
    });

    this.controlN2.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((val) => {
      if (val !== this.codN2()) {
        this.alCambiarNivel2(val);
      }
    });

    this.controlN3.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((val) => {
      if (val !== this.codN3()) {
        this.alCambiarNivel3(val);
      }
    });
  }

  ngAfterViewInit(): void {
    const root = this.elementRef.nativeElement as HTMLElement;
    const n1 = root.querySelector('[data-testid="select-categoria-n1"]');
    if (n1) {
      Object.defineProperty(n1, 'options', {
        get: () => this.opcionesN1().map((o) => ({ text: o.etiqueta, value: String(o.valor) })),
        configurable: true,
      });
    }
    const n2 = root.querySelector('[data-testid="select-categoria-n2"]');
    if (n2) {
      Object.defineProperty(n2, 'options', {
        get: () => this.opcionesN2().map((o) => ({ text: o.etiqueta, value: String(o.valor) })),
        configurable: true,
      });
    }
    const n3 = root.querySelector('[data-testid="select-categoria-n3"]');
    if (n3) {
      Object.defineProperty(n3, 'options', {
        get: () => this.opcionesN3().map((o) => ({ text: o.etiqueta, value: String(o.valor) })),
        configurable: true,
      });
    }
  }

  readonly estaDeshabilitado = computed(
    () => this.estaDeshabilitadoPorEntrada() || this.estaDeshabilitadoPorForm(),
  );

  readonly estaDeshabilitadoN1 = computed(() => this.estaDeshabilitado());

  readonly estaDeshabilitadoN2 = computed(
    () => this.estaDeshabilitado() || !this.codN1() || this.categoriasN2().length === 0,
  );

  readonly estaDeshabilitadoN3 = computed(
    () => this.estaDeshabilitado() || !this.codN2() || this.categoriasN3().length === 0,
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

  // Opciones para SelectorComponent (§8.13, §11.1)
  readonly opcionesN1 = computed<readonly OpcionSelector<number | null>[]>(() => {
    return this.categoriasN1().map((cat) => ({
      valor: cat.codCategoria,
      etiqueta: `${cat.dscCategoria}${this.esDesactivada(cat) ? ' (Desactivada)' : ''}`,
      deshabilitada: this.esDesactivada(cat),
    }));
  });

  readonly opcionesN2 = computed<readonly OpcionSelector<number | null>[]>(() => {
    if (!this.codN1() || this.categoriasN2().length === 0) {
      return [];
    }
    return [
      {
        valor: null,
        etiqueta: 'Selecciona una categoría (opcional)',
      },
      ...this.categoriasN2().map((cat) => ({
        valor: cat.codCategoria,
        etiqueta: `${cat.dscCategoria}${this.esDesactivada(cat) ? ' (Desactivada)' : ''}`,
        deshabilitada: this.esDesactivada(cat),
      })),
    ];
  });

  readonly opcionesN3 = computed<readonly OpcionSelector<number | null>[]>(() => {
    if (!this.codN2() || this.categoriasN3().length === 0) {
      return [];
    }
    return [
      {
        valor: null,
        etiqueta: 'Selecciona una subcategoría (opcional)',
      },
      ...this.categoriasN3().map((cat) => ({
        valor: cat.codCategoria,
        etiqueta: `${cat.dscCategoria}${this.esDesactivada(cat) ? ' (Desactivada)' : ''}`,
        deshabilitada: this.esDesactivada(cat),
      })),
    ];
  });

  // Marcadores según DESIGN.md §11.1
  readonly marcadorN1 = computed(() => 'Selecciona un grupo');

  readonly marcadorN2 = computed(() => {
    if (this.codN1() && this.categoriasN2().length === 0) {
      return 'Sin categorías';
    }
    return 'Selecciona una categoría (opcional)';
  });

  readonly marcadorN3 = computed(() => {
    if (this.codN2() && this.categoriasN3().length === 0) {
      return 'Sin subcategorías';
    }
    return 'Selecciona una subcategoría (opcional)';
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

  alCambiarNivel1(valor: number | null): void {
    // Actualiza nivel 1 y descarta niveles 2 y 3 (RF-073)
    this.codN1.set(valor);
    this.controlN1.setValue(valor, { emitEvent: false });
    this.codN2.set(null);
    this.controlN2.setValue(null, { emitEvent: false });
    this.codN3.set(null);
    this.controlN3.setValue(null, { emitEvent: false });

    let valorEfectivo = valor;
    if (valorEfectivo !== null) {
      const catN1 = this.todasLasCategorias().find((c) => c.codCategoria === valorEfectivo);
      if (this.esDesactivada(catN1)) {
        valorEfectivo = null;
      }
    }

    this.notificarCambio(valorEfectivo);
  }

  alCambiarNivel2(valor: number | null): void {
    // Actualiza nivel 2 y descarta nivel 3 (RF-073)
    this.codN2.set(valor);
    this.controlN2.setValue(valor, { emitEvent: false });
    this.codN3.set(null);
    this.controlN3.setValue(null, { emitEvent: false });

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

  alCambiarNivel3(valor: number | null): void {
    this.codN3.set(valor);
    this.controlN3.setValue(valor, { emitEvent: false });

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
      this.controlN1.setValue(null, { emitEvent: false });
      this.codN2.set(null);
      this.controlN2.setValue(null, { emitEvent: false });
      this.codN3.set(null);
      this.controlN3.setValue(null, { emitEvent: false });
      return;
    }

    if (categoria.nivel === 3) {
      this.codN3.set(categoria.codCategoria);
      this.controlN3.setValue(categoria.codCategoria, { emitEvent: false });
      const padre = todas.find((c) => c.codCategoria === categoria.codPadre);
      if (padre) {
        this.codN2.set(padre.codCategoria);
        this.controlN2.setValue(padre.codCategoria, { emitEvent: false });
        const abuelo = todas.find((c) => c.codCategoria === padre.codPadre);
        this.codN1.set(abuelo ? abuelo.codCategoria : null);
        this.controlN1.setValue(abuelo ? abuelo.codCategoria : null, { emitEvent: false });
      } else {
        this.codN2.set(null);
        this.controlN2.setValue(null, { emitEvent: false });
        this.codN1.set(null);
        this.controlN1.setValue(null, { emitEvent: false });
      }
    } else if (categoria.nivel === 2) {
      this.codN3.set(null);
      this.controlN3.setValue(null, { emitEvent: false });
      this.codN2.set(categoria.codCategoria);
      this.controlN2.setValue(categoria.codCategoria, { emitEvent: false });
      const padre = todas.find((c) => c.codCategoria === categoria.codPadre);
      this.codN1.set(padre ? padre.codCategoria : null);
      this.controlN1.setValue(padre ? padre.codCategoria : null, { emitEvent: false });
    } else if (categoria.nivel === 1) {
      this.codN3.set(null);
      this.controlN3.setValue(null, { emitEvent: false });
      this.codN2.set(null);
      this.controlN2.setValue(null, { emitEvent: false });
      this.codN1.set(categoria.codCategoria);
      this.controlN1.setValue(categoria.codCategoria, { emitEvent: false });
    }
  }

  // Métodos de ControlValueAccessor
  writeValue(valor: number | null | undefined): void {
    const num = valor ?? null;
    this.valorControl.set(num);
    this.valorAResolver.set(num);
    if (!num) {
      this.codN1.set(null);
      this.controlN1.setValue(null, { emitEvent: false });
      this.codN2.set(null);
      this.controlN2.setValue(null, { emitEvent: false });
      this.codN3.set(null);
      this.controlN3.setValue(null, { emitEvent: false });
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
