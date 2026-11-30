import { describe, it, expect } from 'vitest';
import { parsearDuracionMs, validarEntorno } from '../src/config/env';

function entornoValido(): NodeJS.ProcessEnv {
  return {
    DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
    DATABASE_URL_UNPOOLED: 'postgresql://u:p@localhost:5432/db',
    JWT_SECRET: 'clave-de-prueba',
    JWT_ACCESS_TTL: '15m',
    JWT_REFRESH_TTL: '7d',
    CORS_ORIGIN: 'http://localhost:4200',
    NODE_ENV: 'test',
  };
}

describe('Validación de entorno (EM-007)', () => {
  const baseEnv = entornoValido();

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

describe('T008 · validarEntorno (EM-005)', () => {
  it('no lanza con entorno completo y devuelve los siete valores obligatorios', () => {
    const env = entornoValido();
    let config: ReturnType<typeof validarEntorno>;
    expect(() => {
      config = validarEntorno(env);
    }).not.toThrow();

    expect(config!).toEqual({
      DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
      DATABASE_URL_UNPOOLED: 'postgresql://u:p@localhost:5432/db',
      JWT_SECRET: 'clave-de-prueba',
      JWT_ACCESS_TTL: '15m',
      JWT_REFRESH_TTL: '7d',
      CORS_ORIGIN: 'http://localhost:4200',
      NODE_ENV: 'test',
      CATALOGOS_MAX_AGE: undefined,
      PORT: undefined,
      TRUST_PROXY: undefined,
      PROCESO_PROGRAMADO_ACTIVO: true,
      accessTtlMs: 900_000,
      refreshTtlMs: 604_800_000,
    });
  });

  it.each([
    'DATABASE_URL',
    'DATABASE_URL_UNPOOLED',
    'JWT_SECRET',
    'JWT_ACCESS_TTL',
    'JWT_REFRESH_TTL',
    'CORS_ORIGIN',
    'NODE_ENV',
  ])('falla si falta la variable obligatoria %s nombrando la variable', (variable) => {
    const env = entornoValido();
    delete env[variable];
    expect(() => validarEntorno(env)).toThrowError(new RegExp(variable));
  });

  it('falla si una variable obligatoria está vacía o con solo espacios nombrando la variable', () => {
    const envVacio = { ...entornoValido(), JWT_SECRET: '' };
    expect(() => validarEntorno(envVacio)).toThrowError(/JWT_SECRET/);

    const envEspacios = { ...entornoValido(), CORS_ORIGIN: '   ' };
    expect(() => validarEntorno(envEspacios)).toThrowError(/CORS_ORIGIN/);
  });

  it('falla con un único error si faltan tres obligatorias a la vez, nombrándolas a las tres', () => {
    const env = entornoValido();
    delete env.DATABASE_URL;
    delete env.JWT_SECRET;
    delete env.NODE_ENV;

    try {
      validarEntorno(env);
      expect.unreachable('Debería haber lanzado un error');
    } catch (error: unknown) {
      const err = error as Error;
      expect(err.message).toContain('DATABASE_URL');
      expect(err.message).toContain('JWT_SECRET');
      expect(err.message).toContain('NODE_ENV');
    }
  });

  it('falla si un TTL tiene formato inválido con el nombre de la variable en el mensaje', () => {
    expect(() =>
      validarEntorno({ ...entornoValido(), JWT_ACCESS_TTL: '15 minutos' }),
    ).toThrowError(/JWT_ACCESS_TTL/);

    expect(() =>
      validarEntorno({ ...entornoValido(), JWT_REFRESH_TTL: '7x' }),
    ).toThrowError(/JWT_REFRESH_TTL/);
  });

  it('falla si JWT_ACCESS_TTL es "0m" con mensaje que nombra la variable (EM-040)', () => {
    expect(() =>
      validarEntorno({ ...entornoValido(), JWT_ACCESS_TTL: '0m' }),
    ).toThrowError(/JWT_ACCESS_TTL/);
  });

  it('falla si JWT_REFRESH_TTL es "0d" con mensaje que nombra la variable (EM-040)', () => {
    expect(() =>
      validarEntorno({ ...entornoValido(), JWT_REFRESH_TTL: '0d' }),
    ).toThrowError(/JWT_REFRESH_TTL/);
  });

  it('no lanza si las variables opcionales están ausentes', () => {
    const env = entornoValido();
    delete env.CATALOGOS_MAX_AGE;
    delete env.TRUST_PROXY;
    delete env.PORT;

    expect(() => validarEntorno(env)).not.toThrow();
  });
});

describe('parsearDuracionMs', () => {
  it('convierte "60s" a 60000', () => {
    expect(parsearDuracionMs('60s')).toBe(60_000);
  });

  it('convierte "15m" a 900000', () => {
    expect(parsearDuracionMs('15m')).toBe(900_000);
  });

  it('convierte "24h" a 86400000', () => {
    expect(parsearDuracionMs('24h')).toBe(86_400_000);
  });

  it('convierte "7d" a 604800000', () => {
    expect(parsearDuracionMs('7d')).toBe(604_800_000);
  });

  it('convierte "900" sin unidad como segundos a 900000', () => {
    expect(parsearDuracionMs('900')).toBe(900_000);
  });

  it('convierte "1s" al mínimo válido de 1000', () => {
    expect(parsearDuracionMs('1s')).toBe(1000);
  });

  it.each(['0', '0s', '0m', '0h', '0d'])(
    'rechaza duración de cero "%s" con mensaje que nombra la variable y contiene "mayor que cero"',
    (ceroVal) => {
      expect(() => parsearDuracionMs(ceroVal, 'MI_VARIABLE')).toThrowError(
        /Formato de MI_VARIABLE no válido: ".*"\. La duración debe ser mayor que cero/,
      );
    },
  );

  it.each(['', 'abc', '1.5h', '-5m'])(
    'lanza error ante valor no interpretable "%s"',
    (duracionInvalida) => {
      expect(() => parsearDuracionMs(duracionInvalida)).toThrow();
    },
  );
});
