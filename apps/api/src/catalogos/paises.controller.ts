import { Controller, Get, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';

import type { Pais } from '@gastos/shared';

import { CatalogosService } from './catalogos.service';
import { aplicarCacheCatalogo } from './cache';

/**
 * Controlador del catálogo de países (RF-017, openapi.yaml).
 * Accesible sin sesión iniciada.
 */
@Controller('paises')
export class PaisesController {
  constructor(private readonly catalogosService: CatalogosService) {}

  @Get()
  async listar(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<Pais[] | void> {
    const paises = await this.catalogosService.listarPaises();
    if (!aplicarCacheCatalogo(req, res, paises)) {
      return paises;
    }
  }
}
