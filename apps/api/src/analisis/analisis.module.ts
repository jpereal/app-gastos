import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ExportacionModule } from '../exportacion/exportacion.module';
import { PrismaModule } from '../prisma/prisma.module';
import { AnalisisController } from './analisis.controller';
import { AnalisisRepository } from './analisis.repository';
import { AnalisisService } from './analisis.service';

/**
 * Módulo del dominio de análisis (RF-192, RF-201 a RF-205, D-46).
 */
@Module({
  imports: [PrismaModule, AuthModule, ExportacionModule],
  controllers: [AnalisisController],
  providers: [AnalisisRepository, AnalisisService],
  exports: [AnalisisRepository, AnalisisService],
})
export class AnalisisModule {}
