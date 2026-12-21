import { Inject, Injectable, Logger } from '@nestjs/common';

import { CONFIGURACION_ENTORNO } from '../config/config.module';
import type { ConfiguracionEntorno } from '../config/env';
import type { MensajeCorreo, TransporteCorreo } from './correo.types';

export interface CorreoSimulado extends MensajeCorreo {
  enviadoEn: Date;
}

/**
 * Transporte de correo simulado para desarrollo y pruebas automáticas (RF-258, D-74).
 * Guarda los correos en memoria para inspección en pruebas y, en desarrollo,
 * escribe una línea en el registro con el enlace generado.
 */
@Injectable()
export class TransporteSimulado implements TransporteCorreo {
  private readonly logger = new Logger(TransporteSimulado.name);
  private readonly correos: CorreoSimulado[] = [];

  constructor(
    @Inject(CONFIGURACION_ENTORNO)
    private readonly config: ConfiguracionEntorno,
  ) {}

  async enviar(mensaje: MensajeCorreo): Promise<void> {
    this.correos.push({
      ...mensaje,
      enviadoEn: new Date(),
    });

    if (this.config.NODE_ENV === 'development') {
      this.logger.log(`[${mensaje.tipo}] Enlace de correo: ${mensaje.url}`);
    }
  }

  obtenerEnviados(): readonly CorreoSimulado[] {
    return [...this.correos];
  }

  ultimoPara(correo: string): CorreoSimulado | undefined {
    const normalizado = correo.trim().toLowerCase();
    for (let i = this.correos.length - 1; i >= 0; i--) {
      if (this.correos[i].paraCorreo.trim().toLowerCase() === normalizado) {
        return this.correos[i];
      }
    }
    return undefined;
  }

  limpiar(): void {
    this.correos.length = 0;
  }
}
