import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';

import type { UsuarioPerfil } from '@gastos/shared';

import { App } from '../../app.component';
import { routes } from '../../app.routes';
import { API_BASE_URL, AuthService } from './auth.service';
import { sesionGuard } from './sesion.guard';

const PERFIL_PRUEBA: UsuarioPerfil = {
  email: 'ana@ejemplo.es',
  nombre: 'Ana',
  apellidos: 'García',
  codPais: 'ESP',
  codMoneda: 'EUR',
  fechaRegistro: '2026-03-01',
};

describe('sesionGuard (T057)', () => {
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

  it('redirige a /login al intentar entrar en /gastos sin sesión activa (RF-004)', async () => {
    const promesaInicio = authService.cargarSesionInicial();
    const reqMe = httpMock.expectOne(`${baseUrl}/auth/me`);
    reqMe.flush(
      { codigo: 'NO_AUTENTICADO', mensaje: 'No autenticado', idCorrelacion: 'corr-1' },
      { status: 401, statusText: 'Unauthorized' },
    );
    await promesaInicio;

    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/movimientos');
    await fixture.whenStable();

    expect(router.url).toBe('/login');
  });

  it('hidrata la sesión si aún no estaba inicializada y devuelve UrlTree hacia /login ante 401', async () => {
    const promesaGuard = TestBed.runInInjectionContext(() =>
      sesionGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

    const reqMe = httpMock.expectOne(`${baseUrl}/auth/me`);
    reqMe.flush(
      { codigo: 'NO_AUTENTICADO', mensaje: 'No autenticado', idCorrelacion: 'corr-2' },
      { status: 401, statusText: 'Unauthorized' },
    );

    const resultado = await promesaGuard;
    expect(resultado instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(resultado as UrlTree)).toBe('/login');
  });

  it('permite acceder a /gastos cuando existe una sesión válida (RF-004)', async () => {
    authService.establecerUsuario(PERFIL_PRUEBA);
    const fixture = TestBed.createComponent(App);

    await router.navigateByUrl('/movimientos');
    await fixture.whenStable();

    expect(router.url).toBe('/movimientos');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Cuentas claras');

    // Drenar peticiones de inicialización de GastosStore lanzadas al montar DashboardComponent
    const peticionesGastos = httpMock.match((req) => req.url.includes('/movimientos'));
    peticionesGastos.forEach((req) => {
      if (req.request.url.includes('/resumen')) {
        req.flush({ codMoneda: 'EUR', periodos: [] });
      } else {
        req.flush({ datos: [], total: 0, limite: 20, desplazamiento: 0 });
      }
    });
  });
});
