import { Module } from '@nestjs/common';

import { HashService } from './hash.service';
import { TokenService } from './token.service';
import { RefreshRepository } from './refresh.repository';
import { RefreshService } from './refresh.service';
import { SesionGuard } from './sesion.guard';

/**
 * Módulo del dominio auth (H-07, CONVENTIONS.md §3).
 * Registra y exporta los servicios y guards de la infraestructura de sesión.
 */
@Module({
  providers: [
    HashService,
    TokenService,
    RefreshRepository,
    RefreshService,
    SesionGuard,
  ],
  exports: [
    HashService,
    TokenService,
    RefreshRepository,
    RefreshService,
    SesionGuard,
  ],
})
export class AuthModule {}
