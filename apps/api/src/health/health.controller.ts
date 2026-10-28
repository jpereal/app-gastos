import { Controller, Get } from '@nestjs/common';
import { HealthService, type EstadoDisponibilidad, type EstadoVida } from './health.service';

/**
 * Controlador de sonda de vida y disponibilidad (T106, plan.md §11, openapi.yaml, EM-039).
 * Responde sin autenticación informando del estado del servicio y de la conexión a la base de datos.
 */
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  estado(): EstadoVida {
    return this.healthService.comprobarVida();
  }

  @Get('ready')
  async disponibilidad(): Promise<EstadoDisponibilidad> {
    return this.healthService.comprobarDisponibilidad();
  }
}
