import { HttpErrorResponse } from '@angular/common/http';

import type { ErrorRespuesta } from '@gastos/shared';

/**
 * Devuelve el mensaje del servidor en los errores 4xx, pensado para mostrarse (ErrorRespuesta.mensaje),
 * y el genérico en los demás casos: red, 5xx, o 401 (lo gestiona el interceptor de refresco) (EM-003, EM-035).
 */
export function mensajeDeError(error: unknown, generico: string): string {
  if (
    error instanceof HttpErrorResponse &&
    error.status >= 400 &&
    error.status < 500 &&
    error.status !== 401
  ) {
    const mensaje = (error.error as Partial<ErrorRespuesta> | null)?.mensaje;
    if (typeof mensaje === 'string' && mensaje.trim() !== '') {
      return mensaje;
    }
  }
  return generico;
}
