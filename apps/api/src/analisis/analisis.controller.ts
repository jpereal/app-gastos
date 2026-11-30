import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import type { BalancePorPeriodo } from '@gastos/shared';
import { SesionGuard } from '../auth/sesion.guard';
import { Sujeto } from '../auth/sujeto.decorator';
import { AnalisisService } from './analisis.service';
import { BalanceConsultaDto } from './dto/balance-consulta.dto';

/**
 * Controlador de análisis (RF-192, RF-201 a RF-206).
 * Rutas bajo /api/analisis protegidas por SesionGuard.
 */
@Controller('analisis')
@UseGuards(SesionGuard)
export class AnalisisController {
  constructor(private readonly analisisService: AnalisisService) {}

  /**
   * GET /api/analisis/balance
   * Ingresos y gastos de cada periodo de una ventana, o acumulados (RF-201, RF-206).
   */
  @Get('balance')
  async balance(
    @Sujeto() idUser: string,
    @Query() consulta: BalanceConsultaDto,
  ): Promise<BalancePorPeriodo> {
    return this.analisisService.balance(idUser, consulta);
  }
}
