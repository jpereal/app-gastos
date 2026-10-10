import { describe, it, expect, vi } from 'vitest';
import { ArgumentsHost, HttpStatus, BadRequestException, Logger } from '@nestjs/common';
import { ErrorFilter, ErrorAplicacionException } from '../src/common/error.filter';
import { Response, Request } from 'express';

describe('ErrorFilter (T031, RF-131, Principio IV)', () => {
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
      mockResponse,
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
    expect(jsonResponse).toHaveProperty('codigo', 'ERROR_INTERNO');
    expect(jsonResponse).toHaveProperty('mensaje', 'Ha ocurrido un error. Inténtalo de nuevo más tarde');
    expect(jsonResponse).toHaveProperty('idCorrelacion');
    expect(typeof jsonResponse.idCorrelacion).toBe('string');
    expect(jsonResponse.idCorrelacion).toHaveLength(8);

    // No debe exponer la traza ni el mensaje interno en la respuesta
    expect(JSON.stringify(jsonResponse)).not.toContain('Database connection failed');
    expect(JSON.stringify(jsonResponse)).not.toContain('secrets');
    expect(jsonResponse).not.toHaveProperty('stack');

    // La traza sí debe quedar registrada en el log del servidor vinculada al idCorrelacion
    expect(errorSpy).toHaveBeenCalled();
    const logCall = errorSpy.mock.calls[0];
    expect(logCall[0]).toContain(jsonResponse.idCorrelacion as string);
    expect(logCall[0]).toContain('Database connection failed');

    errorSpy.mockRestore();
  });

  it('un error de validación (400) devuelve codigo VALIDACION y el mensaje correspondiente', () => {
    const errorSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    const { host, obtenerResultado } = crearMockHost();
    const validacionException = new BadRequestException(['El importe debe ser mayor que cero']);

    filter.catch(validacionException, host);

    const { statusCode, jsonResponse } = obtenerResultado();

    expect(statusCode).toBe(HttpStatus.BAD_REQUEST);
    expect(jsonResponse.codigo).toBe('VALIDACION');
    expect(jsonResponse.mensaje).toBe('El importe debe ser mayor que cero');
    expect(typeof jsonResponse.idCorrelacion).toBe('string');
    expect(jsonResponse).not.toHaveProperty('stack');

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
    expect(typeof jsonResponse.idCorrelacion).toBe('string');
    expect(jsonResponse).not.toHaveProperty('stack');

    errorSpy.mockRestore();
  });
});
