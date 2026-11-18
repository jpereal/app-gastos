import {
  AfterViewInit,
  Component,
  computed,
  effect,
  ElementRef,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  output,
  signal,
  ViewChild,
} from '@angular/core';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import type { Categoria, TipoMovimiento } from '@gastos/shared';

import { CatalogosService } from '../../../core/catalogos.service';
import { CategoriasService, type CategoriaElemento } from '../../../core/categorias.service';
import { CampoFechaComponent } from '../../../shared/campo-fecha/campo-fecha.component';
import { IconoComponent, filtrarCategoriasPorPadre } from '../../../shared/iconos';
import { DENOMINACIONES_NIVELES } from '../../../shared/niveles';
import { OpcionSelector, SelectorComponent } from '../../../shared/selector/selector.component';
import { MovimientosStore } from '../movimientos.store';

/**
 * Panel de filtros en hoja inferior (móvil) o diálogo centrado de 480 px (escritorio)
 * (T088, T141, T165, T253, RF-055, RF-063, RF-172, RF-199, DESIGN.md §8.19).
 * Ofrece rango de fechas con CampoFecha y tres selectores de categoría dependientes en cascada con Selector,
 * resueltos íntegramente en memoria sobre el catálogo unificado (sistema y propias activas
 * más desactivadas con movimientos). Sin <select> ni <input type="date"> nativos.
 * Textos exactos según DESIGN.md §11.1.
 */
@Component({
  selector: 'app-filtros',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CampoFechaComponent,
    SelectorComponent,
    IconoComponent,
    CdkTrapFocus,
  ],
  templateUrl: './filtros.component.html',
})
export class FiltrosComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly DENOMINACIONES = DENOMINACIONES_NIVELES;
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly categoriasService = inject(CategoriasService, { optional: true });
  private readonly catalogosService = inject(CatalogosService, { optional: true });
  private readonly movimientosStore = inject(MovimientosStore);

  @ViewChild('tituloRef') private readonly tituloRef?: ElementRef<HTMLElement>;

  private elementoPrevio: HTMLElement | null = null;
  private readonly elementosInert = new Set<HTMLElement>();
  private overflowOriginal = '';

  readonly alCerrar = output<void>();

  readonly codN1 = signal<number | null>(null);
  readonly codN2 = signal<number | null>(null);
  readonly codN3 = signal<number | null>(null);

  readonly controlN1 = new FormControl<number | null>(null);
  readonly controlN2 = new FormControl<number | null>(null);
  readonly controlN3 = new FormControl<number | null>(null);

  readonly form = new FormGroup({
    desde: new FormControl<string>(''),
    hasta: new FormControl<string>(''),
  });

  readonly errorRangoFechas = signal<boolean>(false);

  readonly tipo = computed<TipoMovimiento | null>(() => this.movimientosStore.tipo());

  /** Categorías para filtros: activas + desactivadas con movimientos en rama (RF-172, RF-175). */
  private readonly categoriasFiltrosDisponibles = computed<readonly (CategoriaElemento | Categoria)[]>(() => {
    if (this.categoriasService) {
      return this.categoriasService.categoriasFiltros();
    }
    return this.catalogosService?.categorias() ?? [];
  });

  // Categorías N1 en memoria de gastos (tipoMovimiento = 'gasto')
  readonly categoriasN1Gastos = computed<readonly (CategoriaElemento | Categoria)[]>(() => {
    return filtrarCategoriasPorPadre(this.categoriasFiltrosDisponibles(), 1, null, 'gasto');
  });

  // Categorías N1 en memoria de ingresos (tipoMovimiento = 'ingreso')
  readonly categoriasN1Ingresos = computed<readonly (CategoriaElemento | Categoria)[]>(() => {
    return filtrarCategoriasPorPadre(this.categoriasFiltrosDisponibles(), 1, null, 'ingreso');
  });

  // Categorías N1 según el tipo activo en el store (RF-063, T141)
  readonly categoriasN1 = computed<readonly (CategoriaElemento | Categoria)[]>(() => {
    const t = this.tipo();
    if (t === 'ingreso') {
      return this.categoriasN1Ingresos();
    }
    if (t === 'gasto') {
      return this.categoriasN1Gastos();
    }
    return [...this.categoriasN1Gastos(), ...this.categoriasN1Ingresos()];
  });

  // Categorías N2 en memoria dependientes de N1 (RF-063)
  readonly categoriasN2 = computed<readonly (CategoriaElemento | Categoria)[]>(() => {
    const padre = this.codN1();
    if (!padre) return [];
    const catPadre = this.categoriasFiltrosDisponibles().find((c) => c.codCategoria === padre);
    const tipoCat = (catPadre?.tipoMovimiento ?? 'gasto') as 'gasto' | 'ingreso';
    return filtrarCategoriasPorPadre(this.categoriasFiltrosDisponibles(), 2, padre, tipoCat);
  });

  // Categorías N3 en memoria dependientes de N2 (RF-063)
  readonly categoriasN3 = computed<readonly (CategoriaElemento | Categoria)[]>(() => {
    const padre = this.codN2();
    if (!padre) return [];
    const catPadre = this.categoriasFiltrosDisponibles().find((c) => c.codCategoria === padre);
    const tipoCat = (catPadre?.tipoMovimiento ?? 'gasto') as 'gasto' | 'ingreso';
    return filtrarCategoriasPorPadre(this.categoriasFiltrosDisponibles(), 3, padre, tipoCat);
  });

  // Opciones para SelectorComponent (§8.13, §11.1)
  readonly opcionesN1 = computed<readonly OpcionSelector<number | null>[]>(() => {
    const t = this.tipo();
    const todos: OpcionSelector<number | null> = {
      valor: null,
      etiqueta: this.DENOMINACIONES[1].todos,
    };
    if (t === 'gasto') {
      return [
        todos,
        ...this.categoriasN1Gastos().map((cat) => ({
          valor: cat.codCategoria,
          etiqueta: `${cat.dscCategoria}${this.esDesactivada(cat) ? ' (Desactivada)' : ''}`,
        })),
      ];
    }
    if (t === 'ingreso') {
      return [
        todos,
        ...this.categoriasN1Ingresos().map((cat) => ({
          valor: cat.codCategoria,
          etiqueta: `${cat.dscCategoria}${this.esDesactivada(cat) ? ' (Desactivada)' : ''}`,
        })),
      ];
    }
    return [
      todos,
      ...this.categoriasN1Gastos().map((cat) => ({
        valor: cat.codCategoria,
        etiqueta: `${cat.dscCategoria}${this.esDesactivada(cat) ? ' (Desactivada)' : ''}`,
        subtexto: 'Gasto',
      })),
      ...this.categoriasN1Ingresos().map((cat) => ({
        valor: cat.codCategoria,
        etiqueta: `${cat.dscCategoria}${this.esDesactivada(cat) ? ' (Desactivada)' : ''}`,
        subtexto: 'Ingreso',
      })),
    ];
  });

  readonly opcionesN2 = computed<readonly OpcionSelector<number | null>[]>(() => {
    if (!this.codN1() || this.categoriasN2().length === 0) {
      return [];
    }
    return [
      {
        valor: null,
        etiqueta: this.DENOMINACIONES[2].todos,
      },
      ...this.categoriasN2().map((cat) => ({
        valor: cat.codCategoria,
        etiqueta: `${cat.dscCategoria}${this.esDesactivada(cat) ? ' (Desactivada)' : ''}`,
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
        etiqueta: this.DENOMINACIONES[3].todos,
      },
      ...this.categoriasN3().map((cat) => ({
        valor: cat.codCategoria,
        etiqueta: `${cat.dscCategoria}${this.esDesactivada(cat) ? ' (Desactivada)' : ''}`,
      })),
    ];
  });

  // Marcadores exactos según DESIGN.md §11.1
  readonly marcadorN1 = computed(() => this.DENOMINACIONES[1].todos);

  readonly marcadorN2 = computed(() => {
    if (!this.codN1()) {
      return `Selecciona primero ${this.DENOMINACIONES[1].articuloIndefinido} ${this.DENOMINACIONES[1].nombre.toLowerCase()}`;
    }
    if (this.categoriasN2().length === 0) {
      return `Sin ${this.DENOMINACIONES[2].plural.toLowerCase()}`;
    }
    return this.DENOMINACIONES[2].todos;
  });

  readonly marcadorN3 = computed(() => {
    if (!this.codN2()) {
      return `Selecciona primero ${this.DENOMINACIONES[2].articuloIndefinido} ${this.DENOMINACIONES[2].nombre.toLowerCase()}`;
    }
    if (this.categoriasN3().length === 0) {
      return `Sin ${this.DENOMINACIONES[3].plural.toLowerCase()}`;
    }
    return this.DENOMINACIONES[3].todos;
  });

  readonly catSeleccionadaN1 = computed(() => {
    const cod = this.codN1();
    if (!cod) return null;
    return this.categoriasFiltrosDisponibles().find((c) => c.codCategoria === cod) as CategoriaElemento | undefined;
  });

  readonly catSeleccionadaN2 = computed(() => {
    const cod = this.codN2();
    if (!cod) return null;
    return this.categoriasFiltrosDisponibles().find((c) => c.codCategoria === cod) as CategoriaElemento | undefined;
  });

  readonly catSeleccionadaN3 = computed(() => {
    const cod = this.codN3();
    if (!cod) return null;
    return this.categoriasFiltrosDisponibles().find((c) => c.codCategoria === cod) as CategoriaElemento | undefined;
  });

  constructor() {
    this.controlN1.valueChanges.pipe(takeUntilDestroyed()).subscribe((valor) => {
      const num = typeof valor === 'number' ? valor : null;
      if (this.codN1() !== num) {
        this.codN1.set(num);
      }
      this.codN2.set(null);
      this.codN3.set(null);
      this.controlN2.setValue(null, { emitEvent: false });
      this.controlN3.setValue(null, { emitEvent: false });
    });

    this.controlN2.valueChanges.pipe(takeUntilDestroyed()).subscribe((valor) => {
      const num = typeof valor === 'number' ? valor : null;
      if (this.codN2() !== num) {
        this.codN2.set(num);
      }
      this.codN3.set(null);
      this.controlN3.setValue(null, { emitEvent: false });
    });

    this.controlN3.valueChanges.pipe(takeUntilDestroyed()).subscribe((valor) => {
      const num = typeof valor === 'number' ? valor : null;
      if (this.codN3() !== num) {
        this.codN3.set(num);
      }
    });

    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.actualizarErrorRango();
    });

    effect(() => {
      const n1 = this.codN1();
      if (this.controlN1.value !== n1) {
        this.controlN1.setValue(n1, { emitEvent: false });
      }
    });

    effect(() => {
      const n2 = this.codN2();
      if (this.controlN2.value !== n2) {
        this.controlN2.setValue(n2, { emitEvent: false });
      }
    });

    effect(() => {
      const n3 = this.codN3();
      if (this.controlN3.value !== n3) {
        this.controlN3.setValue(n3, { emitEvent: false });
      }
    });
  }

  esDesactivada(cat: Categoria | CategoriaElemento | undefined | null): boolean {
    if (!cat) return false;
    return 'activo' in cat && cat.activo === false;
  }

  // Validación de rango de fechas
  actualizarErrorRango(): void {
    const desde = this.form.controls.desde.value;
    const hasta = this.form.controls.hasta.value;
    this.errorRangoFechas.set(Boolean(desde && hasta && desde > hasta));
  }

  ngOnInit(): void {
    this.capturarFocoPrevio();
    this.bloquearDesplazamientoDetras();
    this.aplicarInertDetras();

    void this.categoriasService?.cargarPropias?.();
    void this.categoriasService?.cargarSistema?.();
    // Inicializar controles con los filtros vigentes en el store
    this.form.patchValue({
      desde: this.movimientosStore.desde() ?? '',
      hasta: this.movimientosStore.hasta() ?? '',
    });
    this.actualizarErrorRango();
    const n1 = this.movimientosStore.categoriaN1();
    if (n1) {
      this.codN1.set(n1);
      this.controlN1.setValue(n1, { emitEvent: false });
      const n2 = this.movimientosStore.categoriaN2();
      this.codN2.set(n2);
      this.controlN2.setValue(n2, { emitEvent: false });
      const n3 = this.movimientosStore.categoriaN3();
      this.codN3.set(n3);
      this.controlN3.setValue(n3, { emitEvent: false });
    } else {
      this.codN1.set(null);
      this.codN2.set(null);
      this.codN3.set(null);
      this.controlN1.setValue(null, { emitEvent: false });
      this.controlN2.setValue(null, { emitEvent: false });
      this.controlN3.setValue(null, { emitEvent: false });
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.tituloRef?.nativeElement.focus();
    }, 0);
  }

  ngOnDestroy(): void {
    this.restaurarInertDetras();
    this.restaurarDesplazamientoDetras();
    this.restaurarFocoPrevio();
  }

  alCambiarNivel1(valor: number | null): void {
    this.controlN1.setValue(valor);
  }

  alCambiarNivel2(valor: number | null): void {
    this.controlN2.setValue(valor);
  }

  alCambiarNivel3(valor: number | null): void {
    this.controlN3.setValue(valor);
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscape(event?: KeyboardEvent | Event): void {
    // Si Escape ya lo ha tratado otra capa (Selector, CampoFecha o diálogo), no cerrar la hoja entera (H-01)
    if (
      event?.defaultPrevented ||
      (event as unknown as { _escapeTratado?: boolean })?._escapeTratado ||
      this.hayCapaSuperiorAbierta()
    ) {
      return;
    }
    event?.preventDefault();
    this.cerrar();
  }

  private hayCapaSuperiorAbierta(): boolean {
    if (typeof document === 'undefined') {
      return false;
    }
    const hayListboxAbierto = document.querySelector('[role="listbox"]') !== null;
    const haySelectAbierto = document.querySelector('[brnselectcontent]') !== null;
    const hayPopoverAbierto = document.querySelector('[brnpopovercontent]') !== null;
    const hayMenuAbierto = document.querySelector('[role="menu"]') !== null;
    const hayOverlayAbierto =
      document.querySelector('.cdk-overlay-container .cdk-overlay-pane:not(:empty)') !== null;
    return (
      hayListboxAbierto ||
      haySelectAbierto ||
      hayPopoverAbierto ||
      hayMenuAbierto ||
      hayOverlayAbierto
    );
  }

  private capturarFocoPrevio(): void {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      this.elementoPrevio = document.activeElement;
    }
  }

  private restaurarFocoPrevio(): void {
    if (this.elementoPrevio && typeof this.elementoPrevio.focus === 'function') {
      this.elementoPrevio.focus();
    }
  }

  private bloquearDesplazamientoDetras(): void {
    if (typeof document !== 'undefined' && document.body) {
      this.overflowOriginal = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
  }

  private restaurarDesplazamientoDetras(): void {
    if (typeof document !== 'undefined' && document.body) {
      document.body.style.overflow = this.overflowOriginal;
    }
  }

  private aplicarInertDetras(): void {
    if (typeof document === 'undefined') {
      return;
    }

    const elementoActual = this.elementRef.nativeElement;

    let actual: HTMLElement | null = elementoActual;
    while (actual && actual !== document.body) {
      const padre: HTMLElement | null = actual.parentElement;
      if (padre) {
        for (const hijo of Array.from(padre.children)) {
          if (
            hijo instanceof HTMLElement &&
            hijo !== actual &&
            !hijo.contains(elementoActual) &&
            !this.esExcluidoDeInert(hijo) &&
            !hijo.hasAttribute('inert')
          ) {
            hijo.setAttribute('inert', '');
            this.elementosInert.add(hijo);
          }
        }
      }
      actual = padre;
    }

    const main = document.querySelector('main');
    if (main && !main.contains(elementoActual) && !main.hasAttribute('inert')) {
      main.setAttribute('inert', '');
      this.elementosInert.add(main);
    }
  }

  private esExcluidoDeInert(elemento: HTMLElement): boolean {
    return (
      elemento.classList.contains('cdk-overlay-container') ||
      elemento.id === 'cdk-overlay-container' ||
      elemento.querySelector('.cdk-overlay-container') !== null
    );
  }

  private restaurarInertDetras(): void {
    for (const elemento of this.elementosInert) {
      elemento.removeAttribute('inert');
    }
    this.elementosInert.clear();
  }

  limpiar(): void {
    this.form.reset({ desde: '', hasta: '' });
    this.actualizarErrorRango();
    this.codN1.set(null);
    this.codN2.set(null);
    this.codN3.set(null);
    this.controlN1.setValue(null, { emitEvent: false });
    this.controlN2.setValue(null, { emitEvent: false });
    this.controlN3.setValue(null, { emitEvent: false });
  }

  cerrar(): void {
    this.alCerrar.emit();
  }

  async aplicar(): Promise<void> {
    if (this.errorRangoFechas()) {
      return;
    }

    const desde = this.form.controls.desde.value?.trim() || null;
    const hasta = this.form.controls.hasta.value?.trim() || null;

    await this.movimientosStore.establecerFiltros({
      desde,
      hasta,
      categoria_n1: this.codN1(),
      categoria_n2: this.codN2(),
      categoria_n3: this.codN3(),
    });

    this.cerrar();
  }
}
