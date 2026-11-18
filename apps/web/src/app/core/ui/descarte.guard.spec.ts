import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterOutlet,
  RouterStateSnapshot,
  withRouterConfig,
} from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ConfirmService } from './confirm.service';
import { descarteGuard, TieneCambiosSinGuardar } from './descarte.guard';

@Component({
  standalone: true,
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
class AppPruebaComponent {}

@Component({
  standalone: true,
  template: '<p>Ventana con formulario de prueba</p>',
})
class FormularioPruebaComponent implements TieneCambiosSinGuardar {
  static instanciaActual: FormularioPruebaComponent | null = null;

  readonly cambios = signal<boolean>(false);
  readonly guardando = signal<boolean>(false);

  constructor() {
    FormularioPruebaComponent.instanciaActual = this;
  }

  tieneCambiosSinGuardar(): boolean {
    return this.cambios();
  }

  guardadoEnCurso(): boolean {
    return this.guardando();
  }
}

@Component({
  standalone: true,
  template: '<p>Destino</p>',
})
class DestinoPruebaComponent {}

describe('descarteGuard (T243, RF-196, RN-024, RF-028, RN-010, D-42)', () => {
  let confirmService: ConfirmService;
  let router: Router;

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            {
              path: 'movimientos',
              component: DestinoPruebaComponent,
            },
            {
              path: 'login',
              component: DestinoPruebaComponent,
            },
            {
              path: 'ventana',
              component: FormularioPruebaComponent,
              canDeactivate: [descarteGuard],
            },
          ],
          withRouterConfig({
            canceledNavigationResolution: 'computed',
          }),
        ),
      ],
    });

    confirmService = TestBed.inject(ConfirmService);
    router = TestBed.inject(Router);
  });

  describe('Unidad: función descarteGuard', () => {
    it('permite la salida si el componente no tiene cambios sin guardar (RN-024)', async () => {
      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');
      const componente: TieneCambiosSinGuardar = {
        tieneCambiosSinGuardar: () => false,
      };

      const resultado = await TestBed.runInInjectionContext(() =>
        descarteGuard(
          componente,
          {} as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot,
          { url: '/movimientos' } as RouterStateSnapshot,
        ),
      );

      expect(resultado).toBe(true);
      expect(spyConfirmar).not.toHaveBeenCalled();
    });

    it('pregunta con los textos exactos de DESIGN.md §8.10 si hay cambios sin guardar', async () => {
      const spyConfirmar = vi.spyOn(confirmService, 'confirmar').mockResolvedValue(true);
      const componente: TieneCambiosSinGuardar = {
        tieneCambiosSinGuardar: () => true,
      };

      const resultado = await TestBed.runInInjectionContext(() =>
        descarteGuard(
          componente,
          {} as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot,
          { url: '/movimientos' } as RouterStateSnapshot,
        ),
      );

      expect(spyConfirmar).toHaveBeenCalledWith({
        titulo: '¿Descartar los cambios?',
        mensaje: 'Lo que has escrito no se guardará.',
        textoConfirmar: 'Descartar',
        textoCancelar: 'Seguir editando',
        tipo: 'normal',
      });
      expect(resultado).toBe(true);
    });

    it('devuelve false cuando la persona elige «Seguir editando» (RF-196)', async () => {
      vi.spyOn(confirmService, 'confirmar').mockResolvedValue(false);
      const componente: TieneCambiosSinGuardar = {
        tieneCambiosSinGuardar: () => true,
      };

      const resultado = await TestBed.runInInjectionContext(() =>
        descarteGuard(
          componente,
          {} as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot,
          { url: '/movimientos' } as RouterStateSnapshot,
        ),
      );

      expect(resultado).toBe(false);
    });

    it('deja pasar sin preguntar si la navegación es tras un guardado en curso (D-42)', async () => {
      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');
      const componente: TieneCambiosSinGuardar = {
        tieneCambiosSinGuardar: () => true,
        guardadoEnCurso: () => true,
      };

      const resultado = await TestBed.runInInjectionContext(() =>
        descarteGuard(
          componente,
          {} as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot,
          { url: '/movimientos' } as RouterStateSnapshot,
        ),
      );

      expect(resultado).toBe(true);
      expect(spyConfirmar).not.toHaveBeenCalled();
    });

    it('deja pasar sin preguntar si la navegación es tras un guardado exitoso (D-42)', async () => {
      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');
      const componente: TieneCambiosSinGuardar = {
        tieneCambiosSinGuardar: () => true,
        guardadoExitoso: () => true,
      };

      const resultado = await TestBed.runInInjectionContext(() =>
        descarteGuard(
          componente,
          {} as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot,
          { url: '/movimientos' } as RouterStateSnapshot,
        ),
      );

      expect(resultado).toBe(true);
      expect(spyConfirmar).not.toHaveBeenCalled();
    });

    it('deja pasar sin preguntar la navegación a /login por caducidad de sesión (RF-028, RN-010)', async () => {
      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');
      const componente: TieneCambiosSinGuardar = {
        tieneCambiosSinGuardar: () => true,
      };

      const resultado = await TestBed.runInInjectionContext(() =>
        descarteGuard(
          componente,
          {} as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot,
          { url: '/login' } as RouterStateSnapshot,
        ),
      );

      expect(resultado).toBe(true);
      expect(spyConfirmar).not.toHaveBeenCalled();
    });
  });

  describe('Integración con el enrutador y canceledNavigationResolution: computed', () => {
    it('tras «Seguir editando» con Atrás la dirección y el historial siguen en la ventana', async () => {
      const fixture = TestBed.createComponent(AppPruebaComponent);
      await router.navigateByUrl('/movimientos');
      await fixture.whenStable();

      await router.navigateByUrl('/ventana');
      await fixture.whenStable();
      expect(router.url).toBe('/ventana');

      // Marca cambios sin guardar en el componente
      FormularioPruebaComponent.instanciaActual?.cambios.set(true);

      // El usuario elige «Seguir editando» (confirmar resuelve false)
      vi.spyOn(confirmService, 'confirmar').mockResolvedValue(false);

      // Intenta salir hacia /movimientos
      const navigationSuccess = await router.navigateByUrl('/movimientos');
      await fixture.whenStable();

      expect(navigationSuccess).toBe(false);
      // Con canceledNavigationResolution: 'computed', la URL sigue siendo la de la ventana
      expect(router.url).toBe('/ventana');
    });

    it('tras «Descartar» la navegación continúa hacia el destino', async () => {
      const fixture = TestBed.createComponent(AppPruebaComponent);
      await router.navigateByUrl('/movimientos');
      await fixture.whenStable();

      await router.navigateByUrl('/ventana');
      await fixture.whenStable();
      expect(router.url).toBe('/ventana');

      FormularioPruebaComponent.instanciaActual?.cambios.set(true);
      vi.spyOn(confirmService, 'confirmar').mockResolvedValue(true);

      const navigationSuccess = await router.navigateByUrl('/movimientos');
      await fixture.whenStable();

      expect(navigationSuccess).toBe(true);
      expect(router.url).toBe('/movimientos');
    });
  });
});
