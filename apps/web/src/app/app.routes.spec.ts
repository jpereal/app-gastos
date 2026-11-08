import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { App } from './app.component';
import { routes } from './app.routes';

describe('Rutas de acceso (T051)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('declara rutas perezosas con loadComponent para landing, login y registro', () => {
    const rutasPrincipales = routes.filter((r) => r.path !== '**' && !r.redirectTo);
    expect(rutasPrincipales.length).toBeGreaterThanOrEqual(3);
    for (const ruta of rutasPrincipales) {
      expect(typeof ruta.loadComponent).toBe('function');
    }
  });

  it('navega a la landing por defecto y muestra nombre y propósito (RF-001, RF-002)', async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/');
    await fixture.whenStable();

    const html = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(html).toContain('Cuentas claras');
    expect(html).toContain('Sabes en qué se te va el dinero');
    expect(html).toContain('Crear cuenta');
    expect(html).toContain('Iniciar sesión');
  });

  it('navega entre landing, login y registro (RF-003)', async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);

    await router.navigateByUrl('/login');
    await fixture.whenStable();
    expect(router.url).toBe('/login');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Hola de nuevo');

    await router.navigateByUrl('/registro');
    await fixture.whenStable();
    expect(router.url).toBe('/registro');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Crea tu cuenta');

    await router.navigateByUrl('/');
    await fixture.whenStable();
    expect(router.url).toBe('/');
  });

  it('declara la ruta movimientos/:codPublico protegida por sesionGuard (C2, T080, RF-136)', () => {
    const rutaDetalle = routes.find((r) => r.path === 'movimientos/:codPublico');
    expect(rutaDetalle).toBeDefined();
    expect(rutaDetalle?.canActivate?.length).toBeGreaterThan(0);
    expect(typeof rutaDetalle?.loadComponent).toBe('function');
  });

  it('declara la ruta movimientos/:codPublico/editar protegida por sesionGuard (T204, RF-180)', () => {
    const rutaEdicion = routes.find((r) => r.path === 'movimientos/:codPublico/editar');
    expect(rutaEdicion).toBeDefined();
    expect(rutaEdicion?.canActivate?.length).toBeGreaterThan(0);
    expect(typeof rutaEdicion?.loadComponent).toBe('function');
  });

  it('declara la ruta categorias con carga perezosa y protegida por sesionGuard (T166, RF-035)', () => {
    const rutaCategorias = routes.find((r) => r.path === 'categorias');
    expect(rutaCategorias).toBeDefined();
    expect(rutaCategorias?.canActivate?.length).toBeGreaterThan(0);
    expect(typeof rutaCategorias?.loadComponent).toBe('function');
  });
});
