import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { Response } from 'express';
import {
  obtenerOpcionesCookieAccess,
  obtenerOpcionesCookieRefresh,
  obtenerOpcionesCookieBorrado,
  establecerCookiesSesion,
  borrarCookiesSesion,
  NOMBRE_COOKIE_ACCESS,
  NOMBRE_COOKIE_REFRESH,
} from '../src/auth/cookies';

describe('Cookies de sesión por entorno (T040, D-10 - revisión F2)', () => {
  const envOriginal = { ...process.env };

  beforeEach(() => {
    process.env.NODE_ENV = 'development';
    process.env.JWT_ACCESS_TTL = '15m';
    process.env.JWT_REFRESH_TTL = '7d';
  });

  afterEach(() => {
    process.env = { ...envOriginal };
  });

  it('secure es true incondicionalmente según el contrato (H-04)', () => {
    process.env.NODE_ENV = 'development';
    const devOpts = obtenerOpcionesCookieAccess();
    expect(devOpts.secure).toBe(true);
    expect(devOpts.httpOnly).toBe(true);
    expect(devOpts.sameSite).toBe('lax');

    process.env.NODE_ENV = 'production';
    const prodOpts = obtenerOpcionesCookieAccess();
    expect(prodOpts.secure).toBe(true);
  });

  it('duraciones se leen del entorno: 15m para access y 7d para refresh (H-06)', () => {
    process.env.JWT_ACCESS_TTL = '30m';
    process.env.JWT_REFRESH_TTL = '14d';

    const accessOpts = obtenerOpcionesCookieAccess();
    expect(accessOpts.maxAge).toBe(30 * 60 * 1000);

    const refreshOpts = obtenerOpcionesCookieRefresh();
    expect(refreshOpts.maxAge).toBe(14 * 24 * 60 * 60 * 1000);
  });

  it('opciones de borrado fijan Max-Age a 0', () => {
    const borradoOpts = obtenerOpcionesCookieBorrado();
    expect(borradoOpts.maxAge).toBe(0);
    expect(borradoOpts.httpOnly).toBe(true);
    expect(borradoOpts.secure).toBe(true);
  });

  it('establecerCookiesSesion y borrarCookiesSesion operan sobre la respuesta HTTP', () => {
    const mockRes = {
      cookie: vi.fn(),
    } as unknown as Response;

    establecerCookiesSesion(mockRes, 'token-access-123', 'token-refresh-456');

    expect(mockRes.cookie).toHaveBeenCalledWith(
      NOMBRE_COOKIE_ACCESS,
      'token-access-123',
      expect.objectContaining({ httpOnly: true, secure: true, sameSite: 'lax' }),
    );
    expect(mockRes.cookie).toHaveBeenCalledWith(
      NOMBRE_COOKIE_REFRESH,
      'token-refresh-456',
      expect.objectContaining({ httpOnly: true, secure: true, sameSite: 'lax' }),
    );

    borrarCookiesSesion(mockRes);

    expect(mockRes.cookie).toHaveBeenCalledWith(
      NOMBRE_COOKIE_ACCESS,
      '',
      expect.objectContaining({ maxAge: 0 }),
    );
    expect(mockRes.cookie).toHaveBeenCalledWith(
      NOMBRE_COOKIE_REFRESH,
      '',
      expect.objectContaining({ maxAge: 0 }),
    );
  });
});
