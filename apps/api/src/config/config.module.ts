import { DynamicModule, Global, Module } from '@nestjs/common';
import { ConfiguracionEntorno, validarEntorno } from './env';

export const CONFIGURACION_ENTORNO = 'CONFIGURACION_ENTORNO';

@Global()
@Module({})
export class ConfigModule {
  static forRoot(config?: ConfiguracionEntorno): DynamicModule {
    return {
      module: ConfigModule,
      global: true,
      providers: [
        config
          ? {
              provide: CONFIGURACION_ENTORNO,
              useValue: config,
            }
          : {
              provide: CONFIGURACION_ENTORNO,
              useFactory: () => validarEntorno(),
            },
      ],
      exports: [CONFIGURACION_ENTORNO],
    };
  }
}
