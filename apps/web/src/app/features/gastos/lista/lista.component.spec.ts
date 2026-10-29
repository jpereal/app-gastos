import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Gasto } from '@gastos/shared';

import { CatalogosService } from '../../../core/catalogos.service';
import { ConfirmService } from '../../../core/ui/confirm.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { GastosStore } from '../gastos.store';
import { ListaComponent } from './lista.component';

const GASTOS_PRUEBA: Gasto[] = [
  {
    idGasto: 101,
    dscGasto: 'Compra semanal frutas',
    valueGasto: '68.40',
    codMoneda: 'EUR',
    fechaGasto: '2026-10-15',
    codCategoria: 20101,
    categoria: {
      codN1: 20000,
      dscN1: 'Alimentación',
      codN2: 20100,
      dscN2: 'Supermercado',
      codN3: 20101,
      dscN3: 'Fruta y verdura',
    },
    createdAt: '2026-10-15T12:00:00.000Z',
    updatedAt: '2026-10-15T12:00:00.000Z',
  },
  {
    idGasto: 102,
    dscGasto: 'Billete autobús',
    valueGasto: '2.50',
    codMoneda: 'EUR',
    fechaGasto: '2026-10-14',
    codCategoria: 30000,
    categoria: {
      codN1: 30000,
      dscN1: 'Transporte',
      codN2: null,
      dscN2: null,
      codN3: null,
      dscN3: null,
    },
    createdAt: '2026-10-14T09:00:00.000Z',
    updatedAt: '2026-10-14T09:00:00.000Z',
  },
];

describe('ListaComponent (T071, T072, RF-040 a RF-043, RF-050, RF-051, RF-061)', () => {
  let fixture: ComponentFixture<ListaComponent>;
  let component: ListaComponent;
  let router: Router;

  const mockGastos = signal<readonly Gasto[]>(GASTOS_PRUEBA);
  const mockCargando = signal<boolean>(false);
  const mockTieneMas = signal<boolean>(false);
  const mockEstaVacio = signal<boolean>(false);
  const mockTieneFiltrosActivos = signal<boolean>(false);
  const mockError = signal<string | null>(null);
  const mockCargarSiguienteBloque = vi.fn().mockResolvedValue(undefined);
  const mockLimpiarFiltros = vi.fn().mockResolvedValue(undefined);
  const mockReintentarPrimerBloque = vi.fn().mockResolvedValue(undefined);
  const mockEliminarGasto = vi.fn().mockResolvedValue(undefined);
  const mockConfirmar = vi.fn().mockResolvedValue(true);
  const mockMostrarExito = vi.fn();
  const mockMostrarError = vi.fn();

  beforeEach(async () => {
    mockGastos.set(GASTOS_PRUEBA);
    mockCargando.set(false);
    mockTieneMas.set(false);
    mockEstaVacio.set(false);
    mockTieneFiltrosActivos.set(false);
    mockError.set(null);
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [ListaComponent],
      providers: [
        provideRouter([]),
        {
          provide: GastosStore,
          useValue: {
            gastos: mockGastos,
            cargando: mockCargando,
            tieneMas: mockTieneMas,
            estaVacio: mockEstaVacio,
            tieneFiltrosActivos: mockTieneFiltrosActivos,
            error: mockError,
            busqueda: signal(''),
            total: signal(2),
            desde: signal(null),
            hasta: signal(null),
            categoriaN1: signal(null),
            categoriaN2: signal(null),
            categoriaN3: signal(null),
            establecerFiltros: vi.fn().mockResolvedValue(undefined),
            cargarSiguienteBloque: mockCargarSiguienteBloque,
            limpiarFiltros: mockLimpiarFiltros,
            reintentarPrimerBloque: mockReintentarPrimerBloque,
            eliminarGasto: mockEliminarGasto,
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

  it('muestra cada elemento con icono, descripción, categoría e importe (RF-051)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const items = el.querySelectorAll('[data-testid^="gasto-item-"]');
    expect(items.length).toBe(2);

    const primerItem = items[0];
    expect(primerItem.textContent).toContain('Compra semanal frutas');
    expect(primerItem.textContent).toContain('Fruta y verdura');
    expect(primerItem.textContent).toContain('68,40');
    expect(primerItem.textContent).toContain('€');

    const segundoItem = items[1];
    expect(segundoItem.textContent).toContain('Billete autobús');
    expect(segundoItem.textContent).toContain('Transporte');
    expect(segundoItem.textContent).toContain('2,50');
    expect(segundoItem.textContent).toContain('€');
  });

  it('navega al detalle del gasto al seleccionar un elemento (RF-061)', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    const el = fixture.nativeElement as HTMLElement;
    const itemBtn = el.querySelector(
      '[data-testid="gasto-item-101"] button',
    ) as HTMLButtonElement;

    itemBtn.click();

    expect(navigateSpy).toHaveBeenCalledWith(['/gastos', 101]);
  });

  it('el menú de acciones ⋮ está activo y disponible en cada elemento (RF-060, T082, C5)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const btnAccion = el.querySelector(
      '[data-testid="btn-acciones-101"]',
    ) as HTMLButtonElement;

    expect(btnAccion).toBeDefined();
    expect(btnAccion.disabled).toBe(false);
  });

  it('muestra estado de error con botón de reintento si falla la carga de la lista (C1)', () => {
    mockError.set('No se han podido cargar los gastos.');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const errorEl = el.querySelector('[data-testid="estado-error-lista"]');
    expect(errorEl).toBeDefined();
    expect(errorEl?.textContent).toContain('No se han podido cargar los gastos.');

    const btnReintentar = el.querySelector(
      '[data-testid="btn-reintentar-lista"]',
    ) as HTMLButtonElement;
    expect(btnReintentar).toBeDefined();
    btnReintentar.click();

    expect(mockReintentarPrimerBloque).toHaveBeenCalled();
  });

  it('muestra el botón "Cargar más" y llama a cargarSiguienteBloque si tieneMas es verdadero (RF-053)', () => {
    mockTieneMas.set(true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const btnCargar = Array.from(
      el.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((b) => b.textContent?.includes('Cargar más'));

    expect(btnCargar).toBeDefined();
    btnCargar?.click();

    expect(mockCargarSiguienteBloque).toHaveBeenCalled();
  });

  it('muestra estado vacío con bienvenida, deshabilitando búsqueda y filtros (RF-040, RF-041, RF-042)', () => {
    mockGastos.set([]);
    mockEstaVacio.set(true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const vacioEl = el.querySelector('[data-testid="estado-vacio-bienvenida"]');
    expect(vacioEl).toBeDefined();
    expect(vacioEl?.textContent).toContain('Aún no has apuntado nada');

    // Botones de búsqueda y filtro deshabilitados (RF-041)
    const btnBuscar = el.querySelector('[data-testid="btn-buscar-gastos"]') as HTMLButtonElement;
    const btnFiltrar = el.querySelector('[data-testid="btn-filtrar-gastos"]') as HTMLButtonElement;
    expect(btnBuscar.disabled).toBe(true);
    expect(btnFiltrar.disabled).toBe(true);

    // Botón de añadir primer gasto activo (RF-042)
    const btnAlta = el.querySelector('[data-testid="btn-anadir-primer-gasto"]');
    expect(btnAlta).toBeDefined();
  });

  it('muestra estado sin coincidencias al filtrar, diferenciándolo visualmente del estado vacío (T091 criterio ✓, RF-043, RF-059, H-01, H-09)', () => {
    mockGastos.set([]);
    mockEstaVacio.set(false);
    mockTieneFiltrosActivos.set(true);
    mockCargando.set(false);
    component.buscadorVisible.set(true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const sinCoincidenciasEl = el.querySelector('[data-testid="estado-sin-coincidencias"]');
    expect(sinCoincidenciasEl).toBeDefined();
    expect(sinCoincidenciasEl?.textContent).toContain('Ningún gasto coincide');
    expect(sinCoincidenciasEl?.textContent).toContain('No se han encontrado gastos');

    // H-09: No debe contener ilustración ni SVG alguno según DESIGN.md §8 (Callejón sin salida, sin ilustración)
    expect(sinCoincidenciasEl?.querySelector('svg')).toBeNull();

    // Botones de búsqueda y filtros permanecen habilitados en este estado (a diferencia del estado vacío por RF-041)
    const btnBuscar = el.querySelector('[data-testid="btn-buscar-gastos"]') as HTMLButtonElement;
    const btnFiltrar = el.querySelector('[data-testid="btn-filtrar-gastos"]') as HTMLButtonElement;
    expect(btnBuscar.disabled).toBe(false);
    expect(btnFiltrar.disabled).toBe(false);

    // No debe mostrar la ilustración, el mensaje de bienvenida ni el botón de alta del estado vacío (RF-043)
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

  it('no muestra estado sin coincidencias durante la carga inicial ni cuando no hay filtros activos (H-01, RF-040, RF-059)', () => {
    const el = fixture.nativeElement as HTMLElement;

    // 1. Durante la carga con lista aún vacía: no debe mostrar "sin coincidencias" ni "bienvenida"
    mockGastos.set([]);
    mockCargando.set(true);
    mockEstaVacio.set(false);
    mockTieneFiltrosActivos.set(false);
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="estado-sin-coincidencias"]')).toBeNull();
    expect(el.querySelector('[data-testid="estado-vacio-bienvenida"]')).toBeNull();

    // 2. Al concluir la carga sin gastos y sin filtros: muestra bienvenida, nunca "sin coincidencias"
    mockCargando.set(false);
    mockEstaVacio.set(true);
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="estado-sin-coincidencias"]')).toBeNull();
    expect(el.querySelector('[data-testid="estado-vacio-bienvenida"]')).toBeTruthy();
  });

  describe('T082 · Borrado desde la lista con menú de acciones (RF-060, RF-094 a RF-096, RF-135)', () => {
    it('despliega menú contextual de acciones al pulsar el botón ⋮ accesible con dedo y cursor (RF-060, RF-135)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const btnAcciones = el.querySelector('[data-testid="btn-acciones-101"]') as HTMLButtonElement;
      expect(btnAcciones).toBeTruthy();

      btnAcciones.click();
      fixture.detectChanges();

      const menu = el.querySelector('[data-testid="menu-acciones-desplegable"]');
      expect(menu).toBeTruthy();
      expect(menu?.classList.contains('shadow-modal')).toBe(true);

      const btnEliminar = el.querySelector('[data-testid="btn-eliminar-accion-101"]') as HTMLButtonElement;
      expect(btnEliminar).toBeTruthy();
      expect(btnEliminar.textContent).toContain('Eliminar');
    });

    it('elimina el gasto desde la lista solicitando confirmación explícita (RF-060, RF-095)', async () => {
      mockConfirmar.mockResolvedValue(true);
      const el = fixture.nativeElement as HTMLElement;
      const btnAcciones = el.querySelector('[data-testid="btn-acciones-101"]') as HTMLButtonElement;
      btnAcciones.click();
      fixture.detectChanges();

      await component.confirmarYEliminar(GASTOS_PRUEBA[0], new MouseEvent('click'));

      expect(mockConfirmar).toHaveBeenCalledWith(
        expect.objectContaining({
          titulo: '¿Eliminar este gasto?',
          textoConfirmar: 'Eliminar',
          tipo: 'destructivo',
        }),
      );
      expect(mockEliminarGasto).toHaveBeenCalledWith(101);
      expect(mockMostrarExito).toHaveBeenCalledWith('Gasto eliminado correctamente');
    });

    it('no elimina el gasto si el usuario cancela la confirmación (RF-095)', async () => {
      mockConfirmar.mockResolvedValue(false);
      const el = fixture.nativeElement as HTMLElement;
      const btnAcciones = el.querySelector('[data-testid="btn-acciones-101"]') as HTMLButtonElement;
      btnAcciones.click();
      fixture.detectChanges();

      await component.confirmarYEliminar(GASTOS_PRUEBA[0], new MouseEvent('click'));

      expect(mockConfirmar).toHaveBeenCalled();
      expect(mockEliminarGasto).not.toHaveBeenCalled();
    });

    it('muestra el mensaje del servidor cuando eliminarGasto falla con un 400 (EM-003)', async () => {
      mockConfirmar.mockResolvedValue(true);
      const error400 = new HttpErrorResponse({
        status: 400,
        error: { codigo: 'VALIDACION', mensaje: 'Gasto bloqueado por auditoría' },
      });
      mockEliminarGasto.mockRejectedValue(error400);

      await component.confirmarYEliminar(GASTOS_PRUEBA[0], new MouseEvent('click'));

      expect(mockMostrarError).toHaveBeenCalledWith('Gasto bloqueado por auditoría');
    });

    it('muestra el mensaje del servidor cuando eliminarGasto falla con un 4xx (T082, EM-035, R-4)', async () => {
      mockConfirmar.mockResolvedValue(true);
      const error404 = new HttpErrorResponse({
        status: 404,
        error: { codigo: 'NO_ENCONTRADO', mensaje: 'El recurso solicitado no existe' },
      });
      mockEliminarGasto.mockRejectedValue(error404);

      await component.confirmarYEliminar(GASTOS_PRUEBA[0], new MouseEvent('click'));

      expect(mockMostrarError).toHaveBeenCalledWith('El recurso solicitado no existe');
    });

    it('muestra el mensaje genérico cuando eliminarGasto falla con un 500 o error de red (T082, EM-035, R-4)', async () => {
      mockConfirmar.mockResolvedValue(true);
      const error500 = new HttpErrorResponse({
        status: 500,
        error: { codigo: 'ERROR_INTERNO', mensaje: 'Error interno del servidor' },
      });
      mockEliminarGasto.mockRejectedValue(error500);

      await component.confirmarYEliminar(GASTOS_PRUEBA[0], new MouseEvent('click'));

      expect(mockMostrarError).toHaveBeenCalledWith(
        'No se ha podido eliminar el gasto. Inténtalo de nuevo.',
      );
    });
  });

  describe('T088 · Acceso y apertura del panel de filtros (RF-055, RF-063)', () => {
    it('el botón de filtros está habilitado con gastos y despliega la hoja de filtros al pulsarlo', () => {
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
    it('el botón de búsqueda está habilitado con gastos y despliega el componente buscador al pulsarlo', () => {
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
});
