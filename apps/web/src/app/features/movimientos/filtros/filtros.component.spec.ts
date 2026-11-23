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

describe('FiltrosComponent (T088, T141, T253, RF-055, RF-063, RF-199)', () => {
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

  it('no contiene ningún <select> ni <input type="date"> nativo en el DOM (T253, RF-199, D-40)', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('select')).toBeNull();
    expect(el.querySelector('input[type="date"]')).toBeNull();
    expect(el.querySelectorAll('app-campo-fecha').length).toBe(2);
    // Con el tipo en «Todos»: el selector de tipo (AJ-10) más los tres niveles
    expect(el.querySelectorAll('app-selector').length).toBe(4);
  });

  describe('AJ-10 · Con el tipo en «Todos», el grupo pide antes gasto o ingreso (RF-063, DP-93, DESIGN.md §8.19, §11)', () => {
    const el = () => fixture.nativeElement as HTMLElement;

    const crearCon = (tipo: TipoMovimiento | null) => {
      mockTipo.set(tipo);
      fixture = TestBed.createComponent(FiltrosComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    };

    it('muestra el selector Tipo bajo las fechas y encima del grupo, con «Gasto» e «Ingreso» y su marcador', () => {
      const selectorTipo = el().querySelector('[data-testid="select-filtro-tipo"]');
      expect(selectorTipo).not.toBeNull();

      const etiquetas = Array.from(el().querySelectorAll('label')).map((l) => l.textContent?.trim());
      expect(etiquetas).toContain('Tipo');

      expect(component.opcionesTipo.map((o) => [o.valor, o.etiqueta])).toEqual([
        ['gasto', 'Gasto'],
        ['ingreso', 'Ingreso'],
      ]);
      expect(selectorTipo?.textContent).toContain('Elige gasto o ingreso');

      const orden = Array.from(
        el().querySelectorAll('[data-testid="input-filtro-hasta"], [data-testid="select-filtro-tipo"], [data-testid="select-filtro-n1"]'),
      ).map((n) => n.getAttribute('data-testid'));
      expect(orden).toEqual(['input-filtro-hasta', 'select-filtro-tipo', 'select-filtro-n1']);
    });

    it('bloquea el grupo hasta elegir el tipo, con «Selecciona primero un tipo» y sin opciones', () => {
      expect(component.grupoBloqueado()).toBe(true);
      expect(component.marcadorN1()).toBe('Selecciona primero un tipo');
      expect(component.opcionesN1()).toHaveLength(0);
      const disparador = el().querySelector('[data-testid="select-filtro-n1"] button') as HTMLButtonElement;
      expect(disparador.disabled).toBe(true);
    });

    it('al elegir el tipo, el grupo ofrece solo los grupos de ese tipo, sin la marca de tipo', () => {
      component.controlTipo.setValue('ingreso');
      fixture.detectChanges();

      expect(component.grupoBloqueado()).toBe(false);
      expect(component.marcadorN1()).toBe('Todos los grupos');
      const opciones = component.opcionesN1();
      expect(opciones.map((o) => o.etiqueta)).toEqual(['Todos los grupos', 'Trabajo', 'Actividad profesional']);
      expect(opciones.some((o) => o.subtexto)).toBe(false);

      const disparador = el().querySelector('[data-testid="select-filtro-n1"] button') as HTMLButtonElement;
      expect(disparador.disabled).toBe(false);
    });

    it('cambiar el tipo descarta el grupo, la categoría y la subcategoría elegidos', () => {
      component.controlTipo.setValue('gasto');
      component.controlN1.setValue(20000);
      component.controlN2.setValue(20100);
      component.controlN3.setValue(20101);
      fixture.detectChanges();

      component.controlTipo.setValue('ingreso');
      fixture.detectChanges();

      expect(component.codN1()).toBeNull();
      expect(component.codN2()).toBeNull();
      expect(component.codN3()).toBeNull();
    });

    it('sin elegir tipo se puede filtrar por fechas y la lista sigue en «Todos»', async () => {
      component.form.patchValue({ desde: '2026-10-01', hasta: '2026-10-15' });
      fixture.detectChanges();
      await component.aplicar();

      expect(mockEstablecerFiltros).toHaveBeenCalledWith({
        desde: '2026-10-01',
        hasta: '2026-10-15',
        categoria_n1: null,
        categoria_n2: null,
        categoria_n3: null,
      });

      expect(mockEstablecerFiltros).toHaveBeenLastCalledWith(
        expect.not.objectContaining({ tipo: expect.anything() }),
      );
    });

    it('AJ-12 · al filtrar con un tipo y sin grupo, ese tipo pasa a ser el de la lista', async () => {
      component.controlTipo.setValue('gasto');
      fixture.detectChanges();
      await component.aplicar();

      expect(mockEstablecerFiltros).toHaveBeenCalledWith({
        tipo: 'gasto',
        desde: null,
        hasta: null,
        categoria_n1: null,
        categoria_n2: null,
        categoria_n3: null,
      });
    });

    it('AJ-12 · al filtrar con un tipo y un grupo, se aplican los dos', async () => {
      component.controlTipo.setValue('ingreso');
      component.controlN1.setValue(500000);
      fixture.detectChanges();
      await component.aplicar();

      expect(mockEstablecerFiltros).toHaveBeenCalledWith(
        expect.objectContaining({ tipo: 'ingreso', categoria_n1: 500000 }),
      );
    });

    it('AJ-12 · con el tipo de la lista en Gastos o Ingresos, filtrar no envía tipo', async () => {
      crearCon('gasto');
      component.controlN1.setValue(20000);
      await component.aplicar();
      expect(mockEstablecerFiltros).toHaveBeenLastCalledWith(
        expect.not.objectContaining({ tipo: expect.anything() }),
      );
    });

    it('al volver a abrir con un grupo activo, el tipo es el de ese grupo', () => {
      mockCatN1.set(500000);
      crearCon(null);

      expect(component.controlTipo.value).toBe('ingreso');
      expect(component.grupoBloqueado()).toBe(false);
      expect(component.controlN1.value).toBe(500000);
    });

    it('«Limpiar» también vacía el tipo', () => {
      component.controlTipo.setValue('gasto');
      fixture.detectChanges();

      (el().querySelector('[data-testid="btn-limpiar-filtros-panel"]') as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(component.controlTipo.value).toBeNull();
      expect(component.grupoBloqueado()).toBe(true);
    });

    it('con el tipo de la lista en Gastos o Ingresos no aparece el selector de tipo y el grupo no se bloquea', () => {
      for (const tipo of ['gasto', 'ingreso'] as const) {
        crearCon(tipo);
        expect(el().querySelector('[data-testid="select-filtro-tipo"]')).toBeNull();
        expect(el().querySelectorAll('app-selector').length).toBe(3);
        expect(component.grupoBloqueado()).toBe(false);
        expect(component.marcadorN1()).toBe('Todos los grupos');
      }
    });
  });

  it('con tipo gasto, el selector N1 ofrece solo categorías de gasto (RF-063, T141)', () => {
    mockTipo.set('gasto');
    fixture = TestBed.createComponent(FiltrosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const etiquetas = component.opcionesN1().map((o) => o.etiqueta);
    expect(etiquetas).toContain('Alimentación');
    expect(etiquetas).toContain('Transporte');
    expect(etiquetas).not.toContain('Trabajo');
    expect(etiquetas).not.toContain('Actividad profesional');
  });

  it('con tipo ingreso, el selector N1 ofrece solo categorías de ingreso (RF-063, T141)', () => {
    mockTipo.set('ingreso');
    fixture = TestBed.createComponent(FiltrosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const etiquetas = component.opcionesN1().map((o) => o.etiqueta);
    expect(etiquetas).toContain('Trabajo');
    expect(etiquetas).toContain('Actividad profesional');
    expect(etiquetas).not.toContain('Alimentación');
    expect(etiquetas).not.toContain('Transporte');
  });

  it('resuelve los tres niveles de categoría en cascada enteramente en memoria (T088 criterio ✓, RF-055, RF-063)', () => {
    mockTipo.set('gasto');
    fixture = TestBed.createComponent(FiltrosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Inicialmente N2 y N3 están vacíos/deshabilitados porque no hay N1 seleccionado
    expect(component.opcionesN2()).toHaveLength(0);
    expect(component.opcionesN3()).toHaveLength(0);

    // Opciones en N1 corresponden a las categorías nivel 1 de gastos
    expect(component.categoriasN1()).toHaveLength(2);
    expect(component.categoriasN1()[0].dscCategoria).toBe('Alimentación');
    expect(component.categoriasN1()[1].dscCategoria).toBe('Transporte');

    // Seleccionamos Alimentación (20000) en N1
    component.controlN1.setValue(20000);
    fixture.detectChanges();

    expect(component.codN1()).toBe(20000);
    expect(component.codN2()).toBeNull();
    expect(component.codN3()).toBeNull();

    // N2 ahora contiene las subcategorías de Alimentación (más la opción "Todas las categorías")
    expect(component.categoriasN2()).toHaveLength(2);
    expect(component.categoriasN2()[0].dscCategoria).toBe('Supermercado');
    expect(component.categoriasN2()[1].dscCategoria).toBe('Restauración');

    // Seleccionamos Supermercado (20100) en N2
    component.controlN2.setValue(20100);
    fixture.detectChanges();

    expect(component.codN2()).toBe(20100);
    expect(component.codN3()).toBeNull();

    // N3 ahora contiene el detalle de Supermercado
    expect(component.categoriasN3()).toHaveLength(2);
    expect(component.categoriasN3()[0].dscCategoria).toBe('Fruta y verdura');
    expect(component.categoriasN3()[1].dscCategoria).toBe('Panadería');

    // Seleccionamos Fruta y verdura (20101) en N3
    component.controlN3.setValue(20101);
    fixture.detectChanges();

    expect(component.codN3()).toBe(20101);
  });

  it('cambiar un nivel descarta inmediatamente las selecciones inferiores (RF-063)', () => {
    mockTipo.set('gasto');
    fixture = TestBed.createComponent(FiltrosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Seleccionamos N1 -> N2 -> N3
    component.controlN1.setValue(20000);
    fixture.detectChanges();

    component.controlN2.setValue(20100);
    fixture.detectChanges();

    component.controlN3.setValue(20101);
    fixture.detectChanges();

    expect(component.codN1()).toBe(20000);
    expect(component.codN2()).toBe(20100);
    expect(component.codN3()).toBe(20101);

    // Cambiar N2 descarta N3
    component.controlN2.setValue(20200); // Restauración
    fixture.detectChanges();

    expect(component.codN2()).toBe(20200);
    expect(component.codN3()).toBeNull();

    // Cambiar N1 descarta N2 y N3
    component.controlN1.setValue(30000); // Transporte
    fixture.detectChanges();

    expect(component.codN1()).toBe(30000);
    expect(component.codN2()).toBeNull();
    expect(component.codN3()).toBeNull();
  });

  it('permite filtrar por rango de fechas desde y hasta (RF-055)', async () => {
    component.form.patchValue({
      desde: '2026-10-01',
      hasta: '2026-10-15',
    });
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
    component.form.patchValue({
      desde: '2026-10-20',
      hasta: '2026-10-10',
    });
    fixture.detectChanges();

    expect(component.errorRangoFechas()).toBe(true);

    const el = fixture.nativeElement as HTMLElement;
    const errorMsg = el.querySelector('[data-testid="error-rango-fechas"]');
    expect(errorMsg).toBeTruthy();
    expect(errorMsg?.textContent).toContain('La fecha desde no puede ser posterior a la fecha hasta');

    const btnAplicar = el.querySelector('[data-testid="btn-aplicar-filtros"]') as HTMLButtonElement;
    expect(btnAplicar.disabled).toBe(true);
  });

  it('la acción de limpiar resetea fechas y categorías a valores vacíos', () => {
    component.form.patchValue({ desde: '2026-10-01', hasta: '2026-10-15' });
    component.controlN1.setValue(20000);
    component.controlN2.setValue(20100);
    component.controlN3.setValue(20101);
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

    const c = otro.componentInstance;
    expect(c.controlN1.value).toBe(20000);
    expect(c.controlN2.value).toBe(20100);
    expect(c.controlN3.value).toBe(20101);
  });

  describe('Categorías propias y desactivadas en filtros (T165, RF-172, RF-175, DESIGN.md §8.17, §8.19)', () => {
    it('ofrece categorías desactivadas con movimientos marcadas como (Desactivada) y muestra la insignia al seleccionarlas', async () => {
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

      const comp = f.componentInstance;
      const textos = comp.opcionesN1().map((o) => o.etiqueta);

      // Debe contener la activa
      expect(textos).toContain('Gimnasio propio');
      // Debe contener la desactivada con su marca textual
      expect(textos).toContain('Hobbies desactivada (Desactivada)');

      // Al seleccionarla, debe mostrarse la insignia «Desactivada» (DESIGN.md §8.17)
      comp.controlN1.setValue(10000002);
      f.detectChanges();

      const el = f.nativeElement as HTMLElement;
      const pildora = el.querySelector('[data-testid="pildora-desactivada-n1"]');
      expect(pildora).toBeTruthy();
      expect(pildora?.textContent?.trim()).toBe('Desactivada');
    });
  });

  describe('T210 / T253 · Denominaciones de los niveles en filtros (RN-023, RF-182, DESIGN.md §11.1)', () => {
    it('muestra las etiquetas Grupo, Categoría y Subcategoría y no conserva Detalle', () => {
      const el = fixture.nativeElement as HTMLElement;
      const labels = Array.from(el.querySelectorAll('label')).map((l) => l.textContent?.trim());
      expect(labels).toContain('Grupo');
      expect(labels).toContain('Categoría');
      expect(labels).toContain('Subcategoría');
      expect(labels).not.toContain('Detalle');
    });

    it('muestra los marcadores de las tablas de DESIGN.md §11.1 en los tres niveles', () => {
      // Con el tipo en «Todos», el grupo espera al tipo (AJ-10)
      expect(component.marcadorN1()).toBe('Selecciona primero un tipo');
      component.controlTipo.setValue('gasto');
      fixture.detectChanges();

      // Nivel 1 con tipo: Todos los grupos
      expect(component.marcadorN1()).toBe('Todos los grupos');
      expect(component.marcadorN1()).not.toContain('Todas las categorías');

      // Nivel 2 inicial (sin N1): Selecciona primero un grupo
      expect(component.marcadorN2()).toBe('Selecciona primero un grupo');

      // Nivel 3 inicial (sin N2): Selecciona primero una categoría
      expect(component.marcadorN3()).toBe('Selecciona primero una categoría');

      // Seleccionamos Alimentación (20000, con hijas N2)
      component.controlN1.setValue(20000);
      fixture.detectChanges();

      expect(component.marcadorN2()).toBe('Todas las categorías');

      // Seleccionamos Transporte (30000, sin hijas N2)
      component.controlN1.setValue(30000);
      fixture.detectChanges();

      expect(component.marcadorN2()).toBe('Sin categorías');

      // Volvemos a Alimentación y seleccionamos Supermercado (20100, con hijas N3)
      component.controlN1.setValue(20000);
      fixture.detectChanges();

      component.controlN2.setValue(20100);
      fixture.detectChanges();

      expect(component.marcadorN3()).toBe('Todas las subcategorías');
      expect(component.marcadorN3()).not.toContain('Todo el detalle');

      // Seleccionamos Restauración (20200, sin hijas N3)
      component.controlN2.setValue(20200);
      fixture.detectChanges();

      expect(component.marcadorN3()).toBe('Sin subcategorías');
      expect(component.marcadorN3()).not.toContain('Sin más detalle');
    });
  });

  describe('H-01 / H-02 · Gestión de foco y coordinación de Escape (DESIGN.md §8.9, §8.19, §10.1, §10.2)', () => {
    it('sitúa el foco inicial en el título del diálogo (sheet-title) con tabindex="-1"', async () => {
      await new Promise((r) => setTimeout(r, 10));
      const el = fixture.nativeElement as HTMLElement;
      const titulo = el.querySelector<HTMLElement>('#sheet-title');
      expect(titulo).not.toBeNull();
      expect(titulo?.getAttribute('tabindex')).toBe('-1');
      expect(document.activeElement).toBe(titulo);
    });

    it('pulsar Escape cierra la hoja si no hay capas superiores abiertas', () => {
      const cerrarSpy = vi.fn();
      component.alCerrar.subscribe(cerrarSpy);

      const eventoEscape = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
      document.dispatchEvent(eventoEscape);

      expect(cerrarSpy).toHaveBeenCalledTimes(1);
    });

    it('pulsar Escape NO cierra la hoja si un listbox o selector está abierto (H-01)', () => {
      const cerrarSpy = vi.fn();
      component.alCerrar.subscribe(cerrarSpy);

      // Simular listbox abierto en el DOM
      const listbox = document.createElement('div');
      listbox.setAttribute('role', 'listbox');
      document.body.appendChild(listbox);

      try {
        const eventoEscape = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
        document.dispatchEvent(eventoEscape);

        expect(cerrarSpy).not.toHaveBeenCalled();
      } finally {
        listbox.remove();
      }
    });

    it('atrapa el foco con cdkTrapFocus y declara el diálogo accesible (H-02)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const aside = el.querySelector('aside');
      expect(aside?.hasAttribute('cdktrapfocus')).toBe(true);
      expect(aside?.getAttribute('role')).toBe('dialog');
      expect(aside?.getAttribute('aria-modal')).toBe('true');
    });
  });
});
