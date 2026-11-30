import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { Recurrente } from '@gastos/shared';
import { SesionGuard } from '../auth/sesion.guard';
import { Sujeto } from '../auth/sujeto.decorator';
import { RecurrentesService } from './recurrentes.service';
import { CrearRecurrenteDto } from './dto/crear-recurrente.dto';

/**
 * Controlador de recurrentes (RF-209, RF-210, RF-211, RN-030).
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
}
