import { Inject, Injectable } from '@nestjs/common';

import {
  TRANSPORTE_CORREO,
  type MensajeCorreo,
  type TransporteCorreo,
} from './correo.types';

/**
 * Servicio de envío de correos electrónicos que delega en el transporte configurado (D-73, D-74).
 */
@Injectable()
export class CorreoService {
  constructor(
    @Inject(TRANSPORTE_CORREO)
    private readonly transporte: TransporteCorreo,
  ) {}

  async enviar(mensaje: MensajeCorreo): Promise<void> {
    await this.transporte.enviar(mensaje);
  }
}
