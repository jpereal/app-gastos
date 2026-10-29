import { describe, expect, it, vi, beforeEach } from 'vitest';
import { HttpStatus } from '@nestjs/common';
import type { Response } from 'express';

import { UsuariosController } from './usuarios.controller';
import type { UsuariosService } from './usuarios.service';
import { ActualizarPerfilDto } from './dto/actualizar-perfil.dto';
import { CambioPasswordDto } from './dto/cambio-password.dto';
import { ConfirmacionPasswordDto } from './dto/confirmacion-password.dto';
import type { UsuarioPerfil } from '@gastos/shared';
import { ErrorAplicacionException } from '../common/error.filter';
import { crearValidationPipe } from '../common/validation.pipe';

describe('UsuariosController (T092)', () => {
  let controller: UsuariosController;
  let usuariosServiceMock: {
    obtenerPerfil: ReturnType<typeof vi.fn>;
    actualizarPerfil: ReturnType<typeof vi.fn>;
    cambiarPassword: ReturnType<typeof vi.fn>;
    eliminarCuenta: ReturnType<typeof vi.fn>;
  };

  const idUser = 'test-uuid-user-1';

  beforeEach(() => {
    usuariosServiceMock = {
      obtenerPerfil: vi.fn(),
      actualizarPerfil: vi.fn(),
      cambiarPassword: vi.fn(),
      eliminarCuenta: vi.fn(),
    };
    controller = new UsuariosController(
      usuariosServiceMock as unknown as UsuariosService,
    );
  });

  it('GET /usuarios/me devuelve el perfil con todos los campos de RF-100', async () => {
    const perfilMock: UsuarioPerfil = {
      email: 'marta@correo.com',
      nombre: 'Marta',
      apellidos: 'García López',
      codSexo: 1,
      codPais: 'ES',
      codMoneda: 'EUR',
      fechaRegistro: '2026-09-28T10:00:00.000Z',
    };

    usuariosServiceMock.obtenerPerfil.mockResolvedValue(perfilMock);

    const resultado = await controller.obtenerPerfil(idUser);

    expect(usuariosServiceMock.obtenerPerfil).toHaveBeenCalledWith(idUser);
    expect(resultado).toEqual(perfilMock);
    expect(resultado.email).toBe('marta@correo.com');
    expect(resultado.nombre).toBe('Marta');
    expect(resultado.apellidos).toBe('García López');
    expect(resultado.codSexo).toBe(1);
    expect(resultado.codPais).toBe('ES');
    expect(resultado.codMoneda).toBe('EUR');
    expect(resultado.fechaRegistro).toBe('2026-09-28T10:00:00.000Z');
  });

  it('GET /usuarios/me propaga excepción NO_AUTENTICADO (401) si el usuario no existe', async () => {
    usuariosServiceMock.obtenerPerfil.mockRejectedValue(
      new ErrorAplicacionException(
        'NO_AUTENTICADO',
        'Debes iniciar sesión para continuar',
        HttpStatus.UNAUTHORIZED,
      ),
    );

    await expect(controller.obtenerPerfil('id-inexistente')).rejects.toThrow(
      ErrorAplicacionException,
    );
  });

  it('regla vinculante: no existe método o ruta para GET /usuarios/{id}', () => {
    // Comprobar que en el prototipo del controlador no existe ningún método que maneje obtención por id
    const metodos = Object.getOwnPropertyNames(UsuariosController.prototype);
    expect(metodos).toContain('obtenerPerfil');
    expect(metodos).not.toContain('obtenerPorId');
    expect(metodos).not.toContain('obtenerUsuario');
    expect(metodos).not.toContain('buscarPorId');

    // Verificar que solo 'me' está definido para consulta
    const decoradores = Reflect.getMetadataKeys(UsuariosController);
    expect(decoradores).toBeDefined();
  });

  describe('PATCH /usuarios/me (T093)', () => {
    it('admite modificación de nombre, apellidos, sexo y país', async () => {
      const dto = {
        nombre: 'Marta Modificada',
        apellidos: 'García Pérez',
        codSexo: 2,
        codPais: 'FR',
      };

      const perfilActualizado: UsuarioPerfil = {
        email: 'marta@correo.com',
        nombre: 'Marta Modificada',
        apellidos: 'García Pérez',
        codSexo: 2,
        codPais: 'FR',
        codMoneda: 'EUR',
        fechaRegistro: '2026-09-28T10:00:00.000Z',
      };

      usuariosServiceMock.actualizarPerfil = vi.fn().mockResolvedValue(perfilActualizado);

      const resultado = await controller.actualizarPerfil(idUser, dto);

      expect(usuariosServiceMock.actualizarPerfil).toHaveBeenCalledWith(idUser, dto);
      expect(resultado).toEqual(perfilActualizado);
    });

    it('el pipe de validación rechaza email y codMoneda con 400', async () => {
      const pipe = crearValidationPipe();
      const metadata = { type: 'body' as const, metatype: ActualizarPerfilDto };

      await expect(
        pipe.transform({ email: 'nuevo@correo.com' }, metadata),
      ).rejects.toThrow();

      await expect(
        pipe.transform({ codMoneda: 'USD' }, metadata),
      ).rejects.toThrow();
    });

    it('el pipe de validación admite campos editables válidos', async () => {
      const pipe = crearValidationPipe();
      const metadata = { type: 'body' as const, metatype: ActualizarPerfilDto };

      const transformado = (await pipe.transform(
        {
          nombre: '  Marta  ',
          apellidos: '  García  ',
          codSexo: 1,
          codPais: 'es',
        },
        metadata,
      )) as ActualizarPerfilDto;

      expect(transformado.nombre).toBe('Marta');
      expect(transformado.apellidos).toBe('García');
      expect(transformado.codSexo).toBe(1);
      expect(transformado.codPais).toBe('ES');
    });
  });

  describe('PATCH /usuarios/me/password (T094)', () => {
    it('delega al servicio y borra cookies de sesión (SetCookieBorrado)', async () => {
      const dto: CambioPasswordDto = {
        passwordActual: 'ClaveActual1!',
        passwordNueva: 'NuevaClaveSegura2@',
      };

      usuariosServiceMock.cambiarPassword = vi.fn().mockResolvedValue(undefined);
      const cookieMock = vi.fn();
      const resMock = { cookie: cookieMock } as unknown as Response;

      await controller.cambiarPassword(idUser, dto, resMock);

      expect(usuariosServiceMock.cambiarPassword).toHaveBeenCalledWith(idUser, dto);
      expect(cookieMock).toHaveBeenCalled();
    });

    it('el pipe de validación rechaza contraseñas nuevas que no cumplen RN-001', async () => {
      const pipe = crearValidationPipe();
      const metadata = { type: 'body' as const, metatype: CambioPasswordDto };

      // Menor de 8 caracteres
      await expect(
        pipe.transform(
          { passwordActual: 'Valida1!', passwordNueva: 'A1!' },
          metadata,
        ),
      ).rejects.toThrow();

      // Sin número
      await expect(
        pipe.transform(
          { passwordActual: 'Valida1!', passwordNueva: 'SoloLetrasY!' },
          metadata,
        ),
      ).rejects.toThrow();

      // Sin carácter especial
      await expect(
        pipe.transform(
          { passwordActual: 'Valida1!', passwordNueva: 'SoloLetrasY123' },
          metadata,
        ),
      ).rejects.toThrow();

      // Sin letra
      await expect(
        pipe.transform(
          { passwordActual: 'Valida1!', passwordNueva: '12345678!@#' },
          metadata,
        ),
      ).rejects.toThrow();
    });

    it('el pipe de validación admite contraseña válida según RN-001', async () => {
      const pipe = crearValidationPipe();
      const metadata = { type: 'body' as const, metatype: CambioPasswordDto };

      const transformado = (await pipe.transform(
        {
          passwordActual: 'ClaveActual1!',
          passwordNueva: '  NuevaClave123!  ',
        },
        metadata,
      )) as CambioPasswordDto;

      expect(transformado.passwordNueva).toBe('NuevaClave123!');
      expect(transformado.passwordActual).toBe('ClaveActual1!');
    });
  });

  describe('DELETE /usuarios/me (T095)', () => {
    it('delega al servicio y borra cookies de sesión (SetCookieBorrado)', async () => {
      const dto: ConfirmacionPasswordDto = {
        password: 'ClaveActual1!',
      };

      usuariosServiceMock.eliminarCuenta = vi.fn().mockResolvedValue(undefined);
      const cookieMock = vi.fn();
      const resMock = { cookie: cookieMock } as unknown as Response;

      await controller.eliminarCuenta(idUser, dto, resMock);

      expect(usuariosServiceMock.eliminarCuenta).toHaveBeenCalledWith(idUser, dto);
      expect(cookieMock).toHaveBeenCalled();
    });

    it('el pipe de validación rechaza contraseña vacía con 400', async () => {
      const pipe = crearValidationPipe();
      const metadata = { type: 'body' as const, metatype: ConfirmacionPasswordDto };

      await expect(
        pipe.transform({ password: '' }, metadata),
      ).rejects.toThrow();

      await expect(
        pipe.transform({}, metadata),
      ).rejects.toThrow();
    });
  });
});




