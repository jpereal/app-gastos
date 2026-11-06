import { Inject, Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

import { parsearDuracionMs } from '../config/env';
import type { ConfiguracionEntorno } from '../config/env';
import { CONFIGURACION_ENTORNO } from '../config/config.module';

export interface TokenPayload {
  sub: string;
  iat: number;
  exp: number;
}

/**
 * Servicio de emisión y verificación de tokens de acceso JWT (RF-024, D-10).
 * Firma mediante HS256 y garantiza que el payload contenga únicamente sub, iat y exp.
 */
@Injectable()
export class TokenService {
  private readonly secreto: string;
  private readonly accessTtlSegundos: number;
  public readonly accessTtlMs: number;

  constructor(
    @Inject(CONFIGURACION_ENTORNO)
    config: ConfiguracionEntorno,
  ) {
    this.secreto = config.JWT_SECRET;
    this.accessTtlMs = config.accessTtlMs ?? parsearDuracionMs(config.JWT_ACCESS_TTL, 'JWT_ACCESS_TTL');
    this.accessTtlSegundos = Math.floor(this.accessTtlMs / 1000);
  }

  /**
   * Emite un token de acceso firmado con HS256.
   * El payload contiene únicamente el identificador de usuario `sub`.
   */
  firmarAccessToken(sub: string): string {
    return jwt.sign({ sub }, this.secreto, {
      algorithm: 'HS256',
      expiresIn: this.accessTtlSegundos,
    });
  }

  /**
   * Verifica la firma HS256 del token de acceso y la presencia del identificador sub (H-10).
   * Rechaza tokens manipulados, caducados o con algoritmos no autorizados.
   */
  verificarAccessToken(token: string): TokenPayload {
    const decodificado = jwt.verify(token, this.secreto, {
      algorithms: ['HS256'],
    }) as Record<string, unknown>;

    if (typeof decodificado['sub'] !== 'string') {
      throw new Error('El token no contiene un sub válido');
    }

    return {
      sub: decodificado['sub'],
      iat: decodificado['iat'] as number,
      exp: decodificado['exp'] as number,
    };
  }
}
