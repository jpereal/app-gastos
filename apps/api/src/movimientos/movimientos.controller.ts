import {
  BadRequestException,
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
  UseGuards,
} from '@nestjs/common';

import type { Movimiento, ListaMovimientos, Resumen } from '@gastos/shared';

import { MovimientosService } from './movimientos.service';
import { CrearMovimientoDto } from './dto/crear-movimiento.dto';
import { ActualizarMovimientoDto } from './dto/actualizar-movimiento.dto';
import { ResumenConsultaDto } from './dto/resumen-consulta.dto';
import { ListaMovimientosConsultaDto } from './dto/lista-movimientos-consulta.dto';
import { SesionGuard } from '../auth/sesion.guard';
import { Sujeto } from '../auth/sujeto.decorator';
import { ErrorAplicacionException, MENSAJE_RECURSO_INEXISTENTE } from '../common/error.filter';

/**
 * Pipe de transformación y validación del parámetro de ruta id del movimiento (RF-131, DESIGN.md §4, EM-034).
 * Emite un mensaje de dominio claro en castellano si el parámetro no es numérico,
 * y 404 NO_ENCONTRADO si está fuera del rango seguro o es menor que 1.
 */
export const pipeIdMovimiento: PipeTransform<string, number> = {
  transform(valor: string): number {
    if (!/^-?\d+$/.test(valor)) {
      throw new BadRequestException('El identificador del movimiento debe ser un número entero');
    }
    const id = Number(valor);
    if (!Number.isSafeInteger(id) || id < 1) {
      throw new ErrorAplicacionException('NO_ENCONTRADO', MENSAJE_RECURSO_INEXISTENTE, HttpStatus.NOT_FOUND);
    }
    return id;
  },
};

/**
 * Controlador HTTP para operaciones de movimientos (openapi.yaml, CONVENTIONS.md §3).
 * Todas las rutas están protegidas por SesionGuard y extraen el idUser mediante @Sujeto().
 * El identificador de usuario nunca se acepta desde el cliente (Principio I).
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
   * GET /movimientos/:id
   * Detalle de un movimiento (RF-090, RF-097).
   * Un movimiento ajeno o inexistente devuelve 404 (Principio I, RF-097).
   */
  @Get(':id')
  async obtenerPorId(
    @Sujeto() idUser: string,
    @Param('id', pipeIdMovimiento) id: number,
  ): Promise<Movimiento> {
    return this.movimientosService.obtenerPorId(idUser, id);
  }

  /**
   * PATCH /movimientos/:id
   * Modifica un movimiento aplicando las mismas validaciones que el alta (RF-091, RF-092, RF-093).
   */
  @Patch(':id')
  async actualizar(
    @Sujeto() idUser: string,
    @Param('id', pipeIdMovimiento) id: number,
    @Body() dto: ActualizarMovimientoDto,
  ): Promise<Movimiento> {
    return this.movimientosService.actualizar(idUser, id, dto);
  }

  /**
   * DELETE /movimientos/:id
   * Elimina un movimiento del usuario autenticado (RF-094, RF-096).
   * Un movimiento ajeno o inexistente devuelve 404 (Principio I, RF-097).
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async eliminar(
    @Sujeto() idUser: string,
    @Param('id', pipeIdMovimiento) id: number,
  ): Promise<void> {
    await this.movimientosService.eliminar(idUser, id);
  }
}
