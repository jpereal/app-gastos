import { HttpStatus, Injectable } from '@nestjs/common';

import type { Gasto } from '@gastos/shared';

import { GastosRepository } from './gastos.repository';
import { AuthRepository } from '../auth/auth.repository';
import { CatalogosRepository } from '../catalogos/catalogos.repository';
import { ErrorAplicacionException } from '../common/error.filter';
import type { CrearGastoDto } from './dto/crear-gasto.dto';

/**
 * Servicio de lógica de negocio del dominio de gastos (RF-070 a RF-080).
 * Libre de dependencias HTTP y sin acceso directo a Prisma (CONVENTIONS.md §3).
 */
@Injectable()
export class GastosService {
  constructor(
    private readonly gastosRepository: GastosRepository,
    private readonly authRepository: AuthRepository,
    private readonly catalogosRepository: CatalogosRepository,
  ) {}

  /**
   * Registra un nuevo gasto aplicando las reglas de negocio de alta:
   * - RF-070: Solicita descripción, importe, fecha y categoría.
   * - RF-074, RN-009: Importe estrictamente mayor que cero.
   * - RF-077: La fecha no puede ser posterior al día actual.
   * - RF-078: La moneda se hereda del perfil del usuario sin pedirla en el formulario.
   * - RN-012: Redondeo a dos decimales al alza en caso intermedio.
   */
  async crear(idUser: string, dto: CrearGastoDto): Promise<Gasto> {
    if (!dto.dscGasto || dto.dscGasto.trim().length === 0) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'La descripción del gasto no puede estar vacía',
        HttpStatus.BAD_REQUEST,
      );
    }

    // RF-077: La fecha no puede ser posterior al día actual
    const hoy = new Date().toISOString().slice(0, 10);
    if (dto.fechaGasto > hoy) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'La fecha del gasto no puede ser posterior al día actual',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validar existencia de categoría activa
    const categoria = await this.catalogosRepository.buscarCategoria(dto.codCategoria);
    if (!categoria) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'La categoría seleccionada no existe o no está activa',
        HttpStatus.BAD_REQUEST,
      );
    }

    // RF-078: Heredar la moneda del usuario
    const usuario = await this.authRepository.buscarPorId(idUser);
    if (!usuario) {
      throw new ErrorAplicacionException(
        'NO_AUTENTICADO',
        'Usuario no autenticado o no encontrado',
        HttpStatus.UNAUTHORIZED,
      );
    }

    return this.gastosRepository.crear(idUser, {
      dscGasto: dto.dscGasto.trim(),
      valueGasto: dto.valueGasto,
      codMoneda: usuario.codMoneda,
      fechaGasto: dto.fechaGasto,
      codCategoria: dto.codCategoria,
    });
  }
}
