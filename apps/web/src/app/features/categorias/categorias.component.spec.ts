import { HttpErrorResponse } from '@angular/common/http';
import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { describe, expect, it, beforeEach, vi } from 'vitest';

import type { Categoria, CategoriaPropia } from '@gastos/shared';

import { CategoriasService } from '../../core/categorias.service';
import { NotificacionService } from '../../core/ui/notificacion.service';
import { VentanaComponent } from '../../shared/ventana';
import { CategoriasComponent } from './categorias.component';
import { CategoriaMoverModalComponent } from './modales/categoria-mover-modal.component';

@Component({
  standalone: true,
  imports: [CategoriasComponent, VentanaComponent],
  template: '<app-ventana titulo="Mis categorías"><app-categorias /></app-ventana>',
})
class HostCategoriasTestComponent {
  readonly categorias = viewChild.required(CategoriasComponent);
}

const CATEGORIAS_SISTEMA_MOCK: Categoria[] = [
  {
    codCategoria: 10000,
    codPadre: null,
    tipoMovimiento: 'gasto',
    nivel: 1,
    dscCategoria: 'Hogar',
    orden: 1,
    codIcono: 1,
  },
  {
    codCategoria: 10100,
    codPadre: 10000,
    tipoMovimiento: 'gasto',
    nivel: 2,
    dscCategoria: 'Vivienda',
    orden: 1,
    codIcono: null,
  },
  {
    codCategoria: 500000,
    codPadre: null,
    tipoMovimiento: 'ingreso',
    nivel: 1,
    dscCategoria: 'Trabajo',
    orden: 1,
    codIcono: 21,
  },
];

const CATEGORIAS_PROPIAS_MOCK: CategoriaPropia[] = [
  // Raíz propia N1 de gasto (activa, con icono)
  {
    codCategoria: 10000001,
    codPadre: null,
    tipoMovimiento: 'gasto',
    nivel: 1,
    dscCategoria: 'Tiendas',
    orden: 1000,
    codIcono: 41,
    activo: true,
    tieneMovimientosEnRama: true,
    tieneRecurrentesEnRama: false,
  },
  // Hija de raíz propia (N2 bajo Tiendas: sin sangrado, icono de Tiendas)
  {
    codCategoria: 10000002,
    codPadre: 10000001,
    tipoMovimiento: 'gasto',
    nivel: 2,
    dscCategoria: 'Perfumería',
    orden: 1000,
    codIcono: null,
    activo: true,
    tieneMovimientosEnRama: false,
    tieneRecurrentesEnRama: false,
  },
  // Raíz propia que cuelga del sistema (Vivienda 10100 -> Hogar 10000), desactivada
  {
    codCategoria: 10000003,
    codPadre: 10100,
    tipoMovimiento: 'gasto',
    nivel: 3,
    dscCategoria: 'Alquiler vacacional',
    orden: 1000,
    codIcono: null,
    activo: false,
    tieneMovimientosEnRama: true,
    tieneRecurrentesEnRama: false,
  },
  // Raíz propia de ingreso
  {
    codCategoria: 10000004,
    codPadre: null,
    tipoMovimiento: 'ingreso',
    nivel: 1,
    dscCategoria: 'Clases particulares',
    orden: 1000,
    codIcono: 42,
    activo: true,
    tieneMovimientosEnRama: false,
    tieneRecurrentesEnRama: false,
  },
  // Hija N3 de Perfumería (rama propia de 3 niveles: Tiendas N1 -> Perfumería N2 -> Cremas N3)
  {
    codCategoria: 10000005,
    codPadre: 10000002,
    tipoMovimiento: 'gasto',
    nivel: 3,
    dscCategoria: 'Cremas',
    orden: 1000,
    codIcono: null,
    activo: true,
    tieneMovimientosEnRama: false,
    tieneRecurrentesEnRama: false,
  },
];

describe('CategoriasComponent (T167, RF-150, RF-151, DESIGN.md §12.10, §12.11)', () => {
  let fixture: ComponentFixture<HostCategoriasTestComponent>;
  let component: CategoriasComponent;
  let router: Router;

  const mockPropias = signal<readonly CategoriaPropia[]>(CATEGORIAS_PROPIAS_MOCK);
  const mockSistema = signal<readonly Categoria[]>(CATEGORIAS_SISTEMA_MOCK);
  const mockErrorPropias = signal<string | null>(null);

  const mockCategoriasService = {
    categoriasPropias: mockPropias.asReadonly(),
    categoriasSistema: mockSistema.asReadonly(),
    cargandoPropias: signal(false).asReadonly(),
    errorPropias: mockErrorPropias.asReadonly(),
    todas: signal([
      ...CATEGORIAS_SISTEMA_MOCK.map((c) => ({
        ...c,
        activo: true,
        esPropia: false,
        tieneMovimientosEnRama: true,
      })),
      ...CATEGORIAS_PROPIAS_MOCK.map((p) => ({
        ...p,
        esPropia: true,
      })),
    ]),
    cargarSistema: vi.fn().mockResolvedValue(undefined),
    cargarPropias: vi.fn().mockResolvedValue(undefined),
    obtenerRutaCategoria: (codPadre: number | null) => {
      if (!codPadre) return '';
      if (codPadre === 10100) return 'Hogar › Vivienda';
      if (codPadre === 10000) return 'Hogar';
      if (codPadre === 10000001) return 'Tiendas';
      if (codPadre === 10000002) return 'Tiendas › Perfumería';
      return '';
    },
    reactivar: vi.fn().mockResolvedValue([]),
  };

  const mockNotificacionService = {
    mostrarExito: vi.fn(),
    mostrarError: vi.fn(),
  };

  beforeEach(async () => {
    mockPropias.set(CATEGORIAS_PROPIAS_MOCK);
    mockSistema.set(CATEGORIAS_SISTEMA_MOCK);
    mockCategoriasService.todas.set([
      ...CATEGORIAS_SISTEMA_MOCK.map((c) => ({
        ...c,
        activo: true,
        esPropia: false,
        tieneMovimientosEnRama: true,
      })),
      ...CATEGORIAS_PROPIAS_MOCK.map((p) => ({
        ...p,
        esPropia: true,
      })),
    ]);
    mockErrorPropias.set(null);
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [HostCategoriasTestComponent, CategoriasComponent, VentanaComponent],
      providers: [
        provideRouter([]),
        { provide: CategoriasService, useValue: mockCategoriasService },
        { provide: NotificacionService, useValue: mockNotificacionService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HostCategoriasTestComponent);
    fixture.detectChanges();
    component = fixture.componentInstance.categorias();
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('muestra secciones separadas de Gastos e Ingresos con sus categorías propias', () => {
    // Desplegar Tiendas para que sus hijas sean visibles en el contenedor
    component.alternarDesplegado(10000001);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const seccionGastos = el.querySelector('[data-testid="seccion-gastos"]');
    const seccionIngresos = el.querySelector('[data-testid="seccion-ingresos"]');

    expect(seccionGastos).toBeTruthy();
    expect(seccionIngresos).toBeTruthy();

    expect(seccionGastos?.textContent).toContain('Tiendas');
    expect(seccionGastos?.textContent).toContain('Perfumería');
    expect(seccionGastos?.textContent).toContain('Alquiler vacacional');

    expect(seccionIngresos?.textContent).toContain('Clases particulares');
  });

  it('las cabeceras de Gastos e Ingresos dibujan la flecha de Phosphor ↗ y ↙ con app-icono (DESIGN.md §12, §12.2, M-38)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const iconoGastos = el.querySelector('[data-testid="seccion-gastos"] app-icono[nombre="gasto"]');
    const iconoIngresos = el.querySelector('[data-testid="seccion-ingresos"] app-icono[nombre="ingreso"]');

    expect(iconoGastos).toBeTruthy();
    expect(iconoIngresos).toBeTruthy();
  });

  it('no muestra ninguna categoría del sistema como fila independiente', () => {
    const el = fixture.nativeElement as HTMLElement;
    // Las categorías del sistema (Hogar, Vivienda, Trabajo) NO deben existir como filas
    expect(el.querySelector('[data-testid="fila-categoria-10000"]')).toBeNull();
    expect(el.querySelector('[data-testid="fila-categoria-10100"]')).toBeNull();
    expect(el.querySelector('[data-testid="fila-categoria-500000"]')).toBeNull();
  });

  it('muestra icono del nivel 1 de su rama, ruta completa de superiores y sin sangrado en una rama propia de tres niveles (T216, RF-185, RF-186, DESIGN.md §13.8)', () => {
    // Desplegar la rama para acceder a las filas de N2 y N3
    component.alternarDesplegado(10000001);
    component.alternarDesplegado(10000002);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const filaN1 = el.querySelector('[data-testid="fila-categoria-10000001"]') as HTMLElement;
    const filaN2 = el.querySelector('[data-testid="fila-categoria-10000002"]') as HTMLElement;
    const filaN3 = el.querySelector('[data-testid="fila-categoria-10000005"]') as HTMLElement;

    expect(filaN1).toBeTruthy();
    expect(filaN2).toBeTruthy();
    expect(filaN3).toBeTruthy();

    // 1. Nivel 1 (Tiendas): icono propio, sin ruta, sin sangrado
    expect(filaN1.querySelector('svg.w-5')).toBeTruthy();
    expect(filaN1.querySelector('[data-testid="ruta-categoria"]')).toBeNull();
    expect(filaN1.style.paddingLeft).toBe('');

    // 2. Nivel 2 (Perfumería): icono del N1 (Tiendas), ruta "Tiendas", sin sangrado
    expect(filaN2.querySelector('svg.w-5')).toBeTruthy();
    const rutaN2 = filaN2.querySelector('[data-testid="ruta-categoria"]');
    expect(rutaN2?.textContent?.trim()).toBe('Tiendas');
    expect(filaN2.style.paddingLeft).toBe('');

    // 3. Nivel 3 (Cremas): icono del N1 (Tiendas), ruta "Tiendas › Perfumería", sin sangrado
    expect(filaN3.querySelector('svg.w-5')).toBeTruthy();
    const rutaN3 = filaN3.querySelector('[data-testid="ruta-categoria"]');
    expect(rutaN3?.textContent?.trim()).toBe('Tiendas › Perfumería');
    expect(filaN3.style.paddingLeft).toBe('');
  });

  it('muestra icono del nivel 1 del sistema, ruta de superiores y sin sangrado en una categoría que cuelga del sistema (T216, RF-185, RF-186, DESIGN.md §13.8)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const filaVacacional = el.querySelector('[data-testid="fila-categoria-10000003"]') as HTMLElement;
    expect(filaVacacional).toBeTruthy();

    // Icono del nivel 1 del sistema (Hogar, codIcono 1)
    expect(filaVacacional.querySelector('svg.w-5')).toBeTruthy();

    // Ruta de superiores del sistema
    const ruta = filaVacacional.querySelector('[data-testid="ruta-categoria"]');
    expect(ruta?.textContent?.trim()).toBe('Hogar › Vivienda');

    // Sin sangrado
    expect(filaVacacional.style.paddingLeft).toBe('');
  });

  describe('Árbol plegable (T217, RF-183, DESIGN.md §13.8)', () => {
    it('al entrar se ve solo la fila superior de cada rama y el resto queda plegado', () => {
      const el = fixture.nativeElement as HTMLElement;

      // Raíces visibles
      expect(el.querySelector('[data-testid="fila-categoria-10000001"]')).toBeTruthy(); // Tiendas (N1)
      expect(el.querySelector('[data-testid="fila-categoria-10000003"]')).toBeTruthy(); // Alquiler vacacional (cuelga del sistema)
      expect(el.querySelector('[data-testid="fila-categoria-10000004"]')).toBeTruthy(); // Clases particulares (ingreso N1)

      // Hijas plegadas
      expect(el.querySelector('[data-testid="fila-categoria-10000002"]')).toBeNull(); // Perfumería (N2)
      expect(el.querySelector('[data-testid="fila-categoria-10000005"]')).toBeNull(); // Cremas (N3)
    });

    it('el chevron de una fila con hijas tiene aria-expanded y aria-label según DESIGN.md §13.8', () => {
      const el = fixture.nativeElement as HTMLElement;
      const filaTiendas = el.querySelector('[data-testid="fila-categoria-10000001"]') as HTMLElement;
      const btnChevron = filaTiendas.querySelector('[data-testid="btn-chevron"]') as HTMLButtonElement;

      expect(btnChevron).toBeTruthy();
      expect(btnChevron.getAttribute('aria-expanded')).toBe('false');
      expect(btnChevron.getAttribute('aria-label')).toBe('Mostrar lo que contiene «Tiendas»');

      btnChevron.click();
      fixture.detectChanges();

      expect(btnChevron.getAttribute('aria-expanded')).toBe('true');
      expect(btnChevron.getAttribute('aria-label')).toBe('Ocultar lo que contiene «Tiendas»');

      // Fila sin hijas no tiene chevron
      const filaVacacional = el.querySelector('[data-testid="fila-categoria-10000003"]') as HTMLElement;
      expect(filaVacacional.querySelector('[data-testid="btn-chevron"]')).toBeNull();
    });

    it('despliega solo las hijas directas y plegar oculta todo lo desplegado debajo', () => {
      const el = fixture.nativeElement as HTMLElement;

      // 1. Desplegar Tiendas -> aparece Perfumería, pero Cremas sigue plegada
      const filaTiendas = el.querySelector('[data-testid="fila-categoria-10000001"]') as HTMLElement;
      (filaTiendas.querySelector('[data-testid="btn-chevron"]') as HTMLButtonElement).click();
      fixture.detectChanges();

      const filaPerfumeria = el.querySelector('[data-testid="fila-categoria-10000002"]') as HTMLElement;
      expect(filaPerfumeria).toBeTruthy();
      expect(el.querySelector('[data-testid="fila-categoria-10000005"]')).toBeNull();

      // 2. Desplegar Perfumería -> aparece Cremas
      (filaPerfumeria.querySelector('[data-testid="btn-chevron"]') as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(el.querySelector('[data-testid="fila-categoria-10000005"]')).toBeTruthy();

      // 3. Plegar Tiendas -> se ocultan Perfumería y Cremas
      (filaTiendas.querySelector('[data-testid="btn-chevron"]') as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(el.querySelector('[data-testid="fila-categoria-10000002"]')).toBeNull();
      expect(el.querySelector('[data-testid="fila-categoria-10000005"]')).toBeNull();

      // 4. Volver a desplegar Tiendas -> Perfumería vuelve pero Cremas queda plegada
      (filaTiendas.querySelector('[data-testid="btn-chevron"]') as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(el.querySelector('[data-testid="fila-categoria-10000002"]')).toBeTruthy();
      expect(el.querySelector('[data-testid="fila-categoria-10000005"]')).toBeNull();
    });

    it('el estado no sobrevive a salir y volver a entrar', () => {
      // Desplegar en la instancia actual
      component.alternarDesplegado(10000001);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('[data-testid="fila-categoria-10000002"]')).toBeTruthy();

      // Simular salir y volver: crear una nueva instancia del componente
      const nuevaFixture = TestBed.createComponent(CategoriasComponent);
      nuevaFixture.detectChanges();

      const nuevoEl = nuevaFixture.nativeElement as HTMLElement;
      expect(nuevoEl.querySelector('[data-testid="fila-categoria-10000001"]')).toBeTruthy();
      expect(nuevoEl.querySelector('[data-testid="fila-categoria-10000002"]')).toBeNull();
    });
  });

  it('muestra la píldora «Desactivada» solo en categorías inactivas', () => {
    const el = fixture.nativeElement as HTMLElement;
    const filaActiva = el.querySelector('[data-testid="fila-categoria-10000001"]');
    const filaDesactivada = el.querySelector('[data-testid="fila-categoria-10000003"]');

    expect(filaActiva?.querySelector('[data-testid="pildora-desactivada"]')).toBeNull();

    const pildora = filaDesactivada?.querySelector('[data-testid="pildora-desactivada"]');
    expect(pildora).toBeTruthy();
    expect(pildora?.textContent?.trim()).toBe('Desactivada');
  });

  it('despliega menú ⋮ de 44x44px con Renombrar, Mover y Eliminar en activas, y Reactivar solo en inactivas', () => {
    const el = fixture.nativeElement as HTMLElement;

    // 1. Categoría activa (10000001)
    const filaActiva = el.querySelector('[data-testid="fila-categoria-10000001"]') as HTMLElement;
    const btnMenuActiva = filaActiva.querySelector('[data-testid="btn-menu-acciones"]') as HTMLButtonElement;
    expect(btnMenuActiva.classList.contains('w-11')).toBe(true);
    expect(btnMenuActiva.classList.contains('h-11')).toBe(true);

    btnMenuActiva.click();
    fixture.detectChanges();

    expect(component.menuAbiertoCod()).toBe(10000001);
    let menu = filaActiva.querySelector('[data-testid="menu-acciones-desplegado"]');
    expect(menu).toBeTruthy();
    expect(menu?.querySelector('[data-testid="btn-accion-renombrar"]')).toBeTruthy();
    expect(menu?.querySelector('[data-testid="btn-accion-mover"]')).toBeTruthy();
    expect(menu?.querySelector('[data-testid="btn-accion-eliminar"]')).toBeTruthy();
    expect(menu?.querySelector('[data-testid="btn-accion-reactivar"]')).toBeNull();

    // 2. Categoría desactivada (10000003)
    const filaDesactivada = el.querySelector('[data-testid="fila-categoria-10000003"]') as HTMLElement;
    const btnMenuDesact = filaDesactivada.querySelector('[data-testid="btn-menu-acciones"]') as HTMLButtonElement;

    btnMenuDesact.click();
    fixture.detectChanges();

    expect(component.menuAbiertoCod()).toBe(10000003);
    menu = filaDesactivada.querySelector('[data-testid="menu-acciones-desplegado"]');
    expect(menu?.querySelector('[data-testid="btn-accion-reactivar"]')).toBeTruthy();
  });

  it('abre el modal de renombrar al pulsar la opción en el menú de acciones', () => {
    const el = fixture.nativeElement as HTMLElement;
    const filaActiva = el.querySelector('[data-testid="fila-categoria-10000001"]') as HTMLElement;
    const btnMenu = filaActiva.querySelector('[data-testid="btn-menu-acciones"]') as HTMLButtonElement;
    btnMenu.click();
    fixture.detectChanges();

    const btnRenombrar = filaActiva.querySelector('[data-testid="btn-accion-renombrar"]') as HTMLButtonElement;
    btnRenombrar.click();
    fixture.detectChanges();

    expect(component.categoriaParaRenombrar()).toEqual(CATEGORIAS_PROPIAS_MOCK[0]);
    expect(el.querySelector('app-categoria-renombrar-modal')).toBeTruthy();
  });

  it('abre el modal de mover al pulsar la opción en el menú de acciones', () => {
    const el = fixture.nativeElement as HTMLElement;
    const filaActiva = el.querySelector('[data-testid="fila-categoria-10000001"]') as HTMLElement;
    const btnMenu = filaActiva.querySelector('[data-testid="btn-menu-acciones"]') as HTMLButtonElement;
    btnMenu.click();
    fixture.detectChanges();

    const btnMover = filaActiva.querySelector('[data-testid="btn-accion-mover"]') as HTMLButtonElement;
    btnMover.click();
    fixture.detectChanges();

    expect(component.categoriaParaMover()).toEqual(CATEGORIAS_PROPIAS_MOCK[0]);
    expect(el.querySelector('app-categoria-mover-modal')).toBeTruthy();
  });

  it('abre el modal de eliminar al pulsar la opción en el menú de acciones', () => {
    const el = fixture.nativeElement as HTMLElement;
    const filaActiva = el.querySelector('[data-testid="fila-categoria-10000001"]') as HTMLElement;
    const btnMenu = filaActiva.querySelector('[data-testid="btn-menu-acciones"]') as HTMLButtonElement;
    btnMenu.click();
    fixture.detectChanges();

    const btnEliminar = filaActiva.querySelector('[data-testid="btn-accion-eliminar"]') as HTMLButtonElement;
    btnEliminar.click();
    fixture.detectChanges();

    expect(component.categoriaParaEliminar()).toEqual(CATEGORIAS_PROPIAS_MOCK[0]);
    expect(el.querySelector('app-categoria-eliminar-modal')).toBeTruthy();
  });

  describe('Reactivar (T173, RF-173, RN-019)', () => {
    it('solo ofrece reactivar si la madre está activa', () => {
      // 1. Con madre activa (Vivienda 10100 está activa): debe ofrecerse
      expect(component.puedeReactivar(CATEGORIAS_PROPIAS_MOCK[2])).toBe(true);

      // 2. Con madre desactivada: no debe ofrecerse
      const catConMadreDesactivada: CategoriaPropia = {
        codCategoria: 10000099,
        codPadre: 10000003, // Su madre 10000003 está inactiva
        tipoMovimiento: 'gasto',
        nivel: 3,
        dscCategoria: 'Nave',
        orden: 1000,
        codIcono: null,
        activo: false,
        tieneMovimientosEnRama: false,
        tieneRecurrentesEnRama: false,
      };
      expect(component.puedeReactivar(catConMadreDesactivada)).toBe(false);
    });

    it('reactiva directamente si no hay conflicto de nombre', async () => {
      const el = fixture.nativeElement as HTMLElement;
      const filaDesact = el.querySelector('[data-testid="fila-categoria-10000003"]') as HTMLElement;
      const btnMenu = filaDesact.querySelector('[data-testid="btn-menu-acciones"]') as HTMLButtonElement;
      btnMenu.click();
      fixture.detectChanges();

      const btnReactivar = filaDesact.querySelector('[data-testid="btn-accion-reactivar"]') as HTMLButtonElement;
      btnReactivar.click();
      await fixture.whenStable();

      expect(mockCategoriasService.reactivar).toHaveBeenCalledWith(10000003);
      expect(mockNotificacionService.mostrarExito).toHaveBeenCalledWith('Categoría reactivada.');
      expect(component.categoriaParaReactivarConNombre()).toBeNull();
    });

    it('abre el modal pidiendo un nombre nuevo si reactivar devuelve NOMBRE_REPETIDO', async () => {
      mockCategoriasService.reactivar.mockRejectedValueOnce({
        status: 409,
        error: { codigo: 'NOMBRE_REPETIDO', mensaje: 'Ya existe una categoría hermana con ese nombre.' },
      });

      const el = fixture.nativeElement as HTMLElement;
      const filaDesact = el.querySelector('[data-testid="fila-categoria-10000003"]') as HTMLElement;
      const btnMenu = filaDesact.querySelector('[data-testid="btn-menu-acciones"]') as HTMLButtonElement;
      btnMenu.click();
      fixture.detectChanges();

      const btnReactivar = filaDesact.querySelector('[data-testid="btn-accion-reactivar"]') as HTMLButtonElement;
      btnReactivar.click();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(component.categoriaParaReactivarConNombre()).toEqual(CATEGORIAS_PROPIAS_MOCK[2]);
      expect(el.querySelector('app-categoria-reactivar-modal')).toBeTruthy();
    });

    it('muestra otros errores 409 sin abrir el modal de nombre nuevo', async () => {
      mockCategoriasService.reactivar.mockRejectedValueOnce(
        new HttpErrorResponse({
          status: 409,
          error: {
            codigo: 'CATEGORIA_DESACTIVADA',
            mensaje: 'La categoría madre está desactivada.',
          },
        }),
      );

      await component.reactivar(CATEGORIAS_PROPIAS_MOCK[2]);

      expect(component.categoriaParaReactivarConNombre()).toBeNull();
      expect(mockNotificacionService.mostrarError).toHaveBeenCalledWith(
        'La categoría madre está desactivada.',
      );
    });
  });

  it('oculta una sección si no tiene categorías propias', () => {
    // Solo gastos
    mockPropias.set(CATEGORIAS_PROPIAS_MOCK.filter((c) => c.tipoMovimiento === 'gasto'));
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="seccion-gastos"]')).toBeTruthy();
    expect(el.querySelector('[data-testid="seccion-ingresos"]')).toBeNull();
  });

  it('navega a /movimientos al pulsar Volver y a /categorias/nueva al pulsar Crear categoría personalizada', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    const el = fixture.nativeElement as HTMLElement;

    component.volver();
    expect(navigateSpy).toHaveBeenCalledWith(['/movimientos']);

    const btnCrear = el.querySelector('[data-testid="btn-crear-categoria"]') as HTMLButtonElement;
    btnCrear.click();
    expect(navigateSpy).toHaveBeenCalledWith(['/categorias/nueva']);
  });

  describe('Estado vacío (T168, RF-152, DESIGN.md §12.11)', () => {
    it('sin categorías propias muestra solo el mensaje informativo y el botón, sin listas vacías', () => {
      mockPropias.set([]);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const bloqueVacio = el.querySelector('[data-testid="bloque-estado-vacio"]');
      expect(bloqueVacio).toBeTruthy();

      // Mensaje informativo
      expect(bloqueVacio?.textContent).toContain('Crea tus propias categorías');
      expect(bloqueVacio?.textContent).toContain('Organiza tus gastos e ingresos a tu manera. Puedes crear tus propios grupos o añadir categorías y subcategorías dentro de los que ya existen.');

      // Botón crear categoría personalizada
      const btnCrearVacio = el.querySelector('[data-testid="btn-crear-categoria-vacio"]') as HTMLButtonElement;
      expect(btnCrearVacio).toBeTruthy();

      // Sin listas vacías ni secciones
      expect(el.querySelector('[data-testid="seccion-gastos"]')).toBeNull();
      expect(el.querySelector('[data-testid="seccion-ingresos"]')).toBeNull();
      // El botón de final de lista no aparece en estado vacío porque ya está el del bloque
      expect(el.querySelector('[data-testid="btn-crear-categoria"]')).toBeNull();

      // Pulsar el botón del estado vacío navega a /categorias/nueva
      const navigateSpy = vi.spyOn(router, 'navigate');
      btnCrearVacio.click();
      expect(navigateSpy).toHaveBeenCalledWith(['/categorias/nueva']);
    });

    it('distingue un error de carga del estado vacío y permite reintentar', () => {
      mockPropias.set([]);
      mockErrorPropias.set('No se han podido cargar las categorías propias.');
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="bloque-estado-vacio"]')).toBeNull();
      expect(el.querySelector('[data-testid="error-carga-propias"]')?.textContent).toContain(
        'No se han podido cargar las categorías propias.',
      );

      (el.querySelector('[data-testid="btn-reintentar-propias"] button') as HTMLButtonElement).click();
      expect(mockCategoriasService.cargarPropias).toHaveBeenCalledWith(true);
    });
  });

  describe('Despliegue tras crear o mover (T218, RF-184)', () => {
    it('al volver tras crear, la rama creada queda a la vista con sus superiores desplegados y el resto sigue plegado', () => {
      // Simular que el router entrega el id de la categoría recién creada (Cremas 10000005, N3)
      vi.spyOn(router, 'getCurrentNavigation').mockReturnValue({
        extras: { state: { codCategoriaCreada: 10000005 } },
      } as unknown as ReturnType<Router['getCurrentNavigation']>);

      const nuevaFixture = TestBed.createComponent(CategoriasComponent);
      nuevaFixture.detectChanges();

      const el = nuevaFixture.nativeElement as HTMLElement;

      // La categoría creada (Cremas) y sus superiores (Tiendas N1, Perfumería N2) están visibles
      expect(el.querySelector('[data-testid="fila-categoria-10000001"]')).toBeTruthy(); // Tiendas (N1)
      expect(el.querySelector('[data-testid="fila-categoria-10000002"]')).toBeTruthy(); // Perfumería (N2 desplegada)
      expect(el.querySelector('[data-testid="fila-categoria-10000005"]')).toBeTruthy(); // Cremas (N3 a la vista)

      // Cremas no está en desplegadas (no se despliegan sus hijas si tuviera), el resto sigue plegado
      expect(nuevaFixture.componentInstance.categoriasDesplegadas().has(10000005)).toBe(false);
    });

    it('retira codCategoriaCreada del historial tras desplegar para no repetir el despliegue al recargar (RF-183, H-01)', () => {
      const replaceStateSpy = vi.spyOn(history, 'replaceState');
      const originalState = history.state;
      try {
        history.replaceState({ codCategoriaCreada: 10000005, dummy: 'ok' }, '');
        vi.spyOn(router, 'getCurrentNavigation').mockReturnValue(null);

        const nuevaFixture = TestBed.createComponent(CategoriasComponent);
        nuevaFixture.detectChanges();

        expect(replaceStateSpy).toHaveBeenCalledWith({ dummy: 'ok' }, '');
      } finally {
        history.replaceState(originalState, '');
        replaceStateSpy.mockRestore();
      }
    });

    it('al mover con éxito, la categoría movida queda a la vista en su nuevo sitio con sus superiores desplegados y el resto sigue plegado', () => {
      const el = fixture.nativeElement as HTMLElement;

      // Inicialmente todo plegado: Cremas (10000005) no está en el DOM
      expect(el.querySelector('[data-testid="fila-categoria-10000005"]')).toBeNull();

      // Abrir modal mover para Cremas (inicialmente bajo Perfumería 10000002 -> Tiendas 10000001)
      const catCremas = CATEGORIAS_PROPIAS_MOCK.find((c) => c.codCategoria === 10000005)!;
      component.abrirMover(catCremas);
      fixture.detectChanges();

      const modalMover = el.querySelector('app-categoria-mover-modal');
      expect(modalMover).toBeTruthy();

      // Simular que el servicio recarga las propias con el nuevo sitio de Cremas
      // (pasa a colgar de una nueva rama propia: N1 Deportes 10000006 -> N2 Gimnasio 10000007)
      const catDeportes: CategoriaPropia = {
        codCategoria: 10000006,
        codPadre: null,
        tipoMovimiento: 'gasto',
        nivel: 1,
        dscCategoria: 'Deportes',
        orden: 1001,
        codIcono: 43,
        activo: true,
        tieneMovimientosEnRama: true,
        tieneRecurrentesEnRama: false,
      };
      const catGimnasio: CategoriaPropia = {
        codCategoria: 10000007,
        codPadre: 10000006,
        tipoMovimiento: 'gasto',
        nivel: 2,
        dscCategoria: 'Gimnasio',
        orden: 1000,
        codIcono: null,
        activo: true,
        tieneMovimientosEnRama: false,
        tieneRecurrentesEnRama: false,
      };
      const categoriasActualizadas: CategoriaPropia[] = [
        ...CATEGORIAS_PROPIAS_MOCK.map((c) =>
          c.codCategoria === 10000005 ? { ...c, codPadre: 10000007 } : c,
        ),
        catDeportes,
        catGimnasio,
      ];
      mockPropias.set(categoriasActualizadas);
      mockCategoriasService.todas.set([
        ...CATEGORIAS_SISTEMA_MOCK.map((c) => ({
          ...c,
          activo: true,
          esPropia: false,
          tieneMovimientosEnRama: true,
        })),
        ...categoriasActualizadas.map((p) => ({
          ...p,
          esPropia: true,
        })),
      ]);

      // Emitir el evento (movido) desde el modal como hace la plantilla
      const modalMoverDebug = fixture.debugElement.query(By.directive(CategoriaMoverModalComponent));
      modalMoverDebug.triggerEventHandler('movido', catCremas.codCategoria);
      component.cerrarMover();
      fixture.detectChanges();

      // Tras mover, Cremas queda a la vista en su nuevo sitio (bajo Deportes 10000006 y Gimnasio 10000007 desplegados)
      expect(el.querySelector('[data-testid="fila-categoria-10000005"]')).toBeTruthy();

      // Los nuevos superiores quedan desplegados
      expect(component.categoriasDesplegadas().has(10000006)).toBe(true);
      expect(component.categoriasDesplegadas().has(10000007)).toBe(true);

      // Y las demás ramas permanecen plegadas
      expect(component.categoriasDesplegadas().has(10000001)).toBe(false);
      expect(component.categoriasDesplegadas().has(10000002)).toBe(false);
      expect(component.categoriasDesplegadas().has(10000004)).toBe(false);

      // El modal se cerró
      expect(el.querySelector('app-categoria-mover-modal')).toBeNull();
    });
  });

  describe('T256 · «Mis categorías» en su ventana según DESIGN.md §8.14', () => {
    it('organiza las secciones de Gastos e Ingresos en dos columnas en escritorio', () => {
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      const grid = el.querySelector('.grid');
      expect(grid).toBeTruthy();
      expect(grid?.classList.contains('grid-cols-1')).toBe(true);
      expect(grid?.className).toContain('lg:grid-cols-2');
    });

    it('las cabeceras tienen estilo label-sm peso 700 y mayúsculas sostenidas (§8.14)', () => {
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      const cabeceraGastos = el.querySelector('[data-testid="seccion-gastos"] h2');
      expect(cabeceraGastos?.className).toContain('uppercase');
      expect(cabeceraGastos?.className).toContain('tracking-[0.06em]');
    });

    it('las filas contienen icono en caja de 32px, insignia si está desactivada y menú contextual', () => {
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      const filaVacacional = el.querySelector('[data-testid="fila-categoria-10000003"]') as HTMLElement;
      expect(filaVacacional).toBeTruthy();

      // Icono en caja de 32px (w-8 h-8 rounded-[9px] bg-melocoton-suave)
      const cajaIcono = filaVacacional.querySelector('.w-8.h-8');
      expect(cajaIcono).toBeTruthy();

      // Insignia Desactivada
      const pildora = filaVacacional.querySelector('[data-testid="pildora-desactivada"]');
      expect(pildora).toBeTruthy();
      expect(pildora?.textContent?.trim()).toBe('Desactivada');

      // Menú contextual ⋮
      const menu = filaVacacional.querySelector('[data-testid="btn-menu-acciones"]');
      expect(menu).toBeTruthy();
    });

    it('el pie muestra el botón primario «Crear categoría personalizada» con icono +', () => {
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      const btnCrear = el.querySelector('[data-testid="btn-crear-categoria"]');
      expect(btnCrear).toBeTruthy();
      expect(btnCrear?.textContent).toContain('Crear categoría personalizada');
      expect(btnCrear?.querySelector('svg')).toBeTruthy();
    });

    it('expone el título de la ventana «Mis categorías»', () => {
      expect(component.titulo()).toBe('Mis categorías');
    });
  });
});
