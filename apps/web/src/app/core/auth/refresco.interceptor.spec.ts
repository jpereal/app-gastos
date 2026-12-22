import {
  HttpClient,
  HttpContext,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { NEVER, Subject } from 'rxjs';
import { vi } from 'vitest';

import type { UsuarioPerfil } from '@gastos/shared';

import { routes } from '../../app.routes';
import { API_BASE_URL, AuthService, ES_SONDA_INICIAL } from './auth.service';
import { credencialesInterceptor } from './credenciales.interceptor';
import {
  CoordinadorRefresco,
  LIMITE_REFRESCO_MS,
  NOMBRE_BLOQUEO_REFRESCO,
  refrescoInterceptor,
} from './refresco.interceptor';

const PERFIL_ACTIVO: UsuarioPerfil = {
  email: 'ana@ejemplo.com',
  nombre: 'Ana',
  apellidos: 'García',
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

  it('no redirige a /login si la petición que falló el refresco era una sonda inicial (RF-002)', () => {
    const navigateSpy = vi.spyOn(router, 'navigateByUrl');
    const context = new HttpContext().set(ES_SONDA_INICIAL, true);

    http.get('http://localhost:3000/api/auth/me', { context }).subscribe({
      error: () => {},
    });

    httpMock
      .expectOne('http://localhost:3000/api/auth/me')
      .flush({ codigo: 'NO_AUTENTICADO', mensaje: '401' }, { status: 401, statusText: 'Unauthorized' });

    httpMock
      .expectOne('http://localhost:3000/api/auth/refresh')
      .flush({ codigo: 'SESION_EXPIRADA', mensaje: 'Expirada' }, { status: 401, statusText: 'Unauthorized' });

    expect(authService.usuarioActual()).toBeNull();
    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('evalúa la redirección individualmente para cada petición si una sonda y una petición protegida comparten el refresco (Hallazgo 10)', () => {
    const navigateSpy = vi.spyOn(router, 'navigateByUrl');
    const contextSonda = new HttpContext().set(ES_SONDA_INICIAL, true);

    // 1. La sonda inicial arranca primero y dispara el refresco compartido
    http.get('http://localhost:3000/api/auth/me', { context: contextSonda }).subscribe({
      error: () => {},
    });
    // 2. Una petición protegida se suma a la espera del mismo refresco
    http.get('http://localhost:3000/api/gastos').subscribe({
      error: () => {},
    });

    httpMock
      .expectOne('http://localhost:3000/api/auth/me')
      .flush({ codigo: 'NO_AUTENTICADO', mensaje: '401' }, { status: 401, statusText: 'Unauthorized' });
    httpMock
      .expectOne('http://localhost:3000/api/gastos')
      .flush({ codigo: 'NO_AUTENTICADO', mensaje: '401' }, { status: 401, statusText: 'Unauthorized' });

    // Se emite un único refresco compartido
    const refrescos = httpMock.match('http://localhost:3000/api/auth/refresh');
    expect(refrescos.length).toBe(1);

    // Al fallar el refresco, la petición protegida redirige a /login pero la sonda no
    refrescos[0].flush({ codigo: 'SESION_EXPIRADA', mensaje: '401' }, { status: 401, statusText: 'Unauthorized' });

    expect(authService.usuarioActual()).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith('/login');
  });

  it('no refresca ni redirige a /login cuando el 401 es PASSWORD_INCORRECTA (H-01, RF-111, RF-121)', () => {
    const navigateSpy = vi.spyOn(router, 'navigateByUrl');
    let errorCapturado: HttpErrorResponse | undefined;

    http.patch('http://localhost:3000/api/usuarios/me/password', {
      passwordActual: 'Erronea1!',
      passwordNueva: 'NuevaValida1!',
    }).subscribe({
      error: (err: HttpErrorResponse) => {
        errorCapturado = err;
      },
    });

    const peticion = httpMock.expectOne('http://localhost:3000/api/usuarios/me/password');
    peticion.flush(
      { codigo: 'PASSWORD_INCORRECTA', mensaje: 'Contraseña incorrecta' },
      { status: 401, statusText: 'Unauthorized' },
    );

    // No debe haber petición a /auth/refresh
    httpMock.expectNone('http://localhost:3000/api/auth/refresh');

    // No debe redirigir a /login
    expect(navigateSpy).not.toHaveBeenCalled();

    // El error debe llegar intacto al llamante
    expect(errorCapturado).toBeDefined();
    expect(errorCapturado?.status).toBe(401);
    expect(errorCapturado?.error?.codigo).toBe('PASSWORD_INCORRECTA');
  });
  it('coordina el refresco con navigator.locks cuando la Web Locks API está disponible (EM-027)', async () => {
    let colaBloqueo: Promise<unknown> = Promise.resolve();
    let callbackEjecutado = false;
    const requestSpy = vi.fn(async <T>(name: string, callback: () => Promise<T>): Promise<T> => {
      const operacion = colaBloqueo.then(async () => {
        callbackEjecutado = true;
        return await callback();
      });
      colaBloqueo = operacion.catch(() => {});
      return (await operacion) as T;
    });

    const originalLocks = (navigator as unknown as { locks?: unknown }).locks;
    Object.defineProperty(navigator, 'locks', {
      value: { request: requestSpy },
      configurable: true,
      writable: true,
    });

    try {
      let respuestaRecibida: { total: number } | undefined;

      http.get<{ total: number }>('http://localhost:3000/api/gastos').subscribe((res) => {
        respuestaRecibida = res;
      });

      const intento1 = httpMock.expectOne('http://localhost:3000/api/gastos');
      intento1.flush(
        { codigo: 'NO_AUTENTICADO', mensaje: 'Caducado', idCorrelacion: '1' },
        { status: 401, statusText: 'Unauthorized' },
      );

      await vi.waitFor(() => {
        expect(requestSpy).toHaveBeenCalledWith(NOMBRE_BLOQUEO_REFRESCO, expect.any(Function));
        expect(callbackEjecutado).toBe(true);
      });

      const reqRefresh = httpMock.expectOne('http://localhost:3000/api/auth/refresh');
      expect(reqRefresh.request.method).toBe('POST');
      reqRefresh.flush(null, { status: 204, statusText: 'No Content' });

      await vi.waitFor(() => {
        const reintento = httpMock.expectOne('http://localhost:3000/api/gastos');
        reintento.flush({ total: 10 });
      });

      expect(respuestaRecibida).toEqual({ total: 10 });
    } finally {
      if (originalLocks !== undefined) {
        Object.defineProperty(navigator, 'locks', {
          value: originalLocks,
          configurable: true,
          writable: true,
        });
      } else {
        delete (navigator as { locks?: unknown }).locks;
      }
    }
  });

  it('dos instancias independientes de CoordinadorRefresco serializan sus llamadas a /auth/refresh con navigator.locks (EM-027)', async () => {
    let colaBloqueo: Promise<unknown> = Promise.resolve();
    const requestSpy = vi.fn(async <T>(name: string, callback: () => Promise<T>): Promise<T> => {
      const operacion = colaBloqueo.then(async () => {
        return await callback();
      });
      colaBloqueo = operacion.catch(() => {});
      return (await operacion) as T;
    });

    const originalLocks = (navigator as unknown as { locks?: unknown }).locks;
    Object.defineProperty(navigator, 'locks', {
      value: { request: requestSpy },
      configurable: true,
      writable: true,
    });

    try {
      const coordinadorPestana1 = TestBed.runInInjectionContext(() => new CoordinadorRefresco());
      const coordinadorPestana2 = TestBed.runInInjectionContext(() => new CoordinadorRefresco());

      const sujetoRefresh1 = new Subject<void>();
      const sujetoRefresh2 = new Subject<void>();
      let llamadasRefrescar = 0;

      vi.spyOn(authService, 'refrescar').mockImplementation(() => {
        llamadasRefrescar++;
        if (llamadasRefrescar === 1) {
          return sujetoRefresh1.asObservable();
        }
        return sujetoRefresh2.asObservable();
      });

      let resueltoPestana1 = false;
      let resueltoPestana2 = false;

      coordinadorPestana1.obtenerRefrescoCompartido().subscribe(() => {
        resueltoPestana1 = true;
      });
      coordinadorPestana2.obtenerRefrescoCompartido().subscribe(() => {
        resueltoPestana2 = true;
      });

      // La pestaña 1 adquiere el bloqueo y llama a authService.refrescar
      await vi.waitFor(() => {
        expect(llamadasRefrescar).toBe(1);
      });

      // La pestaña 2 está esperando el bloqueo: su refresco aún no ha empezado
      expect(llamadasRefrescar).toBe(1);
      expect(resueltoPestana1).toBe(false);
      expect(resueltoPestana2).toBe(false);

      // La pestaña 1 completa su refresco y libera el bloqueo
      sujetoRefresh1.next();
      sujetoRefresh1.complete();

      await vi.waitFor(() => {
        expect(resueltoPestana1).toBe(true);
      });

      // Ahora que la pestaña 1 liberó el bloqueo, la pestaña 2 arranca su refresco
      await vi.waitFor(() => {
        expect(llamadasRefrescar).toBe(2);
      });
      expect(resueltoPestana2).toBe(false);

      // La pestaña 2 completa su refresco
      sujetoRefresh2.next();
      sujetoRefresh2.complete();

      await vi.waitFor(() => {
        expect(resueltoPestana2).toBe(true);
      });
    } finally {
      if (originalLocks !== undefined) {
        Object.defineProperty(navigator, 'locks', {
          value: originalLocks,
          configurable: true,
          writable: true,
        });
      } else {
        delete (navigator as { locks?: unknown }).locks;
      }
    }
  });
  it('un refresco colgado dentro del bloqueo libera el bloqueo a los 10 s permitiendo que la otra pestaña refresque (R1-2)', async () => {
    vi.useFakeTimers();

    let colaBloqueo: Promise<unknown> = Promise.resolve();
    const requestSpy = vi.fn(async <T>(name: string, callback: () => Promise<T>): Promise<T> => {
      const operacion = colaBloqueo.then(async () => {
        return await callback();
      });
      colaBloqueo = operacion.catch(() => {});
      return (await operacion) as T;
    });

    const originalLocks = (navigator as unknown as { locks?: unknown }).locks;
    Object.defineProperty(navigator, 'locks', {
      value: { request: requestSpy },
      configurable: true,
      writable: true,
    });

    try {
      const coordinadorPestana1 = TestBed.runInInjectionContext(() => new CoordinadorRefresco());
      const coordinadorPestana2 = TestBed.runInInjectionContext(() => new CoordinadorRefresco());

      const sujetoRefresh2 = new Subject<void>();
      let llamadasRefrescar = 0;

      vi.spyOn(authService, 'refrescar').mockImplementation(() => {
        llamadasRefrescar++;
        if (llamadasRefrescar === 1) {
          return NEVER;
        }
        return sujetoRefresh2.asObservable();
      });

      let errorPestana1: unknown;
      let resueltoPestana2 = false;

      coordinadorPestana1.obtenerRefrescoCompartido().subscribe({
        error: (err) => {
          errorPestana1 = err;
        },
      });
      coordinadorPestana2.obtenerRefrescoCompartido().subscribe(() => {
        resueltoPestana2 = true;
      });

      // Se ejecuta el primer refresco (pestaña 1 entra en el lock)
      await vi.advanceTimersByTimeAsync(1);
      expect(llamadasRefrescar).toBe(1);
      expect(errorPestana1).toBeUndefined();

      // Antes de que venza LIMITE_REFRESCO_MS, la segunda pestaña no ha empezado su refresco
      await vi.advanceTimersByTimeAsync(LIMITE_REFRESCO_MS - 1000);
      expect(llamadasRefrescar).toBe(1);
      expect(errorPestana1).toBeUndefined();
      expect(resueltoPestana2).toBe(false);

      // Al avanzar más allá de 10 s, la primera termina con error y la segunda empieza
      await vi.advanceTimersByTimeAsync(2000);
      expect(errorPestana1).toBeDefined();
      expect(llamadasRefrescar).toBe(2);
      expect(resueltoPestana2).toBe(false);

      // La pestaña 2 completa su refresco
      sujetoRefresh2.next();
      sujetoRefresh2.complete();
      await vi.advanceTimersByTimeAsync(1);

      expect(resueltoPestana2).toBe(true);
    } finally {
      vi.useRealTimers();
      if (originalLocks !== undefined) {
        Object.defineProperty(navigator, 'locks', {
          value: originalLocks,
          configurable: true,
          writable: true,
        });
      } else {
        delete (navigator as { locks?: unknown }).locks;
      }
    }
  });

  it('no intenta renovar ni redirige ante un 401 con código CORREO_SIN_VERIFICAR (T400)', () => {
    const navigateSpy = vi.spyOn(router, 'navigateByUrl');
    let codigoRecibido: string | undefined;

    http.post('http://localhost:3000/api/auth/cualquier-ruta', {}).subscribe({
      error: (err: HttpErrorResponse) => {
        codigoRecibido = (err.error as { codigo?: string } | null)?.codigo;
      },
    });

    const intento = httpMock.expectOne('http://localhost:3000/api/auth/cualquier-ruta');
    intento.flush(
      { codigo: 'CORREO_SIN_VERIFICAR', mensaje: 'Falta verificar', idCorrelacion: '1' },
      { status: 401, statusText: 'Unauthorized' },
    );

    httpMock.expectNone('http://localhost:3000/api/auth/refresh');
    expect(codigoRecibido).toBe('CORREO_SIN_VERIFICAR');
    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('no intenta renovar ni redirige ante un 401 CREDENCIALES_INVALIDAS en /auth/verificacion/reenvio (revisión F50, H-02)', () => {
    const navigateSpy = vi.spyOn(router, 'navigateByUrl');
    let codigoRecibido: string | undefined;

    http
      .post('http://localhost:3000/api/auth/verificacion/reenvio', {
        email: 'ana@ejemplo.com',
        password: 'incorrecta',
      })
      .subscribe({
        error: (err: HttpErrorResponse) => {
          codigoRecibido = (err.error as { codigo?: string } | null)?.codigo;
        },
      });

    const intento = httpMock.expectOne('http://localhost:3000/api/auth/verificacion/reenvio');
    intento.flush(
      {
        codigo: 'CREDENCIALES_INVALIDAS',
        mensaje: 'El correo o la contraseña no son correctos',
        idCorrelacion: '1',
      },
      { status: 401, statusText: 'Unauthorized' },
    );

    httpMock.expectNone('http://localhost:3000/api/auth/refresh');
    expect(codigoRecibido).toBe('CREDENCIALES_INVALIDAS');
    expect(navigateSpy).not.toHaveBeenCalled();
  });
});
