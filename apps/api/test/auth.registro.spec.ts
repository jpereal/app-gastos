import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';

import type { Usuario } from '@prisma/client';
import { Prisma } from '@prisma/client';

import { AuthService } from '../src/auth/auth.service';
import { AuthController } from '../src/auth/auth.controller';
import { AuthRepository } from '../src/auth/auth.repository';
import { HashService } from '../src/auth/hash.service';
import { TokenService } from '../src/auth/token.service';
import { RefreshService } from '../src/auth/refresh.service';
import type { RefreshRepository } from '../src/auth/refresh.repository';
import type { PrismaService } from '../src/prisma/prisma.service';
import { ErrorAplicacionException } from '../src/common/error.filter';
import { crearValidationPipe } from '../src/common/validation.pipe';
import { RegistroDto } from '../src/auth/dto/registro.dto';

describe('T042 · Alta de cuenta (RF-010 a RF-016)', () => {
  let authRepository: AuthRepository;
  let hashService: HashService;
  let tokenService: TokenService;
  let refreshService: RefreshService;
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

    authRepository = new AuthRepository({} as PrismaService);
    hashService = new HashService();
    tokenService = new TokenService();
    refreshService = new RefreshService({} as PrismaService, {} as RefreshRepository);

    authService = new AuthService(
      authRepository,
      hashService,
      tokenService,
      refreshService,
    );
    authController = new AuthController(authService);
  });

  it('alta exitosa devuelve 201 con perfil y cookies configuradas', async () => {
    vi.spyOn(authRepository, 'buscarPorEmail').mockResolvedValue(null);
    vi.spyOn(authRepository, 'crear').mockResolvedValue(usuarioDbMock);
    vi.spyOn(hashService, 'hashearPassword').mockResolvedValue('hash-resultado');
    vi.spyOn(tokenService, 'firmarAccessToken').mockReturnValue('mock-access-token');
    vi.spyOn(refreshService, 'emitirTokenInicial').mockResolvedValue({
      token: 'mock-refresh-token',
      idFamilia: 'fam-uuid',
      expiraEn: new Date(Date.now() + 7 * 86400000),
    });

    const dto: RegistroDto = {
      email: 'test@ejemplo.com',
      password: 'Password123!',
      nombre: 'Ana',
      apellidos: 'García',
      codSexo: 2,
      codPais: 'ES',
      codMoneda: 'EUR',
    };

    const cookieMock = vi.fn();
    const resMock = {
      cookie: cookieMock,
    } as unknown as Response;

    const perfil = await authController.registrar(dto, resMock);

    expect(perfil).toEqual({
      email: 'test@ejemplo.com',
      nombre: 'Ana',
      apellidos: 'García',
      codSexo: 2,
      codPais: 'ES',
      codMoneda: 'EUR',
      fechaRegistro: '2026-10-10T12:00:00.000Z',
    });
    // Principio I: no expone idUser ni passHash en el perfil devuelto
    expect('idUser' in perfil).toBe(false);
    expect('passHash' in perfil).toBe(false);

    // Comprueba que se llamaron las cookies access_token y refresh_token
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

  it('correo repetido devuelve 409 con codigo EMAIL_YA_REGISTRADO (RF-012, RF-015)', async () => {
    vi.spyOn(authRepository, 'buscarPorEmail').mockResolvedValue(usuarioDbMock);

    const dto: RegistroDto = {
      email: 'TEST@EJEMPLO.COM',
      password: 'Password123!',
      nombre: 'Ana',
      codPais: 'ES',
      codMoneda: 'EUR',
    };

    await expect(authService.registrar(dto)).rejects.toThrow(ErrorAplicacionException);

    try {
      await authService.registrar(dto);
    } catch (err: unknown) {
      expect(err).toBeInstanceOf(ErrorAplicacionException);
      const excepcion = err as ErrorAplicacionException;
      expect(excepcion.getStatus()).toBe(HttpStatus.CONFLICT);
      expect(excepcion.codigo).toBe('EMAIL_YA_REGISTRADO');
      const res = excepcion.getResponse() as { codigo: string; mensaje: string };
      expect(res.mensaje).toContain('Ya existe una cuenta con ese correo electrónico');
    }
  });

  describe('errores de clave foránea en catálogos (P2003)', () => {
    const dtoBase: RegistroDto = {
      email: 'valido@ejemplo.com',
      password: 'Password123!',
      nombre: 'Carlos',
      codPais: 'ES',
      codMoneda: 'EUR',
    };

    it('P2003 en cod_sexo reporta que el sexo no es válido', async () => {
      vi.spyOn(authRepository, 'buscarPorEmail').mockResolvedValue(null);
      const errorP2003 = new Prisma.PrismaClientKnownRequestError(
        'Foreign key constraint failed on the field: f_usuario_cod_sexo_fkey',
        {
          code: 'P2003',
          clientVersion: '6.19.3',
          meta: { field_name: 'f_usuario_cod_sexo_fkey' },
        },
      );
      vi.spyOn(authRepository, 'crear').mockRejectedValue(errorP2003);

      try {
        await authService.registrar({ ...dtoBase, codSexo: 9 });
        expect.unreachable('Debería haber fallado');
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(ErrorAplicacionException);
        const ex = err as ErrorAplicacionException;
        expect(ex.getStatus()).toBe(HttpStatus.BAD_REQUEST);
        expect(ex.codigo).toBe('VALIDACION');
        const res = ex.getResponse() as { mensaje: string };
        expect(res.mensaje).toBe('El sexo indicado no es válido');
      }
    });

    it('P2003 en cod_pais reporta que el país no es válido', async () => {
      vi.spyOn(authRepository, 'buscarPorEmail').mockResolvedValue(null);
      const errorP2003 = new Prisma.PrismaClientKnownRequestError(
        'Foreign key constraint failed on the field: f_usuario_cod_pais_fkey',
        {
          code: 'P2003',
          clientVersion: '6.19.3',
          meta: { field_name: 'f_usuario_cod_pais_fkey' },
        },
      );
      vi.spyOn(authRepository, 'crear').mockRejectedValue(errorP2003);

      try {
        await authService.registrar({ ...dtoBase, codPais: 'ZZ' });
        expect.unreachable('Debería haber fallado');
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(ErrorAplicacionException);
        const ex = err as ErrorAplicacionException;
        expect(ex.getStatus()).toBe(HttpStatus.BAD_REQUEST);
        const res = ex.getResponse() as { mensaje: string };
        expect(res.mensaje).toBe('El país indicado no es válido');
      }
    });

    it('P2003 en cod_moneda reporta que la moneda no es válida', async () => {
      vi.spyOn(authRepository, 'buscarPorEmail').mockResolvedValue(null);
      const errorP2003 = new Prisma.PrismaClientKnownRequestError(
        'Foreign key constraint failed on the field: f_usuario_cod_moneda_fkey',
        {
          code: 'P2003',
          clientVersion: '6.19.3',
          meta: { field_name: 'f_usuario_cod_moneda_fkey' },
        },
      );
      vi.spyOn(authRepository, 'crear').mockRejectedValue(errorP2003);

      try {
        await authService.registrar({ ...dtoBase, codMoneda: 'ZZZ' });
        expect.unreachable('Debería haber fallado');
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(ErrorAplicacionException);
        const ex = err as ErrorAplicacionException;
        expect(ex.getStatus()).toBe(HttpStatus.BAD_REQUEST);
        const res = ex.getResponse() as { mensaje: string };
        expect(res.mensaje).toBe('La moneda indicada no es válida');
      }
    });
  });

  describe('validaciones de entrada y contraseña débil (RF-014, RN-001)', () => {
    const pipe = crearValidationPipe();
    const metadata = { type: 'body' as const, metatype: RegistroDto, data: '' };

    it('contraseña sin número o sin caracter especial falla con 400', async () => {
      const cuerpoDebil = {
        email: 'nuevo@ejemplo.com',
        password: 'sololetras',
        nombre: 'Carlos',
        codPais: 'ES',
        codMoneda: 'EUR',
      };

      await expect(pipe.transform(cuerpoDebil, metadata)).rejects.toThrow();

      try {
        await pipe.transform(cuerpoDebil, metadata);
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(BadRequestException);
        const badReq = err as BadRequestException;
        expect(badReq.getStatus()).toBe(HttpStatus.BAD_REQUEST);
        const res = badReq.getResponse() as { message: string[] };
        expect(res.message).toEqual(
          expect.arrayContaining([
            expect.stringContaining('al menos un número'),
            expect.stringContaining('al menos un carácter especial'),
          ]),
        );
      }
    });

    it('contraseña menor a 8 caracteres falla con 400', async () => {
      const cuerpoCorto = {
        email: 'nuevo@ejemplo.com',
        password: 'Ab1!',
        nombre: 'Carlos',
        codPais: 'ES',
        codMoneda: 'EUR',
      };

      try {
        await pipe.transform(cuerpoCorto, metadata);
        expect.unreachable('Debería haber fallado por longitud mínima');
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(BadRequestException);
        const badReq = err as BadRequestException;
        expect(badReq.getStatus()).toBe(HttpStatus.BAD_REQUEST);
        const res = badReq.getResponse() as { message: string[] };
        expect(res.message).toEqual(
          expect.arrayContaining([expect.stringContaining('al menos 8 caracteres')]),
        );
      }
    });

    it('correo inválido falla con 400', async () => {
      const cuerpoCorreoInvalido = {
        email: 'no-es-correo',
        password: 'Password123!',
        nombre: 'Carlos',
        codPais: 'ES',
        codMoneda: 'EUR',
      };

      try {
        await pipe.transform(cuerpoCorreoInvalido, metadata);
        expect.unreachable('Debería haber fallado por formato de correo');
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(BadRequestException);
        const badReq = err as BadRequestException;
        expect(badReq.getStatus()).toBe(HttpStatus.BAD_REQUEST);
        const res = badReq.getResponse() as { message: string[] };
        expect(res.message).toEqual(
          expect.arrayContaining([expect.stringContaining('El correo electrónico no es válido')]),
        );
      }
    });

    it('código de sexo fuera del catálogo (1, 2, 3) falla con 400', async () => {
      const cuerpoSexoInvalido = {
        email: 'nuevo@ejemplo.com',
        password: 'Password123!',
        nombre: 'Carlos',
        codSexo: 99,
        codPais: 'ES',
        codMoneda: 'EUR',
      };

      try {
        await pipe.transform(cuerpoSexoInvalido, metadata);
        expect.unreachable('Debería haber fallado por código de sexo inválido');
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(BadRequestException);
        const badReq = err as BadRequestException;
        expect(badReq.getStatus()).toBe(HttpStatus.BAD_REQUEST);
        const res = badReq.getResponse() as { message: string[] };
        expect(res.message).toEqual(
          expect.arrayContaining([expect.stringContaining('código de sexo')]),
        );
      }
    });
  });
});
