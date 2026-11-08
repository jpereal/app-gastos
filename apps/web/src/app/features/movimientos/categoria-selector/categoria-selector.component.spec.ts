import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Categoria } from '@gastos/shared';

import { CatalogosService } from '../../../core/catalogos.service';
import { CategoriasService } from '../../../core/categorias.service';
import { CategoriaSelectorComponent } from './categoria-selector.component';

const CATEGORIAS_PRUEBA: Categoria[] = [
  // Nivel 1 (Gasto)
  {
    codCategoria: 10000,
    codPadre: null,
    nivel: 1,
    dscCategoria: 'Hogar',
    orden: 1,
    tipoMovimiento: 'gasto',
    codIcono: 1,
  },
  {
    codCategoria: 20000,
    codPadre: null,
    nivel: 1,
    dscCategoria: 'Alimentación',
    orden: 2,
    tipoMovimiento: 'gasto',
    codIcono: 2,
  },
  // Nivel 2 (de Alimentación)
  {
    codCategoria: 20100,
    codPadre: 20000,
    nivel: 2,
    dscCategoria: 'Supermercado',
    orden: 1,
    tipoMovimiento: 'gasto',
    codIcono: null,
  },
  {
    codCategoria: 20200,
    codPadre: 20000,
    nivel: 2,
    dscCategoria: 'Restauración',
    orden: 2,
    tipoMovimiento: 'gasto',
    codIcono: null,
  },
  // Nivel 3 (de Supermercado)
  {
    codCategoria: 20101,
    codPadre: 20100,
    nivel: 3,
    dscCategoria: 'Fruta y verdura',
    orden: 1,
    tipoMovimiento: 'gasto',
    codIcono: null,
  },
  {
    codCategoria: 20102,
    codPadre: 20100,
    nivel: 3,
    dscCategoria: 'Panadería',
    orden: 2,
    tipoMovimiento: 'gasto',
    codIcono: null,
  },
  // Categorías de Ingreso (T143, RF-071, RF-081)
  {
    codCategoria: 500000,
    codPadre: null,
    nivel: 1,
    dscCategoria: 'Nómina',
    orden: 1,
    tipoMovimiento: 'ingreso',
    codIcono: 10,
  },
  {
    codCategoria: 500100,
    codPadre: 500000,
    nivel: 2,
    dscCategoria: 'Sueldo principal',
    orden: 1,
    tipoMovimiento: 'ingreso',
    codIcono: null,
  },
];

describe('CategoriaSelectorComponent (T073, T143, RF-071, RF-072, RF-073, RF-081)', () => {
  let fixture: ComponentFixture<CategoriaSelectorComponent>;
  let component: CategoriaSelectorComponent;

  const mockCategorias = signal<readonly Categoria[]>(CATEGORIAS_PRUEBA);

  beforeEach(async () => {
    mockCategorias.set(CATEGORIAS_PRUEBA);

    await TestBed.configureTestingModule({
      imports: [CategoriaSelectorComponent],
      providers: [
        {
          provide: CatalogosService,
          useValue: {
            categorias: mockCategorias,
            cargarCatalogos: vi.fn().mockResolvedValue(undefined),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoriaSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('muestra solo categorías de nivel 1 activas mientras nivel 2 y 3 permanecen deshabilitados (RF-071, RF-072)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;
    const selectN2 = el.querySelector('[data-testid="select-categoria-n2"]') as HTMLSelectElement;
    const selectN3 = el.querySelector('[data-testid="select-categoria-n3"]') as HTMLSelectElement;

    expect(selectN1.disabled).toBe(false);
    expect(selectN2.disabled).toBe(true);
    expect(selectN3.disabled).toBe(true);

    // Opciones en N1 para gasto (por defecto): 2 categorías de gasto más la opción en blanco
    expect(selectN1.options.length).toBe(3);
    expect(selectN1.options[1].text).toBe('Hogar');
    expect(selectN1.options[2].text).toBe('Alimentación');
  });

  it('filtra por tipo ingreso y ofrece solo categorías del árbol de ingreso (T143, RF-071, RF-081)', () => {
    fixture.componentRef.setInput('tipo', 'ingreso');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;

    // Solo 1 categoría de ingreso de N1 más opción en blanco
    expect(selectN1.options.length).toBe(2);
    expect(selectN1.options[1].text).toBe('Nómina');

    // Seleccionar Nómina
    selectN1.value = '500000';
    selectN1.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const selectN2 = el.querySelector('[data-testid="select-categoria-n2"]') as HTMLSelectElement;
    expect(selectN2.disabled).toBe(false);
    expect(selectN2.options.length).toBe(2);
    expect(selectN2.options[1].text).toBe('Sueldo principal');
  });

  it('habilita nivel 2 con las subcategorías correspondientes al elegir nivel 1 (RF-072)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;

    selectN1.value = '20000';
    selectN1.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const selectN2 = el.querySelector('[data-testid="select-categoria-n2"]') as HTMLSelectElement;
    expect(selectN2.disabled).toBe(false);
    expect(selectN2.options.length).toBe(3); // placeholder + 2 subcategorías
    expect(selectN2.options[1].text).toBe('Supermercado');
    expect(selectN2.options[2].text).toBe('Restauración');
  });

  it('habilita nivel 3 al elegir nivel 2 y descarta nivel 3 si cambia nivel 2 (RF-072, RF-073)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;
    const selectN2 = el.querySelector('[data-testid="select-categoria-n2"]') as HTMLSelectElement;

    // Seleccionar nivel 1: Alimentación
    selectN1.value = '20000';
    selectN1.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    // Seleccionar nivel 2: Supermercado
    selectN2.value = '20100';
    selectN2.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const selectN3 = el.querySelector('[data-testid="select-categoria-n3"]') as HTMLSelectElement;
    expect(selectN3.disabled).toBe(false);
    expect(selectN3.options.length).toBe(3);
    expect(selectN3.options[1].text).toBe('Fruta y verdura');

    // Seleccionar nivel 3: Fruta y verdura
    selectN3.value = '20101';
    selectN3.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(component.codN3()).toBe(20101);

    // Cambiar nivel 2 a Restauración (no tiene nivel 3)
    selectN2.value = '20200';
    selectN2.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(component.codN2()).toBe(20200);
    expect(component.codN3()).toBeNull();
    expect(selectN3.disabled).toBe(true);
  });

  it('descarta nivel 2 y 3 si cambia la selección de nivel 1 (RF-073)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;
    const selectN2 = el.querySelector('[data-testid="select-categoria-n2"]') as HTMLSelectElement;
    const selectN3 = el.querySelector('[data-testid="select-categoria-n3"]') as HTMLSelectElement;

    selectN1.value = '20000';
    selectN1.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    selectN2.value = '20100';
    selectN2.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    selectN3.value = '20101';
    selectN3.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    // Cambiar nivel 1 a Hogar (10000)
    selectN1.value = '10000';
    selectN1.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(component.codN1()).toBe(10000);
    expect(component.codN2()).toBeNull();
    expect(component.codN3()).toBeNull();
    expect(selectN2.disabled).toBe(true);
    expect(selectN3.disabled).toBe(true);
  });

  it('notifica el cambio emitiendo el código más profundo seleccionado', () => {
    const spy = vi.fn();
    component.alSeleccionar.subscribe(spy);

    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;
    const selectN2 = el.querySelector('[data-testid="select-categoria-n2"]') as HTMLSelectElement;

    // Seleccionar N1
    selectN1.value = '20000';
    selectN1.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(spy).toHaveBeenLastCalledWith(20000);

    // Seleccionar N2
    selectN2.value = '20100';
    selectN2.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(spy).toHaveBeenLastCalledWith(20100);

    // Si deselecciona N2, vuelve a notificar N1
    selectN2.value = '';
    selectN2.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(spy).toHaveBeenLastCalledWith(20000);
  });

  it('integra ControlValueAccessor: writeValue recompone la jerarquía completa', () => {
    // Pasar un código de nivel 3 (20101)
    component.writeValue(20101);
    fixture.detectChanges();

    expect(component.codN1()).toBe(20000);
    expect(component.codN2()).toBe(20100);
    expect(component.codN3()).toBe(20101);

    // Pasar null o vacío limpia los 3
    component.writeValue(null);
    fixture.detectChanges();

    expect(component.codN1()).toBeNull();
    expect(component.codN2()).toBeNull();
    expect(component.codN3()).toBeNull();
  });

  it('integra ControlValueAccessor: writeValue recompone nivel 2 si no hay nivel 3', () => {
    component.writeValue(20100);
    fixture.detectChanges();

    expect(component.codN1()).toBe(20000);
    expect(component.codN2()).toBe(20100);
    expect(component.codN3()).toBeNull();
  });

  it('integra ControlValueAccessor: writeValue recompone nivel 1 si es nivel 1 directo', () => {
    component.writeValue(10000);
    fixture.detectChanges();

    expect(component.codN1()).toBe(10000);
    expect(component.codN2()).toBeNull();
    expect(component.codN3()).toBeNull();
  });

  it('integra ControlValueAccessor: setDisabledState deshabilita los selectores', () => {
    component.setDisabledState(true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;
    expect(selectN1.disabled).toBe(true);
  });

  it('actualiza el icono asociado al nivel 1 al seleccionar una categoría principal', () => {
    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;

    selectN1.value = '10000'; // Hogar tiene codIcono = 1
    selectN1.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(component.codIconoN1()).toBe(1);
  });

  it('mantiene el icono de categoría en tertiary sobre surface-container para ambos tipos (DESIGN.md §10, §12.2)', () => {
    const icono = () =>
      (fixture.nativeElement as HTMLElement).querySelector('svg')?.parentElement as HTMLElement;

    expect(icono().classList.contains('bg-surface-container')).toBe(true);
    expect(icono().classList.contains('text-tertiary')).toBe(true);

    fixture.componentRef.setInput('tipo', 'ingreso');
    fixture.detectChanges();

    expect(icono().classList.contains('bg-surface-container')).toBe(true);
    expect(icono().classList.contains('text-tertiary')).toBe(true);
    expect(icono().classList.contains('bg-secondary-fixed')).toBe(false);
  });

  it('conserva la selección manual si las categorías se actualizan después (M-39)', () => {
    fixture.componentRef.setInput('activa', false);
    component.writeValue(20000);
    fixture.detectChanges();

    const selectN1 = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-testid="select-categoria-n1"]',
    ) as HTMLSelectElement;
    selectN1.value = '10000';
    selectN1.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(component.codN1()).toBe(10000);
    expect(component.esDesactivada(CATEGORIAS_PRUEBA[0])).toBe(false);

    mockCategorias.set([
      ...CATEGORIAS_PRUEBA,
      {
        codCategoria: 30000,
        codPadre: null,
        nivel: 1,
        dscCategoria: 'Transporte',
        orden: 3,
        tipoMovimiento: 'gasto',
        codIcono: 3,
      },
    ]);
    fixture.detectChanges();

    expect(component.codN1()).toBe(10000);
    expect(component.esDesactivada(CATEGORIAS_PRUEBA[0])).toBe(false);
  });

  describe('modo consulta (BU-003)', () => {
    const el = () => fixture.nativeElement as HTMLElement;
    const selector = (nivel: number) =>
      el().querySelector(`[data-testid="select-categoria-n${nivel}"]`);
    const etiquetasOpcional = () =>
      Array.from(el().querySelectorAll('span')).filter((s) => s.textContent?.trim() === 'opcional');

    it('con solo nivel 1 guardado muestra únicamente ese selector y ninguna etiqueta «opcional»', () => {
      component.writeValue(20000);
      fixture.componentRef.setInput('soloConsulta', true);
      fixture.detectChanges();

      expect(selector(1)).toBeTruthy();
      expect(selector(2)).toBeNull();
      expect(selector(3)).toBeNull();
      expect(etiquetasOpcional()).toHaveLength(0);
    });

    it('con niveles 1 y 2 guardados muestra esos dos selectores', () => {
      component.writeValue(20100);
      fixture.componentRef.setInput('soloConsulta', true);
      fixture.detectChanges();

      expect(selector(1)).toBeTruthy();
      expect(selector(2)).toBeTruthy();
      expect(selector(3)).toBeNull();
      expect(etiquetasOpcional()).toHaveLength(0);
    });

    it('con los tres niveles guardados muestra los tres selectores sin etiquetas «opcional»', () => {
      component.writeValue(20101);
      fixture.componentRef.setInput('soloConsulta', true);
      fixture.detectChanges();

      expect(selector(1)).toBeTruthy();
      expect(selector(2)).toBeTruthy();
      expect(selector(3)).toBeTruthy();
      expect(etiquetasOpcional()).toHaveLength(0);
    });

    it('fuera de consulta (alta y edición) muestra siempre los tres selectores con «opcional»', () => {
      component.writeValue(20000);
      fixture.detectChanges();

      expect(selector(1)).toBeTruthy();
      expect(selector(2)).toBeTruthy();
      expect(selector(3)).toBeTruthy();
      expect(etiquetasOpcional()).toHaveLength(2);
    });
  });

  describe('Categorías propias y activas (T165, RF-071, RF-170, RF-175)', () => {
    it('muestra categorías propias activas en su jerarquía y descarta las desactivadas', async () => {
      const propiasConActivasYDesactivadas = [
        ...CATEGORIAS_PRUEBA,
        // Propia activa N2 bajo Alimentación (20000)
        {
          codCategoria: 10000001,
          codPadre: 20000,
          nivel: 2,
          dscCategoria: 'Comida ecológica propia',
          orden: 1000,
          tipoMovimiento: 'gasto' as const,
          codIcono: null,
          activo: true,
          esPropia: true,
          tieneMovimientosEnRama: false,
        },
        // Propia desactivada N2 bajo Alimentación (20000)
        {
          codCategoria: 10000002,
          codPadre: 20000,
          nivel: 2,
          dscCategoria: 'Tienda barrio desactivada',
          orden: 1000,
          tipoMovimiento: 'gasto' as const,
          codIcono: null,
          activo: false,
          esPropia: true,
          tieneMovimientosEnRama: true,
        },
      ];

      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [CategoriaSelectorComponent],
        providers: [
          {
            provide: CategoriasService,
            useValue: {
              categoriasAltaEdicionGastos: signal(
                propiasConActivasYDesactivadas.filter(
                  (c) => (!('activo' in c) || c.activo !== false) && c.tipoMovimiento === 'gasto',
                ),
              ),
              categoriasAltaEdicionIngresos: signal([]),
              todas: signal(propiasConActivasYDesactivadas),
              cargarSistema: vi.fn().mockResolvedValue(undefined),
            },
          },
        ],
      }).compileComponents();

      const f = TestBed.createComponent(CategoriaSelectorComponent);
      f.detectChanges();

      // Seleccionar Alimentación (20000)
      const el = f.nativeElement as HTMLElement;
      const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;
      selectN1.value = '20000';
      selectN1.dispatchEvent(new Event('change'));
      f.detectChanges();

      const selectN2 = el.querySelector('[data-testid="select-categoria-n2"]') as HTMLSelectElement;
      const textosN2 = Array.from(selectN2.options).map((o) => o.text);

      // Supermercado, Restauración y la propia activa "Comida ecológica propia"
      expect(textosN2).toContain('Comida ecológica propia');
      // La desactivada NO debe aparecer en alta/edición (RF-170, T165)
      expect(textosN2).not.toContain('Tienda barrio desactivada');
    });

    it('muestra categoría desactivada con su píldora cuando está asignada al movimiento y la descarta al cambiarla (T179, RF-099, RF-171)', async () => {
      const propiasConDesactivada = [
        ...CATEGORIAS_PRUEBA,
        {
          codCategoria: 10000002,
          codPadre: 20000,
          nivel: 2,
          dscCategoria: 'Tienda barrio desactivada',
          orden: 3,
          tipoMovimiento: 'gasto' as const,
          codIcono: null,
          activo: false,
          esPropia: true,
          tieneMovimientosEnRama: true,
        },
      ];

      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [CategoriaSelectorComponent],
        providers: [
          {
            provide: CategoriasService,
            useValue: {
              categoriasAltaEdicionGastos: signal(
                propiasConDesactivada.filter(
                  (c) => (!('activo' in c) || c.activo !== false) && c.tipoMovimiento === 'gasto',
                ),
              ),
              categoriasAltaEdicionIngresos: signal([]),
              todas: signal(propiasConDesactivada),
              cargarSistema: vi.fn().mockResolvedValue(undefined),
            },
          },
        ],
      }).compileComponents();

      const f = TestBed.createComponent(CategoriaSelectorComponent);
      const comp = f.componentInstance;
      f.detectChanges();

      // Se asigna la categoría desactivada (como ocurre al cargar un movimiento existente)
      comp.writeValue(10000002);
      f.detectChanges();

      const el = f.nativeElement as HTMLElement;
      const selectN2 = el.querySelector('[data-testid="select-categoria-n2"]') as HTMLSelectElement;
      expect(selectN2.value).toBe('10000002');

      // Se muestra la píldora «Desactivada» (DESIGN.md §12.8, §12.10)
      const pildora = el.querySelector('[data-testid="pildora-desactivada"]');
      expect(pildora).toBeTruthy();
      expect(pildora?.textContent?.trim()).toBe('Desactivada');

      // En el select aparece marcada con (Desactivada)
      const opcionSeleccionada = selectN2.options[selectN2.selectedIndex];
      expect(opcionSeleccionada.text).toContain('(Desactivada)');

      // Al cambiar a otra subcategoría activa (Supermercado: 20100)
      selectN2.value = '20100';
      selectN2.dispatchEvent(new Event('change'));
      f.detectChanges();

      // Ya no está la píldora «Desactivada»
      expect(el.querySelector('[data-testid="pildora-desactivada"]')).toBeNull();

      // La desactivada ya NO se ofrece en las opciones (solo activas, RF-099)
      const textosActualesN2 = Array.from(selectN2.options).map((o) => o.text);
      expect(textosActualesN2).not.toContain('Tienda barrio desactivada (Desactivada)');
      expect(textosActualesN2).not.toContain('Tienda barrio desactivada');
    });

    it('no permite seleccionar una categoría desactivada al vaciar un nivel inferior en una rama desactivada (H-02, revisión F13)', async () => {
      const ramaDesactivada = [
        ...CATEGORIAS_PRUEBA,
        // Nivel 2 desactivado bajo Nivel 1 activo (20000 - Alimentación)
        {
          codCategoria: 10000002,
          codPadre: 20000,
          nivel: 2,
          dscCategoria: 'Supermercado propio desactivado',
          orden: 3,
          tipoMovimiento: 'gasto' as const,
          codIcono: null,
          activo: false,
          esPropia: true,
          tieneMovimientosEnRama: true,
        },
        // Nivel 3 desactivado bajo Nivel 2 desactivado
        {
          codCategoria: 10000003,
          codPadre: 10000002,
          nivel: 3,
          dscCategoria: 'Frutería propia desactivada',
          orden: 1,
          tipoMovimiento: 'gasto' as const,
          codIcono: null,
          activo: false,
          esPropia: true,
          tieneMovimientosEnRama: true,
        },
        // Nivel 1 propio desactivado
        {
          codCategoria: 10000010,
          codPadre: null,
          nivel: 1,
          dscCategoria: 'Hogar propio desactivado',
          orden: 4,
          tipoMovimiento: 'gasto' as const,
          codIcono: 1,
          activo: false,
          esPropia: true,
          tieneMovimientosEnRama: true,
        },
        // Nivel 2 propio desactivado bajo Nivel 1 desactivado
        {
          codCategoria: 10000011,
          codPadre: 10000010,
          nivel: 2,
          dscCategoria: 'Muebles propios desactivados',
          orden: 1,
          tipoMovimiento: 'gasto' as const,
          codIcono: null,
          activo: false,
          esPropia: true,
          tieneMovimientosEnRama: true,
        },
      ];

      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [CategoriaSelectorComponent],
        providers: [
          {
            provide: CategoriasService,
            useValue: {
              categoriasAltaEdicionGastos: signal(
                ramaDesactivada.filter(
                  (c) => (!('activo' in c) || c.activo !== false) && c.tipoMovimiento === 'gasto',
                ),
              ),
              categoriasAltaEdicionIngresos: signal([]),
              todas: signal(ramaDesactivada),
              cargarSistema: vi.fn().mockResolvedValue(undefined),
            },
          },
        ],
      }).compileComponents();

      const f = TestBed.createComponent(CategoriaSelectorComponent);
      const comp = f.componentInstance;
      f.detectChanges();

      // Caso 1: Movimiento en N3 desactivada con madre N2 también desactivada y abuela N1 activa
      comp.writeValue(10000003);
      f.detectChanges();

      let valorNotificado: number | null | undefined;
      comp.registerOnChange((val: number | null) => {
        valorNotificado = val;
      });

      const el = f.nativeElement as HTMLElement;
      const selectN3 = el.querySelector('[data-testid="select-categoria-n3"]') as HTMLSelectElement;
      const selectN2 = el.querySelector('[data-testid="select-categoria-n2"]') as HTMLSelectElement;

      expect(comp.codN1()).toBe(20000);
      expect(comp.codN2()).toBe(10000002);
      expect(comp.codN3()).toBe(10000003);

      // Vaciar N3: la madre N2 está desactivada, por lo que NO debe ofrecerse ni seleccionarse (valor null)
      selectN3.value = '';
      selectN3.dispatchEvent(new Event('change'));
      f.detectChanges();

      expect(comp.codN3()).toBeNull();
      expect(valorNotificado).toBeNull();

      // Vaciar N2: la abuela N1 (20000) es activa, por lo que aquí sí produce 20000
      selectN2.value = '';
      selectN2.dispatchEvent(new Event('change'));
      f.detectChanges();

      expect(comp.codN2()).toBeNull();
      expect(valorNotificado).toBe(20000);

      // Caso 2: Rama con N1 y N2 ambos desactivados
      comp.writeValue(10000011);
      f.detectChanges();

      expect(comp.codN1()).toBe(10000010);
      expect(comp.codN2()).toBe(10000011);

      // Vaciar N2: la madre N1 está desactivada, por lo que NO debe seleccionarse (valor null)
      const selectN2Caso2 = el.querySelector('[data-testid="select-categoria-n2"]') as HTMLSelectElement;
      selectN2Caso2.value = '';
      selectN2Caso2.dispatchEvent(new Event('change'));
      f.detectChanges();

      expect(comp.codN2()).toBeNull();
      expect(valorNotificado).toBeNull();
    });

    it('resuelve la jerarquía reactivamente cuando las categorías se cargan tras writeValue (H-01, revisión F12)', async () => {
      const categoriasDinamicas = signal<readonly Categoria[]>([]);

      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [CategoriaSelectorComponent],
        providers: [
          {
            provide: CategoriasService,
            useValue: {
              categoriasAltaEdicionGastos: signal(CATEGORIAS_PRUEBA),
              categoriasAltaEdicionIngresos: signal([]),
              todas: categoriasDinamicas,
              cargarPropias: vi.fn(),
              cargarSistema: vi.fn(),
            },
          },
        ],
      }).compileComponents();

      const f = TestBed.createComponent(CategoriaSelectorComponent);
      const comp = f.componentInstance;
      f.detectChanges();

      // writeValue antes de que estén cargadas las categorías
      comp.writeValue(20101); // Fruta y verdura (N3)
      f.detectChanges();

      // Al no haber categorías en memoria aún, los niveles son null
      expect(comp.codN1()).toBeNull();
      expect(comp.codN2()).toBeNull();
      expect(comp.codN3()).toBeNull();

      // Llegan las categorías
      categoriasDinamicas.set(CATEGORIAS_PRUEBA);
      f.detectChanges();

      // Se resuelve reactivamente la jerarquía
      expect(comp.codN1()).toBe(20000);
      expect(comp.codN2()).toBe(20100);
      expect(comp.codN3()).toBe(20101);
    });
  });

  describe('T210 · Denominaciones de los niveles en movimientos (RN-023, RF-182, DESIGN.md §13.1)', () => {
    it('muestra las etiquetas Grupo, Categoría y Subcategoría y no conserva Detalle (RN-023)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const labels = Array.from(el.querySelectorAll('label')).map((l) => l.textContent?.trim());
      expect(labels).toContain('Grupo');
      expect(labels).toContain('Categoría');
      expect(labels).toContain('Subcategoría');
      expect(labels).not.toContain('Detalle');
    });

    it('muestra los marcadores de las tablas de DESIGN.md §13.1', () => {
      const el = fixture.nativeElement as HTMLElement;
      const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;
      const selectN2 = el.querySelector('[data-testid="select-categoria-n2"]') as HTMLSelectElement;
      const selectN3 = el.querySelector('[data-testid="select-categoria-n3"]') as HTMLSelectElement;

      // Nivel 1: Selecciona un grupo (no Selecciona una categoría)
      expect(selectN1.options[0].text).toBe('Selecciona un grupo');
      expect(selectN1.options[0].text).not.toContain('Selecciona una categoría');

      // Nivel 2 inicial (sin N1): Selecciona una categoría (opcional)
      expect(selectN2.options[0].text).toBe('Selecciona una categoría (opcional)');

      // Nivel 3 inicial (sin N2): Selecciona una subcategoría (opcional)
      expect(selectN3.options[0].text).toBe('Selecciona una subcategoría (opcional)');
    });

    it('muestra «Sin categorías» en N2 cuando un grupo no tiene hijas y «Sin subcategorías» en N3 cuando una categoría no tiene hijas', () => {
      const el = fixture.nativeElement as HTMLElement;
      const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;
      const selectN2 = el.querySelector('[data-testid="select-categoria-n2"]') as HTMLSelectElement;

      // Hogar (10000) no tiene hijas en CATEGORIAS_PRUEBA
      selectN1.value = '10000';
      selectN1.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(selectN2.options[0].text).toBe('Sin categorías');

      // Ahora seleccionamos Alimentación (20000) -> Restauración (20200) que no tiene nivel 3
      selectN1.value = '20000';
      selectN1.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      selectN2.value = '20200';
      selectN2.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      const selectN3 = el.querySelector('[data-testid="select-categoria-n3"]') as HTMLSelectElement;
      expect(selectN3.options[0].text).toBe('Sin subcategorías');
      expect(selectN3.options[0].text).not.toContain('Sin más detalle');
    });
  });
});
