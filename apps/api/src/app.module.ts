import { Module } from '@nestjs/common';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CatalogosModule } from './catalogos/catalogos.module';
import { MovimientosModule } from './movimientos/movimientos.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { CategoriasModule } from './categorias/categorias.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    CatalogosModule,
    MovimientosModule,
    UsuariosModule,
    CategoriasModule,
    HealthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
