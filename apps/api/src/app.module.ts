import { DynamicModule, Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

import { ConfigModule } from './config/config.module';
import { type ConfiguracionEntorno, validarEntorno } from './config/env';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CatalogosModule } from './catalogos/catalogos.module';
import { MovimientosModule } from './movimientos/movimientos.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { CategoriasModule } from './categorias/categorias.module';
import { HealthModule } from './health/health.module';
import { RecurrentesModule } from './recurrentes/recurrentes.module';
import { AnalisisModule } from './analisis/analisis.module';
import { ProcesoProgramadoModule } from './proceso-programado/proceso-programado.module';
import { CorreoModule } from './correo/correo.module';

const MODULOS_DOMINIO = [
  PrismaModule,
  CorreoModule,
  AuthModule,
  CatalogosModule,
  MovimientosModule,
  UsuariosModule,
  CategoriasModule,
  HealthModule,
  RecurrentesModule,
  AnalisisModule,
  ProcesoProgramadoModule,
];

@Module({
  imports: MODULOS_DOMINIO,
  controllers: [],
  providers: [],
})
export class AppModule {
  static forRoot(config?: ConfiguracionEntorno): DynamicModule {
    const configEntorno = config ?? validarEntorno();
    const imports = [
      ConfigModule.forRoot(configEntorno),
      ...(configEntorno.PROCESO_PROGRAMADO_ACTIVO ? [ScheduleModule.forRoot()] : []),
    ];
    return {
      module: AppModule,
      imports,
    };
  }
}

