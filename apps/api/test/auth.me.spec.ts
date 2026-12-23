import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ExecutionContext, HttpStatus } from '@nestjs/common';
import type { Request } from 'express';

import type { Usuario } from '@prisma/client';

import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';
import { AuthRepository } from '../src/auth/auth.repository';
import { HashService } from '../src/auth/hash.service';
import { RefreshService } from '../src/auth/refresh.service';
import type { EnlacesService } from '../src/auth/enlaces.service';
import type { CorreoService } from '../src/correo/correo.service';
import type { ThrottleEnviosService } from '../src/auth/throttle';
import { SesionGuard } from '../src/auth/sesion.guard';
import { TokenService } from '../src/auth/token.service';
import { ErrorAplicacionException } from '../src/common/error.filter';
import { NOMBRE_COOKIE_ACCESS } from '../src/auth/cookies';
import type { ConfiguracionEntorno } from '../src/config/env';

describe('T047 · Estado de sesión (RF-004)', () => {
  let authRepository: {
    buscarPorId: ReturnType<typeof vi.fn>;
  };
  let tokenService: {
    verificarAccessToken: ReturnType<typeof vi.fn>;
  };
  let authService: AuthService;
  let authController: AuthController;
  let sesionGuard: SesionGuard;

  const idUserMock = '123e4567-e89b-12d3-a456-426614174000';

  const usuarioDbMock: Usuario = {
    idUser: idUserMock,
    email: 'test@ejemplo.com',
    passHash: '$argon2id$v=19$m=65536,t=3,p=4$fakehash',
    nombre: 'Ana',
    apellidos: 'García',
    codPais: 'ES',
    codMoneda: 'EUR',
    fechaRegistro: new Date('2026-10-10T12:00:00Z'),
    fechaBaja: null,
    correoVerificadoEn: new Date('2026-10-10T12:00:00Z'),
    esDemostracion: false,
    updatedAt: new Date('2026-10-10T12:00:00Z'),
  };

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
    authRepository = {
      buscarPorId: vi.fn(),
    };
    tokenService = {
      verificarAccessToken: vi.fn(),
    };

    authService = new AuthService(
      authRepository as unknown as AuthRepository,
      {} as unknown as HashService,
      tokenService as unknown as TokenService,
      {} as unknown as RefreshService,
      {} as unknown as EnlacesService,
      {} as unknown as CorreoService,
      {} as unknown as ThrottleEnviosService,
      {} as unknown as import('../src/prisma/prisma.service').PrismaService,
    );
    authController = new AuthController(authService, configMock);
    sesionGuard = new SesionGuard(tokenService as unknown as TokenService);
  });

  it('GET /auth/me devuelve el perfil de la persona usuaria si hay sesión activa', async () => {
    authRepository.buscarPorId.mockResolvedValue(usuarioDbMock);

    const perfil = await authController.sesionActual(idUserMock);

    expect(perfil).toEqual({
      email: 'test@ejemplo.com',
      nombre: 'Ana',
      apellidos: 'García',
      codPais: 'ES',
      codMoneda: 'EUR',
      fechaRegistro: '2026-10-10T12:00:00.000Z',
    });

    // Principio I: el cliente no recibe el identificador interno ni el hash
    expect('idUser' in perfil).toBe(false);
    expect('passHash' in perfil).toBe(false);
  });

  it('sin cookie de sesión o con token inválido responde 401 NO_AUTENTICADO', () => {
    // 1. Sin cookie de sesión
    const reqSinCookie = { cookies: {} } as Request;
    const ctxSinCookie = {
      switchToHttp: () => ({ getRequest: () => reqSinCookie }),
    } as ExecutionContext;

    expect(() => sesionGuard.canActivate(ctxSinCookie)).toThrow(ErrorAplicacionException);
    try {
      sesionGuard.canActivate(ctxSinCookie);
    } catch (err: unknown) {
      expect(err).toBeInstanceOf(ErrorAplicacionException);
      const ex = err as ErrorAplicacionException;
      expect(ex.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      expect(ex.codigo).toBe('NO_AUTENTICADO');
    }

    // 2. Con token manipulado o inválido
    tokenService.verificarAccessToken.mockImplementation(() => {
      throw new Error('Token inválido');
    });

    const reqTokenInvalido = {
      cookies: { [NOMBRE_COOKIE_ACCESS]: 'token-falso' },
    } as unknown as Request;
    const ctxTokenInvalido = {
      switchToHttp: () => ({ getRequest: () => reqTokenInvalido }),
    } as ExecutionContext;

    expect(() => sesionGuard.canActivate(ctxTokenInvalido)).toThrow(ErrorAplicacionException);
    try {
      sesionGuard.canActivate(ctxTokenInvalido);
    } catch (err: unknown) {
      expect(err).toBeInstanceOf(ErrorAplicacionException);
      const ex = err as ErrorAplicacionException;
      expect(ex.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      expect(ex.codigo).toBe('NO_AUTENTICADO');
    }
  });

  it('si el usuario ya no existe o está dado de baja devuelve 401', async () => {
    authRepository.buscarPorId.mockResolvedValue(null);

    await expect(authService.obtenerPerfil(idUserMock)).rejects.toThrow(
      ErrorAplicacionException,
    );

    try {
      await authService.obtenerPerfil(idUserMock);
    } catch (err: unknown) {
      expect(err).toBeInstanceOf(ErrorAplicacionException);
      const ex = err as ErrorAplicacionException;
      expect(ex.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      expect(ex.codigo).toBe('NO_AUTENTICADO');
    }
  });
});
