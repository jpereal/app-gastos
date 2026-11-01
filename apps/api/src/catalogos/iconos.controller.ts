import { Controller, Get, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';

import type { Icono } from '@gastos/shared';

import { CatalogosService } from './catalogos.service';
import { aplicarCacheCatalogo } from './cache';

/**
 * Controlador del catálogo de iconos (RF-155, RF-161, RN-018, openapi.yaml).
 * Accesible sin sesión iniciada. Devuelve la lista cerrada de iconos ordenados.
 */
@Controller('iconos')
export class IconosController {
  constructor(private readonly catalogosService: CatalogosService) {}

  @Get()
  async listar(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<Icono[] | void> {
    const iconos = await this.catalogosService.listarIconos();
    if (!aplicarCacheCatalogo(req, res, iconos)) {
      return iconos;
    }
  }
}
