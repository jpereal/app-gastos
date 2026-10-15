import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';

import type { Gasto } from '@gastos/shared';

import { GastosService } from './gastos.service';
import { CrearGastoDto } from './dto/crear-gasto.dto';
import { SesionGuard } from '../auth/sesion.guard';
import { Sujeto } from '../auth/sujeto.decorator';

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
}
