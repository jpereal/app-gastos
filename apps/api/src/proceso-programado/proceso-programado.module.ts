import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { RecurrentesModule } from '../recurrentes/recurrentes.module';
import { AuthModule } from '../auth/auth.module';
import { ProcesoProgramadoService } from './proceso-programado.service';

/**
 * Módulo del proceso programado (D-45, RF-200, RF-215).
 * Encargado de la generación diaria de recurrentes y la limpieza de sesiones muertas.
 */
@Module({
  imports: [PrismaModule, RecurrentesModule, AuthModule],
  providers: [ProcesoProgramadoService],
  exports: [ProcesoProgramadoService],
})
export class ProcesoProgramadoModule {}
