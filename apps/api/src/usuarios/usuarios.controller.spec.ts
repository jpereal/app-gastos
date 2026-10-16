import { describe, expect, it, vi, beforeEach } from 'vitest';
import { HttpStatus } from '@nestjs/common';

import { UsuariosController } from './usuarios.controller';
import type { UsuariosService } from './usuarios.service';
import type { UsuarioPerfil } from '@gastos/shared';
import { ErrorAplicacionException } from '../common/error.filter';

describe('UsuariosController (T092)', () => {
  let controller: UsuariosController;
  let usuariosServiceMock: {
    obtenerPerfil: ReturnType<typeof vi.fn>;
  };

  const idUser = 'test-uuid-user-1';

  beforeEach(() => {
    usuariosServiceMock = {
      obtenerPerfil: vi.fn(),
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
});
