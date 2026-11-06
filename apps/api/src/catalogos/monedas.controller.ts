import { Controller, Get, Inject, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';

import type { Moneda } from '@gastos/shared';

import { CatalogosService } from './catalogos.service';
import { aplicarCacheCatalogo } from './cache';
import { CONFIGURACION_ENTORNO } from '../config/config.module';
import type { ConfiguracionEntorno } from '../config/env';

/**
 * Controlador del catálogo de monedas (RF-017, openapi.yaml).
 * Accesible sin sesión iniciada.
 */
@Controller('monedas')
export class MonedasController {
  constructor(
    private readonly catalogosService: CatalogosService,
    @Inject(CONFIGURACION_ENTORNO)
    private readonly config: ConfiguracionEntorno,
  ) {}

  @Get()
  async listar(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<Moneda[] | void> {
    const monedas = await this.catalogosService.listarMonedas();
    if (!aplicarCacheCatalogo(req, res, monedas, this.config)) {
      return monedas;
    }
  }
}
