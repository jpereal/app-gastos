import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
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

import { AppModule } from '../src/app.module';
import { ErrorFilter } from '../src/common/error.filter';
import { DecimalInterceptor } from '../src/common/decimal.interceptor';
import { crearValidationPipe } from '../src/common/validation.pipe';

describe('T106 · Sonda de estado GET /health (plan.md §11, openapi.yaml)', () => {
  let app: INestApplication;
  let originUrl: string;

  beforeAll(async () => {
    app = await NestFactory.create(AppModule, { logger: false });
    app.use(cookieParser());
    app.setGlobalPrefix('api', { exclude: ['health', 'api/health'] });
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

  it('GET /health responde HTTP 200 con estado ok y bbdd ok sin requerir autenticación', async () => {
    const res = await fetch(`${originUrl}/health`);

    expect(res.status).toBe(200);
    const json = (await res.json()) as { estado: string; bbdd: string };
    expect(json.estado).toBe('ok');
    expect(json.bbdd).toBe('ok');
  });

  it('GET /api/health también responde HTTP 200 conforme al contrato de openapi.yaml', async () => {
    const res = await fetch(`${originUrl}/api/health`);

    expect(res.status).toBe(200);
    const json = (await res.json()) as { estado: string; bbdd: string };
    expect(json.estado).toBe('ok');
    expect(json.bbdd).toBe('ok');
  });
});
