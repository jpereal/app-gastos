import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import type { UsuarioPerfil } from '@gastos/shared';

import { API_BASE_URL, AuthService } from './auth.service';

const PERFIL_PRUEBA: UsuarioPerfil = {
  email: 'ana@ejemplo.com',
  nombre: 'Ana',
  apellidos: 'García',
  codPais: 'ES',
  codMoneda: 'EUR',
  fechaRegistro: '2026-10-01T10:00:00.000Z',
};

describe('AuthService (T054)', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'http://localhost:3000/api' },
      ],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('alimenta usuarioActual con GET /auth/me al arrancar cuando hay sesión activa', async () => {
    const promesa = service.cargarSesionInicial();

    const req = httpMock.expectOne('http://localhost:3000/api/auth/me');
    expect(req.request.method).toBe('GET');
    req.flush(PERFIL_PRUEBA);

    const resultado = await promesa;
    expect(resultado).toEqual(PERFIL_PRUEBA);
    expect(service.usuarioActual()).toEqual(PERFIL_PRUEBA);
    expect(service.estaAutenticado()).toBe(true);
    expect(service.sesionInicializada()).toBe(true);
  });

  it('deja usuarioActual a null si GET /auth/me responde 401 al arrancar', async () => {
    const promesa = service.cargarSesionInicial();

    const req = httpMock.expectOne('http://localhost:3000/api/auth/me');
    req.flush(
      { codigo: 'NO_AUTENTICADO', mensaje: 'Sin sesión', idCorrelacion: '1234' },
      { status: 401, statusText: 'Unauthorized' },
    );

    const resultado = await promesa;
    expect(resultado).toBeNull();
    expect(service.usuarioActual()).toBeNull();
    expect(service.estaAutenticado()).toBe(false);
    expect(service.sesionInicializada()).toBe(true);
  });

  it('actualiza usuarioActual con la respuesta de autenticación POST /auth/login', () => {
    service.autenticar({ email: 'ana@ejemplo.com', password: 'Password1!' }).subscribe();

    const req = httpMock.expectOne('http://localhost:3000/api/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush(PERFIL_PRUEBA);

    expect(service.usuarioActual()).toEqual(PERFIL_PRUEBA);
  });

  it('registrar devuelve AltaPendiente y no hidrata la sesión (T400, RF-016)', () => {
    let respuesta: unknown;
    service
      .registrar({
        email: 'ana@ejemplo.com',
        password: 'Password1!',
        nombre: 'Ana',
        apellidos: 'García',
        codPais: 'ES',
        codMoneda: 'EUR',
      })
      .subscribe((res) => {
        respuesta = res;
      });

    const req = httpMock.expectOne('http://localhost:3000/api/auth/register');
    expect(req.request.method).toBe('POST');
    req.flush({ email: 'ana@ejemplo.com' });

    expect(respuesta).toEqual({ email: 'ana@ejemplo.com' });
    expect(service.usuarioActual()).toBeNull();
    expect(service.estaAutenticado()).toBe(false);
  });

  it('verificar limpia antes la sesión previa, envía POST /auth/verificacion e hidrata la nueva sesión (T400, RF-248, RF-262)', () => {
    service.establecerUsuario(PERFIL_PRUEBA);
    const perfilNuevo: UsuarioPerfil = { ...PERFIL_PRUEBA, email: 'otra@ejemplo.com', nombre: 'Lucía' };

    service.verificar('a'.repeat(43)).subscribe();

    expect(service.usuarioActual()).toBeNull();
    expect(service.estaAutenticado()).toBe(false);

    const req = httpMock.expectOne('http://localhost:3000/api/auth/verificacion');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ enlace: 'a'.repeat(43) });
    req.flush(perfilNuevo);

    expect(service.usuarioActual()).toEqual(perfilNuevo);
    expect(service.estaAutenticado()).toBe(true);
  });

  it('reenviarVerificacion envía POST /auth/verificacion/reenvio con correo y contraseña (T400, RF-249)', () => {
    let completado = false;
    service.reenviarVerificacion({ email: 'ana@ejemplo.com', password: 'Password1!' }).subscribe(() => {
      completado = true;
    });

    const req = httpMock.expectOne('http://localhost:3000/api/auth/verificacion/reenvio');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'ana@ejemplo.com', password: 'Password1!' });
    req.flush(null, { status: 202, statusText: 'Accepted' });

    expect(completado).toBe(true);
  });

  it('pedirRecuperacion envía POST /auth/recuperacion con el correo (T400, RF-252)', () => {
    let completado = false;
    service.pedirRecuperacion('ana@ejemplo.com').subscribe(() => {
      completado = true;
    });

    const req = httpMock.expectOne('http://localhost:3000/api/auth/recuperacion');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'ana@ejemplo.com' });
    req.flush(null, { status: 202, statusText: 'Accepted' });

    expect(completado).toBe(true);
  });

  it('comprobarRecuperacion limpia antes la sesión previa y envía POST /auth/recuperacion/comprobacion (T400, RF-254, RF-262)', () => {
    service.establecerUsuario(PERFIL_PRUEBA);
    let completado = false;

    service.comprobarRecuperacion('b'.repeat(43)).subscribe(() => {
      completado = true;
    });

    expect(service.usuarioActual()).toBeNull();
    expect(service.estaAutenticado()).toBe(false);

    const req = httpMock.expectOne('http://localhost:3000/api/auth/recuperacion/comprobacion');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ enlace: 'b'.repeat(43) });
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(completado).toBe(true);
  });

  it('guardarPasswordRecuperada limpia antes la sesión previa y envía POST /auth/recuperacion/password sin hidratar sesión (T400, RF-255, RF-262)', () => {
    service.establecerUsuario(PERFIL_PRUEBA);
    let completado = false;

    service
      .guardarPasswordRecuperada({ enlace: 'c'.repeat(43), password: 'NuevaPassword1!' })
      .subscribe(() => {
        completado = true;
      });

    expect(service.usuarioActual()).toBeNull();
    expect(service.estaAutenticado()).toBe(false);

    const req = httpMock.expectOne('http://localhost:3000/api/auth/recuperacion/password');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ enlace: 'c'.repeat(43), password: 'NuevaPassword1!' });
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(completado).toBe(true);
    expect(service.usuarioActual()).toBeNull();
  });

  it('cierra sesión con POST /auth/logout y limpia el usuario actual (RF-026, RF-035)', () => {
    service.establecerUsuario(PERFIL_PRUEBA);
    expect(service.usuarioActual()).toEqual(PERFIL_PRUEBA);

    service.cerrarSesion().subscribe();

    const req = httpMock.expectOne('http://localhost:3000/api/auth/logout');
    expect(req.request.method).toBe('POST');
    req.flush(null);

    expect(service.usuarioActual()).toBeNull();
    expect(service.estaAutenticado()).toBe(false);
  });
});
