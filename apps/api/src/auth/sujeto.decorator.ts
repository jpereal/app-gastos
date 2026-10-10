import { createParamDecorator, HttpStatus } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';

import type { PeticionAutenticada } from './sesion.guard';
import { ErrorAplicacionException } from '../common/error.filter';

/**
 * Decorador de parámetro @Sujeto() (Principio I).
 * Extrae EXCLUSIVAMENTE el identificador de usuario (`sub`) establecido en `req.user`
 * por el SesionGuard tras verificar el token JWT.
 * Bajo NINGÚN concepto acepta o lee identificadores de req.body, req.params o req.query.
 */
export function extraerSujeto(_data: unknown, ctx: ExecutionContext): string {
  const request = ctx.switchToHttp().getRequest<PeticionAutenticada>();
  const sub = request.user?.sub;

  if (!sub || typeof sub !== 'string') {
    throw new ErrorAplicacionException(
      'NO_AUTENTICADO',
      'No se ha encontrado un sujeto autenticado en la sesión',
      HttpStatus.UNAUTHORIZED,
    );
  }

  return sub;
}

export const Sujeto = createParamDecorator(extraerSujeto);
