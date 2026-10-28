import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpStatus,
  NestInterceptor,
  CallHandler,
  OnModuleDestroy,
} from '@nestjs/common';
import type { Request } from 'express';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { ErrorAplicacionException } from '../common/error.filter';

export const LIMITE_INTENTOS_FALLIDOS = 5;
export const VENTANA_TIEMPO_MS = 60 * 1000; // 1 minuto (RN-002)
export const MAX_IPS_THROTTLE = 10000; // Techo máximo de IPs en memoria para evitar fugas

/**
 * Obtiene el origen de red (IP del cliente) de la petición HTTP según la configuración de Express.
 * Delega en req.ip, que resuelve el origen real basándose en la configuración de 'trust proxy'
 * de Express y previene la elusión de límites mediante cabeceras manipuladas por el cliente (RN-002).
 */
export function obtenerIpCliente(req: Request): string {
  return req.ip || req.socket?.remoteAddress || '127.0.0.1';
}

/**
 * Servicio de control de tasa de intentos fallidos por IP (RN-002, RF-023).
 * Mantiene un límite estricto de capacidad en memoria y realiza purga periódica de entradas vencidas.
 */
@Injectable()
export class ThrottleService implements OnModuleDestroy {
  private readonly intentosPorIp = new Map<string, number[]>();
  private readonly intervaloPurga: NodeJS.Timeout | null = null;
  private capacidadMaxima: number = MAX_IPS_THROTTLE;

  constructor() {
    this.intervaloPurga = setInterval(() => this.purgarExpirados(), VENTANA_TIEMPO_MS);
    this.intervaloPurga.unref();
  }

  establecerCapacidadMaxima(capacidad: number): void {
    this.capacidadMaxima = capacidad;
  }

  onModuleDestroy(): void {
    if (this.intervaloPurga) {
      clearInterval(this.intervaloPurga);
    }
  }

  registrarFallo(ip: string, momento = Date.now()): void {
    // Si se alcanza la capacidad máxima con una IP nueva, purgar expirados
    if (this.intentosPorIp.size >= this.capacidadMaxima && !this.intentosPorIp.has(ip)) {
      this.purgarExpirados(momento);
      // Si sigue lleno tras purgar, expulsar la entrada más antigua (FIFO)
      if (this.intentosPorIp.size >= this.capacidadMaxima) {
        const primeraClave = this.intentosPorIp.keys().next().value;
        if (primeraClave !== undefined) {
          this.intentosPorIp.delete(primeraClave);
        }
      }
    }

    const intentos = this.limpiarAntiguos(ip, momento);
    intentos.push(momento);
    this.intentosPorIp.set(ip, intentos);
  }

  estaBloqueado(ip: string, momento = Date.now()): boolean {
    const intentos = this.limpiarAntiguos(ip, momento);
    return intentos.length >= LIMITE_INTENTOS_FALLIDOS;
  }

  /**
   * Purga global de todas las IPs cuyas marcas de tiempo han vencido sin esperar a su reconsulta.
   */
  purgarExpirados(ahora = Date.now()): void {
    for (const [ip, intentos] of this.intentosPorIp.entries()) {
      const recientes = intentos.filter((t) => ahora - t < VENTANA_TIEMPO_MS);
      if (recientes.length === 0) {
        this.intentosPorIp.delete(ip);
      } else {
        this.intentosPorIp.set(ip, recientes);
      }
    }
  }

  get tamano(): number {
    return this.intentosPorIp.size;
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
 * Interceptor que registra fallos de credenciales en ThrottleService ante CREDENCIALES_INVALIDAS.
 * Un intento exitoso no reinicia el contador de fallos (RN-002, EM-029).
 */
@Injectable()
export class ThrottleInterceptor implements NestInterceptor {
  constructor(private readonly throttleService: ThrottleService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<Request>();
    const ip = obtenerIpCliente(req);

    return next.handle().pipe(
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

/**
 * Clave de almacenamiento en ThrottleService para operaciones de perfil (RN-002, EM-029).
 */
export function claveThrottlePerfil(sub: string): string {
  return `usuario:${sub}`;
}

/**
 * Guard que limita los intentos fallidos de verificación de contraseña en las rutas de perfil
 * a un máximo de 5 por minuto por cuenta (RN-002, EM-029).
 */
@Injectable()
export class ThrottlePerfilGuard implements CanActivate {
  constructor(private readonly throttleService: ThrottleService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<{ user?: { sub?: string } }>();
    const sub = req.user?.sub;

    if (!sub) {
      return true;
    }

    if (this.throttleService.estaBloqueado(claveThrottlePerfil(sub))) {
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
 * Interceptor que registra fallos de contraseña (PASSWORD_INCORRECTA) en las rutas de perfil
 * contra la clave de la cuenta actual (RN-002, EM-029).
 */
@Injectable()
export class ThrottlePerfilInterceptor implements NestInterceptor {
  constructor(private readonly throttleService: ThrottleService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<{ user?: { sub?: string } }>();
    const sub = req.user?.sub;

    return next.handle().pipe(
      catchError((err: unknown) => {
        if (
          sub &&
          err instanceof ErrorAplicacionException &&
          err.codigo === 'PASSWORD_INCORRECTA'
        ) {
          this.throttleService.registrarFallo(claveThrottlePerfil(sub));
        }
        return throwError(() => err);
      }),
    );
  }
}

