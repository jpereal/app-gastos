import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  PipeTransform,
  Patch,
  Post,
  Query,
  Res,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';

import type { FechaMasAntigua, Movimiento, ListaMovimientos, Resumen } from '@gastos/shared';

import { MovimientosService } from './movimientos.service';
import { CrearMovimientoDto } from './dto/crear-movimiento.dto';
import { ActualizarMovimientoDto } from './dto/actualizar-movimiento.dto';
import { DuplicarMovimientoDto } from './dto/duplicar-movimiento.dto';
import { ResumenConsultaDto } from './dto/resumen-consulta.dto';
import { ListaMovimientosConsultaDto } from './dto/lista-movimientos-consulta.dto';
import { ExportacionMovimientosConsultaDto } from './dto/exportacion-movimientos-consulta.dto';
import { construirRespuestaExcel } from '../exportacion/exportacion.service';
import { SesionGuard } from '../auth/sesion.guard';
import { Sujeto } from '../auth/sujeto.decorator';
import { ErrorAplicacionException, MENSAJE_RECURSO_INEXISTENTE } from '../common/error.filter';

/**
 * Expresión regular para validar el formato de identificador público de movimiento (UUID RFC 4122 / 9562).
 * Detalle, edición y baja usan codPublico (RF-097, RF-136, D-21).
 */
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Pipe de validación del parámetro de ruta codPublico del movimiento (RF-097, RF-136, plan.md §4.3).
 * Si no es un UUID válido, emite 404 NO_ENCONTRADO con el mismo mensaje que recurso inexistente
 * para no dar pistas al cliente.
 */
export const pipeCodPublico: PipeTransform<string, string> = {
  transform(valor: string): string {
    if (typeof valor !== 'string' || !UUID_REGEX.test(valor)) {
      throw new ErrorAplicacionException('NO_ENCONTRADO', MENSAJE_RECURSO_INEXISTENTE, HttpStatus.NOT_FOUND);
    }
    return valor.toLowerCase();
  },
};

/**
 * Controlador HTTP para operaciones de movimientos (openapi.yaml, CONVENTIONS.md §3).
 * Todas las rutas están protegidas por SesionGuard y extraen el idUser mediante @Sujeto().
 * El identificador de usuario nunca se acepta desde el cliente (Principio I).
 * Los movimientos individuales se identifican externamente por su codPublico UUID (RF-136, D-21).
 */
@Controller('movimientos')
@UseGuards(SesionGuard)
export class MovimientosController {
  constructor(private readonly movimientosService: MovimientosService) {}

  /**
   * GET /movimientos/resumen
   * Consulta de acumulados por periodo en un rango de fechas (RF-030 a RF-033).
   */
  @Get('resumen')
  async resumen(
    @Sujeto() idUser: string,
    @Query() consulta: ResumenConsultaDto,
  ): Promise<Resumen> {
    return this.movimientosService.obtenerResumen(idUser, consulta);
  }

  /**
   * GET /movimientos/fecha-mas-antigua
   * Fecha del movimiento más antiguo de la persona (RF-226, RN-031).
   */
  @Get('fecha-mas-antigua')
  async fechaMasAntigua(
    @Sujeto() idUser: string,
  ): Promise<FechaMasAntigua> {
    return this.movimientosService.obtenerFechaMasAntigua(idUser);
  }

  /**
   * GET /movimientos/exportacion
   * Exporta a Excel los movimientos que cumplen periodo, búsqueda y filtros (RF-226 a RF-230, RF-232).
   * Declarado antes de :codPublico.
   */
  @Get('exportacion')
  async exportar(
    @Sujeto() idUser: string,
    @Query() consulta: ExportacionMovimientosConsultaDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile | void> {
    const buffer = await this.movimientosService.exportar(idUser, consulta);
    if (!buffer) {
      res.status(HttpStatus.NO_CONTENT);
      return;
    }
    return construirRespuestaExcel(
      res,
      buffer,
      `movimientos_${consulta.desde}_${consulta.hasta}.xlsx`,
    );
  }

  /**
   * GET /movimientos
   * Lista de movimientos con filtros y búsqueda (RF-050 a RF-053).
   */
  @Get()
  async listar(
    @Sujeto() idUser: string,
    @Query() consulta: ListaMovimientosConsultaDto,
  ): Promise<ListaMovimientos> {
    return this.movimientosService.listar(idUser, consulta);
  }

  /**
   * POST /movimientos
   * Registra un nuevo movimiento y devuelve el recurso creado con código 201 (RF-070 a RF-080).
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async crear(
    @Sujeto() idUser: string,
    @Body() dto: CrearMovimientoDto,
  ): Promise<Movimiento> {
    return this.movimientosService.crear(idUser, dto);
  }

  /**
   * GET /movimientos/:codPublico
   * Detalle de un movimiento (RF-090, RF-097, RF-136).
   * Un movimiento ajeno, inexistente o con codPublico mal formado devuelve 404 (Principio I, RF-097, RF-136).
   */
  @Get(':codPublico')
  async obtenerPorCodPublico(
    @Sujeto() idUser: string,
    @Param('codPublico', pipeCodPublico) codPublico: string,
  ): Promise<Movimiento> {
    return this.movimientosService.obtenerPorCodPublico(idUser, codPublico);
  }

  /**
   * PATCH /movimientos/:codPublico
   * Modifica un movimiento aplicando las mismas validaciones que el alta (RF-091, RF-092, RF-093).
   */
  @Patch(':codPublico')
  async actualizar(
    @Sujeto() idUser: string,
    @Param('codPublico', pipeCodPublico) codPublico: string,
    @Body() dto: ActualizarMovimientoDto,
  ): Promise<Movimiento> {
    return this.movimientosService.actualizar(idUser, codPublico, dto);
  }

  /**
   * POST /movimientos/:codPublico/duplicado
   * Registra una copia del movimiento con la fecha del cliente y un nuevo codPublico (RF-140, RF-141, RF-143, D-25).
   */
  @Post(':codPublico/duplicado')
  @HttpCode(HttpStatus.CREATED)
  async duplicar(
    @Sujeto() idUser: string,
    @Param('codPublico', pipeCodPublico) codPublico: string,
    @Body() dto: DuplicarMovimientoDto,
  ): Promise<Movimiento> {
    return this.movimientosService.duplicar(idUser, codPublico, dto);
  }

  /**
   * DELETE /movimientos/:codPublico
   * Elimina un movimiento del usuario autenticado (RF-094, RF-096, RF-136).
   * Un movimiento ajeno, inexistente o con codPublico mal formado devuelve 404 (Principio I, RF-097).
   */
  @Delete(':codPublico')
  @HttpCode(HttpStatus.NO_CONTENT)
  async eliminar(
    @Sujeto() idUser: string,
    @Param('codPublico', pipeCodPublico) codPublico: string,
  ): Promise<void> {
    await this.movimientosService.eliminar(idUser, codPublico);
  }
}
