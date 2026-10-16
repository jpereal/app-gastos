import { HttpStatus, Injectable } from '@nestjs/common';
import type { UsuarioPerfil } from '@gastos/shared';

import { UsuariosRepository } from './usuarios.repository';
import { ErrorAplicacionException } from '../common/error.filter';

/**
 * Servicio del dominio de usuarios (CONVENTIONS.md §3).
 * Contiene la lógica de negocio del perfil y cuenta de usuario.
 */
@Injectable()
export class UsuariosService {
  constructor(private readonly usuariosRepository: UsuariosRepository) {}

  async obtenerPerfil(idUser: string): Promise<UsuarioPerfil> {
    const usuario = await this.usuariosRepository.buscarPorId(idUser);
    if (!usuario) {
      throw new ErrorAplicacionException(
        'NO_AUTENTICADO',
        'Debes iniciar sesión para continuar',
        HttpStatus.UNAUTHORIZED,
      );
    }

    return {
      email: usuario.email,
      nombre: usuario.nombre,
      apellidos: usuario.apellidos,
      codSexo: usuario.codSexo,
      codPais: usuario.codPais,
      codMoneda: usuario.codMoneda,
      fechaRegistro: usuario.fechaRegistro.toISOString(),
    };
  }
}
