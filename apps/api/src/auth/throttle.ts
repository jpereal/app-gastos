import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpStatus,
  NestInterceptor,
  CallHandler,
} from '@nestjs/common';
import type { Request } from 'express';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

import { ErrorAplicacionException } from '../common/error.filter';

export const LIMITE_INTENTOS_FALLIDOS = 5;
export const VENTANA_TIEMPO_MS = 60 * 1000; // 1 minuto (RN-002)

/**
 * Obtiene el origen de red (IP del cliente) de la petición HTTP.
 */
export function obtenerIpCliente(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || '127.0.0.1';
}

/**
 * Servicio de control de tasa de intentos fallidos por IP (RN-002, RF-023).
 */
@Injectable()
export class ThrottleService {
  private readonly intentosPorIp = new Map<string, number[]>();

  registrarFallo(ip: string, momento = Date.now()): void {
    const intentos = this.limpiarAntiguos(ip, momento);
    intentos.push(momento);
    this.intentosPorIp.set(ip, intentos);
  }

  estaBloqueado(ip: string, momento = Date.now()): boolean {
    const intentos = this.limpiarAntiguos(ip, momento);
    return intentos.length >= LIMITE_INTENTOS_FALLIDOS;
  }

  limpiar(ip: string): void {
    this.intentosPorIp.delete(ip);
  }

  private limpiarAntiguos(ip: string, ahora: number): number[] {
    const historial = this.intentosPorIp.get(ip) ?? [];
    const recientes = historial.filter((t) => ahora - t < VENTANA_TIEMPO_MS);
    if (recientes.length === 0) {
      this.intentosPorIp.delete(ip);
    } else {
      this.intentosPorIp.set(ip, recientes);
    }
    return recientes;
  }
}

/**
 * Guard que bloquea la petición antes de consultar la base de datos si la IP ha superado
 * el umbral de 5 intentos fallidos en el último minuto (RN-002, RF-023).
 */
@Injectable()
export class ThrottleGuard implements CanActivate {
  constructor(private readonly throttleService: ThrottleService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const ip = obtenerIpCliente(req);

    if (this.throttleService.estaBloqueado(ip)) {
      throw new ErrorAplicacionException(
        'DEMASIADOS_INTENTOS',
        'Demasiados intentos. Inténtalo de nuevo en unos minutos',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }
}

/**
 * Interceptor que registra fallos de credenciales en ThrottleService o limpia el registro
 * si la autenticación resulta exitosa.
 */
@Injectable()
export class ThrottleInterceptor implements NestInterceptor {
  constructor(private readonly throttleService: ThrottleService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<Request>();
    const ip = obtenerIpCliente(req);

    return next.handle().pipe(
      tap(() => {
        this.throttleService.limpiar(ip);
      }),
      catchError((err: unknown) => {
        if (
          err instanceof ErrorAplicacionException &&
          err.codigo === 'CREDENCIALES_INVALIDAS'
        ) {
          this.throttleService.registrarFallo(ip);
        }
        return throwError(() => err);
      }),
    );
  }
}
