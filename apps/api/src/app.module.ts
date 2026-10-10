import { Module } from '@nestjs/common';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CatalogosModule } from './catalogos/catalogos.module';

@Module({
  imports: [PrismaModule, AuthModule, CatalogosModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
