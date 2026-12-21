import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { randomBytes } from 'crypto';

import type { CodigoError, ErrorRespuesta } from '@gastos/shared';

export const MENSAJE_RECURSO_INEXISTENTE = 'El recurso solicitado no existe';

const CODIGOS_ERROR_VALIDOS = new Set<CodigoError>([
  'VALIDACION',
  'CREDENCIALES_INVALIDAS',
  'EMAIL_YA_REGISTRADO',
  'NO_AUTENTICADO',
  'SESION_EXPIRADA',
  'NO_ENCONTRADO',
  'PASSWORD_INCORRECTA',
  'PASSWORD_REPETIDA',
  'DEMASIADOS_INTENTOS',
  'CATEGORIA_NO_VALIDA',
  'CATEGORIA_DESACTIVADA',
  'NOMBRE_REPETIDO',
  'LIMITE_CATEGORIAS',
  'LIMITE_RECURRENTES',
  'CORREO_SIN_VERIFICAR',
  'ENLACE_NO_VALIDO',
  'DEMASIADOS_ENVIOS',
  'ERROR_INTERNO',
]);

function esErrorParserJson(msg: string): boolean {
  return (
    msg.includes('is not valid JSON') ||
    msg.includes('JSON input') ||
    msg.includes('in JSON at') ||
    (msg.startsWith('Unexpected ') && msg.includes('JSON'))
  );
}

function traducirMensajeValidacion(msg: string): string {
  // Errores del parser de cuerpo (SyntaxError de JSON.parse, mapeado por Nest a 400)
  if (esErrorParserJson(msg)) {
    return 'El cuerpo de la petición no es un JSON válido';
  }
  // Errores de decodificación de URI en parámetros de ruta (router de Express)
  if (msg.includes('Failed to decode param')) {
    return 'La ruta de la petición no es válida';
  }
  if (msg.includes('should not exist')) {
    const prop = msg.match(/property (.*) should not exist/)?.[1];
    return prop ? `El campo '${prop}' no está permitido` : 'Campo no permitido en la petición';
  }
  if (msg.includes('Validation failed (numeric string is expected)')) {
    return 'El valor debe ser un número entero';
  }
  if (msg.includes('must be an email')) {
    return 'El correo electrónico no es válido';
  }
  if (msg.includes('must be longer than or equal to')) {
    return 'El campo no cumple con la longitud mínima requerida';
  }
  if (msg.includes('must be shorter than or equal to')) {
    return 'El campo supera la longitud máxima permitida';
  }
  if (msg.includes('should not be empty')) {
    return 'El campo no puede estar vacío';
  }
  if (msg.includes('must be a string')) {
    return 'El valor debe ser una cadena de texto';
  }
  if (msg.includes('must be an integer number')) {
    return 'El valor debe ser un número entero';
  }
  return msg;
}

/**
 * Excepción de aplicación con código semántico de contrato OpenAPI.
 */
export class ErrorAplicacionException extends HttpException {
  constructor(
    public readonly codigo: CodigoError,
    mensaje: string,
    estado: HttpStatus,
  ) {
    super({ codigo, mensaje }, estado);
  }
}

/**
 * Filtro global de excepciones (RF-130, RF-131, Principio IV).
 * Garantiza que todo error responde con la estructura {codigo, mensaje, idCorrelacion}
 * y que ninguna traza técnica, nombre de tabla o SQL se filtre al cliente.
 */
@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(ErrorFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const idCorrelacion = randomBytes(4).toString('hex');

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let codigo: CodigoError = 'ERROR_INTERNO';
    let mensaje = 'Ha ocurrido un error. Inténtalo de nuevo más tarde';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      // Principio I / Contrato OpenAPI: No se devuelve 403 en ningún punto
      const eraProhibido = status === HttpStatus.FORBIDDEN;
      if (status === HttpStatus.FORBIDDEN) {
        status = HttpStatus.NOT_FOUND;
      }

      if (status >= 500) {
        // H-02: Cualquier 5xx NUNCA expone el mensaje técnico interno al cliente (Principio IV)
        codigo = 'ERROR_INTERNO';
        mensaje = 'Ha ocurrido un error. Inténtalo de nuevo más tarde';
      } else {
        // Errores 4xx
        if (typeof res === 'object' && res !== null) {
          const obj = res as Record<string, unknown>;

          if (typeof obj['codigo'] === 'string' && CODIGOS_ERROR_VALIDOS.has(obj['codigo'] as CodigoError)) {
            codigo = obj['codigo'] as CodigoError;
          } else {
            codigo = this.mapearCodigoPorEstado(status);
          }

          if (typeof obj['mensaje'] === 'string') {
            mensaje = obj['mensaje'];
          } else if (Array.isArray(obj['message'])) {
            codigo = 'VALIDACION';
            mensaje = (obj['message'] as string[]).map((m) => traducirMensajeValidacion(String(m))).join('; ');
          } else if (typeof obj['message'] === 'string') {
            if (status === HttpStatus.NOT_FOUND && obj['message'].startsWith('Cannot ')) {
              mensaje = 'No se ha encontrado el recurso solicitado';
            } else if (codigo === 'VALIDACION') {
              mensaje = traducirMensajeValidacion(obj['message']);
            } else {
              mensaje = obj['message'];
            }
          }
        } else if (typeof res === 'string') {
          codigo = this.mapearCodigoPorEstado(status);
          mensaje = status === HttpStatus.NOT_FOUND && res.startsWith('Cannot ')
            ? 'No se ha encontrado el recurso solicitado'
            : res;
        }

        if (eraProhibido) {
          codigo = 'NO_ENCONTRADO';
          mensaje = MENSAJE_RECURSO_INEXISTENTE;
        }
      }
    }

    // Registrar traza técnica completa únicamente en el servidor, vinculada al idCorrelacion
    const traza = exception instanceof Error ? exception.stack : JSON.stringify(exception);
    const mensajeDetallado = exception instanceof Error ? exception.message : String(exception);
    const linea = `[${idCorrelacion}] ${request?.method ?? 'UNKNOWN'} ${request?.url ?? ''} - ${status} ${codigo}: ${mensajeDetallado}`;
    if (status >= 500) {
      this.logger.error(linea, traza);
    } else {
      this.logger.warn(linea);
    }

    const cuerpoRespuesta: ErrorRespuesta = {
      codigo,
      mensaje,
      idCorrelacion,
    };

    response.status(status).json(cuerpoRespuesta);
  }

  private mapearCodigoPorEstado(estado: number): CodigoError {
    switch (estado) {
      case HttpStatus.BAD_REQUEST:
        return 'VALIDACION';
      case HttpStatus.UNAUTHORIZED:
        return 'NO_AUTENTICADO';
      case HttpStatus.FORBIDDEN:
      case HttpStatus.NOT_FOUND:
        return 'NO_ENCONTRADO';
      case HttpStatus.CONFLICT:
        return 'VALIDACION';
      case HttpStatus.GONE:
        return 'ENLACE_NO_VALIDO';
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'DEMASIADOS_INTENTOS';
      default:
        return 'ERROR_INTERNO';
    }
  }
}
