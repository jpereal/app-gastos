import { Module } from '@nestjs/common';

import { CatalogosRepository } from './catalogos.repository';
import { CatalogosService } from './catalogos.service';
import { PaisesController } from './paises.controller';
import { MonedasController } from './monedas.controller';

/**
 * Módulo de catálogos estáticos (RF-017, plan.md §4.4).
 */
@Module({
  controllers: [PaisesController, MonedasController],
  providers: [CatalogosRepository, CatalogosService],
  exports: [CatalogosRepository, CatalogosService],
})
export class CatalogosModule {}
