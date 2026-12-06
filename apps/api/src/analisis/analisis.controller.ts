import { Controller, Get, HttpStatus, Query, Res, StreamableFile, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import type {
  BalancePorPeriodo,
  DesglosePorCategoria,
  RepartoPorGrupo,
} from '@gastos/shared';
import { SesionGuard } from '../auth/sesion.guard';
import { Sujeto } from '../auth/sujeto.decorator';
import { construirRespuestaExcel } from '../exportacion/exportacion.service';
import { AnalisisService } from './analisis.service';
import { BalanceConsultaDto } from './dto/balance-consulta.dto';
import { DesgloseConsultaDto } from './dto/desglose-consulta.dto';
import { GruposConsultaDto } from './dto/grupos-consulta.dto';

/**
 * Controlador de análisis (RF-192, RF-201 a RF-205).
 * Rutas bajo /api/analisis protegidas por SesionGuard.
 */
@Controller('analisis')
@UseGuards(SesionGuard)
export class AnalisisController {
  constructor(private readonly analisisService: AnalisisService) {}

  /**
   * GET /api/analisis/balance
   * Ingresos y gastos de cada periodo de una ventana (RF-201).
   */
  @Get('balance')
  async balance(
    @Sujeto() idUser: string,
    @Query() consulta: BalanceConsultaDto,
  ): Promise<BalancePorPeriodo> {
    return this.analisisService.balance(idUser, consulta);
  }

  /**
   * GET /api/analisis/grupos
   * Importe de un tipo por grupo en una ventana, con el «Resto» ya sumado (RF-192, RF-202, RF-203).
   */
  @Get('grupos')
  async grupos(
    @Sujeto() idUser: string,
    @Query() consulta: GruposConsultaDto,
  ): Promise<RepartoPorGrupo> {
    return this.analisisService.grupos(idUser, consulta);
  }

  /**
   * GET /api/analisis/desglose
   * Reparto de un tipo por Grupo, Categoría y Subcategoría en una ventana (RF-223, RF-224, RN-032).
   */
  @Get('desglose')
  async desglose(
    @Sujeto() idUser: string,
    @Query() consulta: DesgloseConsultaDto,
  ): Promise<DesglosePorCategoria> {
    return this.analisisService.desglose(idUser, consulta);
  }

  /**
   * GET /api/analisis/desglose/exportacion
   * Exporta a Excel el desglose del tablón (RF-229, RF-230, RF-232).
   */
  @Get('desglose/exportacion')
  async exportarDesglose(
    @Sujeto() idUser: string,
    @Query() consulta: DesgloseConsultaDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile | void> {
    const buffer = await this.analisisService.exportarDesglose(idUser, consulta);
    if (!buffer) {
      res.status(HttpStatus.NO_CONTENT);
      return;
    }
    const prefijo = consulta.tipo === 'gasto' ? 'detalle-gastos' : 'detalle-ingresos';
    return construirRespuestaExcel(
      res,
      buffer,
      `${prefijo}_${consulta.desde}_${consulta.hasta}.xlsx`,
    );
  }
}
