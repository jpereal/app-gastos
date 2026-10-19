import { Controller, Get } from '@nestjs/common';
import { HealthService, type EstadoRespuesta } from './health.service';

/**
 * Controlador de sonda de vida y disponibilidad (T106, plan.md §11, openapi.yaml).
 * Responde sin autenticación informando del estado del servicio y de la conexión a la base de datos.
 */
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  async estado(): Promise<EstadoRespuesta> {
    return this.healthService.comprobarEstado();
  }
}
