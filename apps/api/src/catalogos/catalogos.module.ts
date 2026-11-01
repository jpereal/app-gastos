import { Module } from '@nestjs/common';

import { CatalogosRepository } from './catalogos.repository';
import { CatalogosService } from './catalogos.service';
import { PaisesController } from './paises.controller';
import { MonedasController } from './monedas.controller';
import { CategoriasController } from './categorias.controller';
import { IconosController } from './iconos.controller';

/**
 * Módulo de catálogos estáticos (RF-017, RF-071, RF-072, RF-155, RF-161, RN-018, plan.md §4.4).
 */
@Module({
  controllers: [
    PaisesController,
    MonedasController,
    CategoriasController,
    IconosController,
  ],
  providers: [CatalogosRepository, CatalogosService],
  exports: [CatalogosRepository, CatalogosService],
})
export class CatalogosModule {}
