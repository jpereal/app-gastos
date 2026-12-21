import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { Module, HttpStatus, Controller, Get } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';
import cookieParser from 'cookie-parser';

import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';
import { PaisesController } from '../src/catalogos/paises.controller';
import { MonedasController } from '../src/catalogos/monedas.controller';
import { CategoriasController } from '../src/catalogos/categorias.controller';
import { IconosController } from '../src/catalogos/iconos.controller';
import { CatalogosService } from '../src/catalogos/catalogos.service';
import { ErrorFilter } from '../src/common/error.filter';
import { DecimalInterceptor } from '../src/common/decimal.interceptor';
import { sinCacheMiddleware } from '../src/common/sin-cache.middleware';
import { crearValidationPipe } from '../src/common/validation.pipe';
import { TokenService } from '../src/auth/token.service';
import { SesionGuard } from '../src/auth/sesion.guard';
import {
  ThrottleEnviosGuard,
  ThrottleEnviosService,
  ThrottleGuard,
  ThrottleInterceptor,
  ThrottleService,
} from '../src/auth/throttle';
import { ErrorAplicacionException } from '../src/common/error.filter';
import { CONFIGURACION_ENTORNO } from '../src/config/config.module';
import type { ConfiguracionEntorno } from '../src/config/env';
import type { UsuarioPerfil, Pais, Moneda, Categoria, Icono } from '@gastos/shared';

describe('Verificación HTTP transversal (Fase 2: T042 a T050)', () => {
  let app: INestApplication;
  let baseUrl: string;

  const authServiceMock = {
    registrar: vi.fn(),
    autenticar: vi.fn(),
    refrescar: vi.fn(),
    cerrarSesion: vi.fn(),
    obtenerPerfil: vi.fn(),
    verificarCorreo: vi.fn(),
    reenviarVerificacion: vi.fn(),
  };

  const catalogosServiceMock = {
    listarPaises: vi.fn(),
    listarMonedas: vi.fn(),
    listarCategorias: vi.fn(),
    listarIconos: vi.fn(),
  };

  const tokenServiceMock = {
    verificarAccessToken: vi.fn(),
    firmarAccessToken: vi.fn(),
  };

  const perfilMock: UsuarioPerfil = {
    email: 'ana@ejemplo.com',
    nombre: 'Ana',
    apellidos: 'García',
    codPais: 'ES',
    codMoneda: 'EUR',
    fechaRegistro: '2026-10-10T12:00:00.000Z',
  };

  const paisesMock: Pais[] = [
    { codPais: 'ES', dscPais: 'España' },
  ];

  const monedasMock: Moneda[] = [
    { codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' },
  ];

  const categoriasMock: Categoria[] = [
    { codCategoria: 1, codPadre: null, tipoMovimiento: 'gasto', nivel: 1, dscCategoria: 'Vivienda', orden: 1, codIcono: 1 },
  ];

  const iconosMock: Icono[] = [
    { codIcono: 1, dscIcono: 'Vivienda', orden: 1 },
  ];

  @Controller('movimientos')
  class TestMovimientosController {
    @Get(':codPublico')
    obtener() {
      return {};
    }
  }

  @Module({
    controllers: [AuthController, PaisesController, MonedasController, CategoriasController, IconosController, TestMovimientosController],
    providers: [
      { provide: AuthService, useValue: authServiceMock },
      { provide: CatalogosService, useValue: catalogosServiceMock },
      { provide: TokenService, useValue: tokenServiceMock },
      {
        provide: CONFIGURACION_ENTORNO,
        useValue: {
          DATABASE_URL: 'postgresql://localhost:5432',
          DATABASE_URL_UNPOOLED: 'postgresql://localhost:5432',
          JWT_SECRET: 'clave-secreta-de-prueba-muy-larga-y-segura-32-chars',
          JWT_ACCESS_TTL: '15m',
          JWT_REFRESH_TTL: '7d',
          CORS_ORIGIN: 'http://localhost:4200',
          NODE_ENV: 'test',
          accessTtlMs: 900_000,
          refreshTtlMs: 604_800_000,
        } as ConfiguracionEntorno,
      },
      ThrottleService,
      ThrottleGuard,
      ThrottleInterceptor,
      ThrottleEnviosService,
      ThrottleEnviosGuard,
      SesionGuard,
    ],
  })
  class TestHttpModule {}

  beforeAll(async () => {
    vi.stubEnv('JWT_SECRET', 'clave-secreta-de-prueba-muy-larga-y-segura-32-chars');
    vi.stubEnv('JWT_ACCESS_TTL', '15m');
    vi.stubEnv('JWT_REFRESH_TTL', '7d');

    app = await NestFactory.create(TestHttpModule, {
      abortOnError: false,
    });
    app.use(cookieParser());
    // Replica main.ts (EM-025)
    app.use(sinCacheMiddleware);
    app.setGlobalPrefix('api');
    app.useGlobalFilters(new ErrorFilter());
    app.useGlobalInterceptors(new DecimalInterceptor());
    app.useGlobalPipes(crearValidationPipe());

    await app.listen(0);
    const server = app.getHttpServer() as { address: () => { port: number } };
    const port = server.address().port;
    baseUrl = `http://127.0.0.1:${port}/api`;
  });

  afterAll(async () => {
    if (app) {
      const server = app.getHttpServer() as { closeAllConnections?: () => void };
      server?.closeAllConnections?.();
      await app.close();
    }
  });

  describe('T042 / T390 · POST /auth/register', () => {
    it('devuelve HTTP 201 sin cookies y con AltaPendiente (RF-016)', async () => {
      authServiceMock.registrar.mockResolvedValue({
        email: 'ana@ejemplo.com',
      });

      const res = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'ana@ejemplo.com',
          password: 'Password123!',
          nombre: 'Ana',
          codPais: 'ES',
          codMoneda: 'EUR',
        }),
      });

      expect(res.status).toBe(201);
      const cookies = res.headers.getSetCookie();
      expect(cookies).toHaveLength(0);

      const json = await res.json();
      expect(json).toEqual({ email: 'ana@ejemplo.com' });
      expect(json.idUser).toBeUndefined();
      expect(json.passHash).toBeUndefined();
    });

    it('acepta una contraseña con letra Unicode (ñ1234567!) y devuelve HTTP 201 (EM-036)', async () => {
      authServiceMock.registrar.mockResolvedValue({
        email: 'ana@ejemplo.com',
      });

      const res = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'ana@ejemplo.com',
          password: 'ñ1234567!',
          nombre: 'Ana',
          codPais: 'ES',
          codMoneda: 'EUR',
        }),
      });

      expect(res.status).toBe(201);
    });

    it('devuelve HTTP 400 cuando la contraseña no cumple la política', async () => {
      const res = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'ana@ejemplo.com',
          password: 'debil',
          nombre: 'Ana',
          codPais: 'ES',
          codMoneda: 'EUR',
        }),
      });

      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.codigo).toBe('VALIDACION');
    });

    it('devuelve HTTP 409 cuando el correo ya está registrado', async () => {
      authServiceMock.registrar.mockRejectedValue(
        new ErrorAplicacionException(
          'EMAIL_YA_REGISTRADO',
          'Ya existe una cuenta con ese correo electrónico',
          HttpStatus.CONFLICT,
        ),
      );

      const res = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'ana@ejemplo.com',
          password: 'Password123!',
          nombre: 'Ana',
          codPais: 'ES',
          codMoneda: 'EUR',
        }),
      });

      expect(res.status).toBe(409);
      const json = await res.json();
      expect(json.codigo).toBe('EMAIL_YA_REGISTRADO');
    });

    it('devuelve HTTP 429 con DEMASIADOS_ENVIOS al superar el límite por origen de red (RN-035)', async () => {
      authServiceMock.registrar.mockResolvedValue({
        email: 'ana@ejemplo.com',
      });

      let respuesta429: globalThis.Response | null = null;
      for (let i = 0; i < 12; i++) {
        const res = await fetch(`${baseUrl}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: `limite_${i}@ejemplo.com`,
            password: 'Password123!',
            nombre: 'Ana',
            codPais: 'ES',
            codMoneda: 'EUR',
          }),
        });
        if (res.status === 429) {
          respuesta429 = res;
          break;
        }
      }

      expect(respuesta429).not.toBeNull();
      const json = await respuesta429!.json();
      expect(json.codigo).toBe('DEMASIADOS_ENVIOS');
    });
  });

  describe('T043 · POST /auth/login', () => {
    it('devuelve HTTP 200 con cookies y perfil', async () => {
      authServiceMock.autenticar.mockResolvedValue({
        perfil: perfilMock,
        accessToken: 'access-jwt-token',
        refreshToken: 'refresh-hex-token',
      });

      const res = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'ana@ejemplo.com',
          password: 'Password123!',
        }),
      });

      expect(res.status).toBe(200);
      const cookies = res.headers.getSetCookie();
      expect(cookies.some((c) => c.includes('access_token='))).toBe(true);
      expect(cookies.some((c) => c.includes('refresh_token='))).toBe(true);
      const body = await res.json();
      expect(body).toEqual(perfilMock);
    });

    it('devuelve HTTP 401 CREDENCIALES_INVALIDAS con mensaje unificado ante credenciales erróneas', async () => {
      authServiceMock.autenticar.mockRejectedValue(
        new ErrorAplicacionException(
          'CREDENCIALES_INVALIDAS',
          'El correo o la contraseña no son correctos',
          HttpStatus.UNAUTHORIZED,
        ),
      );

      const res = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'ana@ejemplo.com',
          password: 'PasswordIncorrecto1!',
        }),
      });

      expect(res.status).toBe(401);
      const json = await res.json();
      expect(json.codigo).toBe('CREDENCIALES_INVALIDAS');
      expect(json.mensaje).toBe('El correo o la contraseña no son correctos');
    });

    it('seis entradas correctas seguidas en una cuenta sin verificar responden 401 CORREO_SIN_VERIFICAR y no llegan a 429 (RF-251, RN-002)', async () => {
      authServiceMock.autenticar.mockRejectedValue(
        new ErrorAplicacionException(
          'CORREO_SIN_VERIFICAR',
          'Falta verificar tu correo',
          HttpStatus.UNAUTHORIZED,
        ),
      );

      for (let i = 0; i < 6; i++) {
        const res = await fetch(`${baseUrl}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'ana@ejemplo.com',
            password: 'Password123!',
          }),
        });
        expect(res.status).toBe(401);
        const json = await res.json();
        expect(json.codigo).toBe('CORREO_SIN_VERIFICAR');
      }
    });
  });

  describe('T393 · POST /auth/verificacion/reenvio', () => {
    it('responde 429 DEMASIADOS_ENVIOS al superar el límite por origen de red (RN-035)', async () => {
      authServiceMock.reenviarVerificacion.mockResolvedValue(undefined);

      const res = await fetch(`${baseUrl}/auth/verificacion/reenvio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'ana@ejemplo.com',
          password: 'Password123!',
        }),
      });
      expect(res.status).toBe(429);
      const json = (await res.json()) as { codigo: string };
      expect(json.codigo).toBe('DEMASIADOS_ENVIOS');
    });
  });

  describe('T045 · POST /auth/refresh', () => {
    it('devuelve HTTP 204 con cookies nuevas al enviar cookie refresh_token válida', async () => {
      authServiceMock.refrescar.mockResolvedValue({
        accessToken: 'nuevo-access',
        refreshToken: 'nuevo-refresh',
      });

      const res = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: {
          Cookie: 'refresh_token=refresh-actual-valido',
        },
      });

      expect(res.status).toBe(204);
      const cookies = res.headers.getSetCookie();
      expect(cookies.some((c) => c.includes('access_token=nuevo-access'))).toBe(true);
      expect(cookies.some((c) => c.includes('refresh_token=nuevo-refresh'))).toBe(true);
    });

    it('devuelve HTTP 401 SESION_EXPIRADA sin cookie de refresco y borra las cookies (EM-038)', async () => {
      const res = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
      });

      expect(res.status).toBe(401);
      const json = await res.json();
      expect(json.codigo).toBe('SESION_EXPIRADA');
      expect(json.mensaje).toBe('La sesión ha caducado');
      const cookies = res.headers.getSetCookie();
      expect(cookies.some((c) => c.includes('access_token=;') && c.includes('Max-Age=0'))).toBe(true);
      expect(cookies.some((c) => c.includes('refresh_token=;') && c.includes('Max-Age=0'))).toBe(true);
    });
  });

  describe('T046 · POST /auth/logout', () => {
    it('devuelve HTTP 204 y cookies con Max-Age=0 al cerrar sesión con token de acceso', async () => {
      tokenServiceMock.verificarAccessToken.mockReturnValue({
        sub: '123e4567-e89b-12d3-a456-426614174000',
        iat: 1,
        exp: 2,
      });
      authServiceMock.cerrarSesion.mockResolvedValue(undefined);

      const res = await fetch(`${baseUrl}/auth/logout`, {
        method: 'POST',
        headers: {
          Cookie: 'access_token=token-sesion; refresh_token=token-refresco',
        },
      });

      expect(res.status).toBe(204);
      const cookies = res.headers.getSetCookie();
      expect(cookies.some((c) => c.includes('access_token=;') && c.includes('Max-Age=0'))).toBe(true);
      expect(cookies.some((c) => c.includes('refresh_token=;') && c.includes('Max-Age=0'))).toBe(true);
    });

    it('devuelve HTTP 204 y cookies con Max-Age=0 solo con refresh_token sin verificarAccessToken (EM-026)', async () => {
      tokenServiceMock.verificarAccessToken.mockClear();
      authServiceMock.cerrarSesion.mockResolvedValue(undefined);

      const res = await fetch(`${baseUrl}/auth/logout`, {
        method: 'POST',
        headers: {
          Cookie: 'refresh_token=token-refresco-solo',
        },
      });

      expect(res.status).toBe(204);
      const cookies = res.headers.getSetCookie();
      expect(cookies.some((c) => c.includes('access_token=;') && c.includes('Max-Age=0'))).toBe(true);
      expect(cookies.some((c) => c.includes('refresh_token=;') && c.includes('Max-Age=0'))).toBe(true);
      expect(tokenServiceMock.verificarAccessToken).not.toHaveBeenCalled();
      expect(authServiceMock.cerrarSesion).toHaveBeenCalledWith('token-refresco-solo');
    });

    it('devuelve HTTP 204 sin cookies (EM-026)', async () => {
      const res = await fetch(`${baseUrl}/auth/logout`, {
        method: 'POST',
      });

      expect(res.status).toBe(204);
      const cookies = res.headers.getSetCookie();
      expect(cookies.some((c) => c.includes('access_token=;') && c.includes('Max-Age=0'))).toBe(true);
      expect(cookies.some((c) => c.includes('refresh_token=;') && c.includes('Max-Age=0'))).toBe(true);
    });
  });

  describe('T047 · GET /auth/me', () => {
    it('devuelve HTTP 200 con el perfil cuando hay cookie de acceso válida', async () => {
      tokenServiceMock.verificarAccessToken.mockReturnValue({
        sub: '123e4567-e89b-12d3-a456-426614174000',
        iat: 1,
        exp: 2,
      });
      authServiceMock.obtenerPerfil.mockResolvedValue(perfilMock);

      const res = await fetch(`${baseUrl}/auth/me`, {
        headers: {
          Cookie: 'access_token=token-sesion-valido',
        },
      });

      expect(res.status).toBe(200);
      expect(res.headers.get('cache-control')).toBe('private, no-store');
      const body = await res.json();
      expect(body).toEqual(perfilMock);
    });

    it('devuelve HTTP 401 NO_AUTENTICADO cuando no hay cookie de acceso', async () => {
      const res = await fetch(`${baseUrl}/auth/me`);
      expect(res.status).toBe(401);
      expect(res.headers.get('cache-control')).toBe('private, no-store');
      const json = await res.json();
      expect(json.codigo).toBe('NO_AUTENTICADO');
    });
  });

  describe('T049 · GET /paises y GET /monedas', () => {
    it('devuelve HTTP 200 con Cache-Control y ETag, y 304 ante If-None-Match coincidente', async () => {
      catalogosServiceMock.listarPaises.mockResolvedValue(paisesMock);
      catalogosServiceMock.listarMonedas.mockResolvedValue(monedasMock);

      const resPaises = await fetch(`${baseUrl}/paises`);
      expect(resPaises.status).toBe(200);
      expect(resPaises.headers.get('cache-control')).toMatch(/^public/);
      expect(resPaises.headers.get('cache-control')).not.toBe('private, no-store');
      const etagPaises = resPaises.headers.get('etag');
      expect(etagPaises).toBeDefined();

      const res304Paises = await fetch(`${baseUrl}/paises`, {
        headers: {
          'If-None-Match': etagPaises as string,
        },
      });
      expect(res304Paises.status).toBe(304);
      expect(res304Paises.headers.get('cache-control')).toMatch(/^public/);
      expect(res304Paises.headers.get('cache-control')).not.toBe('private, no-store');
      expect(await res304Paises.text()).toBe('');

      const resMonedas = await fetch(`${baseUrl}/monedas`);
      expect(resMonedas.status).toBe(200);
      const jsonMonedas = await resMonedas.json();
      expect(jsonMonedas).toEqual(monedasMock);
    });
  });

  describe('T050 · GET /categorias', () => {
    it('devuelve HTTP 200 con la lista de categorías y ETag', async () => {
      catalogosServiceMock.listarCategorias.mockResolvedValue(categoriasMock);

      const res = await fetch(`${baseUrl}/categorias`);
      expect(res.status).toBe(200);
      expect(res.headers.get('etag')).toBeDefined();
      const json = await res.json();
      expect(json).toEqual(categoriasMock);
    });
  });

  describe('T153 · GET /iconos', () => {
    it('devuelve HTTP 200 con la lista de iconos y ETag', async () => {
      catalogosServiceMock.listarIconos.mockResolvedValue(iconosMock);

      const res = await fetch(`${baseUrl}/iconos`);
      expect(res.status).toBe(200);
      expect(res.headers.get('etag')).toBeDefined();
      const json = await res.json();
      expect(json).toEqual(iconosMock);
    });
  });
  describe('Errores de parser JSON y ruta mal formada (EM-014)', () => {
    it('POST con JSON mal formado devuelve 400 VALIDACION con mensaje en castellano', async () => {
      const res = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{"a":',
      });
      expect(res.status).toBe(HttpStatus.BAD_REQUEST);
      const json = await res.json();
      expect(json.codigo).toBe('VALIDACION');
      expect(json.mensaje).toBe('El cuerpo de la petición no es un JSON válido');
      expect(json.idCorrelacion).toBeDefined();
    });

  });
});
