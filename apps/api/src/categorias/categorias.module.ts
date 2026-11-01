import { Module } from '@nestjs/common';

import { CategoriasRepository } from './categorias.repository';

/**
 * Módulo de gestión de categorías propias de la persona (Fase 11, plan.md §4.4, D-26).
 */
@Module({
  imports: [],
  controllers: [],
  providers: [CategoriasRepository],
  exports: [CategoriasRepository],
})
export class CategoriasModule {}
