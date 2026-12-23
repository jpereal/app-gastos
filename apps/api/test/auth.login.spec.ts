import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';

import type { Usuario } from '@prisma/client';

import { AuthService } from '../src/auth/auth.service';
import { AuthController } from '../src/auth/auth.controller';
import { AuthRepository } from '../src/auth/auth.repository';
import { HashService } from '../src/auth/hash.service';
import { TokenService } from '../src/auth/token.service';
import { RefreshService } from '../src/auth/refresh.service';
import type { EnlacesService } from '../src/auth/enlaces.service';
import type { CorreoService } from '../src/correo/correo.service';
import type { ThrottleEnviosService } from '../src/auth/throttle';
import type { RefreshRepository } from '../src/auth/refresh.repository';
import type { PrismaService } from '../src/prisma/prisma.service';
import { ErrorAplicacionException } from '../src/common/error.filter';
import { crearValidationPipe } from '../src/common/validation.pipe';
import { LoginDto } from '../src/auth/dto/login.dto';

import type { ConfiguracionEntorno } from '../src/config/env';

describe('T043 · Autenticación (RF-020, RF-021, RF-022)', () => {
  let authRepository: AuthRepository;
  let hashService: HashService;
  let tokenService: TokenService;
  let refreshService: RefreshService;
  let authService: AuthService;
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

  const usuarioDbMock: Usuario = {
    idUser: '123e4567-e89b-12d3-a456-426614174000',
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

  beforeEach(() => {
    authRepository = new AuthRepository({} as PrismaService);
    hashService = new HashService();
    tokenService = new TokenService(configMock);
    refreshService = new RefreshService({} as PrismaService, {} as RefreshRepository, configMock);

    authService = new AuthService(
      authRepository,
      hashService,
      tokenService,
      refreshService,
      {} as unknown as EnlacesService,
      {} as unknown as CorreoService,
      {} as unknown as ThrottleEnviosService,
      {} as PrismaService,
    );
    authController = new AuthController(authService, configMock);
  });

  it('autenticación exitosa devuelve 200 con perfil y cookies configuradas', async () => {
    vi.spyOn(authRepository, 'buscarPorEmail').mockResolvedValue(usuarioDbMock);
    vi.spyOn(hashService, 'verificarPassword').mockResolvedValue(true);
    vi.spyOn(tokenService, 'firmarAccessToken').mockReturnValue('mock-access-token');
    vi.spyOn(refreshService, 'emitirTokenInicial').mockResolvedValue({
      token: 'mock-refresh-token',
      idFamilia: 'fam-uuid',
      expiraEn: new Date(Date.now() + 7 * 86400000),
    });

    const dto: LoginDto = {
      email: 'test@ejemplo.com',
      password: 'Password123!',
    };

    const cookieMock = vi.fn();
    const resMock = {
      cookie: cookieMock,
    } as unknown as Response;

    const perfil = await authController.autenticar(dto, resMock);

    expect(perfil).toEqual({
      email: 'test@ejemplo.com',
      nombre: 'Ana',
      apellidos: 'García',
      codPais: 'ES',
      codMoneda: 'EUR',
      fechaRegistro: '2026-10-10T12:00:00.000Z',
    });

    // Cookies de sesión configuradas
    expect(cookieMock).toHaveBeenCalledWith(
      'access_token',
      'mock-access-token',
      expect.objectContaining({ httpOnly: true, secure: true, sameSite: 'lax' }),
    );
    expect(cookieMock).toHaveBeenCalledWith(
      'refresh_token',
      'mock-refresh-token',
      expect.objectContaining({ httpOnly: true, secure: true, sameSite: 'lax' }),
    );
  });

  it('correo inexistente y contraseña incorrecta devuelven el MISMO código y mensaje (RF-021)', async () => {
    const dto: LoginDto = {
      email: 'inexistente@ejemplo.com',
      password: 'CualquierPassword1!',
    };

    // Caso 1: Correo no existe
    vi.spyOn(authRepository, 'buscarPorEmail').mockResolvedValue(null);

    let errorCorreo: ErrorAplicacionException | null = null;
    try {
      await authService.autenticar(dto);
    } catch (err: unknown) {
      if (err instanceof ErrorAplicacionException) {
        errorCorreo = err;
      }
    }

    expect(errorCorreo).not.toBeNull();
    expect(errorCorreo?.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
    expect(errorCorreo?.codigo).toBe('CREDENCIALES_INVALIDAS');

    // Caso 2: Correo existe pero contraseña incorrecta
    vi.spyOn(authRepository, 'buscarPorEmail').mockResolvedValue(usuarioDbMock);
    vi.spyOn(hashService, 'verificarPassword').mockResolvedValue(false);

    let errorPassword: ErrorAplicacionException | null = null;
    try {
      await authService.autenticar(dto);
    } catch (err: unknown) {
      if (err instanceof ErrorAplicacionException) {
        errorPassword = err;
      }
    }

    expect(errorPassword).not.toBeNull();
    expect(errorPassword?.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
    expect(errorPassword?.codigo).toBe('CREDENCIALES_INVALIDAS');

    // Indistinguibles: ambos devuelven el mismo código y la misma respuesta
    const resCorreo = errorCorreo?.getResponse() as { codigo: string; mensaje: string };
    const resPassword = errorPassword?.getResponse() as { codigo: string; mensaje: string };

    expect(resCorreo.codigo).toBe(resPassword.codigo);
    expect(resCorreo.mensaje).toBe(resPassword.mensaje);
    expect(resCorreo.mensaje).toBe('El correo o la contraseña no son correctos');
  });

  describe('Tiempo de respuesta y hash ficticio (EM-028, RF-021)', () => {
    it('con usuario inexistente llama a verificarPassword una vez y lanza CREDENCIALES_INVALIDAS', async () => {
      vi.spyOn(authRepository, 'buscarPorEmail').mockResolvedValue(null);
      const spyVerificar = vi.spyOn(hashService, 'verificarPassword').mockResolvedValue(false);

      const dto: LoginDto = {
        email: 'inexistente@ejemplo.com',
        password: 'Password1!',
      };

      await expect(authService.autenticar(dto)).rejects.toThrow(ErrorAplicacionException);
      expect(spyVerificar).toHaveBeenCalledTimes(1);
    });

    it('con usuario existente y contraseña mala llama a verificarPassword una vez y lanza el mismo error y código', async () => {
      vi.spyOn(authRepository, 'buscarPorEmail').mockResolvedValue(usuarioDbMock);
      const spyVerificar = vi.spyOn(hashService, 'verificarPassword').mockResolvedValue(false);

      const dto: LoginDto = {
        email: 'test@ejemplo.com',
        password: 'PasswordMala1!',
      };

      try {
        await authService.autenticar(dto);
        expect.unreachable('Debería haber lanzado ErrorAplicacionException');
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(ErrorAplicacionException);
        const appErr = err as ErrorAplicacionException;
        expect(appErr.codigo).toBe('CREDENCIALES_INVALIDAS');
        const res = appErr.getResponse() as { codigo: string; mensaje: string };
        expect(res.mensaje).toBe('El correo o la contraseña no son correctos');
      }
      expect(spyVerificar).toHaveBeenCalledTimes(1);
    });

    it('hashearPassword se llama una sola vez aunque haya dos logins seguidos con correo inexistente', async () => {
      vi.spyOn(authRepository, 'buscarPorEmail').mockResolvedValue(null);
      vi.spyOn(hashService, 'verificarPassword').mockResolvedValue(false);
      const spyHashear = vi.spyOn(hashService, 'hashearPassword');

      const dto: LoginDto = {
        email: 'inexistente@ejemplo.com',
        password: 'Password1!',
      };

      await expect(authService.autenticar(dto)).rejects.toThrow(ErrorAplicacionException);
      await expect(authService.autenticar(dto)).rejects.toThrow(ErrorAplicacionException);

      expect(spyHashear).toHaveBeenCalledTimes(1);
    });

    it('un fallo al calcular el hash ficticio no se conserva y el siguiente intento lo vuelve a calcular (R2-1)', async () => {
      vi.spyOn(authRepository, 'buscarPorEmail').mockResolvedValue(null);
      vi.spyOn(hashService, 'verificarPassword').mockResolvedValue(false);
      const spyHashear = vi
        .spyOn(hashService, 'hashearPassword')
        .mockRejectedValueOnce(new Error('Fallo de memoria al hashear'))
        .mockResolvedValueOnce('$argon2id$v=19$m=65536,t=3,p=4$simulado$hash');

      const dto: LoginDto = {
        email: 'inexistente@ejemplo.com',
        password: 'Password1!',
      };

      // 1. El primer login con correo inexistente falla con el error de hashearPassword
      await expect(authService.autenticar(dto)).rejects.toThrow('Fallo de memoria al hashear');

      // 2. El segundo login con correo inexistente lanza CREDENCIALES_INVALIDAS, no el error anterior
      try {
        await authService.autenticar(dto);
        expect.unreachable('Debería haber lanzado ErrorAplicacionException');
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(ErrorAplicacionException);
        const appErr = err as ErrorAplicacionException;
        expect(appErr.codigo).toBe('CREDENCIALES_INVALIDAS');
      }

      // 3. hashearPassword se ha llamado dos veces
      expect(spyHashear).toHaveBeenCalledTimes(2);
    });
  });

  it('cuerpo con datos inválidos falla en el ValidationPipe con 400', async () => {
    const pipe = crearValidationPipe();
    const metadata = { type: 'body' as const, metatype: LoginDto, data: '' };

    const cuerpoInvalido = {
      email: 'no-correo',
      password: '',
    };

    await expect(pipe.transform(cuerpoInvalido, metadata)).rejects.toThrow(BadRequestException);
  });

  describe('T391 · Inicio de sesión con cuenta sin verificar (RF-251, RN-002)', () => {
    const usuarioSinVerificar: Usuario = {
      ...usuarioDbMock,
      correoVerificadoEn: null,
    };

    it('cuenta sin verificar con contraseña correcta devuelve 401 CORREO_SIN_VERIFICAR y no emite cookies', async () => {
      vi.spyOn(authRepository, 'buscarPorEmail').mockResolvedValue(usuarioSinVerificar);
      vi.spyOn(hashService, 'verificarPassword').mockResolvedValue(true);
      const firmarSpy = vi.spyOn(tokenService, 'firmarAccessToken');
      const refreshSpy = vi.spyOn(refreshService, 'emitirTokenInicial');

      const cookieMock = vi.fn();
      const resMock = { cookie: cookieMock } as unknown as Response;

      try {
        await authController.autenticar(
          { email: 'test@ejemplo.com', password: 'Password123!' },
          resMock,
        );
        expect.unreachable('Debería haber lanzado CORREO_SIN_VERIFICAR');
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(ErrorAplicacionException);
        const appErr = err as ErrorAplicacionException;
        expect(appErr.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
        expect(appErr.codigo).toBe('CORREO_SIN_VERIFICAR');
      }

      expect(cookieMock).not.toHaveBeenCalled();
      expect(firmarSpy).not.toHaveBeenCalled();
      expect(refreshSpy).not.toHaveBeenCalled();
    });

    it('cuenta sin verificar con contraseña incorrecta devuelve 401 CREDENCIALES_INVALIDAS', async () => {
      vi.spyOn(authRepository, 'buscarPorEmail').mockResolvedValue(usuarioSinVerificar);
      vi.spyOn(hashService, 'verificarPassword').mockResolvedValue(false);

      try {
        await authService.autenticar({ email: 'test@ejemplo.com', password: 'MalaPassword1!' });
        expect.unreachable('Debería haber lanzado CREDENCIALES_INVALIDAS');
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(ErrorAplicacionException);
        const appErr = err as ErrorAplicacionException;
        expect(appErr.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
        expect(appErr.codigo).toBe('CREDENCIALES_INVALIDAS');
      }
    });
  });
});
