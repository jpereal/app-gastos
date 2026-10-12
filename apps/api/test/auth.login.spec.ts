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
import { ErrorAplicacionException } from '../src/common/error.filter';
import { crearValidationPipe } from '../src/common/validation.pipe';
import { LoginDto } from '../src/auth/dto/login.dto';

describe('T043 · Autenticación (RF-020, RF-021, RF-022)', () => {
  let authRepository: {
    buscarPorEmail: ReturnType<typeof vi.fn>;
    crear: ReturnType<typeof vi.fn>;
  };
  let hashService: {
    hashearPassword: ReturnType<typeof vi.fn>;
    verificarPassword: ReturnType<typeof vi.fn>;
  };
  let tokenService: {
    firmarAccessToken: ReturnType<typeof vi.fn>;
  };
  let refreshService: {
    emitirTokenInicial: ReturnType<typeof vi.fn>;
  };
  let authService: AuthService;
  let authController: AuthController;

  const usuarioDbMock: Usuario = {
    idUser: '123e4567-e89b-12d3-a456-426614174000',
    email: 'test@ejemplo.com',
    passHash: '$argon2id$v=19$m=65536,t=3,p=4$fakehash',
    nombre: 'Ana',
    apellidos: 'García',
    codSexo: 2,
    codPais: 'ES',
    codMoneda: 'EUR',
    fechaRegistro: new Date('2026-10-10T12:00:00Z'),
    fechaBaja: null,
    updatedAt: new Date('2026-10-10T12:00:00Z'),
  };

  beforeEach(() => {
    vi.stubEnv('JWT_SECRET', 'clave-secreta-de-prueba-muy-larga-y-segura-32-chars');
    vi.stubEnv('JWT_ACCESS_TTL', '15m');
    vi.stubEnv('JWT_REFRESH_TTL', '7d');

    authRepository = {
      buscarPorEmail: vi.fn(),
      crear: vi.fn(),
    };
    hashService = {
      hashearPassword: vi.fn(),
      verificarPassword: vi.fn(),
    };
    tokenService = {
      firmarAccessToken: vi.fn().mockReturnValue('mock-access-token'),
    };
    refreshService = {
      emitirTokenInicial: vi.fn().mockResolvedValue({
        token: 'mock-refresh-token',
        idFamilia: 'fam-uuid',
        expiraEn: new Date(Date.now() + 7 * 86400000),
      }),
    };

    authService = new AuthService(
      authRepository as unknown as AuthRepository,
      hashService as unknown as HashService,
      tokenService as unknown as TokenService,
      refreshService as unknown as RefreshService,
    );
    authController = new AuthController(authService);
  });

  it('autenticación exitosa devuelve 200 con perfil y cookies configuradas', async () => {
    authRepository.buscarPorEmail.mockResolvedValue(usuarioDbMock);
    hashService.verificarPassword.mockResolvedValue(true);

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
      codSexo: 2,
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
    authRepository.buscarPorEmail.mockResolvedValue(null);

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
    authRepository.buscarPorEmail.mockResolvedValue(usuarioDbMock);
    hashService.verificarPassword.mockResolvedValue(false);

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

  it('cuerpo con datos inválidos falla en el ValidationPipe con 400', async () => {
    const pipe = crearValidationPipe();
    const metadata = { type: 'body' as const, metatype: LoginDto, data: '' };

    const cuerpoInvalido = {
      email: 'no-correo',
      password: '',
    };

    await expect(pipe.transform(cuerpoInvalido, metadata)).rejects.toThrow(BadRequestException);
  });
});
