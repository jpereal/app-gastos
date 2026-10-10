import { Module } from '@nestjs/common';

import { CatalogosRepository } from './catalogos.repository';
import { CatalogosService } from './catalogos.service';
import { PaisesController } from './paises.controller';
import { MonedasController } from './monedas.controller';
import { CategoriasController } from './categorias.controller';

/**
 * Módulo de catálogos estáticos (RF-017, RF-071, RF-072, plan.md §4.4).
 */
@Module({
  controllers: [PaisesController, MonedasController, CategoriasController],
  providers: [CatalogosRepository, CatalogosService],
  exports: [CatalogosRepository, CatalogosService],
})
export class CatalogosModule {}
