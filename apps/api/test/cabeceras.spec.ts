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
process.env.PROCESO_PROGRAMADO_ACTIVO = 'false';

import { AppModule } from '../src/app.module';
import { ErrorFilter } from '../src/common/error.filter';
import { DecimalInterceptor } from '../src/common/decimal.interceptor';
import { crearValidationPipe } from '../src/common/validation.pipe';

describe('T338 · Cabeceras sin tecnología ni versiones (CE-024, D-64)', () => {
  let app: INestApplication;
  let originUrl: string;

  beforeAll(async () => {
    app = await NestFactory.create(AppModule.forRoot(), { logger: false });
    const expressApp = app.getHttpAdapter().getInstance();
    expressApp.disable('x-powered-by');
    app.use(cookieParser());
    app.setGlobalPrefix('api');
    app.useGlobalFilters(new ErrorFilter());
    app.useGlobalInterceptors(new DecimalInterceptor());
    app.useGlobalPipes(crearValidationPipe());

    await app.listen(0);
    const servidor = app.getHttpServer() as { address: () => { port: number } };
    originUrl = `http://127.0.0.1:${servidor.address().port}`;
  });

  afterAll(async () => {
    if (app) {
      const servidor = app.getHttpServer() as { closeAllConnections?: () => void };
      servidor?.closeAllConnections?.();
      await app.close();
    }
  });

  it('una respuesta de éxito (200) no incluye la cabecera X-Powered-By', async () => {
    const res = await fetch(`${originUrl}/api/health`);
    expect(res.status).toBe(200);
    expect(res.headers.get('x-powered-by')).toBeNull();
  });

  it('un 404 no incluye la cabecera X-Powered-By', async () => {
    const res = await fetch(`${originUrl}/api/ruta-inexistente`);
    expect(res.status).toBe(404);
    expect(res.headers.get('x-powered-by')).toBeNull();
  });

  it('un 401 no incluye la cabecera X-Powered-By', async () => {
    const res = await fetch(`${originUrl}/api/movimientos`);
    expect(res.status).toBe(401);
    expect(res.headers.get('x-powered-by')).toBeNull();
  });
});
