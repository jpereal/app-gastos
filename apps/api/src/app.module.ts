import { Module } from '@nestjs/common';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CatalogosModule } from './catalogos/catalogos.module';
import { GastosModule } from './gastos/gastos.module';
import { UsuariosModule } from './usuarios/usuarios.module';

@Module({
  imports: [PrismaModule, AuthModule, CatalogosModule, GastosModule, UsuariosModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
