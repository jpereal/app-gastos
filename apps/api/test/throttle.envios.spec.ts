import { ExecutionContext, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  LIMITE_ENVIOS_POR_HORA,
  ThrottleEnviosGuard,
  ThrottleEnviosService,
  VENTANA_ENVIOS_MS,
} from '../src/auth/throttle';
import { ErrorAplicacionException } from '../src/common/error.filter';

describe('Límite de envíos por origen de red (T389, RN-035, D-79)', () => {
  let service: ThrottleEnviosService;
  let guard: ThrottleEnviosGuard;

  function crearContextoHttp(ip: string): ExecutionContext {
    const req = {
      ip,
      headers: {},
      socket: { remoteAddress: ip },
    } as unknown as Request;

    return {
      switchToHttp: () => ({
        getRequest: () => req,
        getResponse: () => ({}) as Response,
      }),
    } as unknown as ExecutionContext;
  }

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-21T12:00:00.000Z'));
    service = new ThrottleEnviosService();
    guard = new ThrottleEnviosGuard(service);
  });

  afterEach(() => {
    service.onModuleDestroy();
    vi.useRealTimers();
  });

  it('permite 10 peticiones en una hora y rechaza la undécima con 429 DEMASIADOS_ENVIOS', () => {
    const ctx = crearContextoHttp('198.51.100.10');

    for (let i = 0; i < LIMITE_ENVIOS_POR_HORA; i++) {
      expect(guard.canActivate(ctx)).toBe(true);
    }

    try {
      guard.canActivate(ctx);
      expect.fail('Debería haber lanzado ErrorAplicacionException');
    } catch (err) {
      expect(err).toBeInstanceOf(ErrorAplicacionException);
      const ex = err as ErrorAplicacionException;
      expect(ex.getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
      expect(ex.codigo).toBe('DEMASIADOS_ENVIOS');
      const res = ex.getResponse() as { mensaje: string };
      expect(res.mensaje).toBe('Espera un minuto antes de pedir otro enlace');
    }
  });

  it('mantiene independientes los contadores de dos orígenes de red distintos', () => {
    const ctxA = crearContextoHttp('198.51.100.1');
    const ctxB = crearContextoHttp('198.51.100.2');

    for (let i = 0; i < LIMITE_ENVIOS_POR_HORA; i++) {
      expect(guard.canActivate(ctxA)).toBe(true);
    }

    expect(() => guard.canActivate(ctxA)).toThrow(ErrorAplicacionException);
    expect(guard.canActivate(ctxB)).toBe(true);
  });

  it('libera la ventana al transcurrir una hora', () => {
    const ctx = crearContextoHttp('198.51.100.20');

    for (let i = 0; i < LIMITE_ENVIOS_POR_HORA; i++) {
      expect(guard.canActivate(ctx)).toBe(true);
    }
    expect(() => guard.canActivate(ctx)).toThrow(ErrorAplicacionException);

    vi.advanceTimersByTime(VENTANA_ENVIOS_MS + 1);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('respeta el techo de capacidad en memoria sin crecer sin límite', () => {
    service.establecerCapacidadMaxima(3);

    service.registrarPeticion('10.0.0.1');
    service.registrarPeticion('10.0.0.2');
    service.registrarPeticion('10.0.0.3');
    service.registrarPeticion('10.0.0.4');

    expect(service.tamano).toBe(3);
  });
});
