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
process.env.CORREO_TRANSPORTE = 'simulado';
process.env.URL_PUBLICA = process.env.URL_PUBLICA || 'http://localhost:4200';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { ErrorFilter } from '../src/common/error.filter';
import { DecimalInterceptor } from '../src/common/decimal.interceptor';
import { crearValidationPipe } from '../src/common/validation.pipe';
import type { FechaMasAntigua } from '@gastos/shared';

function extraerCookies(res: Response): string {
  return res.headers
    .getSetCookie()
    .map((c) => c.split(';')[0])
    .join('; ');
}

describe('GET /movimientos/fecha-mas-antigua (T315, RF-226, RN-031)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;

  const ts = Date.now();
  const password = 'ClaveFechaAntigua123!';
  const credA = {
    email: `fecha_antigua_a_${ts}@ejemplo.com`,
    password,
    nombre: 'Persona A',
    codPais: 'ES',
    codMoneda: 'EUR',
  };
  const credB = {
    email: `fecha_antigua_b_${ts}@ejemplo.com`,
    password,
    nombre: 'Persona B',
    codPais: 'ES',
    codMoneda: 'EUR',
  };

  let cookiesA = '';
  let cookiesB = '';
  let idUserA = '';
  let idUserB = '';

  beforeAll(async () => {
    app = await NestFactory.create(AppModule.forRoot(), { logger: false });
    app.setGlobalPrefix('api');
    app.use(cookieParser());
    app.useGlobalPipes(crearValidationPipe());
    app.useGlobalFilters(new ErrorFilter());
    app.useGlobalInterceptors(new DecimalInterceptor());
    await app.listen(0);

    const addr = app.getHttpServer().address();
    const port = typeof addr === 'string' ? 3000 : addr.port;
    baseUrl = `http://localhost:${port}`;
    prisma = app.get(PrismaService);

    const resA = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credA),
    });
    expect(resA.status).toBe(201);
    const uA = await prisma.usuario.findFirstOrThrow({ where: { email: credA.email } });
    idUserA = uA.idUser;
    await prisma.usuario.update({
      where: { idUser: idUserA },
      data: { correoVerificadoEn: new Date() },
    });
    const resLoginA = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: credA.email, password: credA.password }),
    });
    expect(resLoginA.status).toBe(200);
    cookiesA = extraerCookies(resLoginA);

    const resB = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credB),
    });
    expect(resB.status).toBe(201);
    const uB = await prisma.usuario.findFirstOrThrow({ where: { email: credB.email } });
    idUserB = uB.idUser;
    await prisma.usuario.update({
      where: { idUser: idUserB },
      data: { correoVerificadoEn: new Date() },
    });
    const resLoginB = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: credB.email, password: credB.password }),
    });
    expect(resLoginB.status).toBe(200);
    cookiesB = extraerCookies(resLoginB);
  });

  afterAll(async () => {
    if (idUserA || idUserB) {
      await prisma.movimiento.deleteMany({
        where: { idUser: { in: [idUserA, idUserB] } },
      });
      await prisma.usuario.deleteMany({
        where: { idUser: { in: [idUserA, idUserB] } },
      });
    }
    await app.close();
  });

  it('sin sesión responde 401', async () => {
    const res = await fetch(`${baseUrl}/api/movimientos/fecha-mas-antigua`);
    expect(res.status).toBe(401);
  });

  it('devuelve { fecha: null } para una persona sin movimientos', async () => {
    const res = await fetch(`${baseUrl}/api/movimientos/fecha-mas-antigua`, {
      headers: { Cookie: cookiesA },
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as FechaMasAntigua;
    expect(body).toEqual({ fecha: null });
  });

  it('devuelve la menor fecha entre gastos e ingresos como YYYY-MM-DD y aísla entre personas', async () => {
    // Persona A: gasto en 2025-05-10 e ingreso más antiguo en 2024-11-03
    const movsA = [
      {
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Gasto A reciente',
        valueMovimiento: '20.00',
        fechaMovimiento: '2025-05-10',
        codCategoria: 10000,
      },
      {
        tipoMovimiento: 'ingreso',
        dscMovimiento: 'Ingreso A antiguo',
        valueMovimiento: '100.00',
        fechaMovimiento: '2024-11-03',
        codCategoria: 500000,
      },
    ];
    for (const m of movsA) {
      const r = await fetch(`${baseUrl}/api/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify(m),
      });
      expect(r.status).toBe(201);
    }

    // Persona B: gasto mucho más antiguo en 2020-01-15
    const rB = await fetch(`${baseUrl}/api/movimientos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookiesB },
      body: JSON.stringify({
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Gasto B muy antiguo',
        valueMovimiento: '50.00',
        fechaMovimiento: '2020-01-15',
        codCategoria: 10000,
      }),
    });
    expect(rB.status).toBe(201);

    const resA = await fetch(`${baseUrl}/api/movimientos/fecha-mas-antigua`, {
      headers: { Cookie: cookiesA },
    });
    expect(resA.status).toBe(200);
    expect(await resA.json()).toEqual({ fecha: '2024-11-03' });

    const resB = await fetch(`${baseUrl}/api/movimientos/fecha-mas-antigua`, {
      headers: { Cookie: cookiesB },
    });
    expect(resB.status).toBe(200);
    expect(await resB.json()).toEqual({ fecha: '2020-01-15' });
  });
});
