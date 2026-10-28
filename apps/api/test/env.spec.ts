import { describe, it, expect } from 'vitest';
import { validarEntorno } from '../src/config/env';

describe('Validación de entorno (EM-007)', () => {
  const baseEnv: NodeJS.ProcessEnv = {
    DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
    DATABASE_URL_UNPOOLED: 'postgresql://user:pass@localhost:5432/db',
    JWT_SECRET: 'secreto-de-prueba-muy-largo-y-seguro-1234567890',
    JWT_ACCESS_TTL: '15m',
    JWT_REFRESH_TTL: '7d',
    CORS_ORIGIN: 'http://localhost:4200',
    NODE_ENV: 'test',
  };

  describe('validación de PORT', () => {
    it.each(['abc', '0', '65536', '3000.5', '-1'])(
      'rechaza PORT="%s" lanzando un error que menciona PORT',
      (puertoInvalido) => {
        expect(() =>
          validarEntorno({
            ...baseEnv,
            PORT: puertoInvalido,
          }),
        ).toThrowError(/PORT/);
      },
    );

    it('acepta un PORT válido (ej. "3000")', () => {
      expect(() =>
        validarEntorno({
          ...baseEnv,
          PORT: '3000',
        }),
      ).not.toThrow();
    });

    it('acepta PORT ausente', () => {
      const envSinPuerto = { ...baseEnv };
      delete envSinPuerto.PORT;
      const config = validarEntorno(envSinPuerto);
      expect(config.PORT).toBeUndefined();
    });

    it('acepta PORT con solo espacios o vacío tratándolo como ausente', () => {
      const configEspacios = validarEntorno({
        ...baseEnv,
        PORT: '   ',
      });
      expect(configEspacios.PORT).toBeUndefined();

      const configVacio = validarEntorno({
        ...baseEnv,
        PORT: '',
      });
      expect(configVacio.PORT).toBeUndefined();
    });
  });
});
