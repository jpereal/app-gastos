import { Inject, Injectable, Logger } from '@nestjs/common';

import { CONFIGURACION_ENTORNO } from '../config/config.module';
import type { ConfiguracionEntorno } from '../config/env';
import type { MensajeCorreo, TransporteCorreo } from './correo.types';

export const URL_API_BREVO = 'https://api.brevo.com/v3/smtp/email';
export const TIEMPO_MAXIMO_BREVO_MS = 10_000;
export const NOMBRE_REMITENTE_CORREO = 'Punto Claro';

interface RespuestaBrevo {
  messageId?: string;
}

/**
 * Transporte de correo electrónico mediante la API REST de Brevo (D-73, D-74).
 * Realiza una única llamada fetch con límite de 10 s y sin reintentos.
 * Nunca registra el enlace, el cuerpo, la clave ni el correo del destinatario.
 */
@Injectable()
export class TransporteBrevo implements TransporteCorreo {
  private readonly logger = new Logger(TransporteBrevo.name);

  constructor(
    @Inject(CONFIGURACION_ENTORNO)
    private readonly config: ConfiguracionEntorno,
  ) {}

  async enviar(mensaje: MensajeCorreo): Promise<void> {
    const apiKey = this.config.BREVO_API_KEY;
    if (!apiKey) {
      throw new Error('BREVO_API_KEY no configurada para el transporte Brevo');
    }

    const correlacion = mensaje.idCorrelacion ?? '-';

    let respuesta: Response;
    try {
      respuesta = await fetch(URL_API_BREVO, {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
          'api-key': apiKey,
        },
        body: JSON.stringify({
          sender: {
            name: NOMBRE_REMITENTE_CORREO,
            email: this.config.CORREO_REMITENTE,
          },
          to: [
            {
              email: mensaje.paraCorreo,
              name: mensaje.paraNombre,
            },
          ],
          subject: mensaje.asunto,
          htmlContent: mensaje.html,
          textContent: mensaje.texto,
          tags: [mensaje.tipo],
        }),
        signal: AbortSignal.timeout(TIEMPO_MAXIMO_BREVO_MS),
      });
    } catch (err: unknown) {
      const esTimeout =
        err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
      const resultado = esTimeout ? 'tiempo_agotado' : 'error_red';
      this.logger.error(
        `[${correlacion}] Envío de correo ${mensaje.tipo} fallido: ${resultado}`,
      );
      throw new Error(`Error al enviar correo (${mensaje.tipo}): ${resultado}`);
    }

    if (!respuesta.ok) {
      const resultado = `HTTP_${respuesta.status}`;
      this.logger.error(
        `[${correlacion}] Envío de correo ${mensaje.tipo} fallido: ${resultado}`,
      );
      throw new Error(`Error al enviar correo (${mensaje.tipo}): ${resultado}`);
    }

    let messageId = '-';
    try {
      const datos = (await respuesta.json()) as RespuestaBrevo;
      if (typeof datos?.messageId === 'string' && datos.messageId.length > 0) {
        messageId = datos.messageId;
      }
    } catch {
      // Si el cuerpo no es JSON legible tras 201, se registra sin messageId
    }

    this.logger.log(
      `[${correlacion}] Correo ${mensaje.tipo} enviado (HTTP ${respuesta.status}, messageId=${messageId})`,
    );
  }
}
