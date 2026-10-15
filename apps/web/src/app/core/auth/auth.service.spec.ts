import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import type { UsuarioPerfil } from '@gastos/shared';

import { API_BASE_URL, AuthService } from './auth.service';

const PERFIL_PRUEBA: UsuarioPerfil = {
  email: 'ana@ejemplo.com',
  nombre: 'Ana',
  apellidos: 'García',
  codSexo: 1,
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

  it('actualiza usuarioActual con la respuesta de alta POST /auth/register', () => {
    service
      .registrar({
        email: 'ana@ejemplo.com',
        password: 'Password1!',
        nombre: 'Ana',
        apellidos: 'García',
        codSexo: 1,
        codPais: 'ES',
        codMoneda: 'EUR',
      })
      .subscribe();

    const req = httpMock.expectOne('http://localhost:3000/api/auth/register');
    expect(req.request.method).toBe('POST');
    req.flush(PERFIL_PRUEBA);

    expect(service.usuarioActual()).toEqual(PERFIL_PRUEBA);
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
