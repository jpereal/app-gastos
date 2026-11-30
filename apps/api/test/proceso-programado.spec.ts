import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';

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
process.env.PROCESO_PROGRAMADO_ACTIVO = 'false';

import { AppModule } from '../src/app.module';
import { ProcesoProgramadoService } from '../src/proceso-programado/proceso-programado.service';
import { PrismaService } from '../src/prisma/prisma.service';

describe('T285 · Proceso programado diario y al arrancar (RF-215, RF-200, D-45, D-48)', () => {
  let app: INestApplication;
  let service: ProcesoProgramadoService;
  let prisma: PrismaService;

  beforeAll(async () => {
    const appModule = AppModule.forRoot();
    app = await NestFactory.create(appModule, { logger: false });
    await app.init();

    service = app.get(ProcesoProgramadoService);
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('el servicio ProcesoProgramadoService está registrado y disponible', () => {
    expect(service).toBeDefined();
    expect(typeof service.ejecutarProceso).toBe('function');
    expect(typeof service.obtenerHoy).toBe('function');
  });

  it('«hoy» sale de la base de datos en hora de España con formato YYYY-MM-DD (D-47, RN-028)', async () => {
    const hoy = await service.obtenerHoy();
    expect(hoy).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    const filas = await prisma.$queryRaw<{ hoy_bd: string }[]>`
      SELECT to_char((now() AT TIME ZONE 'Europe/Madrid')::date, 'YYYY-MM-DD') AS hoy_bd
    `;
    expect(hoy).toBe(filas[0].hoy_bd);
  });

  it('ejecuta recurrentes y limpieza en la base real sin fallar y devuelve los recuentos (D-45)', async () => {
    const resultado = await service.ejecutarProceso();

    expect(resultado.hoy).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(resultado.errorRecurrentes).toBeUndefined();
    expect(resultado.errorLimpieza).toBeUndefined();

    expect(resultado.recurrentes).toBeDefined();
    expect(typeof resultado.recurrentes?.movimientosGenerados).toBe('number');
    expect(typeof resultado.recurrentes?.recurrentesTerminados).toBe('number');
    expect(typeof resultado.recurrentes?.recurrentesProcesados).toBe('number');

    expect(resultado.limpieza).toBeDefined();
    expect(typeof resultado.limpieza?.familias).toBe('number');
    expect(typeof resultado.limpieza?.tokens).toBe('number');
  });

  it('con PROCESO_PROGRAMADO_ACTIVO=false el método de bootstrap y cron no realizan ejecuciones no deseadas', async () => {
    // Al haber inicializado la app con PROCESO_PROGRAMADO_ACTIVO=false,
    // onApplicationBootstrap ya finalizó sin errores.
    // Además podemos invocarlo directamente y comprobar que es no-op inmediato:
    await expect(service.onApplicationBootstrap()).resolves.toBeUndefined();
    await expect(service.ejecutarCron()).resolves.toBeUndefined();
  });
});
