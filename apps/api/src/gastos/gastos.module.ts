import { Module } from '@nestjs/common';

import { GastosController } from './gastos.controller';
import { GastosService } from './gastos.service';
import { GastosRepository } from './gastos.repository';
import { ResumenRepository } from './resumen.repository';
import { ListaRepository } from './lista.repository';
import { AuthModule } from '../auth/auth.module';
import { CatalogosModule } from '../catalogos/catalogos.module';
import { PrismaModule } from '../prisma/prisma.module';

/**
 * Módulo del dominio de gastos (CONVENTIONS.md §3).
 */
@Module({
  imports: [PrismaModule, AuthModule, CatalogosModule],
  controllers: [GastosController],
  providers: [GastosRepository, ResumenRepository, ListaRepository, GastosService],
  exports: [GastosRepository, ResumenRepository, ListaRepository, GastosService],
})
export class GastosModule {}
