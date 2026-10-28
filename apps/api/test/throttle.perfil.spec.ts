import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ExecutionContext, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';
import { defer, lastValueFrom } from 'rxjs';

import {
  ThrottleService,
  ThrottlePerfilGuard,
  ThrottlePerfilInterceptor,
  claveThrottlePerfil,
  LIMITE_INTENTOS_FALLIDOS,
  ThrottleGuard,
} from '../src/auth/throttle';
import type { PeticionAutenticada } from '../src/auth/sesion.guard';
import { ErrorAplicacionException } from '../src/common/error.filter';
import { UsuariosController } from '../src/usuarios/usuarios.controller';
import { UsuariosService } from '../src/usuarios/usuarios.service';
import type { CambioPasswordDto } from '../src/usuarios/dto/cambio-password.dto';
import type { ConfirmacionPasswordDto } from '../src/usuarios/dto/confirmacion-password.dto';

describe('T094 · Limitación de intentos en perfil (RN-002, EM-029)', () => {
  let throttleService: ThrottleService;
  let throttlePerfilGuard: ThrottlePerfilGuard;
  let throttlePerfilInterceptor: ThrottlePerfilInterceptor;

  const subUsuarioA = 'usr-uuid-a-1111';
  const subUsuarioB = 'usr-uuid-b-2222';

  const crearContextoHttpPerfil = (
    sub?: string,
    ip = '192.168.1.50',
  ): ExecutionContext => {
    const req = {
      ip,
      headers: {},
      socket: { remoteAddress: ip },
      user: sub !== undefined ? { sub } : undefined,
    } as unknown as PeticionAutenticada;

    const res = {
      cookie: vi.fn(),
      clearCookie: vi.fn(),
    } as unknown as Response;

    return {
      switchToHttp: () => ({
        getRequest: () => req,
        getResponse: () => res,
      }),
    } as unknown as ExecutionContext;
  };

  beforeEach(() => {
    throttleService = new ThrottleService();
    throttlePerfilGuard = new ThrottlePerfilGuard(throttleService);
    throttlePerfilInterceptor = new ThrottlePerfilInterceptor(throttleService);
  });

  afterEach(() => {
    throttleService?.onModuleDestroy();
  });

  it('claveThrottlePerfil genera el prefijo esperado usuario:<sub>', () => {
    expect(claveThrottlePerfil(subUsuarioA)).toBe(`usuario:${subUsuarioA}`);
  });

  it('permite peticiones si sub no está presente en la petición (comportamiento defensivo)', () => {
    const ctx = crearContextoHttpPerfil(undefined);
    expect(throttlePerfilGuard.canActivate(ctx)).toBe(true);
  });

  it('bloquea con 429 tras 5 fallos registrados para usuario:<sub> (RN-002)', () => {
    const ctxA = crearContextoHttpPerfil(subUsuarioA);

    for (let i = 0; i < LIMITE_INTENTOS_FALLIDOS; i++) {
      expect(throttlePerfilGuard.canActivate(ctxA)).toBe(true);
      throttleService.registrarFallo(claveThrottlePerfil(subUsuarioA));
    }

    expect(() => throttlePerfilGuard.canActivate(ctxA)).toThrow(ErrorAplicacionException);
    try {
      throttlePerfilGuard.canActivate(ctxA);
    } catch (err) {
      const ex = err as ErrorAplicacionException;
      expect(ex.getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
      expect(ex.codigo).toBe('DEMASIADOS_INTENTOS');
      const body = ex.getResponse() as { codigo: string; mensaje: string };
      expect(body.mensaje).toBe('Demasiados intentos. Inténtalo de nuevo en unos minutos');
    }
  });

  it('el bloqueo de una cuenta no afecta a otra cuenta distinta', () => {
    const ctxA = crearContextoHttpPerfil(subUsuarioA);
    const ctxB = crearContextoHttpPerfil(subUsuarioB);

    // Registramos 5 fallos en cuenta A
    for (let i = 0; i < LIMITE_INTENTOS_FALLIDOS; i++) {
      throttleService.registrarFallo(claveThrottlePerfil(subUsuarioA));
    }

    // Cuenta A bloqueada
    expect(() => throttlePerfilGuard.canActivate(ctxA)).toThrow(ErrorAplicacionException);

    // Cuenta B sigue permitida
    expect(throttlePerfilGuard.canActivate(ctxB)).toBe(true);
  });

  it('el bloqueo de una cuenta en el perfil no afecta al login desde la misma IP (claves independientes)', () => {
    const ipCompartida = '192.168.1.50';
    const ctxPerfilA = crearContextoHttpPerfil(subUsuarioA, ipCompartida);

    // Registramos 5 fallos de perfil en la cuenta A
    for (let i = 0; i < LIMITE_INTENTOS_FALLIDOS; i++) {
      throttleService.registrarFallo(claveThrottlePerfil(subUsuarioA));
    }

    // Perfil de A está bloqueado
    expect(() => throttlePerfilGuard.canActivate(ctxPerfilA)).toThrow(ErrorAplicacionException);

    // ThrottleGuard de login sobre la misma IP sigue permitiendo el acceso
    const throttleLoginGuard = new ThrottleGuard(throttleService);
    const reqLogin = {
      ip: ipCompartida,
      headers: {},
      socket: { remoteAddress: ipCompartida },
    } as unknown as PeticionAutenticada;
    const ctxLogin = {
      switchToHttp: () => ({
        getRequest: () => reqLogin,
        getResponse: () => ({}) as Response,
      }),
    } as unknown as ExecutionContext;

    expect(throttleLoginGuard.canActivate(ctxLogin)).toBe(true);
  });

  describe('Flujo de controlador con Guard e Interceptor en PATCH /usuarios/me/password', () => {
    it('5 intentos con contraseña incorrecta devuelven 401; el sexto devuelve 429 sin llamar al servicio', async () => {
      const usuariosServiceMock = {
        cambiarPassword: vi.fn(),
      } as unknown as UsuariosService;

      const controller = new UsuariosController(usuariosServiceMock);
      const dto: CambioPasswordDto = {
        passwordActual: 'ClaveMala1!',
        passwordNueva: 'ClaveNueva123!',
      };
      const resMock = {
        cookie: vi.fn(),
        clearCookie: vi.fn(),
      } as unknown as Response;

      const ejecutarPeticion = async () => {
        const ctx = crearContextoHttpPerfil(subUsuarioA);
        throttlePerfilGuard.canActivate(ctx);
        return lastValueFrom(
          throttlePerfilInterceptor.intercept(ctx, {
            handle: () => defer(() => controller.cambiarPassword(subUsuarioA, dto, resMock)),
          }),
        );
      };

      // Simular que el servicio lanza PASSWORD_INCORRECTA (401)
      vi.mocked(usuariosServiceMock.cambiarPassword).mockRejectedValue(
        new ErrorAplicacionException(
          'PASSWORD_INCORRECTA',
          'La contraseña no es correcta',
          HttpStatus.UNAUTHORIZED,
        ),
      );

      // Ejecutar 5 intentos fallidos
      for (let i = 0; i < LIMITE_INTENTOS_FALLIDOS; i++) {
        await expect(ejecutarPeticion()).rejects.toThrow(ErrorAplicacionException);
      }
      expect(usuariosServiceMock.cambiarPassword).toHaveBeenCalledTimes(5);

      // El 6.º intento: el guard lanza 429 antes de invocar el handler
      await expect(ejecutarPeticion()).rejects.toMatchObject({
        codigo: 'DEMASIADOS_INTENTOS',
      });
      // El servicio NO se vuelve a llamar (se queda en 5 llamadas)
      expect(usuariosServiceMock.cambiarPassword).toHaveBeenCalledTimes(5);
    });
  });

  describe('Flujo de controlador con Guard e Interceptor en DELETE /usuarios/me', () => {
    it('5 intentos con contraseña incorrecta devuelven 401; el sexto devuelve 429 sin llamar al servicio', async () => {
      const usuariosServiceMock = {
        eliminarCuenta: vi.fn(),
      } as unknown as UsuariosService;

      const controller = new UsuariosController(usuariosServiceMock);
      const dto: ConfirmacionPasswordDto = {
        password: 'ClaveMala1!',
      };
      const resMock = {
        cookie: vi.fn(),
        clearCookie: vi.fn(),
      } as unknown as Response;

      const ejecutarPeticion = async () => {
        const ctx = crearContextoHttpPerfil(subUsuarioA);
        throttlePerfilGuard.canActivate(ctx);
        return lastValueFrom(
          throttlePerfilInterceptor.intercept(ctx, {
            handle: () => defer(() => controller.eliminarCuenta(subUsuarioA, dto, resMock)),
          }),
        );
      };

      // Simular que el servicio lanza PASSWORD_INCORRECTA (401)
      vi.mocked(usuariosServiceMock.eliminarCuenta).mockRejectedValue(
        new ErrorAplicacionException(
          'PASSWORD_INCORRECTA',
          'La contraseña no es correcta',
          HttpStatus.UNAUTHORIZED,
        ),
      );

      // Ejecutar 5 intentos fallidos
      for (let i = 0; i < LIMITE_INTENTOS_FALLIDOS; i++) {
        await expect(ejecutarPeticion()).rejects.toThrow(ErrorAplicacionException);
      }
      expect(usuariosServiceMock.eliminarCuenta).toHaveBeenCalledTimes(5);

      // El 6.º intento: el guard lanza 429
      await expect(ejecutarPeticion()).rejects.toMatchObject({
        codigo: 'DEMASIADOS_INTENTOS',
      });
      // El servicio no se vuelve a llamar
      expect(usuariosServiceMock.eliminarCuenta).toHaveBeenCalledTimes(5);
    });

    it('un error distinto de PASSWORD_INCORRECTA (ej. VALIDACION) no computa como fallo en el interceptor', async () => {
      const ctx = crearContextoHttpPerfil(subUsuarioA);

      await expect(
        lastValueFrom(
          throttlePerfilInterceptor.intercept(ctx, {
            handle: () =>
              defer(() => {
                throw new ErrorAplicacionException(
                  'VALIDACION',
                  'Datos inválidos',
                  HttpStatus.BAD_REQUEST,
                );
              }),
          }),
        ),
      ).rejects.toThrow(ErrorAplicacionException);

      // No se ha registrado fallo para usuario:<sub>
      expect(throttleService.estaBloqueado(claveThrottlePerfil(subUsuarioA))).toBe(false);
    });
  });
});
