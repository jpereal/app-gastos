import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { randomBytes } from 'crypto';
import { CodigoError, ErrorRespuesta } from '@gastos/shared';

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
 * y que ninguna traza técnica se filtre al cliente.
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

      if (typeof res === 'object' && res !== null) {
        const obj = res as Record<string, unknown>;

        if (typeof obj['codigo'] === 'string') {
          codigo = obj['codigo'] as CodigoError;
        } else {
          codigo = this.mapearCodigoPorEstado(status);
        }

        if (typeof obj['mensaje'] === 'string') {
          mensaje = obj['mensaje'];
        } else if (Array.isArray(obj['message'])) {
          codigo = 'VALIDACION';
          mensaje = obj['message'].join('; ');
        } else if (typeof obj['message'] === 'string') {
          mensaje = obj['message'];
        }
      } else if (typeof res === 'string') {
        codigo = this.mapearCodigoPorEstado(status);
        mensaje = res;
      }
    }

    // Registrar traza técnica completa únicamente en el servidor, vinculada al idCorrelacion
    const traza = exception instanceof Error ? exception.stack : JSON.stringify(exception);
    const mensajeDetallado = exception instanceof Error ? exception.message : String(exception);
    this.logger.error(
      `[${idCorrelacion}] ${request?.method ?? 'UNKNOWN'} ${request?.url ?? ''} - ${status} ${codigo}: ${mensajeDetallado}`,
      traza,
    );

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
        return 'EMAIL_YA_REGISTRADO';
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'DEMASIADOS_INTENTOS';
      default:
        return 'ERROR_INTERNO';
    }
  }
}
