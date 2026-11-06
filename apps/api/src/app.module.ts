import { DynamicModule, Module } from '@nestjs/common';

import { ConfigModule } from './config/config.module';
import type { ConfiguracionEntorno } from './config/env';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CatalogosModule } from './catalogos/catalogos.module';
import { MovimientosModule } from './movimientos/movimientos.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { CategoriasModule } from './categorias/categorias.module';
import { HealthModule } from './health/health.module';

const MODULOS_DOMINIO = [
  PrismaModule,
  AuthModule,
  CatalogosModule,
  MovimientosModule,
  UsuariosModule,
  CategoriasModule,
  HealthModule,
];

@Module({
  imports: MODULOS_DOMINIO,
})
export class AppBaseModule {}

@Module({})
export class AppRootModule {}

@Module({
  imports: [ConfigModule.forRoot(), AppBaseModule],
  controllers: [],
  providers: [],
})
export class AppModule {
  static forRoot(config?: ConfiguracionEntorno): DynamicModule {
    return {
      module: AppRootModule,
      imports: [ConfigModule.forRoot(config), AppBaseModule],
    };
  }
}
