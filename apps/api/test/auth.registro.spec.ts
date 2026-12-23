import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HttpStatus, BadRequestException, Logger } from '@nestjs/common';
import { Prisma, type Usuario } from '@prisma/client';

import { AuthService } from '../src/auth/auth.service';
import { AuthRepository } from '../src/auth/auth.repository';
import { HashService } from '../src/auth/hash.service';
import { TokenService } from '../src/auth/token.service';
import { RefreshService } from '../src/auth/refresh.service';
import type { EnlacesService } from '../src/auth/enlaces.service';
import type { CorreoService } from '../src/correo/correo.service';
import type { ThrottleEnviosService } from '../src/auth/throttle';
import { AuthController } from '../src/auth/auth.controller';
import { RegistroDto } from '../src/auth/dto/registro.dto';
import { ErrorAplicacionException } from '../src/common/error.filter';
import { crearValidationPipe } from '../src/common/validation.pipe';
import type { PrismaService } from '../src/prisma/prisma.service';
import type { RefreshRepository } from '../src/auth/refresh.repository';
import type { ConfiguracionEntorno } from '../src/config/env';

describe('T042 · Alta de cuenta (RF-010 a RF-016)', () => {
  let authRepository: AuthRepository;
  let hashService: HashService;
  let tokenService: TokenService;
  let refreshService: RefreshService;
  let authService: AuthService;
  let authController: AuthController;
  let enlacesServiceMock: { crear: ReturnType<typeof vi.fn> };
  let correoServiceMock: { enviar: ReturnType<typeof vi.fn> };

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
    correoVerificadoEn: null,
    esDemostracion: false,
    updatedAt: new Date('2026-10-10T12:00:00Z'),
  };

  beforeEach(() => {
    authRepository = new AuthRepository({} as PrismaService);
    hashService = new HashService();
    tokenService = new TokenService(configMock);
    refreshService = new RefreshService({} as PrismaService, {} as RefreshRepository, configMock);

    enlacesServiceMock = {
      crear: vi.fn().mockResolvedValue({
        secreto: 'secreto-simulado',
        url: 'http://localhost:4200/verificar#secreto-simulado',
      }),
    };
    correoServiceMock = {
      enviar: vi.fn().mockResolvedValue(undefined),
    };

    authService = new AuthService(
      authRepository,
      hashService,
      tokenService,
      refreshService,
      enlacesServiceMock as unknown as EnlacesService,
      correoServiceMock as unknown as CorreoService,
      {} as unknown as ThrottleEnviosService,
      {} as PrismaService,
    );
    authController = new AuthController(authService, configMock);
  });

  it('alta exitosa devuelve 201 con AltaPendiente, sin emitir tokens ni cookies, y envía verificación en diferido (RF-016, D-78)', async () => {
    vi.spyOn(authRepository, 'buscarPorEmail').mockResolvedValue(null);
    vi.spyOn(authRepository, 'crear').mockResolvedValue(usuarioDbMock);
    vi.spyOn(hashService, 'hashearPassword').mockResolvedValue('hash-resultado');
    const firmarSpy = vi.spyOn(tokenService, 'firmarAccessToken');
    const refreshSpy = vi.spyOn(refreshService, 'emitirTokenInicial');

    const dto: RegistroDto = {
      email: 'test@ejemplo.com',
      password: 'Password123!',
      nombre: 'Ana',
      apellidos: 'García',
      codPais: 'ES',
      codMoneda: 'EUR',
    };

    const resultado = await authController.registrar(dto);

    expect(resultado).toEqual({
      email: 'test@ejemplo.com',
    });
    expect('idUser' in resultado).toBe(false);
    expect('passHash' in resultado).toBe(false);
    expect(firmarSpy).not.toHaveBeenCalled();
    expect(refreshSpy).not.toHaveBeenCalled();

    await vi.waitFor(() => {
      expect(enlacesServiceMock.crear).toHaveBeenCalledWith(usuarioDbMock.idUser, 'verificacion');
      expect(correoServiceMock.enviar).toHaveBeenCalledWith(
        expect.objectContaining({
          tipo: 'verificacion',
          paraCorreo: 'test@ejemplo.com',
          paraNombre: 'Ana',
          url: 'http://localhost:4200/verificar#secreto-simulado',
        }),
      );
    });
  });

  it('un fallo en el envío diferido se registra sin enlace ni correo y no impide el alta (RF-016, D-73, D-78)', async () => {
    vi.spyOn(authRepository, 'buscarPorEmail').mockResolvedValue(null);
    vi.spyOn(authRepository, 'crear').mockResolvedValue(usuarioDbMock);
    vi.spyOn(hashService, 'hashearPassword').mockResolvedValue('hash-resultado');
    correoServiceMock.enviar.mockRejectedValue(new Error('Fallo de red simulado'));
    const loggerSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);

    const dto: RegistroDto = {
      email: 'test@ejemplo.com',
      password: 'Password123!',
      nombre: 'Ana',
      codPais: 'ES',
      codMoneda: 'EUR',
    };

    const resultado = await authController.registrar(dto);
    expect(resultado).toEqual({ email: 'test@ejemplo.com' });

    await vi.waitFor(() => {
      expect(loggerSpy).toHaveBeenCalled();
    });
    const mensajeLog = String(loggerSpy.mock.calls[0]?.[0] ?? '');
    expect(mensajeLog).not.toContain('secreto-simulado');
    expect(mensajeLog).not.toContain('test@ejemplo.com');
    loggerSpy.mockRestore();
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
        expect(ex.codigo).toBe('VALIDACION');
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
        expect(ex.codigo).toBe('VALIDACION');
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

    it('campo codSexo enviado se rechaza como campo desconocido con 400', async () => {
      const cuerpoSexoInvalido = {
        email: 'nuevo@ejemplo.com',
        password: 'Password123!',
        nombre: 'Carlos',
        codSexo: 1,
        codPais: 'ES',
        codMoneda: 'EUR',
      };

      try {
        await pipe.transform(cuerpoSexoInvalido, metadata);
        expect.unreachable('Debería haber fallado por campo desconocido codSexo');
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(BadRequestException);
        const badReq = err as BadRequestException;
        expect(badReq.getStatus()).toBe(HttpStatus.BAD_REQUEST);
        const res = badReq.getResponse() as { message: string[] };
        expect(res.message).toEqual(
          expect.arrayContaining([expect.stringContaining("El campo 'codSexo' no está permitido")]),
        );
      }
    });
  });
});
