import { Module } from '@nestjs/common';

import { CONFIGURACION_ENTORNO } from '../config/config.module';
import type { ConfiguracionEntorno } from '../config/env';
import { TransporteBrevo } from './brevo.transporte';
import { CorreoService } from './correo.service';
import { TRANSPORTE_CORREO } from './correo.types';
import { TransporteSimulado } from './simulado.transporte';

/**
 * Módulo de envío de correos transaccionales (RF-257, RF-258, D-73, D-74).
 * Selecciona el transporte 'brevo' o 'simulado' según la configuración de entorno.
 */
@Module({
  providers: [
    TransporteBrevo,
    TransporteSimulado,
    {
      provide: TRANSPORTE_CORREO,
      inject: [CONFIGURACION_ENTORNO, TransporteBrevo, TransporteSimulado],
      useFactory: (
        config: ConfiguracionEntorno,
        brevo: TransporteBrevo,
        simulado: TransporteSimulado,
      ) => (config.CORREO_TRANSPORTE === 'brevo' ? brevo : simulado),
    },
    CorreoService,
  ],
  exports: [CorreoService, TransporteSimulado],
})
export class CorreoModule {}
