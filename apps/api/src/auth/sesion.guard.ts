import {
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import type {
  CanActivate,
  ExecutionContext,
} from '@nestjs/common';
import type { Request } from 'express';

import { TokenService } from './token.service';
import { ErrorAplicacionException } from '../common/error.filter';

export interface UsuarioAutenticado {
  sub: string;
}

export interface PeticionAutenticada extends Request {
  user?: UsuarioAutenticado;
}

/**
 * Guard de sesión (Principio I, RF-004, D-10).
 * Extrae la cookie HttpOnly `access_token`, valida su firma y vigencia,
 * y deposita el `sub` verificado en `req.user.sub`.
 * Si no hay cookie o el token es inválido/caducado, responde 401.
 */
@Injectable()
export class SesionGuard implements CanActivate {
  constructor(private readonly tokenService: TokenService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const accessToken = request.cookies?.['access_token'];

    if (!accessToken || typeof accessToken !== 'string') {
      throw new ErrorAplicacionException(
        'NO_AUTENTICADO',
        'Debes iniciar sesión para continuar',
        HttpStatus.UNAUTHORIZED,
      );
    }

    try {
      const payload = this.tokenService.verificarAccessToken(accessToken);
      (request as PeticionAutenticada).user = { sub: payload.sub };
      return true;
    } catch {
      throw new ErrorAplicacionException(
        'NO_AUTENTICADO',
        'Sesión no válida o expirada',
        HttpStatus.UNAUTHORIZED,
      );
    }
  }
}
