import { describe, it, expect } from 'vitest';
import * as jwt from 'jsonwebtoken';

import { TokenService } from '../src/auth/token.service';
import { obtenerOpcionesCookieAccess } from '../src/auth/cookies';
import { parsearDuracionMs, type ConfiguracionEntorno } from '../src/config/env';

function crearConfigPrueba(jwtAccessTtl = '15m'): ConfiguracionEntorno {
  return {
    DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
    DATABASE_URL_UNPOOLED: 'postgresql://test:test@localhost:5432/test',
    JWT_SECRET: 'secreto-de-prueba-muy-seguro-1234567890',
    JWT_ACCESS_TTL: jwtAccessTtl,
    JWT_REFRESH_TTL: '7d',
    CORS_ORIGIN: 'http://localhost:4200',
    NODE_ENV: 'test',
    accessTtlMs: parsearDuracionMs(jwtAccessTtl),
    refreshTtlMs: 604_800_000,
    PROCESO_PROGRAMADO_ACTIVO: false,
    CORREO_TRANSPORTE: 'simulado',
    CORREO_REMITENTE: 'no-responder@puntoclaro.es',
    URL_PUBLICA: 'http://localhost:4200',
  };
}

describe('TokenService (T035, RF-024, D-10)', () => {
  const configBase = crearConfigPrueba();

  it('firma y verifica un token válido con algoritmo HS256', () => {
    const tokenService = new TokenService(configBase);
    const sub = 'user-uuid-1234';

    const token = tokenService.firmarAccessToken(sub);
    expect(typeof token).toBe('string');

    const payload = tokenService.verificarAccessToken(token);
    expect(payload.sub).toBe(sub);
    expect(typeof payload.iat).toBe('number');
    expect(typeof payload.exp).toBe('number');
  });

  it('el contenido del token lleva ÚNICAMENTE sub, iat y exp', () => {
    const tokenService = new TokenService(configBase);
    const sub = 'user-uuid-1234';

    const token = tokenService.firmarAccessToken(sub);
    const decodificado = jwt.decode(token) as Record<string, unknown>;

    const claves = Object.keys(decodificado).sort();
    expect(claves).toEqual(['exp', 'iat', 'sub']);
    expect(decodificado).not.toHaveProperty('email');
    expect(decodificado).not.toHaveProperty('nombre');
    expect(decodificado).not.toHaveProperty('roles');
  });

  it('un token manipulado en su firma se rechaza', () => {
    const tokenService = new TokenService(configBase);
    const token = tokenService.firmarAccessToken('user-uuid-1234');

    // Manipular el último carácter de la firma
    const tokenManipulado = token.slice(0, -5) + 'abcde';

    expect(() => tokenService.verificarAccessToken(tokenManipulado)).toThrow();
  });

  it('un token firmado con otra clave secreta se rechaza', () => {
    const tokenService = new TokenService(configBase);
    const tokenFirmadoConOtroSecreto = jwt.sign(
      { sub: 'user-uuid-1234' },
      'clave-falsa-distinta',
      { algorithm: 'HS256' },
    );

    expect(() => tokenService.verificarAccessToken(tokenFirmadoConOtroSecreto)).toThrow();
  });

  it('un token caducado se rechaza', () => {
    const tokenService = new TokenService(configBase);
    const tokenCaducado = jwt.sign(
      { sub: 'user-uuid-1234', exp: Math.floor(Date.now() / 1000) - 10 },
      'secreto-de-prueba-muy-seguro-1234567890',
      { algorithm: 'HS256' },
    );

    expect(() => tokenService.verificarAccessToken(tokenCaducado)).toThrow();
  });

  it('con JWT_ACCESS_TTL=900, el token firmado cumple exp - iat === 900 (EM-030)', () => {
    const tokenService = new TokenService(crearConfigPrueba('900'));
    const token = tokenService.firmarAccessToken('user-uuid-1234');
    const payload = tokenService.verificarAccessToken(token);

    expect(payload.exp - payload.iat).toBe(900);
  });

  it('con JWT_ACCESS_TTL=15m, exp - iat === 900 (EM-030)', () => {
    const tokenService = new TokenService(crearConfigPrueba('15m'));
    const token = tokenService.firmarAccessToken('user-uuid-1234');
    const payload = tokenService.verificarAccessToken(token);

    expect(payload.exp - payload.iat).toBe(900);
  });

  it('exp - iat del token coincide con el Max-Age de la cookie de acceso para 900, 15m y 1h (criterio ✓ EM-030)', () => {
    const valores = ['900', '15m', '1h'];
    for (const valor of valores) {
      const config = crearConfigPrueba(valor);
      const tokenService = new TokenService(config);
      const token = tokenService.firmarAccessToken('user-uuid-1234');
      const payload = tokenService.verificarAccessToken(token);
      const opcionesCookie = obtenerOpcionesCookieAccess(config.accessTtlMs);
      const maxAgeSegundos = (opcionesCookie.maxAge as number) / 1000;

      expect(payload.exp - payload.iat).toBe(maxAgeSegundos);
    }
  });
});
