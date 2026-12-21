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
export const LIMITE_ENVIOS_POR_HORA = 10;
export const VENTANA_ENVIOS_MS = 60 * 60 * 1000; // 1 hora (RN-035)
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
 * Base común para el control de tasa en memoria por clave/IP con ventana deslizante y techo de capacidad.
 */
export class ControlTasaMemoria implements OnModuleDestroy {
  private readonly eventosPorClave = new Map<string, number[]>();
  private readonly intervaloPurga: NodeJS.Timeout | null = null;
  private capacidadMaxima: number = MAX_IPS_THROTTLE;

  constructor(
    protected readonly limite: number,
    protected readonly ventanaMs: number,
  ) {
    this.intervaloPurga = setInterval(() => this.purgarExpirados(), this.ventanaMs);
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

  protected registrarEvento(clave: string, momento = Date.now()): void {
    // Si se alcanza la capacidad máxima con una clave nueva, purgar expirados
    if (this.eventosPorClave.size >= this.capacidadMaxima && !this.eventosPorClave.has(clave)) {
      this.purgarExpirados(momento);
      // Si sigue lleno tras purgar, expulsar la entrada más antigua (FIFO)
      if (this.eventosPorClave.size >= this.capacidadMaxima) {
        const primeraClave = this.eventosPorClave.keys().next().value;
        if (primeraClave !== undefined) {
          this.eventosPorClave.delete(primeraClave);
        }
      }
    }

    const eventos = this.limpiarAntiguos(clave, momento);
    eventos.push(momento);
    this.eventosPorClave.set(clave, eventos);
  }

  estaBloqueado(clave: string, momento = Date.now()): boolean {
    const eventos = this.limpiarAntiguos(clave, momento);
    return eventos.length >= this.limite;
  }

  /**
   * Purga global de todas las claves cuyas marcas de tiempo han vencido sin esperar a su reconsulta.
   */
  purgarExpirados(ahora = Date.now()): void {
    for (const [clave, eventos] of this.eventosPorClave.entries()) {
      const recientes = eventos.filter((t) => ahora - t < this.ventanaMs);
      if (recientes.length === 0) {
        this.eventosPorClave.delete(clave);
      } else {
        this.eventosPorClave.set(clave, recientes);
      }
    }
  }

  get tamano(): number {
    return this.eventosPorClave.size;
  }

  private limpiarAntiguos(clave: string, ahora: number): number[] {
    const historial = this.eventosPorClave.get(clave) ?? [];
    const recientes = historial.filter((t) => ahora - t < this.ventanaMs);
    if (recientes.length === 0) {
      this.eventosPorClave.delete(clave);
    } else {
      this.eventosPorClave.set(clave, recientes);
    }
    return recientes;
  }
}

/**
 * Servicio de control de tasa de intentos fallidos por IP (RN-002, RF-023).
 * Mantiene un límite estricto de capacidad en memoria y realiza purga periódica de entradas vencidas.
 */
@Injectable()
export class ThrottleService extends ControlTasaMemoria {
  constructor() {
    super(LIMITE_INTENTOS_FALLIDOS, VENTANA_TIEMPO_MS);
  }

  registrarFallo(ip: string, momento = Date.now()): void {
    this.registrarEvento(ip, momento);
  }
}

/**
 * Servicio de control de tasa de peticiones de envío de correo por origen de red (RN-035, D-79).
 * Máximo 10 peticiones por hora y origen de red, envíen o no un correo.
 */
@Injectable()
export class ThrottleEnviosService extends ControlTasaMemoria {
  constructor() {
    super(LIMITE_ENVIOS_POR_HORA, VENTANA_ENVIOS_MS);
  }

  registrarPeticion(ip: string, momento = Date.now()): void {
    this.registrarEvento(ip, momento);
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
 * Guard que limita las peticiones de envío de correo por origen de red a 10 por hora (RN-035, D-79).
 */
@Injectable()
export class ThrottleEnviosGuard implements CanActivate {
  constructor(private readonly throttleEnviosService: ThrottleEnviosService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const ip = obtenerIpCliente(req);

    if (this.throttleEnviosService.estaBloqueado(ip)) {
      throw new ErrorAplicacionException(
        'DEMASIADOS_ENVIOS',
        'Demasiadas peticiones de envío. Inténtalo de nuevo más tarde',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    this.throttleEnviosService.registrarPeticion(ip);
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

