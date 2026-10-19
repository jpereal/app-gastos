import { Injectable, Logger } from '@nestjs/common';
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
  private readonly logger = new Logger(HealthService.name);

  constructor(private readonly prisma: PrismaService) {}

  async comprobarEstado(): Promise<EstadoRespuesta> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return {
        estado: 'ok',
        bbdd: 'ok',
      };
    } catch (error) {
      this.logger.error(
        'Error al comprobar la conexión con la base de datos en health check',
        error,
      );
      return {
        estado: 'ok',
        bbdd: 'error',
      };
    }
  }
}
