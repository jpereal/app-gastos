import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  StreamableFile,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

function esDecimal(valor: unknown): valor is Prisma.Decimal {
  if (!valor || typeof valor !== 'object') {
    return false;
  }
  return (
    valor instanceof Prisma.Decimal ||
    Prisma.Decimal.isDecimal(valor) ||
    ('toFixed' in valor &&
      'd' in valor &&
      'e' in valor &&
      's' in valor &&
      typeof (valor as { toFixed: unknown }).toFixed === 'function')
  );
}

/**
 * Recorre recursivamente estructuras de datos para convertir cualquier Decimal
 * a cadena con dos decimales exactos (Principio III).
 */
export function transformarDecimales(valor: unknown): unknown {
  if (valor === null || valor === undefined) {
    return valor;
  }

  if (esDecimal(valor)) {
    return valor.toFixed(2);
  }

  if (Array.isArray(valor)) {
    return valor.map((item) => transformarDecimales(item));
  }

  if (
    valor instanceof Date ||
    valor instanceof StreamableFile ||
    Buffer.isBuffer(valor)
  ) {
    return valor;
  }

  if (typeof valor === 'object') {
    const resultado: Record<string, unknown> = {};
    for (const [clave, val] of Object.entries(valor as Record<string, unknown>)) {
      resultado[clave] = transformarDecimales(val);
    }
    return resultado;
  }

  return valor;
}

/**
 * Interceptor global de serialización de importes (Principio III).
 * Asegura que ningún Prisma.Decimal se envíe como número JSON con coma flotante,
 * serializándolo siempre como cadena con dos decimales.
 */
@Injectable()
export class DecimalInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(map((data) => transformarDecimales(data)));
  }
}
