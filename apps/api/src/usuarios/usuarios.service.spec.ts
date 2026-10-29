import { describe, expect, it, vi, beforeEach } from 'vitest';
import { HttpStatus } from '@nestjs/common';

import { UsuariosService } from './usuarios.service';
import type { UsuariosRepository } from './usuarios.repository';
import type { HashService } from '../auth/hash.service';
import type { RefreshService } from '../auth/refresh.service';
import type { PrismaService } from '../prisma/prisma.service';
import { ErrorAplicacionException } from '../common/error.filter';

describe('UsuariosService', () => {
  let service: UsuariosService;
  let repositoryMock: {
    buscarPorId: ReturnType<typeof vi.fn>;
    actualizar: ReturnType<typeof vi.fn>;
    actualizarPassword: ReturnType<typeof vi.fn>;
    eliminarCuenta: ReturnType<typeof vi.fn>;
  };
  let hashServiceMock: {
    hashearPassword: ReturnType<typeof vi.fn>;
    verificarPassword: ReturnType<typeof vi.fn>;
  };
  let refreshServiceMock: {
    revocarTodosDeUsuario: ReturnType<typeof vi.fn>;
  };
  let prismaMock: {
    $transaction: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    repositoryMock = {
      buscarPorId: vi.fn(),
      actualizar: vi.fn(),
      actualizarPassword: vi.fn(),
      eliminarCuenta: vi.fn(),
    };
    hashServiceMock = {
      hashearPassword: vi.fn(),
      verificarPassword: vi.fn(),
    };
    refreshServiceMock = {
      revocarTodosDeUsuario: vi.fn(),
    };
    prismaMock = {
      $transaction: vi.fn(async (cb: (tx: unknown) => Promise<unknown>) => cb('mock-tx')),
    };
    service = new UsuariosService(
      repositoryMock as unknown as UsuariosRepository,
      hashServiceMock as unknown as HashService,
      refreshServiceMock as unknown as RefreshService,
      prismaMock as unknown as PrismaService,
    );
  });

  it('obtenerPerfil devuelve el UsuarioPerfil formateado según RF-100', async () => {
    const fecha = new Date('2026-09-28T10:00:00.000Z');
    repositoryMock.buscarPorId.mockResolvedValue({
      idUser: 'u1',
      email: 'marta@correo.com',
      passHash: 'hash-secreto',
      nombre: 'Marta',
      apellidos: 'García López',
      codSexo: 1,
      codPais: 'ES',
      codMoneda: 'EUR',
      fechaRegistro: fecha,
      updatedAt: fecha,
    });

    const perfil = await service.obtenerPerfil('u1');

    expect(perfil).toEqual({
      email: 'marta@correo.com',
      nombre: 'Marta',
      apellidos: 'García López',
      codSexo: 1,
      codPais: 'ES',
      codMoneda: 'EUR',
      fechaRegistro: '2026-09-28T10:00:00.000Z',
    });
    // Principio IV / D-01: El hash y el idUser no deben exponerse en UsuarioPerfil
    expect((perfil as unknown as Record<string, unknown>).passHash).toBeUndefined();
    expect((perfil as unknown as Record<string, unknown>).idUser).toBeUndefined();
  });

  it('obtenerPerfil lanza 401 NO_AUTENTICADO si el usuario no existe', async () => {
    repositoryMock.buscarPorId.mockResolvedValue(null);

    await expect(service.obtenerPerfil('inexistente')).rejects.toThrowError(
      ErrorAplicacionException,
    );

    try {
      await service.obtenerPerfil('inexistente');
    } catch (e) {
      const err = e as ErrorAplicacionException;
      expect(err.codigo).toBe('NO_AUTENTICADO');
      expect(err.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
    }
  });

  describe('actualizarPerfil (T093)', () => {
    it('actualiza nombre, apellidos, codSexo y codPais correctamente', async () => {
      const fecha = new Date('2026-09-28T10:00:00.000Z');
      (repositoryMock as Record<string, unknown>).actualizar = vi
        .fn()
        .mockResolvedValue({
          idUser: 'u1',
          email: 'marta@correo.com',
          passHash: 'hash-secreto',
          nombre: 'Marta Modificada',
          apellidos: 'García Pérez',
          codSexo: 2,
          codPais: 'FR',
          codMoneda: 'EUR',
          fechaRegistro: fecha,
          updatedAt: new Date(),
        });

      const perfil = await service.actualizarPerfil('u1', {
        nombre: 'Marta Modificada',
        apellidos: 'García Pérez',
        codSexo: 2,
        codPais: 'FR',
      });

      expect(perfil).toEqual({
        email: 'marta@correo.com',
        nombre: 'Marta Modificada',
        apellidos: 'García Pérez',
        codSexo: 2,
        codPais: 'FR',
        codMoneda: 'EUR',
        fechaRegistro: '2026-09-28T10:00:00.000Z',
      });
    });

    it('rechaza con 400 VALIDACION si el DTO contiene email', async () => {
      await expect(
        service.actualizarPerfil('u1', {
          nombre: 'Marta',
          email: 'otro@correo.com',
        } as unknown as { nombre: string }),
      ).rejects.toThrowError(ErrorAplicacionException);

      try {
        await service.actualizarPerfil('u1', {
          email: 'otro@correo.com',
        } as unknown as { nombre: string });
      } catch (e) {
        const err = e as ErrorAplicacionException;
        expect(err.codigo).toBe('VALIDACION');
        expect(err.getStatus()).toBe(HttpStatus.BAD_REQUEST);
      }
    });

    it('rechaza con 400 VALIDACION si el DTO contiene codMoneda', async () => {
      await expect(
        service.actualizarPerfil('u1', {
          codMoneda: 'USD',
        } as unknown as { nombre: string }),
      ).rejects.toThrowError(ErrorAplicacionException);

      try {
        await service.actualizarPerfil('u1', {
          codMoneda: 'USD',
        } as unknown as { nombre: string });
      } catch (e) {
        const err = e as ErrorAplicacionException;
        expect(err.codigo).toBe('VALIDACION');
        expect(err.getStatus()).toBe(HttpStatus.BAD_REQUEST);
      }
    });
  });

  describe('cambiarPassword (T094)', () => {
    it('verifica contraseña actual y lanza PASSWORD_INCORRECTA (401) si es incorrecta', async () => {
      repositoryMock.buscarPorId.mockResolvedValue({
        idUser: 'u1',
        passHash: 'hash-actual',
      });
      hashServiceMock.verificarPassword.mockResolvedValue(false);

      await expect(
        service.cambiarPassword('u1', {
          passwordActual: 'ClaveErronea1!',
          passwordNueva: 'NuevaClaveValida1!',
        }),
      ).rejects.toThrowError(ErrorAplicacionException);

      try {
        await service.cambiarPassword('u1', {
          passwordActual: 'ClaveErronea1!',
          passwordNueva: 'NuevaClaveValida1!',
        });
      } catch (e) {
        const err = e as ErrorAplicacionException;
        expect(err.codigo).toBe('PASSWORD_INCORRECTA');
        expect(err.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      }
    });

    it('lanza PASSWORD_REPETIDA (400) si la nueva contraseña es idéntica a la actual', async () => {
      repositoryMock.buscarPorId.mockResolvedValue({
        idUser: 'u1',
        passHash: 'hash-actual',
      });
      hashServiceMock.verificarPassword.mockImplementation(
        async (_h: string, pass: string) => pass === 'MismaClave1!',
      );

      await expect(
        service.cambiarPassword('u1', {
          passwordActual: 'MismaClave1!',
          passwordNueva: 'MismaClave1!',
        }),
      ).rejects.toThrowError(ErrorAplicacionException);

      try {
        await service.cambiarPassword('u1', {
          passwordActual: 'MismaClave1!',
          passwordNueva: 'MismaClave1!',
        });
      } catch (e) {
        const err = e as ErrorAplicacionException;
        expect(err.codigo).toBe('PASSWORD_REPETIDA');
        expect(err.getStatus()).toBe(HttpStatus.BAD_REQUEST);
      }
    });

    it('actualiza la contraseña hasheada y revoca todas las sesiones del usuario', async () => {
      repositoryMock.buscarPorId.mockResolvedValue({
        idUser: 'u1',
        passHash: 'hash-actual',
      });
      hashServiceMock.verificarPassword.mockImplementation(
        async (_h: string, pass: string) => pass === 'ClaveActual1!',
      );
      hashServiceMock.hashearPassword.mockResolvedValue('nuevo-hash-argon2');

      await service.cambiarPassword('u1', {
        passwordActual: 'ClaveActual1!',
        passwordNueva: 'NuevaClaveSuperSegura1!',
      });

      expect(hashServiceMock.hashearPassword).toHaveBeenCalledWith(
        'NuevaClaveSuperSegura1!',
      );
      expect(repositoryMock.actualizarPassword).toHaveBeenCalledWith(
        'u1',
        'nuevo-hash-argon2',
        'mock-tx',
      );
      expect(refreshServiceMock.revocarTodosDeUsuario).toHaveBeenCalledWith(
        'u1',
        'mock-tx',
      );
    });

    it('propaga el error si revocarTodosDeUsuario falla dentro de la transacción (EM-037)', async () => {
      repositoryMock.buscarPorId.mockResolvedValue({
        idUser: 'u1',
        passHash: 'hash-actual',
      });
      hashServiceMock.verificarPassword.mockImplementation(
        async (_h: string, pass: string) => pass === 'ClaveActual1!',
      );
      hashServiceMock.hashearPassword.mockResolvedValue('nuevo-hash-argon2');
      refreshServiceMock.revocarTodosDeUsuario.mockRejectedValue(new Error('Fallo de revocación'));

      await expect(
        service.cambiarPassword('u1', {
          passwordActual: 'ClaveActual1!',
          passwordNueva: 'NuevaClaveSuperSegura1!',
        }),
      ).rejects.toThrow('Fallo de revocación');
    });
  });

  describe('eliminarCuenta (T095)', () => {
    it('verifica contraseña y lanza PASSWORD_INCORRECTA (401) si es errónea', async () => {
      repositoryMock.buscarPorId.mockResolvedValue({
        idUser: 'u1',
        passHash: 'hash-actual',
      });
      hashServiceMock.verificarPassword.mockResolvedValue(false);

      await expect(
        service.eliminarCuenta('u1', { password: 'ClaveIncorrecta' }),
      ).rejects.toThrowError(ErrorAplicacionException);

      try {
        await service.eliminarCuenta('u1', { password: 'ClaveIncorrecta' });
      } catch (e) {
        const err = e as ErrorAplicacionException;
        expect(err.codigo).toBe('PASSWORD_INCORRECTA');
        expect(err.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      }
    });

    it('con contraseña correcta ejecuta el borrado en cascada en una sola sentencia', async () => {
      repositoryMock.buscarPorId.mockResolvedValue({
        idUser: 'u1',
        passHash: 'hash-actual',
      });
      hashServiceMock.verificarPassword.mockResolvedValue(true);

      await service.eliminarCuenta('u1', { password: 'ClaveCorrecta1!' });

      expect(repositoryMock.eliminarCuenta).toHaveBeenCalledWith('u1');
    });
  });
});



