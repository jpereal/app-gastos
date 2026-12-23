import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';

import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';
import { AuthRepository } from '../src/auth/auth.repository';
import { HashService } from '../src/auth/hash.service';
import { TokenService } from '../src/auth/token.service';
import { RefreshService } from '../src/auth/refresh.service';
import type { EnlacesService } from '../src/auth/enlaces.service';
import type { CorreoService } from '../src/correo/correo.service';
import type { ThrottleEnviosService } from '../src/auth/throttle';
import { ErrorAplicacionException } from '../src/common/error.filter';
import { NOMBRE_COOKIE_REFRESH, NOMBRE_COOKIE_ACCESS } from '../src/auth/cookies';
import type { ConfiguracionEntorno } from '../src/config/env';

describe('T046 · Cierre de sesión (RF-026)', () => {
  let authServiceMock: {
    cerrarSesion: ReturnType<typeof vi.fn>;
    refrescar: ReturnType<typeof vi.fn>;
    registrar: ReturnType<typeof vi.fn>;
    autenticar: ReturnType<typeof vi.fn>;
  };
  let authController: AuthController;

  const configMock: ConfiguracionEntorno = {
    DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
    DATABASE_URL_UNPOOLED: 'postgresql://test:test@localhost:5432/test',
    JWT_SECRET: 'clave-secreta-de-prueba-muy-larga-y-segura-32-chars',
    JWT_ACCESS_TTL: '15m',
    JWT_REFRESH_TTL: '7d',
    CORS_ORIGIN: 'http://localhost:4200',
    NODE_ENV: 'test',
    accessTtlMs: 900_000,
    refreshTtlMs: 604_800_000,
    PROCESO_PROGRAMADO_ACTIVO: false,
    CORREO_TRANSPORTE: 'simulado',
    CORREO_REMITENTE: 'no-responder@puntoclaro.es',
    URL_PUBLICA: 'http://localhost:4200',
  };

  beforeEach(() => {
    authServiceMock = {
      cerrarSesion: vi.fn(),
      refrescar: vi.fn(),
      registrar: vi.fn(),
      autenticar: vi.fn(),
    };

    authController = new AuthController(
      authServiceMock as unknown as AuthService,
      configMock,
    );
  });

  it('revoca token de refresco y borra ambas cookies con Max-Age=0 (SetCookieBorrado)', async () => {
    const cookieMock = vi.fn();
    const reqMock = {
      cookies: {
        [NOMBRE_COOKIE_ACCESS]: 'token-acceso-valido',
        [NOMBRE_COOKIE_REFRESH]: 'refresh-token-activo',
      },
    } as unknown as Request;
    const resMock = {
      cookie: cookieMock,
    } as unknown as Response;

    await authController.cerrarSesion(reqMock, resMock);

    // Revoca en el servicio / base de datos
    expect(authServiceMock.cerrarSesion).toHaveBeenCalledWith('refresh-token-activo');

    // Borra ambas cookies con Max-Age=0 (Principio IV, OpenAPI SetCookieBorrado)
    expect(cookieMock).toHaveBeenCalledWith(
      NOMBRE_COOKIE_ACCESS,
      '',
      expect.objectContaining({ maxAge: 0, httpOnly: true, secure: true, sameSite: 'lax' }),
    );
    expect(cookieMock).toHaveBeenCalledWith(
      NOMBRE_COOKIE_REFRESH,
      '',
      expect.objectContaining({ maxAge: 0, httpOnly: true, secure: true, sameSite: 'lax' }),
    );
  });

  it('petición solo con cookie refresh_token llama a cerrarSesion y borra ambas cookies (EM-026)', async () => {
    const cookieMock = vi.fn();
    const reqMock = {
      cookies: {
        [NOMBRE_COOKIE_REFRESH]: 'refresh-token-activo',
      },
    } as unknown as Request;
    const resMock = {
      cookie: cookieMock,
    } as unknown as Response;

    await authController.cerrarSesion(reqMock, resMock);

    expect(authServiceMock.cerrarSesion).toHaveBeenCalledWith('refresh-token-activo');
    expect(cookieMock).toHaveBeenCalledWith(
      NOMBRE_COOKIE_ACCESS,
      '',
      expect.objectContaining({ maxAge: 0 }),
    );
    expect(cookieMock).toHaveBeenCalledWith(
      NOMBRE_COOKIE_REFRESH,
      '',
      expect.objectContaining({ maxAge: 0 }),
    );
  });

  it('petición sin ninguna cookie no llama a cerrarSesion y borra ambas cookies (EM-026)', async () => {
    const cookieMock = vi.fn();
    const reqMock = {
      cookies: {},
    } as unknown as Request;
    const resMock = {
      cookie: cookieMock,
    } as unknown as Response;

    await authController.cerrarSesion(reqMock, resMock);

    expect(authServiceMock.cerrarSesion).not.toHaveBeenCalled();
    expect(cookieMock).toHaveBeenCalledWith(
      NOMBRE_COOKIE_ACCESS,
      '',
      expect.objectContaining({ maxAge: 0 }),
    );
    expect(cookieMock).toHaveBeenCalledWith(
      NOMBRE_COOKIE_REFRESH,
      '',
      expect.objectContaining({ maxAge: 0 }),
    );
  });

  it('el token revocado ya no sirve para refrescar la sesión en RefreshService', async () => {
    const refreshServiceMock = {
      revocar: vi.fn().mockResolvedValue(undefined),
      rotar: vi.fn().mockRejectedValue(
        new ErrorAplicacionException(
          'SESION_EXPIRADA',
          'Sesión no válida o revocada',
          HttpStatus.UNAUTHORIZED,
        ),
      ),
    } as unknown as RefreshService;

    const authService = new AuthService(
      {} as unknown as AuthRepository,
      {} as unknown as HashService,
      {} as unknown as TokenService,
      refreshServiceMock,
      {} as unknown as EnlacesService,
      {} as unknown as CorreoService,
      {} as unknown as ThrottleEnviosService,
      {} as unknown as import('../src/prisma/prisma.service').PrismaService,
    );

    // Cierre de sesión
    await authService.cerrarSesion('token-a-revocar');
    expect(refreshServiceMock.revocar).toHaveBeenCalledWith('token-a-revocar');

    // Intento de refrescar con el token recién revocado
    await expect(authService.refrescar('token-a-revocar')).rejects.toThrow(
      ErrorAplicacionException,
    );

    try {
      await authService.refrescar('token-a-revocar');
    } catch (err: unknown) {
      expect(err).toBeInstanceOf(ErrorAplicacionException);
      const ex = err as ErrorAplicacionException;
      expect(ex.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      expect(ex.codigo).toBe('SESION_EXPIRADA');
    }
  });
});
