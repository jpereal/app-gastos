import { Module } from '@nestjs/common';

import { CategoriasController } from './categorias.controller';
import { CategoriasService } from './categorias.service';
import { CategoriasRepository } from './categorias.repository';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';

/**
 * Módulo de gestión de categorías propias de la persona (Fase 11, plan.md §4.4, D-26).
 */
@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [CategoriasController],
  providers: [CategoriasRepository, CategoriasService],
  exports: [CategoriasRepository, CategoriasService],
})
export class CategoriasModule {}
