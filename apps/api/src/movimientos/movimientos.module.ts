import { Module } from '@nestjs/common';

import { MovimientosController } from './movimientos.controller';
import { MovimientosService } from './movimientos.service';
import { MovimientosRepository } from './movimientos.repository';
import { ResumenRepository } from './resumen.repository';
import { ListaRepository } from './lista.repository';
import { AuthModule } from '../auth/auth.module';
import { CatalogosModule } from '../catalogos/catalogos.module';
import { ExportacionModule } from '../exportacion/exportacion.module';
import { PrismaModule } from '../prisma/prisma.module';

/**
 * Módulo del dominio de movimientos (CONVENTIONS.md §3).
 */
@Module({
  imports: [PrismaModule, AuthModule, CatalogosModule, ExportacionModule],
  controllers: [MovimientosController],
  providers: [MovimientosRepository, ResumenRepository, ListaRepository, MovimientosService],
  exports: [MovimientosRepository, ResumenRepository, ListaRepository, MovimientosService],
})
export class MovimientosModule {}
