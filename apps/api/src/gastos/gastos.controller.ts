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

import type { Gasto, ListaGastos, Resumen } from '@gastos/shared';

import { GastosService } from './gastos.service';
import { CrearGastoDto } from './dto/crear-gasto.dto';
import { ActualizarGastoDto } from './dto/actualizar-gasto.dto';
import { ResumenConsultaDto } from './dto/resumen-consulta.dto';
import { ListaGastosConsultaDto } from './dto/lista-gastos-consulta.dto';
import { SesionGuard } from '../auth/sesion.guard';
import { Sujeto } from '../auth/sujeto.decorator';
import { ErrorAplicacionException, MENSAJE_RECURSO_INEXISTENTE } from '../common/error.filter';

/**
 * Pipe de transformación y validación del parámetro de ruta id del gasto (RF-131, DESIGN.md §4, EM-034).
 * Emite un mensaje de dominio claro en castellano si el parámetro no es numérico,
 * y 404 NO_ENCONTRADO si está fuera del rango seguro o es menor que 1.
 */
export const pipeIdGasto: PipeTransform<string, number> = {
  transform(valor: string): number {
    if (!/^-?\d+$/.test(valor)) {
      throw new BadRequestException('El identificador del gasto debe ser un número entero');
    }
    const id = Number(valor);
    if (!Number.isSafeInteger(id) || id < 1) {
      throw new ErrorAplicacionException('NO_ENCONTRADO', MENSAJE_RECURSO_INEXISTENTE, HttpStatus.NOT_FOUND);
    }
    return id;
  },
};

/**
 * Controlador HTTP para operaciones de gastos (openapi.yaml, CONVENTIONS.md §3).
 * Todas las rutas están protegidas por SesionGuard y extraen el idUser mediante @Sujeto().
 * El identificador de usuario nunca se acepta desde el cliente (Principio I).
 */
@Controller('gastos')
@UseGuards(SesionGuard)
export class GastosController {
  constructor(private readonly gastosService: GastosService) {}

  /**
   * GET /gastos/resumen
   * Consulta de acumulados por periodo en un rango de fechas (RF-030 a RF-033).
   * Una sola llamada con agrupar=mes permite obtener acumulado anual y mensual.
   */
  @Get('resumen')
  async resumen(
    @Sujeto() idUser: string,
    @Query() consulta: ResumenConsultaDto,
  ): Promise<Resumen> {
    return this.gastosService.obtenerResumen(idUser, consulta);
  }

  /**
   * GET /gastos
   * Lista paginada de gastos con filtros y búsqueda (RF-050 a RF-053).
   * Orden determinista por tres criterios: fechaGasto DESC, createdAt DESC, idGasto DESC.
   */
  @Get()
  async listar(
    @Sujeto() idUser: string,
    @Query() consulta: ListaGastosConsultaDto,
  ): Promise<ListaGastos> {
    return this.gastosService.listar(idUser, consulta);
  }

  /**
   * POST /gastos
   * Registra un nuevo gasto y devuelve el recurso creado con código 201 (RF-070 a RF-080).
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async crear(
    @Sujeto() idUser: string,
    @Body() dto: CrearGastoDto,
  ): Promise<Gasto> {
    return this.gastosService.crear(idUser, dto);
  }

  /**
   * GET /gastos/:id
   * Detalle de un gasto (RF-090, RF-097).
   * Un gasto ajeno o inexistente devuelve 404 (Principio I, RF-097).
   */
  @Get(':id')
  async obtenerPorId(
    @Sujeto() idUser: string,
    @Param('id', pipeIdGasto) id: number,
  ): Promise<Gasto> {
    return this.gastosService.obtenerPorId(idUser, id);
  }

  /**
   * PATCH /gastos/:id
   * Modifica un gasto aplicando las mismas validaciones que el alta (RF-091, RF-092, RF-093).
   */
  @Patch(':id')
  async actualizar(
    @Sujeto() idUser: string,
    @Param('id', pipeIdGasto) id: number,
    @Body() dto: ActualizarGastoDto,
  ): Promise<Gasto> {
    return this.gastosService.actualizar(idUser, id, dto);
  }

  /**
   * DELETE /gastos/:id
   * Elimina un gasto del usuario autenticado (RF-094, RF-096).
   * Un gasto ajeno o inexistente devuelve 404 (Principio I, RF-097).
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async eliminar(
    @Sujeto() idUser: string,
    @Param('id', pipeIdGasto) id: number,
  ): Promise<void> {
    await this.gastosService.eliminar(idUser, id);
  }
}
