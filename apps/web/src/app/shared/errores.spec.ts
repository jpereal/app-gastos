import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it } from 'vitest';

import { mensajeDeError } from './errores';

describe('mensajeDeError (EM-003, EM-035)', () => {
  it('devuelve el mensaje del servidor en los errores 400 con cuerpo y mensaje', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: { codigo: 'VALIDACION', mensaje: 'La categoría seleccionada no existe o no está activa' },
    });
    expect(mensajeDeError(error, 'Error genérico')).toBe(
      'La categoría seleccionada no existe o no está activa',
    );
  });

  it('devuelve el mensaje genérico ante un error 401 aunque contenga mensaje', () => {
    const error = new HttpErrorResponse({
      status: 401,
      error: { codigo: 'NO_AUTENTICADO', mensaje: 'Sesión expirada' },
    });
    expect(mensajeDeError(error, 'Error genérico')).toBe('Error genérico');
  });

  it('devuelve el mensaje genérico ante un error 500', () => {
    const error = new HttpErrorResponse({
      status: 500,
      error: { codigo: 'ERROR_INTERNO', mensaje: 'Error interno en la base de datos' },
    });
    expect(mensajeDeError(error, 'Error genérico')).toBe('Error genérico');
  });

  it('devuelve el mensaje genérico ante un error de red (status 0)', () => {
    const error = new HttpErrorResponse({
      status: 0,
      error: new ProgressEvent('error'),
    });
    expect(mensajeDeError(error, 'Error genérico')).toBe('Error genérico');
  });

  it('devuelve el mensaje genérico ante un error 400 sin cuerpo o con mensaje en blanco', () => {
    const errorSinCuerpo = new HttpErrorResponse({ status: 400, error: null });
    expect(mensajeDeError(errorSinCuerpo, 'Error genérico')).toBe('Error genérico');

    const errorVacio = new HttpErrorResponse({ status: 400, error: { mensaje: '   ' } });
    expect(mensajeDeError(errorVacio, 'Error genérico')).toBe('Error genérico');
  });
});
