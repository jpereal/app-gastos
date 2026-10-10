import { Controller, Get, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';

import type { Moneda } from '@gastos/shared';

import { CatalogosService } from './catalogos.service';
import { aplicarCacheCatalogo } from './cache';

/**
 * Controlador del catálogo de monedas (RF-017, openapi.yaml).
 * Accesible sin sesión iniciada.
 */
@Controller('monedas')
export class MonedasController {
  constructor(private readonly catalogosService: CatalogosService) {}

  @Get()
  async listar(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<Moneda[] | void> {
    const monedas = await this.catalogosService.listarMonedas();
    if (!aplicarCacheCatalogo(req, res, monedas)) {
      return monedas;
    }
  }
}
