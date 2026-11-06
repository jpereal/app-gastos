import { Controller, Get, Inject, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';

import type { Categoria } from '@gastos/shared';

import { CatalogosService } from './catalogos.service';
import { aplicarCacheCatalogo } from './cache';
import { CONFIGURACION_ENTORNO } from '../config/config.module';
import type { ConfiguracionEntorno } from '../config/env';

/**
 * Controlador del catálogo de categorías (RF-071, RF-072, openapi.yaml).
 * Accesible sin sesión iniciada. Devuelve la totalidad de los nodos del árbol.
 */
@Controller('categorias')
export class CategoriasController {
  constructor(
    private readonly catalogosService: CatalogosService,
    @Inject(CONFIGURACION_ENTORNO)
    private readonly config: ConfiguracionEntorno,
  ) {}

  @Get()
  async listar(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<Categoria[] | void> {
    const categorias = await this.catalogosService.listarCategorias();
    if (!aplicarCacheCatalogo(req, res, categorias, this.config)) {
      return categorias;
    }
  }
}
