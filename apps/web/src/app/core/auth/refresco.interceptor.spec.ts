import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import type { UsuarioPerfil } from '@gastos/shared';

import { routes } from '../../app.routes';
import { API_BASE_URL, AuthService } from './auth.service';
import { credencialesInterceptor } from './credenciales.interceptor';
import { refrescoInterceptor } from './refresco.interceptor';

const PERFIL_ACTIVO: UsuarioPerfil = {
  email: 'ana@ejemplo.com',
  nombre: 'Ana',
  apellidos: 'García',
  codSexo: 1,
  codPais: 'ES',
  codMoneda: 'EUR',
  fechaRegistro: '2026-10-01T10:00:00.000Z',
};

describe('refrescoInterceptor (T056)', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authService: AuthService;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([credencialesInterceptor, refrescoInterceptor])),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'http://localhost:3000/api' },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('ante un 401 llama a /auth/refresh y reintenta la petición original una vez', () => {
    let respuestaRecibida: { total: number } | undefined;

    http.get<{ total: number }>('http://localhost:3000/api/gastos').subscribe((res) => {
      respuestaRecibida = res;
    });

    const intento1 = httpMock.expectOne('http://localhost:3000/api/gastos');
    intento1.flush(
      { codigo: 'NO_AUTENTICADO', mensaje: 'Caducado', idCorrelacion: '1' },
      { status: 401, statusText: 'Unauthorized' },
    );

    const reqRefresh = httpMock.expectOne('http://localhost:3000/api/auth/refresh');
    expect(reqRefresh.request.method).toBe('POST');
    expect(reqRefresh.request.withCredentials).toBe(true);
    reqRefresh.flush(null, { status: 204, statusText: 'No Content' });

    const reintento = httpMock.expectOne('http://localhost:3000/api/gastos');
    expect(reintento.request.withCredentials).toBe(true);
    reintento.flush({ total: 5 });

    expect(respuestaRecibida).toEqual({ total: 5 });
  });

  it('tres peticiones simultáneas con 401 producen un único refresco en vuelo', () => {
    const resultados: string[] = [];

    http.get<{ dato: string }>('http://localhost:3000/api/gastos?bloque=1').subscribe((r) => {
      resultados.push(r.dato);
    });
    http.get<{ dato: string }>('http://localhost:3000/api/gastos/resumen').subscribe((r) => {
      resultados.push(r.dato);
    });
    http.get<{ dato: string }>('http://localhost:3000/api/usuarios/me').subscribe((r) => {
      resultados.push(r.dato);
    });

    const req1 = httpMock.expectOne('http://localhost:3000/api/gastos?bloque=1');
    const req2 = httpMock.expectOne('http://localhost:3000/api/gastos/resumen');
    const req3 = httpMock.expectOne('http://localhost:3000/api/usuarios/me');

    // Las tres reciben 401 de forma simultánea
    req1.flush({ codigo: 'NO_AUTENTICADO', mensaje: '401', idCorrelacion: '1' }, { status: 401, statusText: 'Unauthorized' });
    req2.flush({ codigo: 'NO_AUTENTICADO', mensaje: '401', idCorrelacion: '2' }, { status: 401, statusText: 'Unauthorized' });
    req3.flush({ codigo: 'NO_AUTENTICADO', mensaje: '401', idCorrelacion: '3' }, { status: 401, statusText: 'Unauthorized' });

    // Debe haberse emitido UNA SOLA llamada a /auth/refresh
    const llamadasRefresh = httpMock.match('http://localhost:3000/api/auth/refresh');
    expect(llamadasRefresh.length).toBe(1);

    // Al resolverse el único refresco, las tres peticiones originales se reintentan
    llamadasRefresh[0].flush(null, { status: 204, statusText: 'No Content' });

    const reintento1 = httpMock.expectOne('http://localhost:3000/api/gastos?bloque=1');
    const reintento2 = httpMock.expectOne('http://localhost:3000/api/gastos/resumen');
    const reintento3 = httpMock.expectOne('http://localhost:3000/api/usuarios/me');

    reintento1.flush({ dato: 'lista' });
    reintento2.flush({ dato: 'resumen' });
    reintento3.flush({ dato: 'perfil' });

    expect(resultados).toEqual(['lista', 'resumen', 'perfil']);
  });

  it('si el refresco falla, limpia el estado de sesión y navega al login', () => {
    authService.establecerUsuario(PERFIL_ACTIVO);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl');
    let errorCapturado: HttpErrorResponse | undefined;

    http.get('http://localhost:3000/api/gastos').subscribe({
      error: (err: HttpErrorResponse) => {
        errorCapturado = err;
      },
    });

    const intento1 = httpMock.expectOne('http://localhost:3000/api/gastos');
    intento1.flush(
      { codigo: 'NO_AUTENTICADO', mensaje: 'Caducado', idCorrelacion: '1' },
      { status: 401, statusText: 'Unauthorized' },
    );

    const reqRefresh = httpMock.expectOne('http://localhost:3000/api/auth/refresh');
    reqRefresh.flush(
      { codigo: 'SESION_EXPIRADA', mensaje: 'La sesión ha caducado', idCorrelacion: '2' },
      { status: 401, statusText: 'Unauthorized' },
    );

    expect(errorCapturado?.status).toBe(401);
    expect(authService.usuarioActual()).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith('/login');
  });

  it('no vuelve a refrescar si el reintento también devuelve 401 (máximo un reintento)', () => {
    authService.establecerUsuario(PERFIL_ACTIVO);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl');
    let errorCapturado: HttpErrorResponse | undefined;

    http.get('http://localhost:3000/api/gastos').subscribe({
      error: (err: HttpErrorResponse) => {
        errorCapturado = err;
      },
    });

    httpMock
      .expectOne('http://localhost:3000/api/gastos')
      .flush({ codigo: 'NO_AUTENTICADO', mensaje: '401', idCorrelacion: '1' }, { status: 401, statusText: 'Unauthorized' });

    httpMock
      .expectOne('http://localhost:3000/api/auth/refresh')
      .flush(null, { status: 204, statusText: 'No Content' });

    // El reintento vuelve a fallar con 401
    httpMock
      .expectOne('http://localhost:3000/api/gastos')
      .flush({ codigo: 'NO_AUTENTICADO', mensaje: '401 de nuevo', idCorrelacion: '2' }, { status: 401, statusText: 'Unauthorized' });

    // No debe disparar otro /auth/refresh
    expect(httpMock.match('http://localhost:3000/api/auth/refresh').length).toBe(0);
    expect(errorCapturado?.status).toBe(401);
    expect(authService.usuarioActual()).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith('/login');
  });

  it('no intenta refrescar ante un 401 de /auth/login', () => {
    let errorCapturado: HttpErrorResponse | undefined;

    http.post('http://localhost:3000/api/auth/login', { email: 'a@b.com', password: 'mal' }).subscribe({
      error: (err: HttpErrorResponse) => {
        errorCapturado = err;
      },
    });

    httpMock
      .expectOne('http://localhost:3000/api/auth/login')
      .flush(
        { codigo: 'CREDENCIALES_INVALIDAS', mensaje: 'Incorrectas', idCorrelacion: '1' },
        { status: 401, statusText: 'Unauthorized' },
      );

    expect(httpMock.match('http://localhost:3000/api/auth/refresh').length).toBe(0);
    expect(errorCapturado?.status).toBe(401);
  });
});
