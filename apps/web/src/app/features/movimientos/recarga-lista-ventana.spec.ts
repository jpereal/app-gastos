import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting, TestRequest } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, withRouterConfig } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Movimiento, UsuarioPerfil } from '@gastos/shared';

import { App } from '../../app.component';
import { routes } from '../../app.routes';
import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/ui/confirm.service';
import { MovimientosStore } from './movimientos.store';
import { FormularioComponent } from './formulario/formulario.component';
import { DashboardComponent } from './dashboard/dashboard.component';

const PERFIL_PRUEBA: UsuarioPerfil = {
  email: 'marta@ejemplo.com',
  nombre: 'Marta',
  apellidos: 'López',
  codPais: 'ES',
  codMoneda: 'EUR',
  fechaRegistro: '2026-10-01T10:00:00.000Z',
};

const MOVIMIENTO_EXISTENTE: Movimiento = {
  codPublico: '44444444-4444-4444-4444-444444444444',
  tipoMovimiento: 'gasto',
  valueMovimiento: '30.00',
  codMoneda: 'EUR',
  dscMovimiento: 'Cena amigos',
  fechaMovimiento: '2026-10-15',
  codCategoria: 101,
  generadoPorRecurrente: false,
  categoria: {
    codN1: 1,
    dscN1: 'Hogar',
    codN2: 101,
    dscN2: 'Alimentación',
    codN3: null,
    dscN3: null,
    codIcono: 1,
    activa: true,
  },
  createdAt: '2026-10-15T21:00:00.000Z',
  updatedAt: '2026-10-15T21:00:00.000Z',
};

describe('Recarga de la lista con la pantalla principal viva (T245, RF-066, RF-193)', () => {
  let fixture: ComponentFixture<App>;
  let router: Router;
  let store: MovimientosStore;
  let authService: AuthService;
  let confirmService: ConfirmService;
  let httpMock: HttpTestingController;

  function responderPeticion(req: TestRequest): void {
    if (req.request.method === 'POST' && req.request.url.includes('/movimientos')) {
      req.flush({
        ...MOVIMIENTO_EXISTENTE,
        codPublico: '55555555-5555-5555-5555-555555555555',
        dscMovimiento: 'Desayuno cafetería',
      });
    } else if (req.request.method === 'PATCH' && req.request.url.includes('/movimientos')) {
      req.flush({
        ...MOVIMIENTO_EXISTENTE,
        dscMovimiento: 'Cena modificada',
      });
    } else if (req.request.method === 'DELETE' && req.request.url.includes('/movimientos')) {
      req.flush({});
    } else if (req.request.url.includes('/resumen')) {
      req.flush({ codMoneda: 'EUR', periodos: [] });
    } else if (req.request.url.includes('/paises')) {
      req.flush([{ codPais: 'ES', dscPais: 'España' }]);
    } else if (req.request.url.includes('/monedas')) {
      req.flush([{ codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' }]);
    } else if (req.request.url.includes('/categorias/propias')) {
      req.flush([]);
    } else if (req.request.url.includes('/categorias')) {
      req.flush([]);
    } else if (req.request.url.includes('/usuarios/me') || req.request.url.includes('/perfil')) {
      req.flush(PERFIL_PRUEBA);
    } else if (req.request.url.includes('44444444')) {
      req.flush(MOVIMIENTO_EXISTENTE);
    } else if (req.request.url.includes('/movimientos')) {
      req.flush({
        datos: [MOVIMIENTO_EXISTENTE],
        siguienteCursor: null,
        total: 1,
      });
    } else {
      req.flush({});
    }
  }

  function responderPeticionesPendientes(): void {
    const peticiones = httpMock.match(() => true);
    for (const req of peticiones) {
      responderPeticion(req);
    }
  }

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(
          routes,
          withRouterConfig({
            canceledNavigationResolution: 'computed',
          }),
        ),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    store = TestBed.inject(MovimientosStore);
    authService = TestBed.inject(AuthService);
    confirmService = TestBed.inject(ConfirmService);
    httpMock = TestBed.inject(HttpTestingController);

    authService.establecerUsuario(PERFIL_PRUEBA);
    router.initialNavigation();

    fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/movimientos');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();
  });

  afterEach(() => {
    responderPeticionesPendientes();
    httpMock.verify();
  });

  describe('Caso A: Cerrar sin guardar mantiene la lista, los filtros y la pantalla principal intactos (RF-193)', () => {
    it('tras cerrar la ventana de alta sin guardar, los filtros aplicados, los movimientos cargados y el desplazamiento permanecen inalterados', async () => {
      // 1. Aplicar filtros en la lista de la pantalla principal y fijar desplazamiento inicial
      Object.defineProperty(window, 'scrollY', { value: 900, writable: true, configurable: true });
      const scrollAntes = window.scrollY;
      const overflowAntes = document.body.style.overflow;

      const promesaFiltros = store.establecerFiltros({
        tipo: 'gasto',
        busqueda: 'amigos',
      });
      responderPeticionesPendientes();
      await promesaFiltros;

      expect(store.tipo()).toBe('gasto');
      expect(store.busqueda()).toBe('amigos');
      expect(store.tieneFiltrosActivos()).toBe(true);

      const movimientosAntes = store.movimientos();
      expect(movimientosAntes.length).toBeGreaterThan(0);

      const spyPrimerBloque = vi.spyOn(store, 'cargarPrimerBloque');
      const spyDashboardDestroy = vi.spyOn(DashboardComponent.prototype, 'ngOnDestroy');

      // 2. Abrir la ventana de alta
      await router.navigateByUrl('/movimientos/nuevo');
      await fixture.whenStable();
      responderPeticionesPendientes();
      await fixture.whenStable();

      expect(fixture.nativeElement.querySelector('app-ventana')).toBeTruthy();
      expect(spyDashboardDestroy).not.toHaveBeenCalled();
      expect(document.body.style.overflow).toBe('hidden');

      // 3. Cerrar la ventana sin guardar
      const btnCerrar = fixture.nativeElement.querySelector(
        'app-ventana button[aria-label="Cerrar"]',
      ) as HTMLButtonElement;
      btnCerrar.click();
      await fixture.whenStable();
      responderPeticionesPendientes();
      await fixture.whenStable();

      // 4. Verificaciones: la pantalla principal sigue viva, sin recarga innecesaria, con filtros, lista y desplazamiento intactos
      expect(router.url).toBe('/movimientos');
      expect(fixture.nativeElement.querySelector('app-ventana')).toBeNull();
      expect(spyDashboardDestroy).not.toHaveBeenCalled();

      // No se ha vuelto a invocar cargarPrimerBloque tras el cierre sin guardar
      expect(spyPrimerBloque).not.toHaveBeenCalled();

      // Filtros y datos se conservan exactamente iguales
      expect(store.tipo()).toBe('gasto');
      expect(store.busqueda()).toBe('amigos');
      expect(store.tieneFiltrosActivos()).toBe(true);
      expect(store.movimientos()).toEqual(movimientosAntes);

      // Desplazamiento se conserva y el bloqueo de body se restaura (H-04, RF-193)
      expect(window.scrollY).toBe(scrollAntes);
      expect(document.body.style.overflow).toBe(overflowAntes);
    });

    it('tras cerrar la ventana de edición sin guardar, los filtros, el desplazamiento y la pantalla principal se conservan', async () => {
      // 1. Establecer filtro de tipo y desplazamiento
      Object.defineProperty(window, 'scrollY', { value: 750, writable: true, configurable: true });
      const scrollAntes = window.scrollY;
      const overflowAntes = document.body.style.overflow;

      const promesaTipo = store.establecerTipo('gasto');
      responderPeticionesPendientes();
      await promesaTipo;

      expect(store.tipo()).toBe('gasto');
      expect(store.tieneFiltrosActivos()).toBe(true);

      const spyPrimerBloque = vi.spyOn(store, 'cargarPrimerBloque');

      // 2. Abrir edición
      await router.navigateByUrl('/movimientos/44444444-4444-4444-4444-444444444444/editar');
      await fixture.whenStable();
      responderPeticionesPendientes();
      await new Promise((r) => setTimeout(r, 50));
      await fixture.whenStable();

      expect(document.body.style.overflow).toBe('hidden');

      // 3. Cerrar sin guardar
      const btnCerrar = fixture.nativeElement.querySelector(
        'app-ventana button[aria-label="Cerrar"]',
      ) as HTMLButtonElement;
      btnCerrar.click();
      await fixture.whenStable();
      responderPeticionesPendientes();
      await fixture.whenStable();

      // 4. Filtros se conservan y no se ha recargado
      expect(router.url).toBe('/movimientos');
      expect(spyPrimerBloque).not.toHaveBeenCalled();
      expect(store.tipo()).toBe('gasto');
      expect(store.tieneFiltrosActivos()).toBe(true);

      // Desplazamiento se conserva y el bloqueo se restaura (H-04, RF-193)
      expect(window.scrollY).toBe(scrollAntes);
      expect(document.body.style.overflow).toBe(overflowAntes);
    });
  });

  describe('Caso B: Guardar o eliminar desde una ventana recarga la lista desde el primer bloque y sin filtros (RF-066)', () => {
    it('tras guardar un alta, la lista se recarga desde el primer bloque y los filtros activos se descartan', async () => {
      // 1. Establecer filtros previos
      const promesaFiltros = store.establecerFiltros({
        tipo: 'gasto',
        busqueda: 'filtro previo',
      });
      responderPeticionesPendientes();
      await promesaFiltros;

      expect(store.tipo()).toBe('gasto');
      expect(store.busqueda()).toBe('filtro previo');
      expect(store.tieneFiltrosActivos()).toBe(true);

      // 2. Abrir alta
      await router.navigateByUrl('/movimientos/nuevo');
      await fixture.whenStable();
      responderPeticionesPendientes();
      await fixture.whenStable();

      const formDebug = fixture.debugElement.query(By.directive(FormularioComponent));
      const formComp = formDebug.componentInstance as FormularioComponent;
      formComp.form.patchValue({
        importe: '18,50',
        dscMovimiento: 'Desayuno cafetería',
        fechaMovimiento: '2026-10-15',
        codCategoria: 101,
      });
      fixture.detectChanges();

      // 3. Guardar el movimiento
      const promesaGuardar = formComp.guardar();
      // Responder a la petición POST inicial
      const peticionesPost = httpMock.match(() => true);
      for (const req of peticionesPost) {
        responderPeticion(req);
      }
      // Dejar que se desencadene la recarga del primer bloque y resumen
      await new Promise((r) => setTimeout(r, 10));
      const peticionesRecarga = httpMock.match(() => true);
      for (const req of peticionesRecarga) {
        if (req.request.url.includes('/movimientos') && req.request.method === 'GET') {
          // Comprobar que la recarga NO lleva parámetros de filtros (RF-066)
          expect(req.request.params.get('tipo')).toBeNull();
          expect(req.request.params.get('busqueda')).toBeNull();
        }
        responderPeticion(req);
      }

      await promesaGuardar;
      await fixture.whenStable();
      responderPeticionesPendientes();
      await fixture.whenStable();

      // 4. Verificaciones: los filtros se han limpiado (RF-066) y la ventana se ha cerrado
      expect(store.tipo()).toBeNull();
      expect(store.busqueda()).toBe('');
      expect(store.tieneFiltrosActivos()).toBe(false);
      expect(router.url).toBe('/movimientos');
      expect(fixture.nativeElement.querySelector('app-ventana')).toBeNull();
    });

    it('tras guardar una edición, la lista se recarga desde el primer bloque y los filtros activos se descartan', async () => {
      // 1. Establecer filtro
      const promesaFiltros = store.establecerFiltros({ busqueda: 'buscar algo' });
      responderPeticionesPendientes();
      await promesaFiltros;

      expect(store.busqueda()).toBe('buscar algo');
      expect(store.tieneFiltrosActivos()).toBe(true);

      // 2. Abrir edición
      await router.navigateByUrl('/movimientos/44444444-4444-4444-4444-444444444444/editar');
      await fixture.whenStable();
      responderPeticionesPendientes();
      await new Promise((r) => setTimeout(r, 50));
      await fixture.whenStable();

      const formDebug = fixture.debugElement.query(By.directive(FormularioComponent));
      const formComp = formDebug.componentInstance as FormularioComponent;
      formComp.form.patchValue({ dscMovimiento: 'Cena modificada' });
      fixture.detectChanges();

      // 3. Guardar cambios
      const promesaGuardar = formComp.guardar();
      const peticionesPatch = httpMock.match(() => true);
      for (const req of peticionesPatch) {
        responderPeticion(req);
      }
      await new Promise((r) => setTimeout(r, 10));
      const peticionesRecarga = httpMock.match(() => true);
      for (const req of peticionesRecarga) {
        if (req.request.url.includes('/movimientos') && req.request.method === 'GET') {
          expect(req.request.params.get('busqueda')).toBeNull();
        }
        responderPeticion(req);
      }

      await promesaGuardar;
      await fixture.whenStable();
      responderPeticionesPendientes();
      await fixture.whenStable();

      // 4. Filtros descartados
      expect(store.busqueda()).toBe('');
      expect(store.tieneFiltrosActivos()).toBe(false);
      expect(router.url).toBe('/movimientos');
    });

    it('tras eliminar un movimiento desde la ventana, la lista se recarga y los filtros activos se descartan', async () => {
      // 1. Establecer filtro
      const promesaTipo = store.establecerTipo('gasto');
      responderPeticionesPendientes();
      await promesaTipo;

      expect(store.tipo()).toBe('gasto');

      // 2. Abrir detalle
      await router.navigateByUrl('/movimientos/44444444-4444-4444-4444-444444444444');
      await fixture.whenStable();
      responderPeticionesPendientes();
      await new Promise((r) => setTimeout(r, 50));
      await fixture.whenStable();

      const formDebug = fixture.debugElement.query(By.directive(FormularioComponent));
      const formComp = formDebug.componentInstance as FormularioComponent;

      // 3. Confirmar y eliminar
      vi.spyOn(confirmService, 'confirmar').mockResolvedValue(true);
      const promesaEliminar = formComp.confirmarYEliminar();
      // Esperar a que resuelva la confirmación y se lance la petición DELETE
      await new Promise((r) => setTimeout(r, 10));
      const peticionesDelete = httpMock.match(() => true);
      for (const req of peticionesDelete) {
        responderPeticion(req);
      }
      // Esperar a que se desencadene la recarga tras eliminar
      await new Promise((r) => setTimeout(r, 10));
      const peticionesRecarga = httpMock.match(() => true);
      for (const req of peticionesRecarga) {
        if (req.request.url.includes('/movimientos') && req.request.method === 'GET') {
          expect(req.request.params.get('tipo')).toBeNull();
        }
        responderPeticion(req);
      }

      await promesaEliminar;
      await fixture.whenStable();
      responderPeticionesPendientes();
      await fixture.whenStable();

      // 4. Filtros descartados y lista recargada
      expect(store.tipo()).toBeNull();
      expect(store.tieneFiltrosActivos()).toBe(false);
      expect(router.url).toBe('/movimientos');
      expect(fixture.nativeElement.querySelector('app-ventana')).toBeNull();
    });
  });
});
