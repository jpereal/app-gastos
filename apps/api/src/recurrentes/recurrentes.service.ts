import { HttpStatus, Injectable } from '@nestjs/common';
import type { Recurrente } from '@gastos/shared';
import { CatalogosRepository } from '../catalogos/catalogos.repository';
import { ErrorAplicacionException } from '../common/error.filter';
import {
  redondearImporte,
  esImporteEstrictamentePositivo,
  superaImporteMaximo,
} from '../movimientos/movimientos.service';
import { RecurrentesRepository } from './recurrentes.repository';
import type { CrearRecurrenteDto } from './dto/crear-recurrente.dto';

/**
 * Servicio del dominio de recurrentes (RF-209 a RF-217, RN-030).
 */
@Injectable()
export class RecurrentesService {
  constructor(
    private readonly recurrentesRepository: RecurrentesRepository,
    private readonly catalogosRepository: CatalogosRepository,
  ) {}

  /**
   * Obtiene la lista de recurrentes vivos (activos o pausados) de la persona (RF-210, RF-216).
   */
  async listar(idUser: string): Promise<Recurrente[]> {
    return this.recurrentesRepository.listar(idUser);
  }

  /**
   * Crea un recurrente validando importe, categoría, fechas y límite (RF-209, RF-211, RN-030).
   * No genera ningún movimiento (RF-211).
   */
  async crear(idUser: string, dto: CrearRecurrenteDto): Promise<Recurrente> {
    // Redondeo a 2 decimales y comprobación de importe positivo tras el redondeo (RF-074, RN-012)
    const importeRedondeado = redondearImporte(dto.valueRecurrente);
    if (!esImporteEstrictamentePositivo(importeRedondeado) || superaImporteMaximo(importeRedondeado)) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'El importe debe ser estrictamente mayor que cero',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validación de coherencia de fechas (RF-209, openapi.yaml)
    if (dto.fechaFin && dto.fechaFin < dto.fechaInicio) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'La fecha de fin no puede ser anterior a la fecha de inicio',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validación de categoría: del mismo tipo, propia o del sistema, y activa (RF-209)
    const categoria = await this.catalogosRepository.buscarCategoria(dto.codCategoria, idUser);
    if (!categoria || categoria.tipoMovimiento !== dto.tipoMovimiento) {
      throw new ErrorAplicacionException(
        'CATEGORIA_NO_VALIDA',
        'La categoría elegida no es válida',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!categoria.activo) {
      throw new ErrorAplicacionException(
        'CATEGORIA_DESACTIVADA',
        'La categoría está desactivada. Elige otra o reactívala en «Mis categorías»',
        HttpStatus.CONFLICT,
      );
    }

    return this.recurrentesRepository.crearConBloqueo(idUser, {
      tipoMovimiento: dto.tipoMovimiento,
      dscRecurrente: dto.dscRecurrente,
      valueRecurrente: importeRedondeado,
      codCategoria: dto.codCategoria,
      periodicidad: dto.periodicidad,
      fechaInicio: dto.fechaInicio,
      fechaFin: dto.fechaFin ?? null,
    });
  }
}
