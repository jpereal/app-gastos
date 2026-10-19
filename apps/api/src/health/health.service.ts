import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface EstadoRespuesta {
  estado: 'ok';
  bbdd: 'ok' | 'error';
}

/**
 * Servicio para verificar el estado de disponibilidad del sistema y la base de datos (T106, plan.md §11).
 */
@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async comprobarEstado(): Promise<EstadoRespuesta> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return {
        estado: 'ok',
        bbdd: 'ok',
      };
    } catch {
      return {
        estado: 'ok',
        bbdd: 'error',
      };
    }
  }
}
