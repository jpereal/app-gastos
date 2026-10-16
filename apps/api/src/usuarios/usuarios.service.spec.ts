import { describe, expect, it, vi, beforeEach } from 'vitest';
import { HttpStatus } from '@nestjs/common';

import { UsuariosService } from './usuarios.service';
import type { UsuariosRepository } from './usuarios.repository';
import { ErrorAplicacionException } from '../common/error.filter';

describe('UsuariosService (T092)', () => {
  let service: UsuariosService;
  let repositoryMock: {
    buscarPorId: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    repositoryMock = {
      buscarPorId: vi.fn(),
    };
    service = new UsuariosService(
      repositoryMock as unknown as UsuariosRepository,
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
    expect((perfil as Record<string, unknown>).passHash).toBeUndefined();
    expect((perfil as Record<string, unknown>).idUser).toBeUndefined();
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
});

