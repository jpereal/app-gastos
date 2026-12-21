import { describe, it, expect, afterEach, vi } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

function buscarRaizMonorepo(desde: string): string {
  let dir = desde;
  while (dir !== path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, 'pnpm-workspace.yaml'))) {
      return dir;
    }
    dir = path.dirname(dir);
  }
  return path.resolve(desde, '../../../');
}

dotenv.config({ path: path.resolve(buscarRaizMonorepo(__dirname), '.env') });

import { NestFactory } from '@nestjs/core';
import { Injectable, Inject, Module } from '@nestjs/common';
import type { INestApplicationContext } from '@nestjs/common';
import { ConfigModule, CONFIGURACION_ENTORNO } from './config.module';
import type { ConfiguracionEntorno } from './env';
import * as envModule from './env';
import { AppModule } from '../app.module';

const CONFIG_MOCK: ConfiguracionEntorno = {
  DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
  DATABASE_URL_UNPOOLED: 'postgresql://test:test@localhost:5432/test',
  JWT_SECRET: 'secreto-super-seguro-de-prueba-minimo-32-caracteres',
  JWT_ACCESS_TTL: '15m',
  JWT_REFRESH_TTL: '7d',
  CORS_ORIGIN: 'http://localhost:4200',
  NODE_ENV: 'test',
  PORT: '3000',
  PROCESO_PROGRAMADO_ACTIVO: true,
  CORREO_TRANSPORTE: 'simulado',
  CORREO_REMITENTE: 'no-responder@puntoclaro.es',
  URL_PUBLICA: 'http://localhost:4200',
  accessTtlMs: 900_000,
  refreshTtlMs: 604_800_000,
};

@Injectable()
class ConsumidorPrueba {
  constructor(
    @Inject(CONFIGURACION_ENTORNO)
    public readonly config: ConfiguracionEntorno,
  ) {}
}

@Module({
  imports: [ConfigModule.forRoot(CONFIG_MOCK)],
  providers: [ConsumidorPrueba],
})
class ModuloPruebaConConfig {}

describe('ConfigModule (T195, D-33, DP-61)', () => {
  let appCtx: INestApplicationContext | undefined;

  afterEach(async () => {
    if (appCtx) {
      await appCtx.close();
      appCtx = undefined;
    }
  });

  it('provee la configuración inyectable cuando se pasa explícitamente en forRoot', async () => {
    appCtx = await NestFactory.createApplicationContext(ModuloPruebaConConfig, { logger: false });
    const consumidor = appCtx.get(ConsumidorPrueba);
    const configInyectada = appCtx.get<ConfiguracionEntorno>(CONFIGURACION_ENTORNO);

    expect(consumidor.config).toBe(CONFIG_MOCK);
    expect(configInyectada).toBe(CONFIG_MOCK);
    expect(consumidor.config.JWT_SECRET).toBe('secreto-super-seguro-de-prueba-minimo-32-caracteres');
    expect(consumidor.config.DATABASE_URL).toBe('postgresql://test:test@localhost:5432/test');
  });

  it('provee la configuración validada del entorno cuando forRoot se llama sin argumentos', async () => {
    const originalEnv = { ...process.env };
    process.env.DATABASE_URL = CONFIG_MOCK.DATABASE_URL;
    process.env.DATABASE_URL_UNPOOLED = CONFIG_MOCK.DATABASE_URL_UNPOOLED;
    process.env.JWT_SECRET = CONFIG_MOCK.JWT_SECRET;
    process.env.JWT_ACCESS_TTL = CONFIG_MOCK.JWT_ACCESS_TTL;
    process.env.JWT_REFRESH_TTL = CONFIG_MOCK.JWT_REFRESH_TTL;
    process.env.CORS_ORIGIN = CONFIG_MOCK.CORS_ORIGIN;
    process.env.NODE_ENV = CONFIG_MOCK.NODE_ENV;
    process.env.URL_PUBLICA = CONFIG_MOCK.URL_PUBLICA;

    try {
      @Module({
        imports: [ConfigModule.forRoot()],
        providers: [ConsumidorPrueba],
      })
      class ModuloPorDefecto {}

      appCtx = await NestFactory.createApplicationContext(ModuloPorDefecto, { logger: false });
      const consumidor = appCtx.get(ConsumidorPrueba);

      expect(consumidor.config).toBeDefined();
      expect(consumidor.config.JWT_SECRET).toBe(CONFIG_MOCK.JWT_SECRET);
    } finally {
      process.env = originalEnv;
    }
  });

  it('AppModule.forRoot(config) inyecta exactamente el objeto pasado y no vuelve a validar el entorno (H-02)', async () => {
    const spyValidar = vi.spyOn(envModule, 'validarEntorno');
    try {
      appCtx = await NestFactory.createApplicationContext(AppModule.forRoot(CONFIG_MOCK), {
        logger: false,
      });
      const configInyectada = appCtx.get<ConfiguracionEntorno>(CONFIGURACION_ENTORNO);

      expect(configInyectada).toBe(CONFIG_MOCK);
      expect(spyValidar).not.toHaveBeenCalled();
    } finally {
      spyValidar.mockRestore();
    }
  });

  describe('validación de PROCESO_PROGRAMADO_ACTIVO (T273, D-48)', () => {
    it('es opcional y vale true por defecto cuando no está presente', () => {
      const config = envModule.validarEntorno({
        DATABASE_URL: CONFIG_MOCK.DATABASE_URL,
        DATABASE_URL_UNPOOLED: CONFIG_MOCK.DATABASE_URL_UNPOOLED,
        JWT_SECRET: CONFIG_MOCK.JWT_SECRET,
        JWT_ACCESS_TTL: CONFIG_MOCK.JWT_ACCESS_TTL,
        JWT_REFRESH_TTL: CONFIG_MOCK.JWT_REFRESH_TTL,
        CORS_ORIGIN: CONFIG_MOCK.CORS_ORIGIN,
        NODE_ENV: CONFIG_MOCK.NODE_ENV,
        URL_PUBLICA: CONFIG_MOCK.URL_PUBLICA,
      });

      expect(config.PROCESO_PROGRAMADO_ACTIVO).toBe(true);
    });

    it('acepta "true" y "false" de forma estricta', () => {
      const base = {
        DATABASE_URL: CONFIG_MOCK.DATABASE_URL,
        DATABASE_URL_UNPOOLED: CONFIG_MOCK.DATABASE_URL_UNPOOLED,
        JWT_SECRET: CONFIG_MOCK.JWT_SECRET,
        JWT_ACCESS_TTL: CONFIG_MOCK.JWT_ACCESS_TTL,
        JWT_REFRESH_TTL: CONFIG_MOCK.JWT_REFRESH_TTL,
        CORS_ORIGIN: CONFIG_MOCK.CORS_ORIGIN,
        NODE_ENV: CONFIG_MOCK.NODE_ENV,
        URL_PUBLICA: CONFIG_MOCK.URL_PUBLICA,
      };

      const configTrue = envModule.validarEntorno({ ...base, PROCESO_PROGRAMADO_ACTIVO: 'true' });
      expect(configTrue.PROCESO_PROGRAMADO_ACTIVO).toBe(true);

      const configFalse = envModule.validarEntorno({ ...base, PROCESO_PROGRAMADO_ACTIVO: 'false' });
      expect(configFalse.PROCESO_PROGRAMADO_ACTIVO).toBe(false);
    });

    it.each(['1', '0', 'si', 'no', 'verdadero', 'falsee', '2'])(
      'rechaza valor no booleano "%s" lanzando error que menciona PROCESO_PROGRAMADO_ACTIVO',
      (invalido) => {
        expect(() =>
          envModule.validarEntorno({
            DATABASE_URL: CONFIG_MOCK.DATABASE_URL,
            DATABASE_URL_UNPOOLED: CONFIG_MOCK.DATABASE_URL_UNPOOLED,
            JWT_SECRET: CONFIG_MOCK.JWT_SECRET,
            JWT_ACCESS_TTL: CONFIG_MOCK.JWT_ACCESS_TTL,
            JWT_REFRESH_TTL: CONFIG_MOCK.JWT_REFRESH_TTL,
            CORS_ORIGIN: CONFIG_MOCK.CORS_ORIGIN,
            NODE_ENV: CONFIG_MOCK.NODE_ENV,
            URL_PUBLICA: CONFIG_MOCK.URL_PUBLICA,
            PROCESO_PROGRAMADO_ACTIVO: invalido,
          }),
        ).toThrowError(/PROCESO_PROGRAMADO_ACTIVO/);
      },
    );
  });
});
