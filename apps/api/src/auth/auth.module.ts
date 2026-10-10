import { Module } from '@nestjs/common';

import { AuthController } from './auth.controller';
import { AuthRepository } from './auth.repository';
import { AuthService } from './auth.service';
import { HashService } from './hash.service';
import { TokenService } from './token.service';
import { RefreshRepository } from './refresh.repository';
import { RefreshService } from './refresh.service';
import { SesionGuard } from './sesion.guard';
import { ThrottleGuard, ThrottleInterceptor, ThrottleService } from './throttle';

/**
 * Módulo del dominio auth (H-07, CONVENTIONS.md §3).
 * Registra el controlador, repositorio, servicios, throttler y guards de autenticación y sesión.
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
    ThrottleService,
    ThrottleGuard,
    ThrottleInterceptor,
  ],
  exports: [
    AuthRepository,
    AuthService,
    HashService,
    TokenService,
    RefreshRepository,
    RefreshService,
    SesionGuard,
    ThrottleService,
    ThrottleGuard,
    ThrottleInterceptor,
  ],
})
export class AuthModule {}
