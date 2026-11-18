import { Location } from '@angular/common';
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
  readonly guardadoConExito = signal<boolean>(false);

  constructor() {
    FormularioPruebaComponent.instanciaActual = this;
  }

  tieneCambiosSinGuardar(): boolean {
    return this.cambios();
  }

  guardadoExitoso(): boolean {
    return this.guardadoConExito();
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
  let location: Location;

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
    location = TestBed.inject(Location);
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

    it('deja pasar sin preguntar la navegación hacia fuera de la sesión como la portada / tras baja o cierre (RF-197, D-42)', async () => {
      const spyConfirmar = vi.spyOn(confirmService, 'confirmar');
      const componente: TieneCambiosSinGuardar = {
        tieneCambiosSinGuardar: () => true,
      };

      const resultado = await TestBed.runInInjectionContext(() =>
        descarteGuard(
          componente,
          {} as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot,
          { url: '/' } as RouterStateSnapshot,
        ),
      );

      expect(resultado).toBe(true);
      expect(spyConfirmar).not.toHaveBeenCalled();
    });
  });

  describe('Integración con el enrutador y canceledNavigationResolution: computed', () => {
    it('tras «Seguir editando» con Atrás (popstate de historial) la dirección de Location y del Router siguen en la ventana', async () => {
      const fixture = TestBed.createComponent(AppPruebaComponent);
      router.initialNavigation();
      await fixture.whenStable();

      await router.navigateByUrl('/movimientos');
      await fixture.whenStable();
      expect(location.path()).toBe('/movimientos');

      await router.navigateByUrl('/ventana');
      await fixture.whenStable();
      expect(router.url).toBe('/ventana');
      expect(location.path()).toBe('/ventana');

      // Marca cambios sin guardar en el componente
      FormularioPruebaComponent.instanciaActual?.cambios.set(true);

      // El usuario elige «Seguir editando» (confirmar resuelve false)
      const spyConfirmar = vi.spyOn(confirmService, 'confirmar').mockResolvedValue(false);

      // Simula pulsar el botón Atrás del navegador (navegación de historial / popstate)
      location.back();
      await new Promise((r) => setTimeout(r, 100));
      await fixture.whenStable();

      expect(spyConfirmar).toHaveBeenCalled();
      expect(router.url).toBe('/ventana');
      expect(location.path()).toBe('/ventana');

      // Un Atrás posterior eligiendo «Descartar» debe permitir la salida hacia /movimientos
      spyConfirmar.mockResolvedValue(true);
      location.back();
      await new Promise((r) => setTimeout(r, 100));
      await fixture.whenStable();

      expect(router.url).toBe('/movimientos');
      expect(location.path()).toBe('/movimientos');
    });

    it('tras «Descartar» con navegación imperativa la salida continúa hacia el destino', async () => {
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
      expect(location.path()).toBe('/movimientos');
    });
  });
});
