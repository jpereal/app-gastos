import { Location } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, withRouterConfig } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Movimiento, Recurrente, UsuarioPerfil } from '@gastos/shared';

import { App } from '../../app.component';
import { routes } from '../../app.routes';
import { AuthService } from '../auth/auth.service';
import { ConfirmService } from './confirm.service';
import { FormularioComponent } from '../../features/movimientos/formulario/formulario.component';
import { CategoriaFormularioComponent } from '../../features/categorias/formulario/categoria-formulario.component';
import { RecurrenteFormularioComponent } from '../../features/recurrentes/formulario/recurrente-formulario.component';
import { PerfilComponent } from '../../features/perfil/perfil.component';
import { CambioPasswordModalComponent } from '../../features/perfil/password/cambio-password-modal.component';
import { BajaCuentaModalComponent } from '../../features/perfil/baja/baja-cuenta-modal.component';
import { CategoriaRenombrarModalComponent } from '../../features/categorias/modales/categoria-renombrar-modal.component';
import { CategoriaMoverModalComponent } from '../../features/categorias/modales/categoria-mover-modal.component';
import { CategoriaReactivarModalComponent } from '../../features/categorias/modales/categoria-reactivar-modal.component';

const PERFIL_PRUEBA: UsuarioPerfil = {
  email: 'ana@ejemplo.es',
  nombre: 'Ana',
  apellidos: 'García',
  codPais: 'ES',
  codMoneda: 'EUR',
  fechaRegistro: '2026-03-01',
};

const MOVIMIENTO_EDITABLE: Movimiento = {
  codPublico: '33333333-3333-3333-3333-333333333333',
  tipoMovimiento: 'gasto',
  valueMovimiento: '45.50',
  codMoneda: 'EUR',
  dscMovimiento: 'Compra en súper',
  fechaMovimiento: '2026-03-10',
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
  createdAt: '2026-03-10T10:00:00.000Z',
  updatedAt: '2026-03-10T10:00:00.000Z',
};

const RECURRENTE_EDITABLE: Recurrente = {
  codPublico: '44444444-4444-4444-4444-444444444444',
  tipoMovimiento: 'gasto',
  dscRecurrente: 'Alquiler',
  valueRecurrente: '850.00',
  codCategoria: 101,
  categoria: {
    codN1: 1,
    dscN1: 'Hogar',
    codN2: 101,
    dscN2: 'Vivienda',
    codN3: null,
    dscN3: null,
    codIcono: 1,
    activa: true,
  },
  periodicidad: 'mensual',
  fechaInicio: '2026-03-01',
  fechaFin: null,
  enPausa: false,
  motivoPausa: null,
  createdAt: '2026-03-01T10:00:00.000Z',
  updatedAt: '2026-03-01T10:00:00.000Z',
};

describe('Salidas de ventanas y cambios sin guardar (T244, RF-196, RF-197, RN-024, CE-012)', () => {
  let fixture: ComponentFixture<App>;
  let router: Router;
  let location: Location;
  let confirmService: ConfirmService;
  let authService: AuthService;
  let httpMock: HttpTestingController;

  function responderPeticionesPendientes(): void {
    const peticiones = httpMock.match(() => true);
    for (const req of peticiones) {
      if (req.request.url.includes('/resumen')) {
        req.flush({ codMoneda: 'EUR', periodos: [] });
      } else if (req.request.url.includes('/paises')) {
        req.flush([
          { codPais: 'ES', dscPais: 'España' },
          { codPais: 'FR', dscPais: 'Francia' },
        ]);
      } else if (req.request.url.includes('/monedas')) {
        req.flush([{ codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' }]);
      } else if (req.request.url.includes('/categorias/propias')) {
        req.flush([]);
      } else if (req.request.url.includes('/categorias')) {
        req.flush([]);
      } else if (req.request.url.includes('/usuarios/me') || req.request.url.includes('/perfil')) {
        req.flush(PERFIL_PRUEBA);
      } else if (req.request.url.includes('33333333')) {
        req.flush(MOVIMIENTO_EDITABLE);
      } else if (req.request.url.includes('/recurrentes')) {
        req.flush([RECURRENTE_EDITABLE]);
      } else if (req.request.url.includes('/movimientos')) {
        req.flush({ datos: [], siguienteCursor: null });
      } else {
        req.flush({});
      }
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
    location = TestBed.inject(Location);
    confirmService = TestBed.inject(ConfirmService);
    authService = TestBed.inject(AuthService);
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

  const obtenerVentana = (): HTMLElement | null =>
    fixture.nativeElement.querySelector('app-ventana');

  const pulsarBotonCerrar = async (): Promise<void> => {
    const ventana = obtenerVentana();
    const btn = ventana?.querySelector('button[aria-label="Cerrar"]') as HTMLButtonElement | null;
    expect(btn).toBeTruthy();
    btn?.click();
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();
  };

  const pulsarBotonVolver = async (
    ariaLabel = 'Volver a Mis categorías',
  ): Promise<void> => {
    const ventana = obtenerVentana();
    const btn = ventana?.querySelector(
      `button[aria-label="${ariaLabel}"]`,
    ) as HTMLButtonElement | null;
    expect(btn).toBeTruthy();
    btn?.click();
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();
  };

  const pulsarBotonCancelarRecurrente = async (): Promise<void> => {
    const ventana = obtenerVentana();
    const btn = ventana?.querySelector(
      '[data-testid="btn-cancelar-recurrente"]',
    ) as HTMLButtonElement | null;
    expect(btn).toBeTruthy();
    btn?.click();
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();
  };

  const pulsarEscape = async (): Promise<void> => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();
  };

  const retrocederAtras = async (): Promise<void> => {
    location.back();
    await new Promise((r) => setTimeout(r, 100));
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();
  };

  describe('1. Ventana de alta de movimiento (/movimientos/nuevo)', () => {
    beforeEach(async () => {
      await router.navigateByUrl('/movimientos/nuevo');
      await fixture.whenStable();
      responderPeticionesPendientes();
      await fixture.whenStable();
    });

    it('sin cambios (fecha por defecto de hoy) sale directamente sin preguntar', async () => {
      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      await pulsarBotonCerrar();

      expect(spyConfirmar).not.toHaveBeenCalled();
      expect(router.url).toBe('/movimientos');
      expect(obtenerVentana()).toBeNull();
    });

    it('vía Cerrar: con cambios sin guardar pide confirmación («Seguir editando» vs «Descartar»)', async () => {
      const debugComp = fixture.debugElement.query(By.directive(FormularioComponent));
      const formComp = debugComp.componentInstance as FormularioComponent;
      formComp.form.patchValue({ dscMovimiento: 'Compra nueva' });
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      // Caso 1: Seguir editando
      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarBotonCerrar();

      expect(spyConfirmar).toHaveBeenCalledWith(
        expect.objectContaining({
          titulo: '¿Descartar los cambios?',
          textoCancelar: 'Seguir editando',
          textoConfirmar: 'Descartar',
        }),
      );
      expect(router.url).toBe('/movimientos/nuevo');
      expect(obtenerVentana()).toBeTruthy();
      expect(formComp.form.controls['dscMovimiento'].value).toBe('Compra nueva');

      // Caso 2: Descartar
      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarBotonCerrar();

      expect(router.url).toBe('/movimientos');
      expect(obtenerVentana()).toBeNull();
    });

    it('vía Escape: con cambios sin guardar pide confirmación («Seguir editando» vs «Descartar»)', async () => {
      const debugComp = fixture.debugElement.query(By.directive(FormularioComponent));
      const formComp = debugComp.componentInstance as FormularioComponent;
      formComp.form.patchValue({ importe: '15,00' });
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      // Caso 1: Seguir editando
      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarEscape();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toBe('/movimientos/nuevo');
      expect(obtenerVentana()).toBeTruthy();

      // Caso 2: Descartar
      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarEscape();

      expect(router.url).toBe('/movimientos');
      expect(obtenerVentana()).toBeNull();
    });

    it('vía Atrás: con cambios sin guardar pide confirmación («Seguir editando» vs «Descartar»)', async () => {
      const debugComp = fixture.debugElement.query(By.directive(FormularioComponent));
      const formComp = debugComp.componentInstance as FormularioComponent;
      formComp.form.patchValue({ codCategoria: 101 });
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      // Caso 1: Seguir editando
      spyConfirmar.mockResolvedValueOnce(false);
      await retrocederAtras();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toBe('/movimientos/nuevo');
      expect(location.path()).toBe('/movimientos/nuevo');
      expect(obtenerVentana()).toBeTruthy();

      // Caso 2: Descartar
      spyConfirmar.mockResolvedValueOnce(true);
      await retrocederAtras();

      expect(router.url).toBe('/movimientos');
      expect(obtenerVentana()).toBeNull();
    });

    it('vía Escape: encender «Repetir» como único cambio pide confirmación de descarte (T301, H-02)', async () => {
      const debugComp = fixture.debugElement.query(By.directive(FormularioComponent));
      const formComp = debugComp.componentInstance as FormularioComponent;
      formComp.alCambiarRepetir(true);
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarEscape();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toBe('/movimientos/nuevo');
      expect(obtenerVentana()).toBeTruthy();

      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarEscape();

      expect(router.url).toBe('/movimientos');
      expect(obtenerVentana()).toBeNull();
    });
  });

  describe('2. Ventana de edición de movimiento (/movimientos/:codPublico/editar)', () => {
    beforeEach(async () => {
      await router.navigateByUrl('/movimientos/33333333-3333-3333-3333-333333333333/editar');
      await fixture.whenStable();
      responderPeticionesPendientes();
      await new Promise((r) => setTimeout(r, 50));
      await fixture.whenStable();
    });

    it('sin cambios (valores guardados) sale directamente sin preguntar', async () => {
      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      await pulsarBotonCerrar();

      expect(spyConfirmar).not.toHaveBeenCalled();
      expect(router.url).toBe('/movimientos');
    });

    it('vía Cerrar: con cambios pide confirmación («Seguir editando» vs «Descartar»)', async () => {
      const debugComp = fixture.debugElement.query(By.directive(FormularioComponent));
      const formComp = debugComp.componentInstance as FormularioComponent;
      formComp.form.patchValue({ dscMovimiento: 'Descripción editada' });
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      // Caso 1: Seguir editando
      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarBotonCerrar();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toContain('/editar');
      expect(obtenerVentana()).toBeTruthy();

      // Caso 2: Descartar
      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarBotonCerrar();

      expect(router.url).toBe('/movimientos');
      expect(obtenerVentana()).toBeNull();
    });

    it('vía Escape: con cambios pide confirmación («Seguir editando» vs «Descartar»)', async () => {
      const debugComp = fixture.debugElement.query(By.directive(FormularioComponent));
      const formComp = debugComp.componentInstance as FormularioComponent;
      formComp.form.patchValue({ importe: '99,00' });
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      // Caso 1: Seguir editando
      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarEscape();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toContain('/editar');

      // Caso 2: Descartar
      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarEscape();

      expect(router.url).toBe('/movimientos');
    });

    it('vía Atrás: con cambios pide confirmación («Seguir editando» vs «Descartar»)', async () => {
      const debugComp = fixture.debugElement.query(By.directive(FormularioComponent));
      const formComp = debugComp.componentInstance as FormularioComponent;
      formComp.form.patchValue({ fechaMovimiento: '2026-03-01' });
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      // Caso 1: Seguir editando
      spyConfirmar.mockResolvedValueOnce(false);
      await retrocederAtras();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toContain('/editar');

      // Caso 2: Descartar
      spyConfirmar.mockResolvedValueOnce(true);
      await retrocederAtras();

      expect(router.url).toBe('/movimientos');
    });
  });

  describe('3. Ventana de alta de categoría (/categorias/nueva)', () => {
    beforeEach(async () => {
      await router.navigateByUrl('/categorias/nueva');
      await fixture.whenStable();
      responderPeticionesPendientes();
      await fixture.whenStable();
    });

    it('sin cambios sale directamente con cerrar y con volver sin preguntar', async () => {
      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      await pulsarBotonVolver();

      expect(spyConfirmar).not.toHaveBeenCalled();
      expect(router.url).toBe('/categorias');
    });

    it('vía Volver (RF-198): con cambios pide confirmación («Seguir editando» vs «Descartar»)', async () => {
      const debugComp = fixture.debugElement.query(By.directive(CategoriaFormularioComponent));
      const catComp = debugComp.componentInstance as CategoriaFormularioComponent;
      catComp.form.controls.dscCategoria.setValue('Nueva categoría de prueba');
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      // Caso 1: Seguir editando (comprueba H-02: la cabecera no cambia al destino mientras se pregunta)
      spyConfirmar.mockImplementationOnce(async () => {
        fixture.detectChanges();
        const tituloEl = fixture.nativeElement.querySelector('app-ventana h2') as HTMLElement | null;
        const btnVolver = fixture.nativeElement.querySelector(
          'app-ventana button[aria-label="Volver a Mis categorías"]',
        ) as HTMLElement | null;
        expect(tituloEl?.textContent?.trim()).toBe('Nueva categoría');
        expect(btnVolver).not.toBeNull();
        return false;
      });
      await pulsarBotonVolver();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toBe('/categorias/nueva');
      expect(catComp.form.controls.dscCategoria.value).toBe('Nueva categoría de prueba');

      // Caso 2: Descartar
      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarBotonVolver();

      expect(router.url).toBe('/categorias');
    });

    it('vía Cerrar: con cambios pide confirmación («Seguir editando» vs «Descartar»)', async () => {
      const debugComp = fixture.debugElement.query(By.directive(CategoriaFormularioComponent));
      const catComp = debugComp.componentInstance as CategoriaFormularioComponent;
      catComp.form.controls.dscCategoria.setValue('Nombre');
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarBotonCerrar();
      expect(router.url).toBe('/categorias/nueva');

      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarBotonCerrar();
      expect(router.url).toBe('/movimientos');
    });

    it('vía Escape: con cambios pide confirmación («Seguir editando» vs «Descartar»)', async () => {
      const debugComp = fixture.debugElement.query(By.directive(CategoriaFormularioComponent));
      const catComp = debugComp.componentInstance as CategoriaFormularioComponent;
      catComp.form.controls.dscCategoria.setValue('Nombre');
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarEscape();
      expect(router.url).toBe('/categorias/nueva');

      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarEscape();
      expect(router.url).toBe('/movimientos');
    });

    it('vía Atrás: con cambios pide confirmación («Seguir editando» vs «Descartar»)', async () => {
      const debugComp = fixture.debugElement.query(By.directive(CategoriaFormularioComponent));
      const catComp = debugComp.componentInstance as CategoriaFormularioComponent;
      catComp.form.controls.dscCategoria.setValue('Nombre');
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      spyConfirmar.mockResolvedValueOnce(false);
      await retrocederAtras();
      expect(router.url).toBe('/categorias/nueva');

      spyConfirmar.mockResolvedValueOnce(true);
      await retrocederAtras();
      expect(router.url).toBe('/movimientos');
    });
  });

  describe('4. Ventana de perfil (/perfil)', () => {
    beforeEach(async () => {
      await router.navigateByUrl('/perfil');
      await fixture.whenStable();
      responderPeticionesPendientes();
      await fixture.whenStable();
    });

    it('en modo consulta sale directamente sin preguntar', async () => {
      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      await pulsarBotonCerrar();

      expect(spyConfirmar).not.toHaveBeenCalled();
      expect(router.url).toBe('/movimientos');
    });

    it('en modo edición sin cambios sale directamente sin preguntar', async () => {
      const debugComp = fixture.debugElement.query(By.directive(PerfilComponent));
      const perfilComp = debugComp.componentInstance as PerfilComponent;
      perfilComp.iniciarEdicion();
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      await pulsarBotonCerrar();

      expect(spyConfirmar).not.toHaveBeenCalled();
      expect(router.url).toBe('/movimientos');
    });

    it('vía Cerrar: en modo edición con cambios pide confirmación («Seguir editando» vs «Descartar»)', async () => {
      const debugComp = fixture.debugElement.query(By.directive(PerfilComponent));
      const perfilComp = debugComp.componentInstance as PerfilComponent;
      perfilComp.iniciarEdicion();
      fixture.detectChanges();

      perfilComp.form.controls.nombre.setValue('Ana María');
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      // Caso 1: Seguir editando
      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarBotonCerrar();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toBe('/perfil');
      expect(perfilComp.modoEdicion()).toBe(true);

      // Caso 2: Descartar
      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarBotonCerrar();

      expect(router.url).toBe('/movimientos');
      expect(obtenerVentana()).toBeNull();
    });

    it('vía Escape: en modo edición con cambios pide confirmación («Seguir editando» vs «Descartar»)', async () => {
      const debugComp = fixture.debugElement.query(By.directive(PerfilComponent));
      const perfilComp = debugComp.componentInstance as PerfilComponent;
      perfilComp.iniciarEdicion();
      fixture.detectChanges();

      perfilComp.form.controls.nombre.setValue('Ana María');
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarEscape();
      expect(router.url).toBe('/perfil');

      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarEscape();
      expect(router.url).toBe('/movimientos');
    });

    it('vía Atrás: en modo edición con cambios pide confirmación («Seguir editando» vs «Descartar»)', async () => {
      const debugComp = fixture.debugElement.query(By.directive(PerfilComponent));
      const perfilComp = debugComp.componentInstance as PerfilComponent;
      perfilComp.iniciarEdicion();
      fixture.detectChanges();

      perfilComp.form.controls.nombre.setValue('Ana María');
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      spyConfirmar.mockResolvedValueOnce(false);
      await retrocederAtras();
      expect(router.url).toBe('/perfil');

      spyConfirmar.mockResolvedValueOnce(true);
      await retrocederAtras();
      expect(router.url).toBe('/movimientos');
    });

    it('tras guardar una primera edición, si vuelve a editar y cambia datos, cerrar pide confirmación (H-01, RF-196)', async () => {
      const debugComp = fixture.debugElement.query(By.directive(PerfilComponent));
      const perfilComp = debugComp.componentInstance as PerfilComponent;

      // 1. Primera edición y guardado
      perfilComp.iniciarEdicion();
      fixture.detectChanges();
      perfilComp.form.controls.nombre.setValue('Ana Guardada');
      fixture.detectChanges();

      perfilComp.guardarEdicion();
      // Responder a la petición PATCH /api/usuarios/me
      const req = httpMock.expectOne((r) => r.method === 'PATCH' && r.url === '/api/usuarios/me');
      req.flush({
        codUsuario: '11111111-1111-1111-1111-111111111111',
        email: 'test@example.com',
        nombre: 'Ana Guardada',
        apellidos: 'García',
        codPais: 'ES',
        codMoneda: 'EUR',
        fechaRegistro: '2026-01-01T00:00:00Z',
      });
      await fixture.whenStable();
      fixture.detectChanges();

      expect(perfilComp.modoEdicion()).toBe(false);
      expect(perfilComp.tieneCambiosSinGuardar()).toBe(false);

      // 2. Segunda edición con cambio de campo
      perfilComp.iniciarEdicion();
      fixture.detectChanges();
      perfilComp.form.controls.nombre.setValue('Ana Otra Vez');
      fixture.detectChanges();
      expect(perfilComp.tieneCambiosSinGuardar()).toBe(true);

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      // Intentar salir vía cerrar: debe pedir confirmación (H-01, RF-196)
      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarBotonCerrar();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toBe('/perfil');
      expect(perfilComp.modoEdicion()).toBe(true);
    });
  });

  describe('5. Modales secundarios que NO preguntan confirmación de descarte (RF-197)', () => {
    it('CambioPasswordModalComponent: cerrar con datos escritos no llama a ConfirmService.confirmar', () => {
      const fixtureModal = TestBed.createComponent(CambioPasswordModalComponent);
      fixtureModal.componentInstance.form.controls.passwordActual.setValue('Secreto1!');
      fixtureModal.componentInstance.form.controls.passwordNueva.setValue('NuevoSecreto2?');
      fixtureModal.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');
      const spyCerrar = vi.fn();
      fixtureModal.componentInstance.cerrar.subscribe(spyCerrar);

      fixtureModal.componentInstance.cancelar();

      expect(spyConfirmar).not.toHaveBeenCalled();
      expect(spyCerrar).toHaveBeenCalled();
    });

    it('BajaCuentaModalComponent: cerrar con datos escritos no llama a ConfirmService.confirmar', () => {
      const fixtureModal = TestBed.createComponent(BajaCuentaModalComponent);
      fixtureModal.componentInstance.form.controls.password.setValue('Secreto1!');
      fixtureModal.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');
      const spyCerrar = vi.fn();
      fixtureModal.componentInstance.cerrar.subscribe(spyCerrar);

      fixtureModal.componentInstance.cancelar();

      expect(spyConfirmar).not.toHaveBeenCalled();
      expect(spyCerrar).toHaveBeenCalled();
    });

    it('CategoriaRenombrarModalComponent: cerrar con datos escritos no llama a ConfirmService.confirmar', () => {
      const fixtureModal = TestBed.createComponent(CategoriaRenombrarModalComponent);
      fixtureModal.componentRef.setInput('categoria', {
        codCategoria: 101,
        codPadre: null,
        dscCategoria: 'Antiguo',
        tipoMovimiento: 'gasto',
        nivel: 1,
        orden: 1,
        codIcono: 1,
        activo: true,
        tieneMovimientosEnRama: false,
      });
      fixtureModal.detectChanges();

      fixtureModal.componentInstance.form.controls.dscCategoria.setValue('Nombre nuevo');
      fixtureModal.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');
      const spyCerrar = vi.fn();
      fixtureModal.componentInstance.cerrar.subscribe(spyCerrar);

      fixtureModal.componentInstance.cancelar();

      expect(spyConfirmar).not.toHaveBeenCalled();
      expect(spyCerrar).toHaveBeenCalled();
    });

    it('CategoriaMoverModalComponent: cerrar no llama a ConfirmService.confirmar', () => {
      const fixtureModal = TestBed.createComponent(CategoriaMoverModalComponent);
      fixtureModal.componentRef.setInput('categoria', {
        codCategoria: 101,
        codPadre: 1,
        dscCategoria: 'Mover',
        tipoMovimiento: 'gasto',
        nivel: 2,
        orden: 1,
        codIcono: null,
        activo: true,
        tieneMovimientosEnRama: false,
      });
      fixtureModal.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');
      const spyCerrar = vi.fn();
      fixtureModal.componentInstance.cerrar.subscribe(spyCerrar);

      fixtureModal.componentInstance.cancelar();

      expect(spyConfirmar).not.toHaveBeenCalled();
      expect(spyCerrar).toHaveBeenCalled();
    });

    it('CategoriaReactivarModalComponent: cerrar no llama a ConfirmService.confirmar', () => {
      const fixtureModal = TestBed.createComponent(CategoriaReactivarModalComponent);
      fixtureModal.componentRef.setInput('categoria', {
        codCategoria: 101,
        codPadre: null,
        dscCategoria: 'Reactivar',
        tipoMovimiento: 'gasto',
        nivel: 1,
        orden: 1,
        codIcono: 1,
        activo: false,
        tieneMovimientosEnRama: false,
      });
      fixtureModal.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');
      const spyCerrar = vi.fn();
      fixtureModal.componentInstance.cerrar.subscribe(spyCerrar);

      fixtureModal.componentInstance.cancelar();

      expect(spyConfirmar).not.toHaveBeenCalled();
      expect(spyCerrar).toHaveBeenCalled();
    });
  });

  describe('6. Ventana de detalle de movimiento (/movimientos/:codPublico)', () => {
    beforeEach(async () => {
      await router.navigateByUrl('/movimientos/33333333-3333-3333-3333-333333333333');
      await fixture.whenStable();
      responderPeticionesPendientes();
      await new Promise((r) => setTimeout(r, 50));
      await fixture.whenStable();
    });

    it('vía Cerrar: la pantalla principal sigue detrás y al cerrarlo vuelve a ella tal como la dejó (HU-3 Escenario 12, RF-193, RF-194)', async () => {
      expect(obtenerVentana()).toBeTruthy();
      expect(fixture.nativeElement.querySelector('app-dashboard')).toBeTruthy();

      await pulsarBotonCerrar();

      expect(router.url).toBe('/movimientos');
      expect(obtenerVentana()).toBeNull();
      expect(fixture.nativeElement.querySelector('app-dashboard')).toBeTruthy();
    });

    it('vía Atrás: el botón Atrás del navegador cierra el detalle y vuelve a la pantalla principal sin confirmación (HU-3 Escenario 13, RF-194)', async () => {
      expect(obtenerVentana()).toBeTruthy();
      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      await retrocederAtras();

      expect(spyConfirmar).not.toHaveBeenCalled();
      expect(router.url).toBe('/movimientos');
      expect(obtenerVentana()).toBeNull();
      expect(fixture.nativeElement.querySelector('app-dashboard')).toBeTruthy();
    });
  });

  describe('7. Ventana de alta de recurrente (/recurrentes/nuevo) (T300, CE-012, H-02)', () => {
    beforeEach(async () => {
      await router.navigateByUrl('/recurrentes');
      await fixture.whenStable();
      responderPeticionesPendientes();
      await fixture.whenStable();

      await router.navigateByUrl('/recurrentes/nuevo');
      await fixture.whenStable();
      responderPeticionesPendientes();
      await fixture.whenStable();
    });

    it('sin cambios sale directamente sin preguntar', async () => {
      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      await pulsarBotonCerrar();

      expect(spyConfirmar).not.toHaveBeenCalled();
      expect(router.url).toBe('/movimientos');
    });

    it('vía Cerrar: con cambios pide confirmación («Seguir editando» vs «Descartar»)', async () => {
      const debugComp = fixture.debugElement.query(By.directive(RecurrenteFormularioComponent));
      const formComp = debugComp.componentInstance as RecurrenteFormularioComponent;
      formComp.form.patchValue({ dscRecurrente: 'Gimnasio' });
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarBotonCerrar();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toBe('/recurrentes/nuevo');
      expect(obtenerVentana()).toBeTruthy();

      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarBotonCerrar();

      expect(router.url).toBe('/movimientos');
      expect(obtenerVentana()).toBeNull();
    });

    it('vía Escape: con cambios pide confirmación', async () => {
      const debugComp = fixture.debugElement.query(By.directive(RecurrenteFormularioComponent));
      const formComp = debugComp.componentInstance as RecurrenteFormularioComponent;
      formComp.form.patchValue({ importe: '45,00' });
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarEscape();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toBe('/recurrentes/nuevo');

      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarEscape();

      expect(router.url).toBe('/movimientos');
    });

    it('vía Atrás: con cambios pide confirmación y al descartar vuelve a /recurrentes', async () => {
      const debugComp = fixture.debugElement.query(By.directive(RecurrenteFormularioComponent));
      const formComp = debugComp.componentInstance as RecurrenteFormularioComponent;
      formComp.seleccionarPeriodicidad('semanal');
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      spyConfirmar.mockResolvedValueOnce(false);
      await retrocederAtras();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toBe('/recurrentes/nuevo');

      spyConfirmar.mockResolvedValueOnce(true);
      await retrocederAtras();

      expect(router.url).toBe('/recurrentes');
    });

    it('vía Volver: con cambios pide confirmación y al descartar vuelve a /recurrentes', async () => {
      const debugComp = fixture.debugElement.query(By.directive(RecurrenteFormularioComponent));
      const formComp = debugComp.componentInstance as RecurrenteFormularioComponent;
      formComp.form.patchValue({ dscRecurrente: 'Seguro' });
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarBotonVolver('Volver a Mis recurrentes');

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toBe('/recurrentes/nuevo');

      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarBotonVolver('Volver a Mis recurrentes');

      expect(router.url).toBe('/recurrentes');
    });

    it('vía Cancelar: con cambios pide confirmación y al descartar vuelve a /recurrentes', async () => {
      const debugComp = fixture.debugElement.query(By.directive(RecurrenteFormularioComponent));
      const formComp = debugComp.componentInstance as RecurrenteFormularioComponent;
      formComp.form.patchValue({ dscRecurrente: 'Seguro' });
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarBotonCancelarRecurrente();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toBe('/recurrentes/nuevo');

      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarBotonCancelarRecurrente();

      expect(router.url).toBe('/recurrentes');
    });
  });

  describe('8. Ventana de edición de recurrente (/recurrentes/:codPublico/editar) (T300, CE-012, H-02)', () => {
    beforeEach(async () => {
      await router.navigateByUrl('/recurrentes');
      await fixture.whenStable();
      responderPeticionesPendientes();
      await fixture.whenStable();

      await router.navigateByUrl(`/recurrentes/${RECURRENTE_EDITABLE.codPublico}/editar`);
      await fixture.whenStable();
      responderPeticionesPendientes();
      await Promise.resolve();
      await Promise.resolve();
      await fixture.whenStable();
    });

    it('sin cambios sale directamente sin preguntar', async () => {
      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      await pulsarBotonCerrar();

      expect(spyConfirmar).not.toHaveBeenCalled();
      expect(router.url).toBe('/movimientos');
    });

    it('vía Cerrar: con cambios pide confirmación', async () => {
      const debugComp = fixture.debugElement.query(By.directive(RecurrenteFormularioComponent));
      const formComp = debugComp.componentInstance as RecurrenteFormularioComponent;
      formComp.form.patchValue({ dscRecurrente: 'Alquiler nuevo' });
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarBotonCerrar();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toBe(`/recurrentes/${RECURRENTE_EDITABLE.codPublico}/editar`);

      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarBotonCerrar();

      expect(router.url).toBe('/movimientos');
    });

    it('vía Escape: con cambios pide confirmación', async () => {
      const debugComp = fixture.debugElement.query(By.directive(RecurrenteFormularioComponent));
      const formComp = debugComp.componentInstance as RecurrenteFormularioComponent;
      formComp.form.patchValue({ importe: '900,00' });
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarEscape();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toBe(`/recurrentes/${RECURRENTE_EDITABLE.codPublico}/editar`);

      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarEscape();

      expect(router.url).toBe('/movimientos');
    });

    it('vía Atrás: con cambios pide confirmación y al descartar vuelve a /recurrentes', async () => {
      const debugComp = fixture.debugElement.query(By.directive(RecurrenteFormularioComponent));
      const formComp = debugComp.componentInstance as RecurrenteFormularioComponent;
      formComp.seleccionarPeriodicidad('semanal');
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      spyConfirmar.mockResolvedValueOnce(false);
      await retrocederAtras();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toBe(`/recurrentes/${RECURRENTE_EDITABLE.codPublico}/editar`);

      spyConfirmar.mockResolvedValueOnce(true);
      await retrocederAtras();

      expect(router.url).toBe('/recurrentes');
    });

    it('vía Volver: con cambios pide confirmación y al descartar vuelve a /recurrentes', async () => {
      const debugComp = fixture.debugElement.query(By.directive(RecurrenteFormularioComponent));
      const formComp = debugComp.componentInstance as RecurrenteFormularioComponent;
      formComp.form.patchValue({ dscRecurrente: 'Alquiler actualizado' });
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarBotonVolver('Volver a Mis recurrentes');

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toBe(`/recurrentes/${RECURRENTE_EDITABLE.codPublico}/editar`);

      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarBotonVolver('Volver a Mis recurrentes');

      expect(router.url).toBe('/recurrentes');
    });

    it('vía Cancelar: con cambios pide confirmación y al descartar vuelve a /recurrentes', async () => {
      const debugComp = fixture.debugElement.query(By.directive(RecurrenteFormularioComponent));
      const formComp = debugComp.componentInstance as RecurrenteFormularioComponent;
      formComp.form.patchValue({ dscRecurrente: 'Alquiler actualizado' });
      fixture.detectChanges();

      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');

      spyConfirmar.mockResolvedValueOnce(false);
      await pulsarBotonCancelarRecurrente();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toBe(`/recurrentes/${RECURRENTE_EDITABLE.codPublico}/editar`);

      spyConfirmar.mockResolvedValueOnce(true);
      await pulsarBotonCancelarRecurrente();

      expect(router.url).toBe('/recurrentes');
    });
  });
});
