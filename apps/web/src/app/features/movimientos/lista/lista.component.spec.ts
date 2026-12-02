import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Movimiento, TipoMovimiento } from '@gastos/shared';

import { CatalogosService } from '../../../core/catalogos.service';
import { CategoriasService } from '../../../core/categorias.service';
import { ConfirmService } from '../../../core/ui/confirm.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { MovimientosStore } from '../movimientos.store';
import { ListaComponent } from './lista.component';

class MockIntersectionObserver {
  readonly callback: IntersectionObserverCallback;
  readonly elements = new Set<Element>();

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    MockIntersectionObserver.instances.push(this);
    MockIntersectionObserver.instance = this;
  }

  observe(el: Element): void {
    this.elements.add(el);
  }

  unobserve(el: Element): void {
    this.elements.delete(el);
  }

  disconnect(): void {
    this.elements.clear();
  }

  trigger(isIntersecting: boolean): void {
    this.callback(
      [{ isIntersecting } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }

  static instances: MockIntersectionObserver[] = [];
  static instance: MockIntersectionObserver | null = null;
}

const MOVIMIENTOS_PRUEBA: Movimiento[] = [
  {
    codPublico: '11111111-1111-4111-8111-111111111111',
    tipoMovimiento: 'gasto',
    dscMovimiento: 'Compra semanal frutas',
    valueMovimiento: '68.40',
    codMoneda: 'EUR',
    fechaMovimiento: '2026-10-15',
    codCategoria: 20101,
    generadoPorRecurrente: false,
    categoria: {
      codN1: 20000,
      dscN1: 'Alimentación',
      codN2: 20100,
      dscN2: 'Supermercado',
      codN3: 20101,
      dscN3: 'Fruta y verdura',
      codIcono: 1,
      activa: true,
    },
    createdAt: '2026-10-15T12:00:00.000Z',
    updatedAt: '2026-10-15T12:00:00.000Z',
  },
  {
    codPublico: '22222222-2222-4222-8222-222222222222',
    tipoMovimiento: 'ingreso',
    dscMovimiento: 'Nómina mensual',
    valueMovimiento: '2150.00',
    codMoneda: 'EUR',
    fechaMovimiento: '2026-10-14',
    codCategoria: 500000,
    generadoPorRecurrente: false,
    categoria: {
      codN1: 500000,
      dscN1: 'Trabajo',
      codN2: null,
      dscN2: null,
      codN3: null,
      dscN3: null,
      codIcono: 21,
      activa: true,
    },
    createdAt: '2026-10-14T09:00:00.000Z',
    updatedAt: '2026-10-14T09:00:00.000Z',
  },
];

describe('ListaComponent (T071, T072, T129, T140, RF-040 a RF-043, RF-050, RF-051, RF-061)', () => {
  let fixture: ComponentFixture<ListaComponent>;
  let component: ListaComponent;
  let router: Router;

  const mockMovimientos = signal<readonly Movimiento[]>(MOVIMIENTOS_PRUEBA);
  const mockCargando = signal<boolean>(false);
  const mockTieneMas = signal<boolean>(false);
  const mockEstaVacio = signal<boolean>(false);
  const mockTieneFiltrosActivos = signal<boolean>(false);
  const mockError = signal<string | null>(null);
  const mockErrorSiguienteBloque = signal<string | null>(null);
  const mockTipo = signal<TipoMovimiento | null>(null);
  const mockCargarSiguienteBloque = vi.fn().mockResolvedValue(undefined);
  const mockReintentarSiguienteBloque = vi.fn().mockResolvedValue(undefined);
  const mockLimpiarFiltros = vi.fn().mockResolvedValue(undefined);
  const mockReintentarPrimerBloque = vi.fn().mockResolvedValue(undefined);
  const mockEliminarMovimiento = vi.fn().mockResolvedValue(undefined);
  const mockDuplicarMovimiento = vi.fn().mockResolvedValue(undefined);
  const mockEstablecerFiltros = vi.fn().mockResolvedValue(undefined);
  const mockConfirmar = vi.fn().mockResolvedValue(true);
  const mockMostrarExito = vi.fn();
  const mockMostrarError = vi.fn();

  beforeEach(async () => {
    MockIntersectionObserver.instances = [];
    MockIntersectionObserver.instance = null;
    (globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = MockIntersectionObserver;

    mockMovimientos.set(MOVIMIENTOS_PRUEBA);
    mockCargando.set(false);
    mockTieneMas.set(false);
    mockEstaVacio.set(false);
    mockTieneFiltrosActivos.set(false);
    mockError.set(null);
    mockErrorSiguienteBloque.set(null);
    mockTipo.set(null);
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [ListaComponent],
      providers: [
        provideRouter([]),
        {
          provide: MovimientosStore,
          useValue: {
            movimientos: mockMovimientos,
            cargando: mockCargando,
            tieneMas: mockTieneMas,
            estaVacio: mockEstaVacio,
            tieneFiltrosActivos: mockTieneFiltrosActivos,
            error: mockError,
            errorSiguienteBloque: mockErrorSiguienteBloque,
            tipo: mockTipo,
            busqueda: signal(''),
            total: signal(2),
            desde: signal(null),
            hasta: signal(null),
            categoriaN1: signal(null),
            categoriaN2: signal(null),
            categoriaN3: signal(null),
            establecerFiltros: mockEstablecerFiltros,
            cargarSiguienteBloque: mockCargarSiguienteBloque,
            reintentarSiguienteBloque: mockReintentarSiguienteBloque,
            limpiarFiltros: mockLimpiarFiltros,
            reintentarPrimerBloque: mockReintentarPrimerBloque,
            eliminarMovimiento: mockEliminarMovimiento,
            duplicarMovimiento: mockDuplicarMovimiento,
            cargarPrimerBloque: mockReintentarPrimerBloque,
          },
        },
        {
          provide: CatalogosService,
          useValue: {
            monedas: signal([
              { codMoneda: 'EUR', simbolo: '€', nombre: 'Euro', decimales: 2 },
            ]),
            categorias: signal([]),
          },
        },
        {
          provide: CategoriasService,
          useValue: {
            categoriasFiltros: signal([]),
            cargarPropias: vi.fn().mockResolvedValue([]),
            cargarSistema: vi.fn().mockResolvedValue(undefined),
          },
        },
        {
          provide: ConfirmService,
          useValue: {
            confirmar: mockConfirmar,
          },
        },
        {
          provide: NotificacionService,
          useValue: {
            mostrarExito: mockMostrarExito,
            mostrarError: mockMostrarError,
          },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(ListaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    MockIntersectionObserver.instances = [];
    MockIntersectionObserver.instance = null;
    delete (globalThis as unknown as { IntersectionObserver?: unknown }).IntersectionObserver;
    const overlays = document.querySelectorAll('.cdk-overlay-container');
    overlays.forEach((o) => (o.innerHTML = ''));
  });

  it('muestra cada elemento con icono, descripción, categoría, importe sin signo y señal de tipo (RF-050, RF-051, DESIGN.md §12.3)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const items = el.querySelectorAll('[data-testid^="movimiento-item-"]');
    expect(items.length).toBe(2);

    const primerItem = items[0];
    expect(primerItem.textContent).toContain('Compra semanal frutas');
    expect(primerItem.textContent).toContain('Fruta y verdura');
    expect(primerItem.textContent).toContain('68,40');
    expect(primerItem.textContent).toContain('€');
    expect(primerItem.textContent).not.toContain('+');
    expect(primerItem.textContent).not.toContain('-');
    const senalGasto = primerItem.querySelector('[data-testid="senal-tipo-gasto"]');
    expect(senalGasto).toBeDefined();
    expect(senalGasto?.textContent?.trim()).toContain('Gasto');
    expect(senalGasto?.querySelector('app-icono')?.classList.contains('text-gasto')).toBe(true);

    const segundoItem = items[1];
    expect(segundoItem.textContent).toContain('Nómina mensual');
    expect(segundoItem.textContent).toContain('Trabajo');
    expect(segundoItem.textContent).toContain('2.150,00');
    expect(segundoItem.textContent).toContain('€');
    expect(segundoItem.textContent).not.toContain('+');
    expect(segundoItem.textContent).not.toContain('-');
    const senalIngreso = segundoItem.querySelector('[data-testid="senal-tipo-ingreso"]');
    expect(senalIngreso).toBeDefined();
    expect(senalIngreso?.textContent?.trim()).toContain('Ingreso');
    expect(senalIngreso?.querySelector('app-icono')?.classList.contains('text-ingreso')).toBe(true);
  });

  it('muestra la ruta completa de categorías separada por puntos («Alimentación · Supermercado · Fruta y verdura») (H-06, DESIGN.md §8.5)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const items = el.querySelectorAll('[data-testid^="movimiento-item-"]');
    expect(items[0].textContent).toContain('Alimentación · Supermercado · Fruta y verdura');
  });

  it('navega al detalle del movimiento por codPublico al seleccionar un elemento (RF-061, RF-136)', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    const el = fixture.nativeElement as HTMLElement;
    const itemBtn = el.querySelector(
      '[data-testid="movimiento-item-11111111-1111-4111-8111-111111111111"] button',
    ) as HTMLButtonElement;

    itemBtn.click();

    expect(navigateSpy).toHaveBeenCalledWith(['/movimientos', '11111111-1111-4111-8111-111111111111']);
  });

  it('el menú de acciones ⋮ está activo y disponible en cada elemento (RF-060, T082, C5)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const btnAccion = el.querySelector(
      '[data-testid="btn-acciones-11111111-1111-4111-8111-111111111111"]',
    ) as HTMLButtonElement;

    expect(btnAccion).toBeDefined();
    expect(btnAccion.disabled).toBe(false);
  });

  it('muestra estado de error con botón de reintento si falla la carga de la lista (C1)', () => {
    mockError.set('No se han podido cargar los movimientos.');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const errorEl = el.querySelector('[data-testid="estado-error-lista"]');
    expect(errorEl).toBeDefined();
    expect(errorEl?.textContent).toContain('No se han podido cargar los movimientos.');

    const btnReintentar = el.querySelector(
      '[data-testid="btn-reintentar-lista"]',
    ) as HTMLButtonElement;
    expect(btnReintentar).toBeDefined();
    btnReintentar.click();

    expect(mockReintentarPrimerBloque).toHaveBeenCalled();
  });

  describe('Carga continua con IntersectionObserver (T149, RF-053)', () => {
    it('no muestra botón "Cargar más" sino un centinela cuando tieneMas es verdadero (RF-053, T149)', () => {
      mockTieneMas.set(true);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const btnCargar = Array.from(
        el.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
      ).find((b) => b.textContent?.includes('Cargar más'));
      expect(btnCargar).toBeUndefined();

      const centinela = el.querySelector('[data-testid="centinela-carga-continua"]');
      expect(centinela).toBeDefined();
      expect(MockIntersectionObserver.instance?.elements.has(centinela!)).toBe(true);
    });

    it('pide el siguiente bloque cuando el centinela entra en pantalla y no hay carga en vuelo (RF-053, T149)', () => {
      mockTieneMas.set(true);
      mockCargando.set(false);
      fixture.detectChanges();

      MockIntersectionObserver.instance?.trigger(true);

      expect(mockCargarSiguienteBloque).toHaveBeenCalledTimes(1);
    });

    it('NO pide el siguiente bloque si ya hay una carga en curso (cargando=true) (T149)', () => {
      mockTieneMas.set(true);
      mockCargando.set(true);
      fixture.detectChanges();

      MockIntersectionObserver.instance?.trigger(true);

      expect(mockCargarSiguienteBloque).not.toHaveBeenCalled();
    });

    it('NO pide el siguiente bloque si tieneMas es falso (sin más cursor) (T149)', () => {
      mockTieneMas.set(false);
      mockCargando.set(false);
      fixture.detectChanges();

      MockIntersectionObserver.instance?.trigger(true);

      expect(mockCargarSiguienteBloque).not.toHaveBeenCalled();
    });

    it('NO pide el siguiente bloque si el centinela sale de pantalla (isIntersecting=false) (T149)', () => {
      mockTieneMas.set(true);
      mockCargando.set(false);
      fixture.detectChanges();

      MockIntersectionObserver.instance?.trigger(false);

      expect(mockCargarSiguienteBloque).not.toHaveBeenCalled();
    });

    it('si falla la carga del siguiente bloque, la lista permanece visible y se muestra error con reintento en el centinela (H-03, RF-053)', () => {
      mockTieneMas.set(true);
      mockErrorSiguienteBloque.set('No se ha podido cargar el siguiente bloque.');
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      // La lista de movimientos sigue visible
      const items = el.querySelectorAll('[data-testid^="movimiento-item-"]');
      expect(items.length).toBe(2);
      expect(el.querySelector('[data-testid="estado-error-lista"]')).toBeNull();

      // En el centinela se muestra el aviso y el botón de reintentar
      const centinelaError = el.querySelector('[data-testid="error-siguiente-bloque"]');
      expect(centinelaError).toBeDefined();
      expect(centinelaError?.textContent).toContain('No se ha podido cargar el siguiente bloque.');

      const btnReintentarSiguiente = el.querySelector(
        '[data-testid="btn-reintentar-siguiente-bloque"]',
      ) as HTMLButtonElement;
      expect(btnReintentarSiguiente).toBeDefined();
      btnReintentarSiguiente.click();

      expect(mockReintentarSiguienteBloque).toHaveBeenCalled();
    });
  });

  describe('Agrupación por día en la lista (T151, RF-068, RF-069, DESIGN.md §12.4)', () => {
    it('agrupa los movimientos por día en una tarjeta por día con cabecera h3 encima sin totales', () => {
      const el = fixture.nativeElement as HTMLElement;
      const cabeceras = el.querySelectorAll('h3');
      expect(cabeceras.length).toBe(2);

      expect(cabeceras[0].textContent?.trim()).toBe('15 oct 2026');
      expect(cabeceras[1].textContent?.trim()).toBe('14 oct 2026');

      // Las cabeceras no contienen ningún total del día (RF-068)
      expect(cabeceras[0].textContent).not.toContain('€');
      expect(cabeceras[1].textContent).not.toContain('€');

      // Cada día tiene su grupo/tarjeta
      const grupo1 = el.querySelector('[data-testid="grupo-dia-2026-10-15"]');
      const grupo2 = el.querySelector('[data-testid="grupo-dia-2026-10-14"]');
      expect(grupo1).toBeDefined();
      expect(grupo2).toBeDefined();
    });

    it('un día partido entre dos bloques se pinta en un solo grupo bajo la misma cabecera (RF-069, criterio T151)', () => {
      // Supongamos que llega un tercer movimiento con fecha 2026-10-14 (mismo día que el segundo)
      const tercerMovimiento: Movimiento = {
        ...MOVIMIENTOS_PRUEBA[1],
        codPublico: '33333333-3333-4333-8333-333333333333',
        dscMovimiento: 'Segundo movimiento del mismo día',
        fechaMovimiento: '2026-10-14',
      };

      mockMovimientos.set([...MOVIMIENTOS_PRUEBA, tercerMovimiento]);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const cabeceras = el.querySelectorAll('h3');
      // Siguen siendo solo 2 cabeceras (15 oct 2026 y 14 oct 2026), no se repite
      expect(cabeceras.length).toBe(2);
      expect(cabeceras[0].textContent?.trim()).toBe('15 oct 2026');
      expect(cabeceras[1].textContent?.trim()).toBe('14 oct 2026');

      // El grupo del día 14 contiene ambos movimientos en la misma tarjeta
      const grupoDia14 = el.querySelector('[data-testid="grupo-dia-2026-10-14"]');
      const itemsDia14 = grupoDia14?.querySelectorAll('[data-testid^="movimiento-item-"]');
      expect(itemsDia14?.length).toBe(2);
    });

    it('la cabecera de la sección es h2 para mantener jerarquía correcta con los h3 de día (RF-069)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const h2 = el.querySelector('h2');
      expect(h2).toBeDefined();
      expect(h2?.textContent?.trim()).toBe('Últimos movimientos');
    });
  });

  it('muestra estado vacío con bienvenida «Sin movimientos», deshabilitando búsqueda y filtros (T144, RF-040, RF-041, RF-042)', () => {
    mockMovimientos.set([]);
    mockEstaVacio.set(true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const vacioEl = el.querySelector('[data-testid="estado-vacio-bienvenida"]');
    expect(vacioEl).toBeDefined();
    expect(vacioEl?.querySelector('h3')?.textContent?.trim()).toBe('Sin movimientos');
    expect(vacioEl?.querySelector('h4')).toBeNull();
    expect(vacioEl?.textContent).toContain('Sin movimientos');
    expect(vacioEl?.textContent).toContain('Aún no has apuntado nada');

    // Botones de búsqueda, filtro y chips de tipo deshabilitados (RF-041)
    const btnBuscar = el.querySelector('[data-testid="btn-buscar-gastos"]') as HTMLButtonElement;
    const btnFiltrar = el.querySelector('[data-testid="btn-filtrar-gastos"]') as HTMLButtonElement;
    const chipTodos = (el.querySelector('[data-testid="chip-tipo-todos"] button') ?? el.querySelector('[data-testid="chip-tipo-todos"]')) as HTMLButtonElement;
    const chipIngresos = (el.querySelector('[data-testid="chip-tipo-ingresos"] button') ?? el.querySelector('[data-testid="chip-tipo-ingresos"]')) as HTMLButtonElement;
    const chipGastos = (el.querySelector('[data-testid="chip-tipo-gastos"] button') ?? el.querySelector('[data-testid="chip-tipo-gastos"]')) as HTMLButtonElement;

    expect(btnBuscar.disabled).toBe(true);
    expect(btnFiltrar.disabled).toBe(true);
    expect(chipTodos.disabled).toBe(true);
    expect(chipIngresos.disabled).toBe(true);
    expect(chipGastos.disabled).toBe(true);

    // En estado vacío la única vía al alta es el botón flotante de alta con sus dos opciones (RF-037, RF-042, DESIGN.md §12.12),
    // sin enlaces paralelos dentro de la tarjeta
    expect(el.querySelector('[data-testid="btn-anadir-primer-gasto"]')).toBeNull();
    expect(el.querySelector('[data-testid="btn-anadir-primer-ingreso"]')).toBeNull();
  });

  it('muestra estado sin coincidencias al filtrar, diferenciándolo visualmente del estado vacío (T091 criterio ✓, RF-043, RF-059)', () => {
    mockMovimientos.set([]);
    mockEstaVacio.set(false);
    mockTieneFiltrosActivos.set(true);
    mockCargando.set(false);
    component.buscadorVisible.set(true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const sinCoincidenciasEl = el.querySelector('[data-testid="estado-sin-coincidencias"]');
    expect(sinCoincidenciasEl).toBeDefined();
    expect(sinCoincidenciasEl?.querySelector('h3')?.textContent?.trim()).toBe('Sin coincidencias');
    expect(sinCoincidenciasEl?.querySelector('h4')).toBeNull();
    expect(sinCoincidenciasEl?.textContent).toContain('Sin coincidencias');
    expect(sinCoincidenciasEl?.textContent).toContain('No se han encontrado movimientos');

    // Botones de búsqueda y filtros permanecen habilitados en este estado (a diferencia del estado vacío por RF-041)
    const btnBuscar = el.querySelector('[data-testid="btn-buscar-gastos"]') as HTMLButtonElement;
    const btnFiltrar = el.querySelector('[data-testid="btn-filtrar-gastos"]') as HTMLButtonElement;
    expect(btnBuscar.disabled).toBe(false);
    expect(btnFiltrar.disabled).toBe(false);

    // No debe mostrar el mensaje de bienvenida ni el botón de alta del estado vacío (RF-043)
    const vacioEl = el.querySelector('[data-testid="estado-vacio-bienvenida"]');
    expect(vacioEl).toBeNull();
    const btnAltaVacio = el.querySelector('[data-testid="btn-anadir-primer-gasto"]');
    expect(btnAltaVacio).toBeNull();

    // Botón para limpiar filtros disponible
    const btnLimpiar = el.querySelector('[data-testid="btn-limpiar-filtros"]') as HTMLButtonElement;
    expect(btnLimpiar).toBeDefined();
    btnLimpiar.click();

    expect(mockLimpiarFiltros).toHaveBeenCalled();
    expect(component.buscadorVisible()).toBe(false);
  });

  describe('T141 · Filtro de tipo con chips sobre la lista (DESIGN.md §12.6, RF-041, RF-045, RF-055, RF-057)', () => {
    it('renderiza los tres chips encima de la lista y fuera de la hoja de filtros (DESIGN.md §12.6, RF-055)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const chipTodos = (el.querySelector('[data-testid="chip-tipo-todos"] button') ?? el.querySelector('[data-testid="chip-tipo-todos"]')) as HTMLButtonElement;
      const chipIngresos = (el.querySelector('[data-testid="chip-tipo-ingresos"] button') ?? el.querySelector('[data-testid="chip-tipo-ingresos"]')) as HTMLButtonElement;
      const chipGastos = (el.querySelector('[data-testid="chip-tipo-gastos"] button') ?? el.querySelector('[data-testid="chip-tipo-gastos"]')) as HTMLButtonElement;

      expect(chipTodos).toBeTruthy();
      expect(chipIngresos).toBeTruthy();
      expect(chipGastos).toBeTruthy();

      // Por defecto 'Todos' está seleccionado (DESIGN.md §8.11)
      expect(chipTodos.classList.contains('bg-tinta')).toBe(true);
      expect(chipTodos.classList.contains('text-sobre-tinta')).toBe(true);
      expect(chipIngresos.classList.contains('bg-tarjeta')).toBe(true);
      expect(chipGastos.classList.contains('bg-tarjeta')).toBe(true);

      // Objetivo táctil mínimo de 44px (Principio VI, DESIGN.md §8.11, min-h-9 y after:-inset-1.5)
      expect(chipTodos.classList.contains('min-h-9')).toBe(true);
      expect(chipTodos.classList.contains('after:-inset-1.5')).toBe(true);
      expect(chipIngresos.classList.contains('min-h-9')).toBe(true);
      expect(chipGastos.classList.contains('min-h-9')).toBe(true);

      // Flechas con colores respectivos (DESIGN.md §8.11)
      const iconoIngreso = chipIngresos.querySelector('app-icono svg') ?? chipIngresos.querySelector('app-icono');
      expect(iconoIngreso?.classList.contains('text-ingreso')).toBe(true);
      const iconoGasto = chipGastos.querySelector('app-icono svg') ?? chipGastos.querySelector('app-icono');
      expect(iconoGasto?.classList.contains('text-gasto')).toBe(true);
    });

    it('pulsar chip Ingresos llama a establecerFiltros con tipo ingreso (RF-055, RF-057)', async () => {
      const el = fixture.nativeElement as HTMLElement;
      const chipIngresos = (el.querySelector('[data-testid="chip-tipo-ingresos"] button') ?? el.querySelector('[data-testid="chip-tipo-ingresos"]')) as HTMLButtonElement;

      chipIngresos.click();
      fixture.detectChanges();

      expect(mockEstablecerFiltros).toHaveBeenCalledWith({ tipo: 'ingreso' });
    });

    it('pulsar chip Gastos llama a establecerFiltros con tipo gasto (RF-055, RF-057)', async () => {
      const el = fixture.nativeElement as HTMLElement;
      const chipGastos = (el.querySelector('[data-testid="chip-tipo-gastos"] button') ?? el.querySelector('[data-testid="chip-tipo-gastos"]')) as HTMLButtonElement;

      chipGastos.click();
      fixture.detectChanges();

      expect(mockEstablecerFiltros).toHaveBeenCalledWith({ tipo: 'gasto' });
    });

    it('en estado vacío, los tres chips se presentan deshabilitados (RF-041)', () => {
      mockEstaVacio.set(true);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const chipTodos = (el.querySelector('[data-testid="chip-tipo-todos"] button') ?? el.querySelector('[data-testid="chip-tipo-todos"]')) as HTMLButtonElement;
      const chipIngresos = (el.querySelector('[data-testid="chip-tipo-ingresos"] button') ?? el.querySelector('[data-testid="chip-tipo-ingresos"]')) as HTMLButtonElement;
      const chipGastos = (el.querySelector('[data-testid="chip-tipo-gastos"] button') ?? el.querySelector('[data-testid="chip-tipo-gastos"]')) as HTMLButtonElement;

      expect(chipTodos.disabled).toBe(true);
      expect(chipIngresos.disabled).toBe(true);
      expect(chipGastos.disabled).toBe(true);
    });
  });

  describe('T082 · Borrado desde la lista con menú de acciones (RF-060, RF-094 a RF-096, RF-135, RF-136)', () => {
    it('despliega menú contextual de acciones al pulsar el botón ⋮ accesible con dedo y cursor (RF-060, RF-135)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const btnAcciones = el.querySelector(
        '[data-testid="btn-acciones-11111111-1111-4111-8111-111111111111"]',
      ) as HTMLButtonElement;
      expect(btnAcciones).toBeTruthy();
      expect(btnAcciones.getAttribute('aria-haspopup')).toBe('menu');
      expect(btnAcciones.getAttribute('aria-expanded')).toBe('false');

      btnAcciones.click();
      fixture.detectChanges();

      expect(btnAcciones.getAttribute('aria-expanded')).toBe('true');

      const menu = document.querySelector('[data-testid="menu-acciones-desplegable"]');
      expect(menu).toBeTruthy();
      expect(menu?.classList.contains('shadow-menu')).toBe(true);

      const btnEliminar = document.querySelector(
        '[data-testid="btn-eliminar-accion-11111111-1111-4111-8111-111111111111"]',
      ) as HTMLButtonElement;
      expect(btnEliminar).toBeTruthy();
      expect(btnEliminar.textContent).toContain('Eliminar');
    });

    it('elimina el movimiento desde la lista solicitando confirmación explícita (RF-060, RF-095, RF-136)', async () => {
      mockConfirmar.mockResolvedValue(true);
      const el = fixture.nativeElement as HTMLElement;
      const btnAcciones = el.querySelector(
        '[data-testid="btn-acciones-11111111-1111-4111-8111-111111111111"]',
      ) as HTMLButtonElement;
      btnAcciones.click();
      fixture.detectChanges();

      await component.confirmarYEliminar(MOVIMIENTOS_PRUEBA[0], new MouseEvent('click'));

      expect(mockConfirmar).toHaveBeenCalledWith(
        expect.objectContaining({
          titulo: '¿Eliminar este gasto?',
          textoConfirmar: 'Eliminar',
          tipo: 'destructivo',
        }),
      );
      expect(mockEliminarMovimiento).toHaveBeenCalledWith('11111111-1111-4111-8111-111111111111');
      expect(mockMostrarExito).toHaveBeenCalledWith('Gasto eliminado correctamente');
    });

    it('elimina un ingreso solicitando confirmación con texto adaptado al tipo (T140, RF-060, RF-095)', async () => {
      mockConfirmar.mockResolvedValue(true);
      await component.confirmarYEliminar(MOVIMIENTOS_PRUEBA[1], new MouseEvent('click'));

      expect(mockConfirmar).toHaveBeenCalledWith(
        expect.objectContaining({
          titulo: '¿Eliminar este ingreso?',
          textoConfirmar: 'Eliminar',
          tipo: 'destructivo',
        }),
      );
      expect(mockEliminarMovimiento).toHaveBeenCalledWith('22222222-2222-4222-8222-222222222222');
      expect(mockMostrarExito).toHaveBeenCalledWith('Ingreso eliminado correctamente');
    });

    it('no elimina el movimiento si el usuario cancela la confirmación (RF-095)', async () => {
      mockConfirmar.mockResolvedValue(false);
      const el = fixture.nativeElement as HTMLElement;
      const btnAcciones = el.querySelector(
        '[data-testid="btn-acciones-11111111-1111-4111-8111-111111111111"]',
      ) as HTMLButtonElement;
      btnAcciones.click();
      fixture.detectChanges();

      await component.confirmarYEliminar(MOVIMIENTOS_PRUEBA[0], new MouseEvent('click'));

      expect(mockConfirmar).toHaveBeenCalled();
      expect(mockEliminarMovimiento).not.toHaveBeenCalled();
    });

    it('muestra el mensaje del servidor cuando eliminarMovimiento falla con un 400 (EM-003)', async () => {
      mockConfirmar.mockResolvedValue(true);
      const error400 = new HttpErrorResponse({
        status: 400,
        error: { codigo: 'VALIDACION', mensaje: 'Movimiento bloqueado por auditoría' },
      });
      mockEliminarMovimiento.mockRejectedValue(error400);

      await component.confirmarYEliminar(MOVIMIENTOS_PRUEBA[0], new MouseEvent('click'));

      expect(mockMostrarError).toHaveBeenCalledWith('Movimiento bloqueado por auditoría');
    });

    it('muestra el mensaje del servidor cuando eliminarMovimiento falla con un 4xx (T082, EM-035, R-4)', async () => {
      mockConfirmar.mockResolvedValue(true);
      const error404 = new HttpErrorResponse({
        status: 404,
        error: { codigo: 'NO_ENCONTRADO', mensaje: 'El recurso solicitado no existe' },
      });
      mockEliminarMovimiento.mockRejectedValue(error404);

      await component.confirmarYEliminar(MOVIMIENTOS_PRUEBA[0], new MouseEvent('click'));

      expect(mockMostrarError).toHaveBeenCalledWith('El recurso solicitado no existe');
    });

    it('muestra el mensaje genérico cuando eliminarMovimiento falla con un 500 o error de red (T082, EM-035, R-4)', async () => {
      mockConfirmar.mockResolvedValue(true);
      const error500 = new HttpErrorResponse({
        status: 500,
        error: { codigo: 'ERROR_INTERNO', mensaje: 'Error interno del servidor' },
      });
      mockEliminarMovimiento.mockRejectedValue(error500);

      await component.confirmarYEliminar(MOVIMIENTOS_PRUEBA[0], new MouseEvent('click'));

      expect(mockMostrarError).toHaveBeenCalledWith(
        'No se ha podido eliminar el gasto. Inténtalo de nuevo.',
      );
    });
  });

  describe('T088 · Acceso y apertura del panel de filtros (RF-055, RF-063)', () => {
    it('el botón de filtros está habilitado con movimientos y despliega la hoja de filtros al pulsarlo', () => {
      const el = fixture.nativeElement as HTMLElement;
      const btnFiltrar = el.querySelector('[data-testid="btn-filtrar-gastos"]') as HTMLButtonElement;
      expect(btnFiltrar).toBeTruthy();
      expect(btnFiltrar.disabled).toBe(false);

      btnFiltrar.click();
      fixture.detectChanges();

      expect(component.mostrarFiltros()).toBe(true);

      const sheet = el.querySelector('[data-testid="panel-filtros-sheet"]');
      expect(sheet).toBeTruthy();
    });
  });

  describe('T089 · Buscador textual desplegable (RF-054)', () => {
    it('el botón de búsqueda está habilitado con movimientos y despliega el componente buscador al pulsarlo', () => {
      const el = fixture.nativeElement as HTMLElement;
      const btnBuscar = el.querySelector('[data-testid="btn-buscar-gastos"]') as HTMLButtonElement;
      expect(btnBuscar).toBeTruthy();
      expect(btnBuscar.disabled).toBe(false);

      btnBuscar.click();
      fixture.detectChanges();

      expect(component.buscadorVisible()).toBe(true);

      const buscador = el.querySelector('[data-testid="contenedor-buscador"]');
      expect(buscador).toBeTruthy();
    });
  });

  describe('T180 · Duplicar desde el menú de acciones (RF-060, RF-140, RF-142, RF-144, CE-009)', () => {
    it('muestra «Duplicar» antes de «Eliminar» en el menú de acciones con al menos 44px de alto (RF-060, DESIGN.md §12.9)', () => {
      const btnAcciones = fixture.nativeElement.querySelector(
        `[data-testid="btn-acciones-${MOVIMIENTOS_PRUEBA[0].codPublico}"]`,
      ) as HTMLButtonElement;
      btnAcciones.click();
      fixture.detectChanges();

      const menu = document.querySelector('[data-testid="menu-acciones-desplegable"]');
      expect(menu).toBeTruthy();

      const botones = menu?.querySelectorAll('button');
      expect(botones?.length).toBe(3);
      expect(botones?.[0].textContent?.trim()).toContain('Editar');
      expect(botones?.[1].textContent?.trim()).toContain('Duplicar');
      expect(botones?.[2].textContent?.trim()).toContain('Eliminar');

      // Botón duplicar tiene identificador accesible y min-h 44px
      const btnDuplicar = document.querySelector(
        `[data-testid="btn-duplicar-accion-${MOVIMIENTOS_PRUEBA[0].codPublico}"]`,
      ) as HTMLButtonElement;
      expect(btnDuplicar).toBeTruthy();
      expect(btnDuplicar.disabled).toBe(false);
    });

    it('duplica con la fecha de hoy del dispositivo y muestra mensaje de éxito (RF-140, RF-141)', async () => {
      const btnAcciones = fixture.nativeElement.querySelector(
        `[data-testid="btn-acciones-${MOVIMIENTOS_PRUEBA[0].codPublico}"]`,
      ) as HTMLButtonElement;
      btnAcciones.click();
      fixture.detectChanges();

      const btnDuplicar = document.querySelector(
        `[data-testid="btn-duplicar-accion-${MOVIMIENTOS_PRUEBA[0].codPublico}"]`,
      ) as HTMLButtonElement;

      btnDuplicar.click();
      fixture.detectChanges();

      expect(mockDuplicarMovimiento).toHaveBeenCalledWith(
        MOVIMIENTOS_PRUEBA[0].codPublico,
        expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      );
      expect(component.menuAbiertoCodPublico()).toBeNull();

      await fixture.whenStable();
      expect(mockMostrarExito).toHaveBeenCalledWith('Gasto duplicado correctamente');
    });

    it('protección contra doble pulsación: una segunda pulsación mientras la primera sigue en curso no crea otra copia (RF-144)', async () => {
      let resolverDuplicar!: () => void;
      mockDuplicarMovimiento.mockImplementation(
        () =>
          new Promise<void>((resolve) => {
            resolverDuplicar = resolve;
          }),
      );

      // Lanzar primera pulsación
      const p1 = component.duplicar(MOVIMIENTOS_PRUEBA[0], new MouseEvent('click'));

      // Segunda pulsación sobre el mismo movimiento mientras p1 sigue en vuelo
      const p2 = component.duplicar(MOVIMIENTOS_PRUEBA[0], new MouseEvent('click'));

      expect(mockDuplicarMovimiento).toHaveBeenCalledTimes(1);

      resolverDuplicar();
      await Promise.all([p1, p2]);

      // Tras terminar la primera, una nueva pulsación sí crea otra copia (RF-144)
      mockDuplicarMovimiento.mockResolvedValue(undefined);
      await component.duplicar(MOVIMIENTOS_PRUEBA[0], new MouseEvent('click'));
      expect(mockDuplicarMovimiento).toHaveBeenCalledTimes(2);
    });
  });

  describe('T181 · Duplicar deshabilitado con categoría desactivada (RF-143, DESIGN.md §12.9)', () => {
    it('con categoría desactivada la opción aparece deshabilitada y muestra «Su categoría está desactivada» debajo (RF-143)', () => {
      const movimientoConCategoriaDesactivada: Movimiento = {
        ...MOVIMIENTOS_PRUEBA[0],
        codPublico: '99999999-9999-4999-8999-999999999999',
        categoria: {
          ...MOVIMIENTOS_PRUEBA[0].categoria,
          activa: false,
        },
      };

      mockMovimientos.set([movimientoConCategoriaDesactivada]);
      fixture.detectChanges();

      const btnAcciones = fixture.nativeElement.querySelector(
        `[data-testid="btn-acciones-${movimientoConCategoriaDesactivada.codPublico}"]`,
      ) as HTMLButtonElement;
      btnAcciones.click();
      fixture.detectChanges();

      const btnDuplicar = document.querySelector(
        `[data-testid="btn-duplicar-accion-${movimientoConCategoriaDesactivada.codPublico}"]`,
      ) as HTMLButtonElement;
      expect(btnDuplicar).toBeTruthy();
      expect(btnDuplicar.getAttribute('aria-disabled')).toBe('true');

      const motivo = document.querySelector('[data-testid="motivo-duplicar-deshabilitado"]');
      expect(motivo).toBeTruthy();
      expect(motivo?.textContent?.trim()).toBe('Su categoría está desactivada');
    });

    it('si el servidor responde 409 al duplicar, se muestra error y la lista se recarga (RF-143, T181)', async () => {
      const error409 = new HttpErrorResponse({
        status: 409,
        error: { codigo: 'CATEGORIA_DESACTIVADA', mensaje: 'Categoría desactivada' },
      });
      mockDuplicarMovimiento.mockRejectedValue(error409);

      await component.duplicar(MOVIMIENTOS_PRUEBA[0], new MouseEvent('click'));

      expect(mockMostrarError).toHaveBeenCalledWith(
        'No se puede duplicar el movimiento porque su categoría está desactivada.',
      );
      expect(mockReintentarPrimerBloque).toHaveBeenCalled();
    });
  });

  describe('T206 · «Editar» en el menú de acciones de la lista (RF-060, RF-180)', () => {
    it('el menú ofrece Editar · Duplicar · Eliminar en ese orden con el aspecto de DESIGN.md §13.2', () => {
      const btnAcciones = fixture.nativeElement.querySelector(
        `[data-testid="btn-acciones-${MOVIMIENTOS_PRUEBA[0].codPublico}"]`,
      ) as HTMLButtonElement;
      btnAcciones.click();
      fixture.detectChanges();

      const menu = document.querySelector('[data-testid="menu-acciones-desplegable"]');
      expect(menu).toBeTruthy();

      const botones = Array.from(menu?.querySelectorAll('button') ?? []);
      expect(botones.length).toBe(3);
      expect(botones[0].textContent?.trim()).toContain('Editar');
      expect(botones[1].textContent?.trim()).toContain('Duplicar');
      expect(botones[2].textContent?.trim()).toContain('Eliminar');

      // Aspecto del botón Editar (DESIGN.md §8.15): min-h 44px (min-h-11), icono de 18px (size-4.5) en texto-2, texto body-md en tinta
      const btnEditar = document.querySelector(
        `[data-testid="btn-editar-accion-${MOVIMIENTOS_PRUEBA[0].codPublico}"]`,
      ) as HTMLButtonElement;
      expect(btnEditar).toBeTruthy();
      expect(btnEditar.classList.contains('min-h-11')).toBe(true);
      expect(btnEditar.classList.contains('text-body-md')).toBe(true);

      const svgEditar = btnEditar.querySelector('svg');
      expect(svgEditar).toBeTruthy();
      expect(svgEditar?.classList.contains('size-4.5')).toBe(true);
      expect(svgEditar?.classList.contains('text-texto-2')).toBe(true);
    });

    it('«Editar» navega a la ruta de edición con origen lista y cierra el menú (RF-180)', () => {
      const btnAcciones = fixture.nativeElement.querySelector(
        `[data-testid="btn-acciones-${MOVIMIENTOS_PRUEBA[0].codPublico}"]`,
      ) as HTMLButtonElement;
      btnAcciones.click();
      fixture.detectChanges();

      const btnEditar = document.querySelector(
        `[data-testid="btn-editar-accion-${MOVIMIENTOS_PRUEBA[0].codPublico}"]`,
      ) as HTMLButtonElement;
      expect(btnEditar).toBeTruthy();

      const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
      btnEditar.click();
      fixture.detectChanges();

      expect(navigateSpy).toHaveBeenCalledWith(
        ['/movimientos', MOVIMIENTOS_PRUEBA[0].codPublico, 'editar'],
        { state: { origen: 'lista' } },
      );
      expect(component.menuAbiertoCodPublico()).toBeNull();
    });

    it('«Editar» está habilitado también con la categoría desactivada (RF-180)', () => {
      const movimientoConCategoriaDesactivada: Movimiento = {
        ...MOVIMIENTOS_PRUEBA[0],
        codPublico: '88888888-8888-4888-8888-888888888888',
        categoria: {
          ...MOVIMIENTOS_PRUEBA[0].categoria,
          activa: false,
        },
      };

      mockMovimientos.set([movimientoConCategoriaDesactivada]);
      fixture.detectChanges();

      const btnAcciones = fixture.nativeElement.querySelector(
        `[data-testid="btn-acciones-${movimientoConCategoriaDesactivada.codPublico}"]`,
      ) as HTMLButtonElement;
      btnAcciones.click();
      fixture.detectChanges();

      const btnEditar = document.querySelector(
        `[data-testid="btn-editar-accion-${movimientoConCategoriaDesactivada.codPublico}"]`,
      ) as HTMLButtonElement;
      const btnDuplicar = document.querySelector(
        `[data-testid="btn-duplicar-accion-${movimientoConCategoriaDesactivada.codPublico}"]`,
      ) as HTMLButtonElement;

      // Duplicar está deshabilitado
      expect(btnDuplicar.getAttribute('aria-disabled')).toBe('true');

      // Editar permanece habilitado
      expect(btnEditar).toBeTruthy();
      expect(btnEditar.disabled).toBe(false);
      expect(btnEditar.getAttribute('aria-disabled')).toBeNull();

      // Al pulsar Editar navega igualmente con origen lista
      const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
      btnEditar.click();

      expect(navigateSpy).toHaveBeenCalledWith(
        ['/movimientos', movimientoConCategoriaDesactivada.codPublico, 'editar'],
        { state: { origen: 'lista' } },
      );
    });
  });

  describe('T207 · Visibilidad de la cabecera (RF-177)', () => {
    it('emite cabeceraVisible cuando el bloque cabecera entra o sale del viewport', () => {
      const emisionSpy = vi.fn();
      component.cabeceraVisible.subscribe(emisionSpy);

      // El primer observer en MockIntersectionObserver.instances es el observerCabecera
      const observerCabecera = MockIntersectionObserver.instances[0];
      expect(observerCabecera).toBeTruthy();
      expect(observerCabecera.elements.size).toBe(1);

      observerCabecera.trigger(false);
      expect(emisionSpy).toHaveBeenCalledWith(false);

      observerCabecera.trigger(true);
      expect(emisionSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('T209 · Lista sin role="feed" (RF-069, DP-59, D-34)', () => {
    it('el contenedor de la lista no tiene role="feed" ni aria-busy, conservando sections y articles', () => {
      const el = fixture.nativeElement as HTMLElement;
      const feed = el.querySelector('[role="feed"]');
      expect(feed).toBeNull();

      const ariaBusy = el.querySelector('[aria-busy]');
      expect(ariaBusy).toBeNull();

      const secciones = el.querySelectorAll('section[data-testid^="grupo-dia-"]');
      expect(secciones.length).toBeGreaterThan(0);
      for (const seccion of Array.from(secciones)) {
        const h3 = seccion.querySelector('h3');
        expect(h3).toBeTruthy();
      }

      const articulos = el.querySelectorAll('article[data-testid^="movimiento-item-"]');
      expect(articulos.length).toBe(2);
    });
  });

  describe('T251 · Menú de acciones en superposición (H-04, H-19, RF-135, RF-180)', () => {
    it('abre el menú en superposición de la primera fila en un contenedor bajo sin recortarse (H-04, T251)', async () => {
      // Simular contenedor con altura reducida
      const contenedor = fixture.nativeElement.querySelector(
        '[data-testid="contenedor-scroll-lista"]',
      ) as HTMLElement;
      expect(contenedor).toBeTruthy();
      contenedor.style.height = '170px';
      contenedor.style.overflowY = 'auto';

      const btnAcciones = fixture.nativeElement.querySelector(
        `[data-testid="btn-acciones-${MOVIMIENTOS_PRUEBA[0].codPublico}"]`,
      ) as HTMLButtonElement;
      expect(btnAcciones).toBeTruthy();

      btnAcciones.click();
      fixture.detectChanges();
      await fixture.whenStable();

      // El menú se proyecta en .cdk-overlay-container, fuera del contenedor con scroll
      const overlayPane = document.querySelector('.cdk-overlay-container .cdk-overlay-pane');
      expect(overlayPane).toBeTruthy();

      const menu = document.querySelector('[data-testid="menu-acciones-desplegable"]');
      expect(menu).toBeTruthy();
      // Las 3 opciones están presentes y accesibles
      const botones = menu?.querySelectorAll('button');
      expect(botones?.length).toBe(3);
      expect(botones?.[0].textContent).toContain('Editar');
      expect(botones?.[1].textContent).toContain('Duplicar');
      expect(botones?.[2].textContent).toContain('Eliminar');
    });

    it('abre el menú de una fila de abajo con la lista desplazada y mantiene el foco en «Editar» (H-19, T251)', async () => {
      const contenedor = fixture.nativeElement.querySelector(
        '[data-testid="contenedor-scroll-lista"]',
      ) as HTMLElement;
      expect(contenedor).toBeTruthy();
      // Desplazamos la lista 200px
      contenedor.scrollTop = 200;
      contenedor.dispatchEvent(new Event('scroll'));
      fixture.detectChanges();

      // Abrimos el menú de la segunda fila (fila inferior)
      const btnAcciones = fixture.nativeElement.querySelector(
        `[data-testid="btn-acciones-${MOVIMIENTOS_PRUEBA[1].codPublico}"]`,
      ) as HTMLButtonElement;
      expect(btnAcciones).toBeTruthy();

      btnAcciones.click();
      fixture.detectChanges();
      await fixture.whenStable();

      // El menú permanece abierto a pesar del desplazamiento
      expect(component.menuAbiertoCodPublico()).toBe(MOVIMIENTOS_PRUEBA[1].codPublico);

      const menu = document.querySelector('[data-testid="menu-acciones-desplegable"]');
      expect(menu).toBeTruthy();

      // El foco se transfiere a la primera opción («Editar») y el menú no se cierra
      await new Promise((r) => setTimeout(r, 10));
      const btnEditar = document.querySelector(
        `[data-testid="btn-editar-accion-${MOVIMIENTOS_PRUEBA[1].codPublico}"]`,
      ) as HTMLButtonElement;
      expect(btnEditar).toBeTruthy();
      expect(document.activeElement).toBe(btnEditar);
    });

    it('al pulsar Tab dentro del menú de acciones devuelve el foco al botón disparador (H-21, T251)', async () => {
      const btnAcciones = fixture.nativeElement.querySelector(
        `[data-testid="btn-acciones-${MOVIMIENTOS_PRUEBA[0].codPublico}"]`,
      ) as HTMLButtonElement;
      expect(btnAcciones).toBeTruthy();

      btnAcciones.click();
      fixture.detectChanges();
      await fixture.whenStable();

      const menu = document.querySelector('[data-testid="menu-acciones-desplegable"]') as HTMLElement;
      expect(menu).toBeTruthy();

      const eventoTab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
      menu.dispatchEvent(eventoTab);
      fixture.detectChanges();
      await fixture.whenStable();

      expect(eventoTab.defaultPrevented).toBe(true);
      expect(component.menuAbiertoCodPublico()).toBeNull();
      expect(document.activeElement).toBe(btnAcciones);
    });

    it('el contenedor de la lista tiene la directiva cdkScrollable para sincronizar la superposición al desplazar (H-20, T251)', () => {
      const contenedor = fixture.nativeElement.querySelector(
        '[data-testid="contenedor-scroll-lista"]',
      ) as HTMLElement;
      expect(contenedor).toBeTruthy();
      expect(contenedor.hasAttribute('cdkscrollable') || contenedor.hasAttribute('cdk-scrollable')).toBe(true);
    });

    it('cierra el menú cuando el disparador sale del contenedor al desplazar la lista (H-22, T251)', async () => {
      const contenedor = fixture.nativeElement.querySelector(
        '[data-testid="contenedor-scroll-lista"]',
      ) as HTMLElement;
      expect(contenedor).toBeTruthy();
      contenedor.style.height = '200px';

      const btnAcciones = fixture.nativeElement.querySelector(
        `[data-testid="btn-acciones-${MOVIMIENTOS_PRUEBA[0].codPublico}"]`,
      ) as HTMLButtonElement;
      expect(btnAcciones).toBeTruthy();

      btnAcciones.click();
      fixture.detectChanges();
      await fixture.whenStable();

      expect(component.menuAbiertoCodPublico()).toBe(MOVIMIENTOS_PRUEBA[0].codPublico);
      expect(document.querySelector('[data-testid="menu-acciones-desplegable"]')).toBeTruthy();

      // Simular que el disparador se ha desplazado fuera del contenedor
      vi.spyOn(contenedor, 'getBoundingClientRect').mockReturnValue({
        top: 600,
        bottom: 800,
        height: 200,
        left: 0,
        right: 500,
        width: 500,
      } as DOMRect);

      vi.spyOn(btnAcciones, 'getBoundingClientRect').mockReturnValue({
        top: 850,
        bottom: 894,
        height: 44,
        left: 450,
        right: 494,
        width: 44,
      } as DOMRect);

      contenedor.dispatchEvent(new Event('scroll'));
      fixture.detectChanges();
      await fixture.whenStable();

      expect(component.menuAbiertoCodPublico()).toBeNull();
      expect(document.querySelector('[data-testid="menu-acciones-desplegable"]')).toBeNull();
      expect(document.activeElement).toBe(btnAcciones);
    });
  });

  describe('Movimientos generados por recurrentes (T302, RF-207)', () => {
    it('muestra el icono de repetición con texto «Recurrente» solo cuando generadoPorRecurrente es true', () => {
      mockMovimientos.set([
        { ...MOVIMIENTOS_PRUEBA[0], generadoPorRecurrente: false },
        { ...MOVIMIENTOS_PRUEBA[1], generadoPorRecurrente: true },
      ]);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const iconos = el.querySelectorAll('[data-testid="icono-movimiento-recurrente"]');
      expect(iconos).toHaveLength(1);
      expect(iconos[0].querySelector('.sr-only')?.textContent?.trim()).toBe('Recurrente');
      expect(iconos[0].classList.contains('shrink-0')).toBe(true);
    });
  });
});
