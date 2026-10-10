import { Module } from '@nestjs/common';

import { AuthController } from './auth.controller';
import { AuthRepository } from './auth.repository';
import { AuthService } from './auth.service';
import { HashService } from './hash.service';
import { TokenService } from './token.service';
import { RefreshRepository } from './refresh.repository';
import { RefreshService } from './refresh.service';
import { SesionGuard } from './sesion.guard';

/**
 * Módulo del dominio auth (H-07, CONVENTIONS.md §3).
 * Registra el controlador, repositorio, servicios y guards de autenticación y sesión.
 */
@Module({
  controllers: [AuthController],
  providers: [
    AuthRepository,
    AuthService,
    HashService,
    TokenService,
    RefreshRepository,
    RefreshService,
    SesionGuard,
  ],
  exports: [
    AuthRepository,
    AuthService,
    HashService,
    TokenService,
    RefreshRepository,
    RefreshService,
    SesionGuard,
  ],
})
export class AuthModule {}
