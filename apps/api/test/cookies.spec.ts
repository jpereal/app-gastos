import { describe, it, expect, vi } from 'vitest';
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
  it('secure es true incondicionalmente según el contrato (H-04)', () => {
    const devOpts = obtenerOpcionesCookieAccess(15 * 60 * 1000);
    expect(devOpts.secure).toBe(true);
    expect(devOpts.httpOnly).toBe(true);
    expect(devOpts.sameSite).toBe('lax');

    const prodOpts = obtenerOpcionesCookieAccess(15 * 60 * 1000);
    expect(prodOpts.secure).toBe(true);
  });

  it('duraciones se leen del entorno: 15m para access y 7d para refresh (H-06)', () => {
    const accessTtlMs = 30 * 60 * 1000;
    const refreshTtlMs = 14 * 24 * 60 * 60 * 1000;

    const accessOpts = obtenerOpcionesCookieAccess(accessTtlMs);
    expect(accessOpts.maxAge).toBe(accessTtlMs);

    const refreshOpts = obtenerOpcionesCookieRefresh(refreshTtlMs);
    expect(refreshOpts.maxAge).toBe(refreshTtlMs);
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

    establecerCookiesSesion(mockRes, 'token-access-123', 'token-refresh-456', {
      accessTtlMs: 900_000,
      refreshTtlMs: 604_800_000,
    });

    expect(mockRes.cookie).toHaveBeenCalledWith(
      NOMBRE_COOKIE_ACCESS,
      'token-access-123',
      expect.objectContaining({ httpOnly: true, secure: true, sameSite: 'lax', maxAge: 900_000 }),
    );
    expect(mockRes.cookie).toHaveBeenCalledWith(
      NOMBRE_COOKIE_REFRESH,
      'token-refresh-456',
      expect.objectContaining({ httpOnly: true, secure: true, sameSite: 'lax', maxAge: 604_800_000 }),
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
