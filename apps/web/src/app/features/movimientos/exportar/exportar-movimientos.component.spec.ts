import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { TipoMovimiento } from '@gastos/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  type CategoriaElemento,
  CategoriasService,
} from '../../../core/categorias.service';
import { DescargasService } from '../../../core/descargas.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { VistaService } from '../../../core/ui/vista.service';
import { obtenerFechaHoy } from '../../../shared/fechas';
import { AnalisisStore } from '../analisis.store';
import { MovimientosStore } from '../movimientos.store';
import { ExportarMovimientosComponent } from './exportar-movimientos.component';

const CATEGORIAS_MOCK: readonly CategoriaElemento[] = [
  {
    codCategoria: 1,
    codPadre: null,
    tipoMovimiento: 'gasto',
    nivel: 1,
    dscCategoria: 'Alimentación',
    orden: 1,
    codIcono: 3,
    activo: true,
    esPropia: false,
    tieneMovimientosEnRama: false,
  },
  {
    codCategoria: 11,
    codPadre: 1,
    tipoMovimiento: 'gasto',
    nivel: 2,
    dscCategoria: 'Supermercado',
    orden: 1,
    codIcono: null,
    activo: true,
    esPropia: false,
    tieneMovimientosEnRama: false,
  },
  {
    codCategoria: 111,
    codPadre: 11,
    tipoMovimiento: 'gasto',
    nivel: 3,
    dscCategoria: 'Frutería',
    orden: 1,
    codIcono: null,
    activo: true,
    esPropia: false,
    tieneMovimientosEnRama: false,
  },
];

describe('ExportarMovimientosComponent (T327, RF-226, RF-227, RF-232)', () => {
  let fixture: ComponentFixture<ExportarMovimientosComponent>;
  let component: ExportarMovimientosComponent;
  let element: HTMLElement;

  const mockTipo = signal<TipoMovimiento | null>(null);
  const mockBusqueda = signal<string>('');
  const mockN1 = signal<number | null>(null);
  const mockN2 = signal<number | null>(null);
  const mockN3 = signal<number | null>(null);
  const mockDesdeLista = signal<string | null>('2026-10-01');
  const mockHastaLista = signal<string | null>('2026-10-31');
  const mockFechaMasAntigua = signal<string | null>('2024-03-15');

  const mockDescargar = vi.fn();
  const mockMostrarError = vi.fn();
  const mockCargarFechaMasAntigua = vi.fn().mockResolvedValue(undefined);
  const mockEstablecerFiltros = vi.fn();

  beforeEach(async () => {
    mockTipo.set(null);
    mockBusqueda.set('');
    mockN1.set(null);
    mockN2.set(null);
    mockN3.set(null);
    mockDesdeLista.set('2026-10-01');
    mockHastaLista.set('2026-10-31');
    mockFechaMasAntigua.set('2024-03-15');
    vi.clearAllMocks();
    mockDescargar.mockResolvedValue({ estado: 'descargado' });

    await TestBed.configureTestingModule({
      imports: [ExportarMovimientosComponent],
      providers: [
        {
          provide: MovimientosStore,
          useValue: {
            tipo: mockTipo,
            busqueda: mockBusqueda,
            categoriaN1: mockN1,
            categoriaN2: mockN2,
            categoriaN3: mockN3,
            desde: mockDesdeLista,
            hasta: mockHastaLista,
            establecerFiltros: mockEstablecerFiltros,
          },
        },
        {
          provide: AnalisisStore,
          useValue: {
            fechaMasAntigua: mockFechaMasAntigua,
            cargarFechaMasAntigua: mockCargarFechaMasAntigua,
          },
        },
        {
          provide: CategoriasService,
          useValue: {
            todas: signal(CATEGORIAS_MOCK),
          },
        },
        {
          provide: DescargasService,
          useValue: {
            descargar: mockDescargar,
          },
        },
        {
          provide: NotificacionService,
          useValue: {
            mostrarError: mockMostrarError,
          },
        },
        {
          provide: VistaService,
          useValue: {
            esEscritorio: signal(true),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ExportarMovimientosComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
  });

  it('propone la fecha más antigua y hoy, y sin filtros activos muestra el texto de todos los movimientos', () => {
    fixture.detectChanges();

    const hoy = obtenerFechaHoy();
    expect(component.controlDesde.value).toBe('2024-03-15');
    expect(component.controlHasta.value).toBe(hoy);

    const bloqueFiltros = element.querySelector(
      '[data-testid="bloque-filtros-exportar"]',
    ) as HTMLElement;
    expect(bloqueFiltros.textContent).toContain(
      'Se aplican los filtros de la lista',
    );
    expect(bloqueFiltros.textContent).toContain(
      'Se exportarán todos los movimientos del periodo.',
    );
  });

  it('muestra tipo, grupo, categoría, subcategoría y búsqueda activos, pero nunca el filtro de fechas', () => {
    mockTipo.set('gasto');
    mockN1.set(1);
    mockN2.set(11);
    mockN3.set(111);
    mockBusqueda.set('manzanas');
    fixture.detectChanges();

    const bloqueFiltros = element.querySelector(
      '[data-testid="bloque-filtros-exportar"]',
    ) as HTMLElement;
    expect(bloqueFiltros.textContent).toContain('Tipo: Gastos');
    expect(bloqueFiltros.textContent).toContain('Grupo: Alimentación');
    expect(bloqueFiltros.textContent).toContain('Categoría: Supermercado');
    expect(bloqueFiltros.textContent).toContain('Subcategoría: Frutería');
    expect(bloqueFiltros.textContent).toContain('Búsqueda: «manzanas»');
    expect(bloqueFiltros.textContent).not.toContain('2026-10-01');
  });

  it('muestra error de orden si Hasta es anterior a Desde y bloquea la descarga', () => {
    fixture.detectChanges();

    component.controlDesde.setValue('2026-06-15');
    component.controlHasta.setValue('2026-06-01');
    fixture.detectChanges();

    const errorEl = element.querySelector(
      '[data-testid="error-exportar-orden"]',
    ) as HTMLElement;
    expect(errorEl).not.toBeNull();
    expect(errorEl.textContent).toContain(
      'La fecha «Hasta» no puede ser anterior a «Desde».',
    );
    expect(component.puedeDescargar()).toBe(false);
  });

  it('muestra «Preparando…» mientras descarga, no modifica el filtro de fechas de la lista y cierra al descargar', async () => {
    fixture.detectChanges();
    mockTipo.set('gasto');
    mockN1.set(1);

    let resolver!: (v: { estado: 'descargado' }) => void;
    mockDescargar.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolver = resolve;
        }),
    );

    const cerrarSpy = vi.spyOn(component.alCerrar, 'emit');

    const promesa = component.descargar();
    fixture.detectChanges();

    expect(component.exportando()).toBe(true);
    const btn = element.querySelector(
      '[data-testid="btn-descargar-excel"] button',
    ) as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    expect(btn.textContent).toContain('Preparando…');

    resolver({ estado: 'descargado' });
    await promesa;
    fixture.detectChanges();

    expect(component.exportando()).toBe(false);
    expect(cerrarSpy).toHaveBeenCalledTimes(1);
    expect(mockEstablecerFiltros).not.toHaveBeenCalled();
    expect(mockDesdeLista()).toBe('2026-10-01');
    expect(mockHastaLista()).toBe('2026-10-31');

    const [ruta, params] = mockDescargar.mock.calls[0]!;
    expect(ruta).toBe('/movimientos/exportacion');
    expect(params.get('desde')).toBe('2024-03-15');
    expect(params.get('hasta')).toBe(obtenerFechaHoy());
    expect(params.get('tipo')).toBe('gasto');
    expect(params.get('categoria_n1')).toBe('1');
  });

  it('con 204 o error muestra la notificación de §11.4 y mantiene la ventana abierta', async () => {
    fixture.detectChanges();
    const cerrarSpy = vi.spyOn(component.alCerrar, 'emit');

    mockDescargar.mockResolvedValueOnce({ estado: 'sin_datos' });
    await component.descargar();
    expect(mockMostrarError).toHaveBeenCalledWith(
      'No hay movimientos que exportar en este periodo.',
    );
    expect(cerrarSpy).not.toHaveBeenCalled();

    mockDescargar.mockResolvedValueOnce({
      estado: 'error',
      error: new Error('500'),
    });
    await component.descargar();
    expect(mockMostrarError).toHaveBeenCalledWith(
      'No se ha podido exportar. Inténtalo de nuevo.',
    );
    expect(cerrarSpy).not.toHaveBeenCalled();
  });

  it('al enviar el formulario por DOM evita el submit nativo y llama a descargar', async () => {
    fixture.detectChanges();
    const form = element.querySelector(
      '[data-testid="form-exportar-movimientos"]',
    ) as HTMLFormElement;
    const evento = new Event('submit', { bubbles: true, cancelable: true });
    form.dispatchEvent(evento);
    await fixture.whenStable();

    expect(evento.defaultPrevented).toBe(true);
    expect(mockDescargar).toHaveBeenCalledTimes(1);
  });

  it('coloca el error de orden dentro de la columna de Hasta bajo su campo', () => {
    fixture.detectChanges();
    component.controlDesde.setValue('2026-06-20');
    component.controlHasta.setValue('2026-06-10');
    fixture.detectChanges();

    const columnaHasta = element.querySelector('[data-testid="columna-exportar-hasta"]') as HTMLElement;
    const errorOrden = element.querySelector('[data-testid="error-exportar-orden"]') as HTMLElement;
    expect(columnaHasta).not.toBeNull();
    expect(errorOrden).not.toBeNull();
    expect(columnaHasta.contains(errorOrden)).toBe(true);
  });
});
