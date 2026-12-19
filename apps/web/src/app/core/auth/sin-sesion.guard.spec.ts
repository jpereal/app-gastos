import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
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
import { DashboardComponent } from '../../features/movimientos/dashboard/dashboard.component';
import { BajaCuentaModalComponent } from '../../features/perfil/baja/baja-cuenta-modal.component';
import { CambioPasswordModalComponent } from '../../features/perfil/password/cambio-password-modal.component';
import { API_BASE_URL, AuthService } from './auth.service';
import { refrescoInterceptor } from './refresco.interceptor';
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
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([refrescoInterceptor])),
        provideHttpClientTesting(),
      ],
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

  it('con credencial caducada pero sesión renovable renueva via refrescoInterceptor y redirige a /movimientos', async () => {
    const appFixture = TestBed.createComponent(App);
    const promesaNav = router.navigateByUrl('/');
    await new Promise((r) => setTimeout(r, 0));

    const reqMe1 = httpMock.expectOne(`${baseUrl}/auth/me`);
    reqMe1.flush(
      { codigo: 'NO_AUTENTICADO', mensaje: 'Credencial caducada', idCorrelacion: 'corr-1' },
      { status: 401, statusText: 'Unauthorized' },
    );
    await Promise.resolve();

    const reqRefresh = httpMock.expectOne(`${baseUrl}/auth/refresh`);
    reqRefresh.flush(null, { status: 204, statusText: 'No Content' });
    await Promise.resolve();

    const reqMe2 = httpMock.expectOne(`${baseUrl}/auth/me`);
    reqMe2.flush(PERFIL_PRUEBA);

    await promesaNav;
    await appFixture.whenStable();

    expect(authService.estaAutenticado()).toBe(true);
    expect(router.url).toBe('/movimientos');
    drenarPeticionesDashboard();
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
    await Promise.resolve();

    const reqRefresh = httpMock.expectOne(`${baseUrl}/auth/refresh`);
    reqRefresh.flush(
      { codigo: 'SESION_CADUCADA', mensaje: 'Sesión caducada', idCorrelacion: 'corr-2' },
      { status: 401, statusText: 'Unauthorized' },
    );

    const resultado = await promesaGuard;
    expect(resultado).toBe(true);
  });

  it('cerrarSesion() del DashboardComponent limpia la sesión antes de navegar a / sin rebotar a /movimientos', async () => {
    authService.establecerUsuario(PERFIL_PRUEBA);
    const appFixture = TestBed.createComponent(App);
    await router.navigateByUrl('/movimientos');
    await appFixture.whenStable();
    drenarPeticionesDashboard();

    const dashComp = appFixture.debugElement.query(
      By.directive(DashboardComponent),
    )?.componentInstance as DashboardComponent;
    expect(dashComp).toBeDefined();

    dashComp.cerrarSesion();
    httpMock.expectOne(`${baseUrl}/auth/logout`).flush(null);
    await appFixture.whenStable();

    expect(authService.estaAutenticado()).toBe(false);
    expect(router.url).toBe('/');
  });

  it('CambioPasswordModalComponent al guardar con PerfilService real limpia la sesión antes de navegar a /login sin rebotar', async () => {
    authService.establecerUsuario(PERFIL_PRUEBA);
    const appFixture = TestBed.createComponent(App);
    const modalFix = TestBed.createComponent(CambioPasswordModalComponent);
    modalFix.detectChanges();

    modalFix.componentInstance.form.setValue({
      passwordActual: 'ClaveActual1!',
      passwordNueva: 'ClaveNueva2@',
    });
    modalFix.componentInstance.guardar();

    const req = httpMock.expectOne(
      (r) => r.method === 'PATCH' && r.url === `${baseUrl}/usuarios/me/password`,
    );
    req.flush(null);
    await appFixture.whenStable();

    expect(authService.estaAutenticado()).toBe(false);
    expect(router.url).toBe('/login');
  });

  it('BajaCuentaModalComponent al confirmar con PerfilService real limpia la sesión antes de navegar a / sin rebotar', async () => {
    authService.establecerUsuario(PERFIL_PRUEBA);
    const appFixture = TestBed.createComponent(App);
    const modalFix = TestBed.createComponent(BajaCuentaModalComponent);
    modalFix.detectChanges();

    modalFix.componentInstance.form.setValue({
      password: 'ClaveActual1!',
    });
    modalFix.componentInstance.confirmarBaja();

    const req = httpMock.expectOne(
      (r) => r.method === 'DELETE' && r.url === `${baseUrl}/usuarios/me`,
    );
    req.flush(null);
    await appFixture.whenStable();

    expect(authService.estaAutenticado()).toBe(false);
    expect(router.url).toBe('/');
  });

  it('una petición protegida con 401 y renovación fallida limpia la sesión en el interceptor antes de navegar a /login sin rebotar', async () => {
    authService.establecerUsuario(PERFIL_PRUEBA);
    const appFixture = TestBed.createComponent(App);
    const http = TestBed.inject(HttpClient);

    http.get(`${baseUrl}/movimientos`).subscribe({ error: () => {} });

    httpMock
      .expectOne(`${baseUrl}/movimientos`)
      .flush({ codigo: 'NO_AUTENTICADO' }, { status: 401, statusText: 'Unauthorized' });
    httpMock
      .expectOne(`${baseUrl}/auth/refresh`)
      .flush({ codigo: 'SESION_CADUCADA' }, { status: 401, statusText: 'Unauthorized' });

    await appFixture.whenStable();

    expect(authService.estaAutenticado()).toBe(false);
    expect(router.url).toBe('/login');
  });
});
