import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';
import cookieParser from 'cookie-parser';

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
import { ErrorFilter } from '../src/common/error.filter';
import { DecimalInterceptor } from '../src/common/decimal.interceptor';
import { crearValidationPipe } from '../src/common/validation.pipe';
import { PrismaService } from '../src/prisma/prisma.service';

describe('T106 · Sondas de vida y disponibilidad (plan.md §11, openapi.yaml, EM-039)', () => {
  let app: INestApplication;
  let originUrl: string;

  beforeAll(async () => {
    app = await NestFactory.create(AppModule.forRoot(), { logger: false });
    app.use(cookieParser());
    app.setGlobalPrefix('api');
    app.useGlobalFilters(new ErrorFilter());
    app.useGlobalInterceptors(new DecimalInterceptor());
    app.useGlobalPipes(crearValidationPipe());

    await app.listen(0);
    const servidor = app.getHttpServer() as { address: () => { port: number } };
    const puerto = servidor.address().port;
    originUrl = `http://127.0.0.1:${puerto}`;
  });

  afterAll(async () => {
    if (app) {
      const servidor = app.getHttpServer() as { closeAllConnections?: () => void };
      servidor?.closeAllConnections?.();
      await app.close();
    }
  });

  it('GET /api/health responde HTTP 200 con { estado: "ok" } (sonda de vida)', async () => {
    const res = await fetch(`${originUrl}/api/health`);

    expect(res.status).toBe(200);
    const json = (await res.json()) as { estado: string };
    expect(json).toEqual({ estado: 'ok' });
  });

  it('GET /api/health/ready responde HTTP 200 con { estado: "ok", bbdd: "ok" } cuando la base de datos responde', async () => {
    const res = await fetch(`${originUrl}/api/health/ready`);

    expect(res.status).toBe(200);
    const json = (await res.json()) as { estado: string; bbdd: string };
    expect(json).toEqual({ estado: 'ok', bbdd: 'ok' });
  });

  it('GET /api/health/ready responde HTTP 503 con envoltura de error cuando la base de datos no responde', async () => {
    const prisma = app.get(PrismaService);
    const spy = vi.spyOn(prisma, '$queryRaw').mockRejectedValueOnce(new Error('Fallo de conexión'));

    const res = await fetch(`${originUrl}/api/health/ready`);

    expect(res.status).toBe(503);
    const json = (await res.json()) as { codigo: string; mensaje: string; idCorrelacion: string };
    expect(json.codigo).toBe('ERROR_INTERNO');
    expect(json.mensaje).toBe('Ha ocurrido un error. Inténtalo de nuevo más tarde');
    expect(json.idCorrelacion).toBeDefined();

    spy.mockRestore();
  });

  it('GET /health en la raíz devuelve 404 al estar la API unificada bajo el prefijo /api', async () => {
    const res = await fetch(`${originUrl}/health`);
    expect(res.status).toBe(404);
  });
});
