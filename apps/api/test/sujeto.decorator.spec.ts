import { describe, it, expect } from 'vitest';
import { ExecutionContext, HttpStatus } from '@nestjs/common';
import { extraerSujeto } from '../src/auth/sujeto.decorator';
import { PeticionAutenticada } from '../src/auth/sesion.guard';
import { ErrorAplicacionException } from '../src/common/error.filter';

describe('Sujeto decorator (T039, Principio I)', () => {
  function crearContexto(
    request: Partial<PeticionAutenticada & { params?: Record<string, unknown>; query?: Record<string, unknown> }>,
  ): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as unknown as ExecutionContext;
  }

  it('entrega el identificador sub del usuario verificado procedente del token', () => {
    const subVerificado = 'usuario-real-token-uuid';
    const ctx = crearContexto({
      user: { sub: subVerificado },
    });

    const resultado = extraerSujeto(null, ctx);
    expect(resultado).toBe(subVerificado);
  });

  it('NUNCA extrae identificadores del cuerpo, de los parámetros ni de la query string (Principio I)', () => {
    const subVerificado = 'usuario-legitimo-uuid';
    const ctx = crearContexto({
      user: { sub: subVerificado },
      body: { idUser: 'intento-suplantacion-en-body', sub: 'otro-sub-en-body' },
      params: { id: 'intento-suplantacion-en-params', idUser: 'otro-en-params' },
      query: { idUser: 'intento-suplantacion-en-query' },
    });

    const resultado = extraerSujeto(null, ctx);

    // Debe ser SIEMPRE el sub verificado, jamás los valores inyectados por el cliente
    expect(resultado).toBe(subVerificado);
    expect(resultado).not.toBe('intento-suplantacion-en-body');
    expect(resultado).not.toBe('otro-sub-en-body');
    expect(resultado).not.toBe('intento-suplantacion-en-params');
    expect(resultado).not.toBe('intento-suplantacion-en-query');
  });

  it('si no hay sujeto autenticado en request.user lanza 401 (NO_AUTENTICADO)', () => {
    const ctx = crearContexto({});

    expect(() => extraerSujeto(null, ctx)).toThrow(ErrorAplicacionException);
    try {
      extraerSujeto(null, ctx);
    } catch (error) {
      expect((error as ErrorAplicacionException).getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      expect((error as ErrorAplicacionException).codigo).toBe('NO_AUTENTICADO');
    }
  });
});
