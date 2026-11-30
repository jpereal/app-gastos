import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  PipeTransform,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { Recurrente } from '@gastos/shared';
import { SesionGuard } from '../auth/sesion.guard';
import { Sujeto } from '../auth/sujeto.decorator';
import { ErrorAplicacionException, MENSAJE_RECURSO_INEXISTENTE } from '../common/error.filter';
import { RecurrentesService } from './recurrentes.service';
import { CrearRecurrenteDto } from './dto/crear-recurrente.dto';
import { ActualizarRecurrenteDto } from './dto/actualizar-recurrente.dto';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const pipeCodPublico: PipeTransform<string, string> = {
  transform(valor: string): string {
    if (typeof valor !== 'string' || !UUID_REGEX.test(valor)) {
      throw new ErrorAplicacionException('NO_ENCONTRADO', MENSAJE_RECURSO_INEXISTENTE, HttpStatus.NOT_FOUND);
    }
    return valor.toLowerCase();
  },
};

/**
 * Controlador de recurrentes (RF-209 a RF-214, RN-030).
 * Rutas bajo /api/recurrentes con autenticación mediante SesionGuard.
 */
@Controller('recurrentes')
@UseGuards(SesionGuard)
export class RecurrentesController {
  constructor(private readonly recurrentesService: RecurrentesService) {}

  /**
   * GET /api/recurrentes
   * Lista los recurrentes activos y en pausa de la persona (RF-210).
   */
  @Get()
  async listar(@Sujeto() idUser: string): Promise<Recurrente[]> {
    return this.recurrentesService.listar(idUser);
  }

  /**
   * POST /api/recurrentes
   * Crea un recurrente sin registrar ningún movimiento (RF-211).
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async crear(
    @Sujeto() idUser: string,
    @Body() dto: CrearRecurrenteDto,
  ): Promise<Recurrente> {
    return this.recurrentesService.crear(idUser, dto);
  }

  /**
   * PATCH /api/recurrentes/:codPublico
   * Edita, pausa o reanuda un recurrente existente (RF-212, RF-213).
   */
  @Patch(':codPublico')
  async actualizar(
    @Sujeto() idUser: string,
    @Param('codPublico', pipeCodPublico) codPublico: string,
    @Body() dto: ActualizarRecurrenteDto,
  ): Promise<Recurrente> {
    return this.recurrentesService.actualizar(idUser, codPublico, dto);
  }

  /**
   * DELETE /api/recurrentes/:codPublico
   * Elimina lógicamente un recurrente sin tocar los movimientos que generó (RF-214).
   */
  @Delete(':codPublico')
  @HttpCode(HttpStatus.NO_CONTENT)
  async eliminar(
    @Sujeto() idUser: string,
    @Param('codPublico', pipeCodPublico) codPublico: string,
  ): Promise<void> {
    await this.recurrentesService.eliminar(idUser, codPublico);
  }
}
