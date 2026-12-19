import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';

import type { UsuarioPerfil } from '@gastos/shared';

import { App } from '../../app.component';
import { routes } from '../../app.routes';
import { API_BASE_URL, AuthService } from './auth.service';
import { sinSesionGuard } from './sin-sesion.guard';

const PERFIL_PRUEBA: UsuarioPerfil = {
  email: 'ana@ejemplo.es',
  nombre: 'Ana',
  apellidos: 'García',
  codPais: 'ESP',
  codMoneda: 'EUR',
  fechaRegistro: '2026-03-01',
};

describe('sinSesionGuard (T371, RF-242, D-71)', () => {
  let router: Router;
  let authService: AuthService;
  let httpMock: HttpTestingController;
  let baseUrl: string;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    router = TestBed.inject(Router);
    authService = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    baseUrl = TestBed.inject(API_BASE_URL);
  });

  afterEach(() => {
    httpMock.verify();
  });

  const drenarPeticionesDashboard = () => {
    const peticiones = httpMock.match(
      (req) => req.url.includes('/movimientos') || req.url.includes('/analisis'),
    );
    peticiones.forEach((req) => {
      if (req.request.url.includes('/resumen')) {
        req.flush({ codMoneda: 'EUR', periodos: [] });
      } else if (req.request.url.includes('/balance')) {
        req.flush({ codMoneda: 'EUR', agrupar: 'mes', acumulado: false, periodos: [] });
      } else if (req.request.url.includes('/grupos')) {
        req.flush({
          codMoneda: 'EUR',
          tipoMovimiento: 'gasto',
          total: '0.00',
          grupos: [],
          resto: null,
        });
      } else {
        req.flush({ datos: [], siguienteCursor: null });
      }
    });
  };

  it('con sesión activa redirige /, /instalar, /login y /registro a /movimientos sin peticiones nuevas a la API', async () => {
    authService.establecerUsuario(PERFIL_PRUEBA);
    const fixture = TestBed.createComponent(App);

    for (const ruta of ['/', '/instalar', '/login', '/registro']) {
      await router.navigateByUrl(ruta);
      await fixture.whenStable();
      expect(router.url).toBe('/movimientos');
      httpMock.expectNone(`${baseUrl}/auth/me`);
      drenarPeticionesDashboard();
    }
  });

  it('con sesión inicializada como no autenticado permite mostrar /, /instalar, /login y /registro', async () => {
    authService.limpiarSesion();
    const fixture = TestBed.createComponent(App);

    await router.navigateByUrl('/');
    await fixture.whenStable();
    expect(router.url).toBe('/');
    expect((fixture.nativeElement as HTMLElement).querySelector('app-landing')).not.toBeNull();

    await router.navigateByUrl('/instalar');
    await fixture.whenStable();
    expect(router.url).toBe('/instalar');
    expect((fixture.nativeElement as HTMLElement).querySelector('app-pasos-instalacion')).not.toBeNull();

    await router.navigateByUrl('/login');
    await fixture.whenStable();
    expect(router.url).toBe('/login');
    expect((fixture.nativeElement as HTMLElement).querySelector('app-login')).not.toBeNull();

    await router.navigateByUrl('/registro');
    await fixture.whenStable();
    expect(router.url).toBe('/registro');
    expect((fixture.nativeElement as HTMLElement).querySelector('app-registro')).not.toBeNull();
  });

  it('hidrata la sesión si aún no estaba inicializada y redirige a /movimientos si /auth/me tiene éxito', async () => {
    const promesaGuard = TestBed.runInInjectionContext(() =>
      sinSesionGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

    const reqMe = httpMock.expectOne(`${baseUrl}/auth/me`);
    reqMe.flush(PERFIL_PRUEBA);

    const resultado = await promesaGuard;
    expect(resultado instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(resultado as UrlTree)).toBe('/movimientos');
  });

  it('permite mostrar la pantalla pública si la comprobación inicial falla (API no responde o 401)', async () => {
    const promesaGuard = TestBed.runInInjectionContext(() =>
      sinSesionGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

    const reqMe = httpMock.expectOne(`${baseUrl}/auth/me`);
    reqMe.flush(
      { codigo: 'NO_AUTENTICADO', mensaje: 'No autenticado', idCorrelacion: 'corr-1' },
      { status: 401, statusText: 'Unauthorized' },
    );

    const resultado = await promesaGuard;
    expect(resultado).toBe(true);
  });

  it('cuando cerrar sesión, cambiar contraseña, dar de baja la cuenta o una renovación fallida limpian la sesión antes de navegar, llegan a la pantalla pública sin bucles', async () => {
    const fixture = TestBed.createComponent(App);

    // 1. Cerrar sesión
    authService.establecerUsuario(PERFIL_PRUEBA);
    authService.cerrarSesion().subscribe(() => {
      void router.navigate(['/']);
    });
    httpMock.expectOne(`${baseUrl}/auth/logout`).flush(null);
    await fixture.whenStable();
    expect(router.url).toBe('/');

    // 2. Cambiar contraseña (limpia sesión en PerfilService antes de navegar a /login)
    authService.establecerUsuario(PERFIL_PRUEBA);
    authService.limpiarSesion();
    await router.navigate(['/login']);
    await fixture.whenStable();
    expect(router.url).toBe('/login');

    // 3. Dar de baja la cuenta (limpia sesión en PerfilService antes de navegar a /)
    authService.establecerUsuario(PERFIL_PRUEBA);
    authService.limpiarSesion();
    await router.navigate(['/']);
    await fixture.whenStable();
    expect(router.url).toBe('/');

    // 4. Renovación fallida (CoordinadorRefresco limpia sesión antes de navegar a /login)
    authService.establecerUsuario(PERFIL_PRUEBA);
    authService.limpiarSesion();
    await router.navigateByUrl('/login');
    await fixture.whenStable();
    expect(router.url).toBe('/login');
  });
});
