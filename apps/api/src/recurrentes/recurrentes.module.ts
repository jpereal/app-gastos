import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { CatalogosModule } from '../catalogos/catalogos.module';
import { AuthModule } from '../auth/auth.module';
import { RecurrentesController } from './recurrentes.controller';
import { RecurrentesService } from './recurrentes.service';
import { RecurrentesRepository } from './recurrentes.repository';

/**
 * Módulo de recurrentes (RF-209 a RF-217, RN-030).
 */
@Module({
  imports: [PrismaModule, CatalogosModule, AuthModule],
  controllers: [RecurrentesController],
  providers: [RecurrentesService, RecurrentesRepository],
  exports: [RecurrentesService, RecurrentesRepository],
})
export class RecurrentesModule {}
