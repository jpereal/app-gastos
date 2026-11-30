import { HttpStatus, Injectable } from '@nestjs/common';
import type { Recurrente } from '@gastos/shared';
import { CatalogosRepository } from '../catalogos/catalogos.repository';
import { ErrorAplicacionException, MENSAJE_RECURSO_INEXISTENTE } from '../common/error.filter';
import {
  redondearImporte,
  esImporteEstrictamentePositivo,
  superaImporteMaximo,
} from '../movimientos/movimientos.service';
import { RecurrentesRepository } from './recurrentes.repository';
import type { CrearRecurrenteDto } from './dto/crear-recurrente.dto';
import type { ActualizarRecurrenteDto } from './dto/actualizar-recurrente.dto';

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

  /**
   * Edita, pausa o reanuda un recurrente existente (RF-212, RF-213).
   * Admite envío parcial. Si no hay cambios reales, no escribe en base de datos.
   */
  async actualizar(
    idUser: string,
    codPublico: string,
    dto: ActualizarRecurrenteDto,
  ): Promise<Recurrente> {
    // RF-212: El tipo de movimiento no se puede modificar
    if (dto.tipoMovimiento !== undefined) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'El tipo de movimiento no se puede modificar',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!dto || Object.keys(dto).length === 0) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'Debe indicar al menos un campo para actualizar',
        HttpStatus.BAD_REQUEST,
      );
    }

    const recurrenteActual = await this.recurrentesRepository.buscarPorCodPublico(idUser, codPublico);
    if (!recurrenteActual) {
      throw new ErrorAplicacionException(
        'NO_ENCONTRADO',
        MENSAJE_RECURSO_INEXISTENTE,
        HttpStatus.NOT_FOUND,
      );
    }

    if (dto.dscRecurrente !== undefined) {
      const trim = dto.dscRecurrente.trim();
      if (trim.length === 0) {
        throw new ErrorAplicacionException(
          'VALIDACION',
          'La descripción del recurrente no puede estar vacía',
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    let importeRedondeado: string | undefined;
    if (dto.valueRecurrente !== undefined) {
      importeRedondeado = redondearImporte(dto.valueRecurrente);
      if (!esImporteEstrictamentePositivo(importeRedondeado) || superaImporteMaximo(importeRedondeado)) {
        throw new ErrorAplicacionException(
          'VALIDACION',
          'El importe debe ser estrictamente mayor que cero',
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    // Coherencia de fechas resultantes (RF-212)
    const fechaInicioFinal = dto.fechaInicio ?? recurrenteActual.fechaInicio;
    const fechaFinFinal = dto.fechaFin !== undefined ? dto.fechaFin : recurrenteActual.fechaFin;
    if (fechaFinFinal !== null && fechaFinFinal < fechaInicioFinal) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'La fecha de fin no puede ser anterior a la fecha de inicio',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validación de categoría si se envía
    if (dto.codCategoria !== undefined) {
      const categoria = await this.catalogosRepository.buscarCategoria(dto.codCategoria, idUser);
      if (!categoria || categoria.tipoMovimiento !== recurrenteActual.tipoMovimiento) {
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
    }

    // Comprobación de reanudación y categoría desactivada (RF-213)
    const reanudando = dto.enPausa === false && recurrenteActual.enPausa;
    const pausando = dto.enPausa === true && !recurrenteActual.enPausa;

    if (reanudando && dto.codCategoria === undefined && !recurrenteActual.categoria.activa) {
      throw new ErrorAplicacionException(
        'CATEGORIA_DESACTIVADA',
        'La categoría del recurrente está desactivada. Elige otra categoría activa para reanudarlo',
        HttpStatus.CONFLICT,
      );
    }

    // Detección de cambios reales respecto a los valores almacenados (openapi.yaml)
    const hayCambioDsc =
      dto.dscRecurrente !== undefined && dto.dscRecurrente.trim() !== recurrenteActual.dscRecurrente;
    const hayCambioImporte =
      importeRedondeado !== undefined && importeRedondeado !== recurrenteActual.valueRecurrente;
    const hayCambioCat =
      dto.codCategoria !== undefined && dto.codCategoria !== recurrenteActual.codCategoria;
    const hayCambioPer =
      dto.periodicidad !== undefined && dto.periodicidad !== recurrenteActual.periodicidad;
    const hayCambioFInicio =
      dto.fechaInicio !== undefined && dto.fechaInicio !== recurrenteActual.fechaInicio;
    const hayCambioFFin =
      dto.fechaFin !== undefined && dto.fechaFin !== recurrenteActual.fechaFin;
    const hayCambioPausa =
      dto.enPausa !== undefined && dto.enPausa !== recurrenteActual.enPausa;

    if (
      !hayCambioDsc &&
      !hayCambioImporte &&
      !hayCambioCat &&
      !hayCambioPer &&
      !hayCambioFInicio &&
      !hayCambioFFin &&
      !hayCambioPausa
    ) {
      return recurrenteActual;
    }

    let nuevoEstado: 'activo' | 'pausado' | undefined;
    let nuevoMotivoPausa: 'persona' | null | undefined;
    let actualizarGeneradoHastaAyer = false;

    if (pausando) {
      nuevoEstado = 'pausado';
      nuevoMotivoPausa = 'persona';
    } else if (reanudando) {
      nuevoEstado = 'activo';
      nuevoMotivoPausa = null;
      actualizarGeneradoHastaAyer = true;
    }

    const actualizado = await this.recurrentesRepository.actualizar(idUser, codPublico, {
      dscRecurrente: dto.dscRecurrente !== undefined ? dto.dscRecurrente.trim() : undefined,
      valueRecurrente: importeRedondeado,
      codCategoria: dto.codCategoria,
      periodicidad: dto.periodicidad,
      fechaInicio: dto.fechaInicio,
      fechaFin: dto.fechaFin,
      nuevoEstado,
      nuevoMotivoPausa,
      actualizarGeneradoHastaAyer,
    });

    if (!actualizado) {
      throw new ErrorAplicacionException(
        'NO_ENCONTRADO',
        MENSAJE_RECURSO_INEXISTENTE,
        HttpStatus.NOT_FOUND,
      );
    }

    return actualizado;
  }

  /**
   * Elimina lógicamente un recurrente marcándolo como eliminado (RF-214, DP-107).
   * Los movimientos generados no se tocan (RF-214).
   */
  async eliminar(idUser: string, codPublico: string): Promise<void> {
    const eliminado = await this.recurrentesRepository.eliminar(idUser, codPublico);
    if (!eliminado) {
      throw new ErrorAplicacionException(
        'NO_ENCONTRADO',
        MENSAJE_RECURSO_INEXISTENTE,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  /**
   * Genera los movimientos diarios de los recurrentes vivos (RF-215, RF-216, RN-028, RN-029, CE-014, D-47).
   * Si no se especifica «hoy», se obtiene de la base de datos según la hora de España.
   * Recorre los vivos con FOR UPDATE SKIP LOCKED, una transacción por recurrente.
   */
  async generarPendientes(hoy?: string): Promise<{
    recurrentesProcesados: number;
    movimientosGenerados: number;
    recurrentesTerminados: number;
  }> {
    const fechaHoy = hoy ?? (await this.recurrentesRepository.obtenerHoy());
    const ids = await this.recurrentesRepository.obtenerIdsVivos();

    let recurrentesProcesados = 0;
    let movimientosGenerados = 0;
    let recurrentesTerminados = 0;

    for (const id of ids) {
      const res = await this.recurrentesRepository.procesarRecurrente(id, fechaHoy);
      if (res.procesado) {
        recurrentesProcesados++;
        movimientosGenerados += res.movimientosGenerados;
        if (res.terminado) {
          recurrentesTerminados++;
        }
      }
    }

    return {
      recurrentesProcesados,
      movimientosGenerados,
      recurrentesTerminados,
    };
  }
}
