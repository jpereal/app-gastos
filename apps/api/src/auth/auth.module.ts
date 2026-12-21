import { Module } from '@nestjs/common';

import { CorreoModule } from '../correo/correo.module';
import { AuthController } from './auth.controller';
import { AuthRepository } from './auth.repository';
import { AuthService } from './auth.service';
import { HashService } from './hash.service';
import { TokenService } from './token.service';
import { RefreshRepository } from './refresh.repository';
import { RefreshService } from './refresh.service';
import { SesionGuard } from './sesion.guard';
import { EnlacesRepository } from './enlaces.repository';
import { EnlacesService } from './enlaces.service';
import {
  ThrottleEnviosGuard,
  ThrottleEnviosService,
  ThrottleGuard,
  ThrottleInterceptor,
  ThrottlePerfilGuard,
  ThrottlePerfilInterceptor,
  ThrottleService,
} from './throttle';

/**
 * Módulo del dominio auth (H-07, CONVENTIONS.md §3).
 * Registra el controlador, repositorio, servicios, throttler y guards de autenticación y sesión.
 */
@Module({
  imports: [CorreoModule],
  controllers: [AuthController],
  providers: [
    AuthRepository,
    AuthService,
    HashService,
    TokenService,
    RefreshRepository,
    RefreshService,
    EnlacesRepository,
    EnlacesService,
    SesionGuard,
    ThrottleService,
    ThrottleGuard,
    ThrottleInterceptor,
    ThrottlePerfilGuard,
    ThrottlePerfilInterceptor,
    ThrottleEnviosService,
    ThrottleEnviosGuard,
  ],
  exports: [
    AuthRepository,
    AuthService,
    HashService,
    TokenService,
    RefreshRepository,
    RefreshService,
    EnlacesRepository,
    EnlacesService,
    SesionGuard,
    ThrottleService,
    ThrottleGuard,
    ThrottleInterceptor,
    ThrottlePerfilGuard,
    ThrottlePerfilInterceptor,
    ThrottleEnviosService,
    ThrottleEnviosGuard,
  ],
})
export class AuthModule {}
