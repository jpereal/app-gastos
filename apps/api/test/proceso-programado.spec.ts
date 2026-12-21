import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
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
process.env.CORREO_TRANSPORTE = 'simulado';
process.env.URL_PUBLICA = process.env.URL_PUBLICA || 'http://localhost:4200';

import { AppModule } from '../src/app.module';
import { ProcesoProgramadoService } from '../src/proceso-programado/proceso-programado.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { RecurrentesService } from '../src/recurrentes/recurrentes.service';
import { RefreshService } from '../src/auth/refresh.service';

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

  it('ejecuta recurrentes y limpieza con un «hoy» fijado coordinando ambas tareas (D-45, D-48)', async () => {
    const recurrentesService = app.get(RecurrentesService);
    const refreshService = app.get(RefreshService);

    const spyRecurrentes = vi.spyOn(recurrentesService, 'generarPendientes').mockResolvedValueOnce({
      recurrentesProcesados: 1,
      movimientosGenerados: 2,
      recurrentesTerminados: 0,
    });
    const spyLimpieza = vi.spyOn(refreshService, 'limpiarSesionesMuertas').mockResolvedValueOnce({
      familias: 1,
      tokens: 3,
    });

    const hoyFijado = '2026-11-30';
    const resultado = await service.ejecutarProceso(hoyFijado);

    expect(spyRecurrentes).toHaveBeenCalledWith(hoyFijado);
    expect(spyLimpieza).toHaveBeenCalledWith(30);

    expect(resultado.hoy).toBe(hoyFijado);
    expect(resultado.errorRecurrentes).toBeUndefined();
    expect(resultado.errorLimpieza).toBeUndefined();

    expect(resultado.recurrentes).toEqual({
      recurrentesProcesados: 1,
      movimientosGenerados: 2,
      recurrentesTerminados: 0,
    });
    expect(resultado.limpieza).toEqual({
      familias: 1,
      tokens: 3,
    });
  });

  it('con PROCESO_PROGRAMADO_ACTIVO=false el método de bootstrap y cron no realizan ejecuciones no deseadas', async () => {
    const spyEjecutar = vi.spyOn(service, 'ejecutarProceso');

    await service.onApplicationBootstrap();
    await service.ejecutarCron();

    expect(spyEjecutar).not.toHaveBeenCalled();
  });
});
