import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TokenService } from '../src/auth/token.service';
import * as jwt from 'jsonwebtoken';

describe('TokenService (T035, RF-024, D-10)', () => {
  const secretoOriginal = process.env.JWT_SECRET;
  const ttlOriginal = process.env.JWT_ACCESS_TTL;

  beforeEach(() => {
    process.env.JWT_SECRET = 'secreto-de-prueba-muy-seguro-1234567890';
    process.env.JWT_ACCESS_TTL = '15m';
  });

  afterEach(() => {
    process.env.JWT_SECRET = secretoOriginal;
    process.env.JWT_ACCESS_TTL = ttlOriginal;
  });

  it('firma y verifica un token válido con algoritmo HS256', () => {
    const tokenService = new TokenService();
    const sub = 'user-uuid-1234';

    const token = tokenService.firmarAccessToken(sub);
    expect(typeof token).toBe('string');

    const payload = tokenService.verificarAccessToken(token);
    expect(payload.sub).toBe(sub);
    expect(typeof payload.iat).toBe('number');
    expect(typeof payload.exp).toBe('number');
  });

  it('el contenido del token lleva ÚNICAMENTE sub, iat y exp', () => {
    const tokenService = new TokenService();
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
    const tokenService = new TokenService();
    const token = tokenService.firmarAccessToken('user-uuid-1234');

    // Manipular el último carácter de la firma
    const tokenManipulado = token.slice(0, -5) + 'abcde';

    expect(() => tokenService.verificarAccessToken(tokenManipulado)).toThrow();
  });

  it('un token firmado con otra clave secreta se rechaza', () => {
    const tokenService = new TokenService();
    const tokenFirmadoConOtroSecreto = jwt.sign(
      { sub: 'user-uuid-1234' },
      'clave-falsa-distinta',
      { algorithm: 'HS256' },
    );

    expect(() => tokenService.verificarAccessToken(tokenFirmadoConOtroSecreto)).toThrow();
  });

  it('un token caducado se rechaza', () => {
    process.env.JWT_ACCESS_TTL = '-1s'; // Ya caducado
    const tokenService = new TokenService();
    const tokenCaducado = tokenService.firmarAccessToken('user-uuid-1234');

    expect(() => tokenService.verificarAccessToken(tokenCaducado)).toThrow();
  });
});
