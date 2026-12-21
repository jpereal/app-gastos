import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';

import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';
import { ErrorAplicacionException } from '../src/common/error.filter';
import { NOMBRE_COOKIE_REFRESH } from '../src/auth/cookies';
import type { ConfiguracionEntorno } from '../src/config/env';

describe('T045 · Renovación de sesión (RF-024, RF-025)', () => {
  let authServiceMock: {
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
      refrescar: vi.fn(),
      registrar: vi.fn(),
      autenticar: vi.fn(),
    };

    authController = new AuthController(
      authServiceMock as unknown as AuthService,
      configMock,
    );
  });

  it('204 con cookies nuevas cuando el token de refresco es válido', async () => {
    authServiceMock.refrescar.mockResolvedValue({
      accessToken: 'nuevo-access-token',
      refreshToken: 'nuevo-refresh-token',
    });

    const cookieMock = vi.fn();
    const reqMock = {
      cookies: {
        [NOMBRE_COOKIE_REFRESH]: 'token-valido-actual',
      },
    } as unknown as Request;
    const resMock = {
      cookie: cookieMock,
    } as unknown as Response;

    await authController.refrescar(reqMock, resMock);

    expect(authServiceMock.refrescar).toHaveBeenCalledWith('token-valido-actual');
    expect(cookieMock).toHaveBeenCalledWith(
      'access_token',
      'nuevo-access-token',
      expect.objectContaining({ httpOnly: true, secure: true, sameSite: 'lax' }),
    );
    expect(cookieMock).toHaveBeenCalledWith(
      'refresh_token',
      'nuevo-refresh-token',
      expect.objectContaining({ httpOnly: true, secure: true, sameSite: 'lax' }),
    );
  });

  it('token de refresco ausente devuelve 401 SESION_EXPIRADA y borra las cookies (EM-038)', async () => {
    const reqMock = {
      cookies: {},
    } as unknown as Request;
    const cookieMock = vi.fn();
    const resMock = {
      cookie: cookieMock,
    } as unknown as Response;

    await expect(authController.refrescar(reqMock, resMock)).rejects.toThrow(
      ErrorAplicacionException,
    );

    expect(cookieMock).toHaveBeenCalledWith(
      'access_token',
      '',
      expect.objectContaining({ maxAge: 0 }),
    );
    expect(cookieMock).toHaveBeenCalledWith(
      'refresh_token',
      '',
      expect.objectContaining({ maxAge: 0 }),
    );

    try {
      await authController.refrescar(reqMock, resMock);
    } catch (err: unknown) {
      expect(err).toBeInstanceOf(ErrorAplicacionException);
      const ex = err as ErrorAplicacionException;
      expect(ex.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      expect(ex.codigo).toBe('SESION_EXPIRADA');
    }
  });

  it('token caducado, revocado o reusado devuelve 401 SESION_EXPIRADA y borra las cookies (EM-038)', async () => {
    authServiceMock.refrescar.mockRejectedValue(
      new ErrorAplicacionException(
        'SESION_EXPIRADA',
        'La sesión ha caducado',
        HttpStatus.UNAUTHORIZED,
      ),
    );

    const reqMock = {
      cookies: {
        [NOMBRE_COOKIE_REFRESH]: 'token-caducado-o-reusado',
      },
    } as unknown as Request;
    const cookieMock = vi.fn();
    const resMock = {
      cookie: cookieMock,
    } as unknown as Response;

    await expect(authController.refrescar(reqMock, resMock)).rejects.toThrow(
      ErrorAplicacionException,
    );

    expect(cookieMock).toHaveBeenCalledWith(
      'access_token',
      '',
      expect.objectContaining({ maxAge: 0 }),
    );
    expect(cookieMock).toHaveBeenCalledWith(
      'refresh_token',
      '',
      expect.objectContaining({ maxAge: 0 }),
    );

    try {
      await authController.refrescar(reqMock, resMock);
    } catch (err: unknown) {
      expect(err).toBeInstanceOf(ErrorAplicacionException);
      const ex = err as ErrorAplicacionException;
      expect(ex.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      expect(ex.codigo).toBe('SESION_EXPIRADA');
    }
  });
  it('error genérico (500) en authService.refrescar no borra las cookies y relanza el error (R1-1)', async () => {
    const errorGenerico = new Error('Fallo de conexión con la base de datos');
    authServiceMock.refrescar.mockRejectedValue(errorGenerico);

    const reqMock = {
      cookies: {
        [NOMBRE_COOKIE_REFRESH]: 'token-valido',
      },
    } as unknown as Request;
    const cookieMock = vi.fn();
    const resMock = {
      cookie: cookieMock,
    } as unknown as Response;

    await expect(authController.refrescar(reqMock, resMock)).rejects.toThrow(errorGenerico);

    expect(cookieMock).not.toHaveBeenCalled();
  });
});
