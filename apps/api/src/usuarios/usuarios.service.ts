import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { UsuarioPerfil } from '@gastos/shared';

import { UsuariosRepository } from './usuarios.repository';
import type { ActualizarPerfilDto } from './dto/actualizar-perfil.dto';
import type { CambioPasswordDto } from './dto/cambio-password.dto';
import type { ConfirmacionPasswordDto } from './dto/confirmacion-password.dto';
import { HashService } from '../auth/hash.service';
import { RefreshService } from '../auth/refresh.service';
import { PrismaService } from '../prisma/prisma.service';
import { ErrorAplicacionException } from '../common/error.filter';

/**
 * Servicio del dominio de usuarios (CONVENTIONS.md §3).
 * Contiene la lógica de negocio del perfil y cuenta de usuario.
 */
@Injectable()
export class UsuariosService {
  constructor(
    private readonly usuariosRepository: UsuariosRepository,
    private readonly hashService: HashService,
    private readonly refreshService: RefreshService,
    private readonly prisma: PrismaService,
  ) {}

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

  async actualizarPerfil(
    idUser: string,
    dto: ActualizarPerfilDto,
  ): Promise<UsuarioPerfil> {
    if (
      'email' in (dto as Record<string, unknown>) ||
      'codMoneda' in (dto as Record<string, unknown>)
    ) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'El correo electrónico y la moneda no son modificables',
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      const usuarioActualizado = await this.usuariosRepository.actualizar(
        idUser,
        dto,
      );

      return {
        email: usuarioActualizado.email,
        nombre: usuarioActualizado.nombre,
        apellidos: usuarioActualizado.apellidos,
        codSexo: usuarioActualizado.codSexo,
        codPais: usuarioActualizado.codPais,
        codMoneda: usuarioActualizado.codMoneda,
        fechaRegistro: usuarioActualizado.fechaRegistro.toISOString(),
      };
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new ErrorAplicacionException(
            'NO_AUTENTICADO',
            'Debes iniciar sesión para continuar',
            HttpStatus.UNAUTHORIZED,
          );
        }
        if (error.code === 'P2003') {
          const nombreCampo = String(
            (error.meta as Record<string, unknown> | undefined)?.[
              'field_name'
            ] ??
              error.message ??
              '',
          ).toLowerCase();

          let mensaje = 'El país o el sexo indicados no son válidos';
          if (nombreCampo.includes('sexo')) {
            mensaje = 'El sexo indicado no es válido';
          } else if (nombreCampo.includes('pais')) {
            mensaje = 'El país indicado no es válido';
          }

          throw new ErrorAplicacionException(
            'VALIDACION',
            mensaje,
            HttpStatus.BAD_REQUEST,
          );
        }
      }
      throw error;
    }
  }

  async cambiarPassword(
    idUser: string,
    dto: CambioPasswordDto,
  ): Promise<void> {
    const usuario = await this.usuariosRepository.buscarPorId(idUser);
    if (!usuario) {
      throw new ErrorAplicacionException(
        'NO_AUTENTICADO',
        'Debes iniciar sesión para continuar',
        HttpStatus.UNAUTHORIZED,
      );
    }

    const passActualValida = await this.hashService.verificarPassword(
      usuario.passHash,
      dto.passwordActual,
    );
    if (!passActualValida) {
      throw new ErrorAplicacionException(
        'PASSWORD_INCORRECTA',
        'La contraseña actual no es correcta',
        HttpStatus.UNAUTHORIZED,
      );
    }

    if (dto.passwordActual.trim() === dto.passwordNueva.trim()) {
      throw new ErrorAplicacionException(
        'PASSWORD_REPETIDA',
        'La nueva contraseña debe ser distinta de la actual',
        HttpStatus.BAD_REQUEST,
      );
    }

    const esMismaPassword = await this.hashService.verificarPassword(
      usuario.passHash,
      dto.passwordNueva,
    );
    if (esMismaPassword) {
      throw new ErrorAplicacionException(
        'PASSWORD_REPETIDA',
        'La nueva contraseña debe ser distinta de la actual',
        HttpStatus.BAD_REQUEST,
      );
    }

    const nuevoPassHash = await this.hashService.hashearPassword(
      dto.passwordNueva,
    );

    await this.prisma.$transaction(async (tx) => {
      await this.usuariosRepository.actualizarPassword(idUser, nuevoPassHash, tx);
      await this.refreshService.revocarTodosDeUsuario(idUser, tx);
    });
  }

  async eliminarCuenta(
    idUser: string,
    dto: ConfirmacionPasswordDto,
  ): Promise<void> {
    const usuario = await this.usuariosRepository.buscarPorId(idUser);
    if (!usuario) {
      throw new ErrorAplicacionException(
        'NO_AUTENTICADO',
        'Debes iniciar sesión para continuar',
        HttpStatus.UNAUTHORIZED,
      );
    }

    const passValida = await this.hashService.verificarPassword(
      usuario.passHash,
      dto.password,
    );
    if (!passValida) {
      throw new ErrorAplicacionException(
        'PASSWORD_INCORRECTA',
        'La contraseña no es correcta',
        HttpStatus.UNAUTHORIZED,
      );
    }

    await this.usuariosRepository.eliminarCuenta(idUser);
  }
}



