import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Categoria, TipoMovimiento } from '@gastos/shared';

import { CatalogosService } from '../../../core/catalogos.service';
import { CategoriasService } from '../../../core/categorias.service';
import { MovimientosStore } from '../movimientos.store';
import { FiltrosComponent } from './filtros.component';

const CATEGORIAS_PRUEBA: Categoria[] = [
  // Gastos Nivel 1
  { codCategoria: 20000, dscCategoria: 'Alimentación', tipoMovimiento: 'gasto', nivel: 1, codPadre: null, orden: 1, codIcono: 1 },
  { codCategoria: 30000, dscCategoria: 'Transporte', tipoMovimiento: 'gasto', nivel: 1, codPadre: null, orden: 2, codIcono: 2 },
  // Gastos Nivel 2
  { codCategoria: 20100, dscCategoria: 'Supermercado', tipoMovimiento: 'gasto', nivel: 2, codPadre: 20000, orden: 1, codIcono: null },
  { codCategoria: 20200, dscCategoria: 'Restauración', tipoMovimiento: 'gasto', nivel: 2, codPadre: 20000, orden: 2, codIcono: null },
  // Gastos Nivel 3
  { codCategoria: 20101, dscCategoria: 'Fruta y verdura', tipoMovimiento: 'gasto', nivel: 3, codPadre: 20100, orden: 1, codIcono: null },
  { codCategoria: 20102, dscCategoria: 'Panadería', tipoMovimiento: 'gasto', nivel: 3, codPadre: 20100, orden: 2, codIcono: null },
  // Ingresos Nivel 1
  { codCategoria: 500000, dscCategoria: 'Trabajo', tipoMovimiento: 'ingreso', nivel: 1, codPadre: null, orden: 1, codIcono: 21 },
  { codCategoria: 510000, dscCategoria: 'Actividad profesional', tipoMovimiento: 'ingreso', nivel: 1, codPadre: null, orden: 2, codIcono: 22 },
  // Ingresos Nivel 2
  { codCategoria: 501000, dscCategoria: 'Nómina fija', tipoMovimiento: 'ingreso', nivel: 2, codPadre: 500000, orden: 1, codIcono: null },
];

describe('FiltrosComponent (T088, T141, RF-055, RF-063)', () => {
  let fixture: ComponentFixture<FiltrosComponent>;
  let component: FiltrosComponent;

  const mockCategorias = signal<readonly Categoria[]>(CATEGORIAS_PRUEBA);
  const mockTipo = signal<TipoMovimiento | null>(null);
  const mockDesde = signal<string | null>(null);
  const mockHasta = signal<string | null>(null);
  const mockCatN1 = signal<number | null>(null);
  const mockCatN2 = signal<number | null>(null);
  const mockCatN3 = signal<number | null>(null);
  const mockEstablecerFiltros = vi.fn().mockResolvedValue(undefined);

  beforeEach(async () => {
    mockCategorias.set(CATEGORIAS_PRUEBA);
    mockTipo.set(null);
    mockDesde.set(null);
    mockHasta.set(null);
    mockCatN1.set(null);
    mockCatN2.set(null);
    mockCatN3.set(null);
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [FiltrosComponent],
      providers: [
        {
          provide: CatalogosService,
          useValue: {
            categorias: mockCategorias,
            cargarCatalogos: vi.fn().mockResolvedValue(undefined),
          },
        },
        {
          provide: MovimientosStore,
          useValue: {
            tipo: mockTipo,
            desde: mockDesde,
            hasta: mockHasta,
            categoriaN1: mockCatN1,
            categoriaN2: mockCatN2,
            categoriaN3: mockCatN3,
            establecerFiltros: mockEstablecerFiltros,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FiltrosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('con tipo Todos (null), muestra ambos árboles distinguibles en optgroups (RF-063, T141)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const optgroupGastos = el.querySelector('[data-testid="optgroup-gastos"]') as HTMLOptGroupElement;
    const optgroupIngresos = el.querySelector('[data-testid="optgroup-ingresos"]') as HTMLOptGroupElement;

    expect(optgroupGastos).toBeTruthy();
    expect(optgroupGastos.label).toBe('Gastos');
    expect(optgroupGastos.querySelectorAll('option')).toHaveLength(2); // Alimentación, Transporte

    expect(optgroupIngresos).toBeTruthy();
    expect(optgroupIngresos.label).toBe('Ingresos');
    expect(optgroupIngresos.querySelectorAll('option')).toHaveLength(2); // Trabajo, Actividad profesional
  });

  it('con tipo gasto, el selector N1 ofrece solo categorías de gasto (RF-063, T141)', () => {
    mockTipo.set('gasto');
    fixture = TestBed.createComponent(FiltrosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="optgroup-gastos"]')).toBeNull();
    expect(el.querySelector('[data-testid="optgroup-ingresos"]')).toBeNull();

    const selectN1 = el.querySelector('[data-testid="select-filtro-n1"]') as HTMLSelectElement;
    const options = Array.from(selectN1.options).map((o) => o.text);
    expect(options).toContain('Alimentación');
    expect(options).toContain('Transporte');
    expect(options).not.toContain('Trabajo');
    expect(options).not.toContain('Actividad profesional');
  });

  it('con tipo ingreso, el selector N1 ofrece solo categorías de ingreso (RF-063, T141)', () => {
    mockTipo.set('ingreso');
    fixture = TestBed.createComponent(FiltrosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-filtro-n1"]') as HTMLSelectElement;
    const options = Array.from(selectN1.options).map((o) => o.text);
    expect(options).toContain('Trabajo');
    expect(options).toContain('Actividad profesional');
    expect(options).not.toContain('Alimentación');
    expect(options).not.toContain('Transporte');
  });

  it('resuelve los tres niveles de categoría en cascada enteramente en memoria (T088 criterio ✓, RF-055, RF-063)', () => {
    mockTipo.set('gasto');
    fixture = TestBed.createComponent(FiltrosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-filtro-n1"]') as HTMLSelectElement;
    const selectN2 = el.querySelector('[data-testid="select-filtro-n2"]') as HTMLSelectElement;
    const selectN3 = el.querySelector('[data-testid="select-filtro-n3"]') as HTMLSelectElement;

    expect(selectN1).toBeTruthy();
    expect(selectN2).toBeTruthy();
    expect(selectN3).toBeTruthy();

    // Inicialmente N2 y N3 están deshabilitados porque no hay N1 seleccionado
    expect(selectN2.disabled).toBe(true);
    expect(selectN3.disabled).toBe(true);

    // Opciones en N1 corresponden a las categorías nivel 1 de gastos
    expect(component.categoriasN1()).toHaveLength(2);
    expect(component.categoriasN1()[0].dscCategoria).toBe('Alimentación');
    expect(component.categoriasN1()[1].dscCategoria).toBe('Transporte');

    // Seleccionamos Alimentación (20000) en N1
    selectN1.value = '20000';
    selectN1.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(component.codN1()).toBe(20000);
    expect(component.codN2()).toBeNull();
    expect(component.codN3()).toBeNull();

    // N2 ahora está habilitado y contiene las subcategorías de Alimentación
    expect(selectN2.disabled).toBe(false);
    expect(component.categoriasN2()).toHaveLength(2);
    expect(component.categoriasN2()[0].dscCategoria).toBe('Supermercado');
    expect(component.categoriasN2()[1].dscCategoria).toBe('Restauración');

    // Seleccionamos Supermercado (20100) en N2
    selectN2.value = '20100';
    selectN2.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(component.codN2()).toBe(20100);
    expect(component.codN3()).toBeNull();

    // N3 ahora está habilitado y contiene el detalle de Supermercado
    expect(selectN3.disabled).toBe(false);
    expect(component.categoriasN3()).toHaveLength(2);
    expect(component.categoriasN3()[0].dscCategoria).toBe('Fruta y verdura');
    expect(component.categoriasN3()[1].dscCategoria).toBe('Panadería');

    // Seleccionamos Fruta y verdura (20101) en N3
    selectN3.value = '20101';
    selectN3.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(component.codN3()).toBe(20101);
  });

  it('cambiar un nivel descarta inmediatamente las selecciones inferiores (RF-063)', () => {
    mockTipo.set('gasto');
    fixture = TestBed.createComponent(FiltrosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-filtro-n1"]') as HTMLSelectElement;
    const selectN2 = el.querySelector('[data-testid="select-filtro-n2"]') as HTMLSelectElement;
    const selectN3 = el.querySelector('[data-testid="select-filtro-n3"]') as HTMLSelectElement;

    // Seleccionamos N1 -> N2 -> N3
    selectN1.value = '20000';
    selectN1.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    selectN2.value = '20100';
    selectN2.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    selectN3.value = '20101';
    selectN3.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(component.codN1()).toBe(20000);
    expect(component.codN2()).toBe(20100);
    expect(component.codN3()).toBe(20101);

    // Cambiar N2 descarta N3
    selectN2.value = '20200'; // Restauración
    selectN2.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(component.codN2()).toBe(20200);
    expect(component.codN3()).toBeNull();

    // Cambiar N1 descarta N2 y N3
    selectN1.value = '30000'; // Transporte
    selectN1.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(component.codN1()).toBe(30000);
    expect(component.codN2()).toBeNull();
    expect(component.codN3()).toBeNull();
  });

  it('permite filtrar por rango de fechas desde y hasta (RF-055)', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const inputDesde = el.querySelector('[data-testid="input-filtro-desde"]') as HTMLInputElement;
    const inputHasta = el.querySelector('[data-testid="input-filtro-hasta"]') as HTMLInputElement;

    inputDesde.value = '2026-10-01';
    inputDesde.dispatchEvent(new Event('input'));

    inputHasta.value = '2026-10-15';
    inputHasta.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.form.value.desde).toBe('2026-10-01');
    expect(component.form.value.hasta).toBe('2026-10-15');
    expect(component.errorRangoFechas()).toBe(false);

    // Aplicar filtros
    await component.aplicar();

    expect(mockEstablecerFiltros).toHaveBeenCalledWith({
      desde: '2026-10-01',
      hasta: '2026-10-15',
      categoria_n1: null,
      categoria_n2: null,
      categoria_n3: null,
    });
  });

  it('muestra error y bloquea el botón si fecha desde es posterior a fecha hasta', () => {
    const el = fixture.nativeElement as HTMLElement;
    const inputDesde = el.querySelector('[data-testid="input-filtro-desde"]') as HTMLInputElement;
    const inputHasta = el.querySelector('[data-testid="input-filtro-hasta"]') as HTMLInputElement;

    inputDesde.value = '2026-10-20';
    inputDesde.dispatchEvent(new Event('input'));

    inputHasta.value = '2026-10-10';
    inputHasta.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.errorRangoFechas()).toBe(true);

    const errorMsg = el.querySelector('[data-testid="error-rango-fechas"]');
    expect(errorMsg).toBeTruthy();
    expect(errorMsg?.textContent).toContain('La fecha desde no puede ser posterior a la fecha hasta');

    const btnAplicar = el.querySelector('[data-testid="btn-aplicar-filtros"]') as HTMLButtonElement;
    expect(btnAplicar.disabled).toBe(true);
  });

  it('la acción de limpiar resetea fechas y categorías a valores vacíos', () => {
    component.form.patchValue({ desde: '2026-10-01', hasta: '2026-10-15' });
    component.codN1.set(20000);
    component.codN2.set(20100);
    component.codN3.set(20101);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const btnLimpiar = el.querySelector('[data-testid="btn-limpiar-filtros-panel"]') as HTMLButtonElement;
    btnLimpiar.click();
    fixture.detectChanges();

    expect(component.form.value.desde).toBe('');
    expect(component.form.value.hasta).toBe('');
    expect(component.codN1()).toBeNull();
    expect(component.codN2()).toBeNull();
    expect(component.codN3()).toBeNull();
  });

  it('emite alCerrar al pulsar el botón de cerrar, sobre el backdrop o la tecla Escape (H-11)', () => {
    const cerrarSpy = vi.fn();
    component.alCerrar.subscribe(cerrarSpy);

    const el = fixture.nativeElement as HTMLElement;
    const btnCerrar = el.querySelector('[data-testid="btn-cerrar-filtros"]') as HTMLButtonElement;
    expect(btnCerrar).toBeTruthy();
    btnCerrar.click();
    expect(cerrarSpy).toHaveBeenCalledTimes(1);

    const backdrop = el.querySelector('[data-testid="backdrop-filtros"]') as HTMLElement;
    backdrop.click();
    expect(cerrarSpy).toHaveBeenCalledTimes(2);

    component.onEscape();
    expect(cerrarSpy).toHaveBeenCalledTimes(3);
  });

  it('muestra en los selectores las categorías guardadas en los filtros vigentes (BU-002)', () => {
    mockTipo.set('gasto');
    mockCatN1.set(20000);
    mockCatN2.set(20100);
    mockCatN3.set(20101);

    const otro = TestBed.createComponent(FiltrosComponent);
    otro.detectChanges();

    const el = otro.nativeElement as HTMLElement;
    const textoElegido = (nivel: number) => {
      const select = el.querySelector(`[data-testid="select-filtro-n${nivel}"]`) as HTMLSelectElement;
      return select.selectedOptions[0]?.text.trim();
    };

    expect(textoElegido(1)).toBe('Alimentación');
    expect(textoElegido(2)).toBe('Supermercado');
    expect(textoElegido(3)).toBe('Fruta y verdura');
  });

  describe('Categorías propias y desactivadas en filtros (T165, RF-172, RF-175, DESIGN.md §12.10)', () => {
    it('ofrece categorías desactivadas con movimientos marcadas como (Desactivada) y muestra la píldora al seleccionarlas', async () => {
      const categoriasFiltrosMock = [
        ...CATEGORIAS_PRUEBA.map((c) => ({
          ...c,
          activo: true,
          esPropia: false,
          tieneMovimientosEnRama: true,
        })),
        // Propia activa N1
        {
          codCategoria: 10000001,
          dscCategoria: 'Gimnasio propio',
          tipoMovimiento: 'gasto' as const,
          nivel: 1,
          codPadre: null,
          orden: 1000,
          codIcono: 41,
          activo: true,
          esPropia: true,
          tieneMovimientosEnRama: true,
        },
        // Propia desactivada con movimientos N1
        {
          codCategoria: 10000002,
          dscCategoria: 'Hobbies desactivada',
          tipoMovimiento: 'gasto' as const,
          nivel: 1,
          codPadre: null,
          orden: 1000,
          codIcono: 42,
          activo: false,
          esPropia: true,
          tieneMovimientosEnRama: true,
        },
      ];

      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [FiltrosComponent],
        providers: [
          {
            provide: CategoriasService,
            useValue: {
              categoriasFiltros: signal(categoriasFiltrosMock),
              cargarSistema: vi.fn().mockResolvedValue(undefined),
            },
          },
          {
            provide: MovimientosStore,
            useValue: {
              tipo: signal('gasto'),
              desde: signal(null),
              hasta: signal(null),
              categoriaN1: signal(null),
              categoriaN2: signal(null),
              categoriaN3: signal(null),
              establecerFiltros: vi.fn(),
            },
          },
        ],
      }).compileComponents();

      const f = TestBed.createComponent(FiltrosComponent);
      f.detectChanges();

      const el = f.nativeElement as HTMLElement;
      const selectN1 = el.querySelector('[data-testid="select-filtro-n1"]') as HTMLSelectElement;
      const textos = Array.from(selectN1.options).map((o) => o.text.trim());

      // Debe contener la activa
      expect(textos).toContain('Gimnasio propio');
      // Debe contener la desactivada con su marca textual
      expect(textos).toContain('Hobbies desactivada (Desactivada)');

      // Al seleccionarla, debe mostrarse la píldora «Desactivada» (DESIGN.md §12.10)
      selectN1.value = '10000002';
      selectN1.dispatchEvent(new Event('change'));
      f.detectChanges();

      const pildora = el.querySelector('[data-testid="pildora-desactivada-n1"]');
      expect(pildora).toBeTruthy();
      expect(pildora?.textContent?.trim()).toBe('Desactivada');
    });
  });

  describe('T210 · Denominaciones de los niveles en filtros (RN-023, RF-182, DESIGN.md §13.1)', () => {
    it('muestra las etiquetas Grupo, Categoría y Subcategoría y no conserva Detalle', () => {
      const el = fixture.nativeElement as HTMLElement;
      const labels = Array.from(el.querySelectorAll('label')).map((l) => l.textContent?.trim());
      expect(labels).toContain('Grupo');
      expect(labels).toContain('Categoría');
      expect(labels).toContain('Subcategoría');
      expect(labels).not.toContain('Detalle');
    });

    it('muestra los marcadores de las tablas de DESIGN.md §13.1 en los tres niveles', () => {
      const el = fixture.nativeElement as HTMLElement;
      const selectN1 = el.querySelector('[data-testid="select-filtro-n1"]') as HTMLSelectElement;
      const selectN2 = el.querySelector('[data-testid="select-filtro-n2"]') as HTMLSelectElement;
      const selectN3 = el.querySelector('[data-testid="select-filtro-n3"]') as HTMLSelectElement;

      // Nivel 1 inicial: Todos los grupos
      expect(selectN1.options[0].text).toBe('Todos los grupos');
      expect(selectN1.options[0].text).not.toContain('Todas las categorías');

      // Nivel 2 inicial (sin N1): Selecciona primero un grupo
      expect(selectN2.options[0].text).toBe('Selecciona primero un grupo');

      // Nivel 3 inicial (sin N2): Selecciona primero una categoría
      expect(selectN3.options[0].text).toBe('Selecciona primero una categoría');

      // Seleccionamos Alimentación (20000, con hijas N2)
      selectN1.value = '20000';
      selectN1.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(selectN2.options[0].text).toBe('Todas las categorías');

      // Seleccionamos Transporte (30000, sin hijas N2)
      selectN1.value = '30000';
      selectN1.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(selectN2.options[0].text).toBe('Sin categorías');

      // Volvemos a Alimentación y seleccionamos Supermercado (20100, con hijas N3)
      selectN1.value = '20000';
      selectN1.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      selectN2.value = '20100';
      selectN2.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(selectN3.options[0].text).toBe('Todas las subcategorías');
      expect(selectN3.options[0].text).not.toContain('Todo el detalle');

      // Seleccionamos Restauración (20200, sin hijas N3)
      selectN2.value = '20200';
      selectN2.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(selectN3.options[0].text).toBe('Sin subcategorías');
      expect(selectN3.options[0].text).not.toContain('Sin más detalle');
    });
  });
});
