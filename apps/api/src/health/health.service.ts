import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface EstadoVida {
  estado: 'ok';
}

export interface EstadoDisponibilidad {
  estado: 'ok';
  bbdd: 'ok';
}

/**
 * Servicio para verificar el estado de vida y disponibilidad del sistema (T106, plan.md §11, EM-039).
 */
@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(private readonly prisma: PrismaService) {}

  comprobarVida(): EstadoVida {
    return {
      estado: 'ok',
    };
  }

  async comprobarDisponibilidad(): Promise<EstadoDisponibilidad> {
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
      throw new ServiceUnavailableException();
    }
  }
}
