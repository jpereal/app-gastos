import { HttpStatus } from '@nestjs/common';
import { ErrorAplicacionException } from '../common/error.filter';
import { esFechaCalendarioValida } from '../common/fecha-validator';

/**
 * Datos de entrada para codificar un cursor de paginación (D-20).
 * Admite tanto notación camelCase como snake_case.
 */
export interface DatosCursor {
  fechaMovimiento?: string;
  fecha_movimiento?: string;
  createdAt?: string | Date;
  created_at?: string | Date;
  codPublico?: string;
  cod_publico?: string;
  f?: string;
  c?: string | Date;
  p?: string;
}

/**
 * Cursor decodificado con los tres criterios de orden determinista (D-20).
 * Expone tanto camelCase como snake_case para compatibilidad total con repositorios y pruebas.
 */
export interface CursorMovimiento {
  fechaMovimiento: string;
  createdAt: string;
  codPublico: string;
  fecha_movimiento: string;
  created_at: string;
  cod_publico: string;
}

const INSTANTE_REGEX = /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:0\d|1[0-5]):?[0-5]\d)$/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BASE64URL_REGEX = /^[A-Za-z0-9_-]+$/;

/**
 * Codifica en base64url un JSON con fecha_movimiento, created_at y cod_publico (D-20).
 * Incluye tanto claves compactas (f, c, p) como nombres descriptivos.
 */
export function codificarCursor(datos: DatosCursor): string {
  const fecha = datos.fechaMovimiento ?? datos.fecha_movimiento ?? datos.f;
  const rawCreatedAt = datos.createdAt ?? datos.created_at ?? datos.c;
  const codPublico = datos.codPublico ?? datos.cod_publico ?? datos.p;

  if (!fecha || !rawCreatedAt || !codPublico) {
    throw new ErrorAplicacionException(
      'VALIDACION',
      'No se puede codificar un cursor con campos incompletos',
      HttpStatus.BAD_REQUEST,
    );
  }

  const createdAt = rawCreatedAt instanceof Date ? rawCreatedAt.toISOString() : String(rawCreatedAt);

  const payload = {
    f: fecha,
    c: createdAt,
    p: codPublico,
    fecha_movimiento: fecha,
    created_at: createdAt,
    cod_publico: codPublico,
  };

  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
}

/**
 * Decodifica y valida un cursor en base64url (RF-053, RF-067, D-20).
 * Comprueba formato de fecha real de calendario (YYYY-MM-DD), instante ISO válido y UUID v4.
 * Responde 400 VALIDACION ante cualquier cursor mal formado o manipulado, nunca 500.
 */
export function decodificarCursor(cursor: string): CursorMovimiento {
  if (typeof cursor !== 'string' || cursor.length === 0 || cursor.length > 300) {
    throw new ErrorAplicacionException(
      'VALIDACION',
      'El cursor de paginación no es válido',
      HttpStatus.BAD_REQUEST,
    );
  }

  if (!BASE64URL_REGEX.test(cursor)) {
    throw new ErrorAplicacionException(
      'VALIDACION',
      'El cursor de paginación contiene caracteres no válidos',
      HttpStatus.BAD_REQUEST,
    );
  }

  let parsed: unknown;
  try {
    const jsonStr = Buffer.from(cursor, 'base64url').toString('utf8');
    parsed = JSON.parse(jsonStr);
  } catch {
    throw new ErrorAplicacionException(
      'VALIDACION',
      'El cursor de paginación no tiene un formato válido',
      HttpStatus.BAD_REQUEST,
    );
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new ErrorAplicacionException(
      'VALIDACION',
      'El cursor de paginación no contiene un objeto válido',
      HttpStatus.BAD_REQUEST,
    );
  }

  const obj = parsed as Record<string, unknown>;
  const fecha = (obj['f'] ?? obj['fecha_movimiento'] ?? obj['fechaMovimiento']) as unknown;
  const createdAt = (obj['c'] ?? obj['created_at'] ?? obj['createdAt']) as unknown;
  const codPublico = (obj['p'] ?? obj['cod_publico'] ?? obj['codPublico']) as unknown;

  if (typeof fecha !== 'string' || !esFechaCalendarioValida(fecha)) {
    throw new ErrorAplicacionException(
      'VALIDACION',
      'La fecha del cursor de paginación no es válida',
      HttpStatus.BAD_REQUEST,
    );
  }

  if (
    typeof createdAt !== 'string' ||
    !INSTANTE_REGEX.test(createdAt) ||
    !esFechaCalendarioValida(createdAt.slice(0, 10)) ||
    isNaN(Date.parse(createdAt))
  ) {
    throw new ErrorAplicacionException(
      'VALIDACION',
      'El instante de creación del cursor de paginación no es válido',
      HttpStatus.BAD_REQUEST,
    );
  }

  if (typeof codPublico !== 'string' || !UUID_REGEX.test(codPublico)) {
    throw new ErrorAplicacionException(
      'VALIDACION',
      'El identificador público del cursor de paginación no es válido',
      HttpStatus.BAD_REQUEST,
    );
  }

  return {
    fechaMovimiento: fecha,
    createdAt,
    codPublico,
    fecha_movimiento: fecha,
    created_at: createdAt,
    cod_publico: codPublico,
  };
}
