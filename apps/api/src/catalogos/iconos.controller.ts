import { Controller, Get, Inject, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';

import type { Icono } from '@gastos/shared';

import { CatalogosService } from './catalogos.service';
import { aplicarCacheCatalogo } from './cache';
import { CONFIGURACION_ENTORNO } from '../config/config.module';
import type { ConfiguracionEntorno } from '../config/env';

/**
 * Controlador del catálogo de iconos (RF-155, RF-161, RN-018, openapi.yaml).
 * Accesible sin sesión iniciada. Devuelve la lista cerrada de iconos ordenados.
 */
@Controller('iconos')
export class IconosController {
  constructor(
    private readonly catalogosService: CatalogosService,
    @Inject(CONFIGURACION_ENTORNO)
    private readonly config: ConfiguracionEntorno,
  ) {}

  @Get()
  async listar(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<Icono[] | void> {
    const iconos = await this.catalogosService.listarIconos();
    if (!aplicarCacheCatalogo(req, res, iconos, this.config)) {
      return iconos;
    }
  }
}
