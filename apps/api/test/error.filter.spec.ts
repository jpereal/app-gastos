import { describe, it, expect, vi } from 'vitest';
import {
  ArgumentsHost,
  HttpStatus,
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { ErrorFilter, ErrorAplicacionException } from '../src/common/error.filter';

describe('ErrorFilter (T031, RF-131, Principio IV - revisión F2)', () => {
  const filter = new ErrorFilter();

  function crearMockHost() {
    let statusCode = 200;
    let jsonResponse: unknown = null;

    const mockResponse = {
      status: vi.fn().mockImplementation((code: number) => {
        statusCode = code;
        return mockResponse;
      }),
      json: vi.fn().mockImplementation((payload: unknown) => {
        jsonResponse = payload;
        return mockResponse;
      }),
    } as unknown as Response;

    const mockRequest = {
      method: 'GET',
      url: '/api/test',
    } as unknown as Request;

    const mockHost = {
      switchToHttp: () => ({
        getResponse: () => mockResponse,
        getRequest: () => mockRequest,
      }),
    } as unknown as ArgumentsHost;

    return {
      host: mockHost,
      obtenerResultado: () => ({ statusCode, jsonResponse: jsonResponse as Record<string, unknown> }),
    };
  }

  it('un error inesperado (500) devuelve envoltura genérica y no expone detalles técnicos en la respuesta', () => {
    const errorSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    const { host, obtenerResultado } = crearMockHost();
    const errorInterno = new Error('Database connection failed: SELECT * FROM secrets');

    filter.catch(errorInterno, host);

    const { statusCode, jsonResponse } = obtenerResultado();

    expect(statusCode).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(jsonResponse.codigo).toBe('ERROR_INTERNO');
    expect(jsonResponse.mensaje).toBe('Ha ocurrido un error. Inténtalo de nuevo más tarde');
    expect(jsonResponse.idCorrelacion).toBeDefined();

    expect(JSON.stringify(jsonResponse)).not.toContain('Database connection failed');
    expect(JSON.stringify(jsonResponse)).not.toContain('secrets');

    errorSpy.mockRestore();
  });

  it('InternalServerErrorException (H-02) NUNCA reenvía el mensaje técnico al cliente', () => {
    const errorSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    const { host, obtenerResultado } = crearMockHost();
    const excepcion500 = new InternalServerErrorException(
      'relation "f_gasto" does not exist at SELECT * FROM f_gasto',
    );

    filter.catch(excepcion500, host);

    const { statusCode, jsonResponse } = obtenerResultado();

    expect(statusCode).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(jsonResponse.codigo).toBe('ERROR_INTERNO');
    expect(jsonResponse.mensaje).toBe('Ha ocurrido un error. Inténtalo de nuevo más tarde');
    expect(JSON.stringify(jsonResponse)).not.toContain('f_gasto');
    expect(JSON.stringify(jsonResponse)).not.toContain('SELECT');

    // La traza sí queda registrada en el log del servidor
    expect(errorSpy).toHaveBeenCalled();
    const logCall = errorSpy.mock.calls[0];
    expect(logCall[0]).toContain('relation "f_gasto" does not exist');

    errorSpy.mockRestore();
  });

  it('NotFoundException de Nest convierte "Cannot GET ..." a castellano', () => {
    const errorSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    const { host, obtenerResultado } = crearMockHost();
    const error404 = new NotFoundException('Cannot GET /api/ruta-inexistente');

    filter.catch(error404, host);

    const { statusCode, jsonResponse } = obtenerResultado();

    expect(statusCode).toBe(HttpStatus.NOT_FOUND);
    expect(jsonResponse.codigo).toBe('NO_ENCONTRADO');
    expect(jsonResponse.mensaje).toBe('No se ha encontrado el recurso solicitado');

    errorSpy.mockRestore();
  });

  it('un error 403 (ForbiddenException) NUNCA se devuelve como 403: se convierte a 404 (H-15)', () => {
    const errorSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    const { host, obtenerResultado } = crearMockHost();
    const error403 = new ForbiddenException('Acceso denegado');

    filter.catch(error403, host);

    const { statusCode, jsonResponse } = obtenerResultado();

    // Principio I / Contrato OpenAPI: No se devuelve 403 en ningún punto
    expect(statusCode).toBe(HttpStatus.NOT_FOUND);
    expect(statusCode).not.toBe(HttpStatus.FORBIDDEN);
    expect(jsonResponse.codigo).toBe('NO_ENCONTRADO');
    expect(jsonResponse.mensaje).toBe('El recurso solicitado no existe');

    errorSpy.mockRestore();
  });

  it('new ForbiddenException() sin argumentos sale como 404 NO_ENCONTRADO con mensaje de recurso inexistente (EM-011)', () => {
    const errorSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    const { host, obtenerResultado } = crearMockHost();
    const error403 = new ForbiddenException();

    filter.catch(error403, host);

    const { statusCode, jsonResponse } = obtenerResultado();

    expect(statusCode).toBe(HttpStatus.NOT_FOUND);
    expect(jsonResponse.codigo).toBe('NO_ENCONTRADO');
    expect(jsonResponse.mensaje).toBe('El recurso solicitado no existe');
    expect(JSON.stringify(jsonResponse)).not.toContain('Forbidden');

    errorSpy.mockRestore();
  });

  it('los mensajes de validación de class-validator se traducen a castellano (H-03)', () => {
    const errorSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    const { host, obtenerResultado } = crearMockHost();
    const validacionException = new BadRequestException([
      'property campoNoPermitido should not exist',
      'email must be an email',
    ]);

    filter.catch(validacionException, host);

    const { statusCode, jsonResponse } = obtenerResultado();

    expect(statusCode).toBe(HttpStatus.BAD_REQUEST);
    expect(jsonResponse.codigo).toBe('VALIDACION');
    expect(jsonResponse.mensaje).toContain("El campo 'campoNoPermitido' no está permitido");
    expect(jsonResponse.mensaje).toContain('El correo electrónico no es válido');
    expect(jsonResponse.mensaje).not.toContain('should not exist');

    errorSpy.mockRestore();
  });

  it('una excepción de aplicación custom devuelve su código semántico de contrato OpenAPI', () => {
    const errorSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    const { host, obtenerResultado } = crearMockHost();
    const excepcion = new ErrorAplicacionException(
      'CREDENCIALES_INVALIDAS',
      'Correo electrónico o contraseña incorrectos',
      HttpStatus.UNAUTHORIZED,
    );

    filter.catch(excepcion, host);

    const { statusCode, jsonResponse } = obtenerResultado();

    expect(statusCode).toBe(HttpStatus.UNAUTHORIZED);
    expect(jsonResponse.codigo).toBe('CREDENCIALES_INVALIDAS');
    expect(jsonResponse.mensaje).toBe('Correo electrónico o contraseña incorrectos');

    errorSpy.mockRestore();
  });

  it('cubre los códigos de error de la V8: CORREO_SIN_VERIFICAR (401), ENLACE_NO_VALIDO (410) y DEMASIADOS_ENVIOS (429) (T382)', () => {
    const warnSpy = vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});

    const casos: Array<{
      codigo: 'CORREO_SIN_VERIFICAR' | 'ENLACE_NO_VALIDO' | 'DEMASIADOS_ENVIOS';
      mensaje: string;
      estado: HttpStatus;
    }> = [
      {
        codigo: 'CORREO_SIN_VERIFICAR',
        mensaje: 'Falta verificar tu correo',
        estado: HttpStatus.UNAUTHORIZED,
      },
      {
        codigo: 'ENLACE_NO_VALIDO',
        mensaje: 'Este enlace ya no vale',
        estado: HttpStatus.GONE,
      },
      {
        codigo: 'DEMASIADOS_ENVIOS',
        mensaje: 'Espera un minuto antes de pedir otro enlace',
        estado: HttpStatus.TOO_MANY_REQUESTS,
      },
    ];

    for (const caso of casos) {
      const { host, obtenerResultado } = crearMockHost();
      filter.catch(new ErrorAplicacionException(caso.codigo, caso.mensaje, caso.estado), host);
      const { statusCode, jsonResponse } = obtenerResultado();

      expect(statusCode).toBe(caso.estado);
      expect(jsonResponse.codigo).toBe(caso.codigo);
      expect(jsonResponse.mensaje).toBe(caso.mensaje);
      expect(jsonResponse.idCorrelacion).toBeDefined();
    }

    warnSpy.mockRestore();
  });

  it('traduce el error por defecto de ParseIntPipe al castellano (RF-131)', () => {
    const errorSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    const { host, obtenerResultado } = crearMockHost();
    const excepcion = new BadRequestException('Validation failed (numeric string is expected)');

    filter.catch(excepcion, host);

    const { statusCode, jsonResponse } = obtenerResultado();

    expect(statusCode).toBe(HttpStatus.BAD_REQUEST);
    expect(jsonResponse.codigo).toBe('VALIDACION');
    expect(jsonResponse.mensaje).toBe('El valor debe ser un número entero');

    errorSpy.mockRestore();
  });

  it('registra los 4xx como warn sin traza y con idCorrelacion (EM-012)', () => {
    const errorSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
    const { host, obtenerResultado } = crearMockHost();
    const badRequest = new BadRequestException('Petición incorrecta');

    filter.catch(badRequest, host);

    const { statusCode, jsonResponse } = obtenerResultado();
    expect(statusCode).toBe(HttpStatus.BAD_REQUEST);

    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy.mock.calls[0].length).toBe(1);
    expect(warnSpy.mock.calls[0][0]).toContain(jsonResponse.idCorrelacion);
    expect(errorSpy).not.toHaveBeenCalled();

    warnSpy.mockRestore();
    errorSpy.mockRestore();
  });

  it('registra los 5xx como error con traza y con idCorrelacion (EM-012)', () => {
    const errorSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
    const { host, obtenerResultado } = crearMockHost();
    const errorGenerico = new Error('Fallo inesperado del sistema');

    filter.catch(errorGenerico, host);

    const { statusCode, jsonResponse } = obtenerResultado();
    expect(statusCode).toBe(HttpStatus.INTERNAL_SERVER_ERROR);

    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy.mock.calls[0][0]).toContain(jsonResponse.idCorrelacion);
    expect(errorSpy.mock.calls[0][1]).toBeDefined();
    expect(warnSpy).not.toHaveBeenCalled();

    warnSpy.mockRestore();
    errorSpy.mockRestore();
  });

  describe('errores del parser JSON y URI (EM-014)', () => {
    it.each(['{"a":', '{a:1}', '{"a":1,}'])(
      'traduce el error de JSON.parse("%s") a mensaje en castellano',
      (jsonInvalido) => {
        let mensajeError = '';
        try {
          JSON.parse(jsonInvalido);
        } catch (e) {
          mensajeError = (e as Error).message;
        }

        const warnSpy = vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
        const { host, obtenerResultado } = crearMockHost();
        const excepcion = new BadRequestException(mensajeError);

        filter.catch(excepcion, host);

        const { statusCode, jsonResponse } = obtenerResultado();
        expect(statusCode).toBe(HttpStatus.BAD_REQUEST);
        expect(jsonResponse.codigo).toBe('VALIDACION');
        expect(jsonResponse.mensaje).toBe('El cuerpo de la petición no es un JSON válido');

        warnSpy.mockRestore();
      },
    );

    it("un campo no permitido llamado JSON responde con 'El campo \"JSON\" no está permitido' y no como error de parser (R-3)", () => {
      const warnSpy = vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
      const { host, obtenerResultado } = crearMockHost();
      const excepcionArray = new BadRequestException(['property JSON should not exist']);

      filter.catch(excepcionArray, host);

      const { statusCode, jsonResponse } = obtenerResultado();
      expect(statusCode).toBe(HttpStatus.BAD_REQUEST);
      expect(jsonResponse.codigo).toBe('VALIDACION');
      expect(jsonResponse.mensaje).toBe("El campo 'JSON' no está permitido");

      const excepcionString = new BadRequestException('property JSON should not exist');
      filter.catch(excepcionString, host);
      const resString = obtenerResultado();
      expect(resString.jsonResponse.mensaje).toBe("El campo 'JSON' no está permitido");

      warnSpy.mockRestore();
    });
  });
});
