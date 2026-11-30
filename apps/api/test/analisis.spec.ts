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
import { PrismaService } from '../src/prisma/prisma.service';
import { ErrorFilter } from '../src/common/error.filter';
import { DecimalInterceptor } from '../src/common/decimal.interceptor';
import { crearValidationPipe } from '../src/common/validation.pipe';
import type { BalancePorPeriodo, ErrorRespuesta } from '@gastos/shared';

function extraerCookies(res: Response): string {
  const cabecerasSetCookie = res.headers.getSetCookie();
  return cabecerasSetCookie.map((c) => c.split(';')[0]).join('; ');
}

describe('T281 · Balance por periodo (RF-201, RF-206, RN-026)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;

  const timestamp = Date.now();
  const passwordComun = 'ClaveSegura123!';

  const credencialesA = {
    email: `analisis_a_${timestamp}@ejemplo.com`,
    password: passwordComun,
    nombre: 'Usuario Analisis A',
    codPais: 'ES',
    codMoneda: 'EUR',
  };

  const credencialesB = {
    email: `analisis_b_${timestamp}@ejemplo.com`,
    password: passwordComun,
    nombre: 'Usuario Analisis B',
    codPais: 'ES',
    codMoneda: 'EUR',
  };

  let idUserA: string;
  let idUserB: string;
  let cookiesA: string;
  let cookiesB: string;

  beforeAll(async () => {
    app = await NestFactory.create(AppModule.forRoot(), { logger: false });
    app.setGlobalPrefix('api');
    app.use(cookieParser());
    app.useGlobalFilters(new ErrorFilter());
    app.useGlobalInterceptors(new DecimalInterceptor());
    app.useGlobalPipes(crearValidationPipe());

    await app.listen(0);
    const server = app.getHttpServer();
    const address = server.address();
    baseUrl = `http://127.0.0.1:${address.port}/api`;

    prisma = app.get(PrismaService);

    // Registrar Usuario A
    const resRegA = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credencialesA),
    });
    expect(resRegA.status).toBe(201);
    cookiesA = extraerCookies(resRegA);
    const usuarioA = await prisma.usuario.findFirst({ where: { email: credencialesA.email } });
    idUserA = usuarioA!.idUser;

    // Registrar Usuario B
    const resRegB = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credencialesB),
    });
    expect(resRegB.status).toBe(201);
    cookiesB = extraerCookies(resRegB);
    const usuarioB = await prisma.usuario.findFirst({ where: { email: credencialesB.email } });
    idUserB = usuarioB!.idUser;

    // Insertar movimientos para Usuario A
    // Mes 2026-01: Gasto 100.50, Ingreso 500.00
    // Mes 2026-02: Sin movimientos (debe dar ceros)
    // Mes 2026-03: Gasto 200.00
    await prisma.movimiento.create({
      data: {
        idUser: idUserA,
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Supermercado A',
        valueMovimiento: '100.50',
        codMoneda: 'EUR',
        fechaMovimiento: new Date('2026-01-15T00:00:00Z'),
        codCategoria: 10000,
      },
    });

    await prisma.movimiento.create({
      data: {
        idUser: idUserA,
        tipoMovimiento: 'ingreso',
        dscMovimiento: 'Nómina A',
        valueMovimiento: '500.00',
        codMoneda: 'EUR',
        fechaMovimiento: new Date('2026-01-20T00:00:00Z'),
        codCategoria: 500100,
      },
    });

    await prisma.movimiento.create({
      data: {
        idUser: idUserA,
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Ropa A',
        valueMovimiento: '200.00',
        codMoneda: 'EUR',
        fechaMovimiento: new Date('2026-03-10T00:00:00Z'),
        codCategoria: 10000,
      },
    });

    // Insertar movimientos para Usuario B en las mismas fechas para comprobar aislamiento
    await prisma.movimiento.create({
      data: {
        idUser: idUserB,
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Gasto B',
        valueMovimiento: '999.99',
        codMoneda: 'EUR',
        fechaMovimiento: new Date('2026-01-15T00:00:00Z'),
        codCategoria: 10000,
      },
    });
  });

  afterAll(async () => {
    if (idUserA) {
      await prisma.movimiento.deleteMany({ where: { idUser: idUserA } });
      await prisma.usuario.delete({ where: { idUser: idUserA } }).catch(() => {});
    }
    if (idUserB) {
      await prisma.movimiento.deleteMany({ where: { idUser: idUserB } });
      await prisma.usuario.delete({ where: { idUser: idUserB } }).catch(() => {});
    }
    if (app) {
      await app.close();
    }
  });

  it('devuelve todos los periodos en orden, incluidos los vacíos a cero (mensual)', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2026-01-01&hasta=2026-03-31&agrupar=mes`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(200);

    const data = (await res.json()) as BalancePorPeriodo;
    expect(data.codMoneda).toBe('EUR');
    expect(data.agrupar).toBe('mes');
    expect(data.acumulado).toBe(false);
    expect(data.periodos).toHaveLength(3);

    // 2026-01: ingresos 500.00, gastos 100.50
    expect(data.periodos[0]).toEqual({
      periodo: '2026-01',
      inicio: '2026-01-01',
      ingresos: '500.00',
      gastos: '100.50',
    });

    // 2026-02: a cero
    expect(data.periodos[1]).toEqual({
      periodo: '2026-02',
      inicio: '2026-02-01',
      ingresos: '0.00',
      gastos: '0.00',
    });

    // 2026-03: ingresos 0.00, gastos 200.00
    expect(data.periodos[2]).toEqual({
      periodo: '2026-03',
      inicio: '2026-03-01',
      ingresos: '0.00',
      gastos: '200.00',
    });
  });

  it('formatea trimestres naturales con etiqueta YYYY-TQ (trimestral)', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2025-10-01&hasta=2026-06-30&agrupar=trimestre`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(200);

    const data = (await res.json()) as BalancePorPeriodo;
    expect(data.agrupar).toBe('trimestre');
    expect(data.periodos).toHaveLength(3);

    expect(data.periodos[0].periodo).toBe('2025-T4');
    expect(data.periodos[0].inicio).toBe('2025-10-01');
    expect(data.periodos[0].ingresos).toBe('0.00');

    expect(data.periodos[1].periodo).toBe('2026-T1');
    expect(data.periodos[1].inicio).toBe('2026-01-01');
    expect(data.periodos[1].ingresos).toBe('500.00');
    expect(data.periodos[1].gastos).toBe('300.50'); // 100.50 + 200.00 en T1

    expect(data.periodos[2].periodo).toBe('2026-T2');
    expect(data.periodos[2].inicio).toBe('2026-04-01');
  });

  it('con acumulado=true acumula desde "desde"', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2026-01-01&hasta=2026-03-31&agrupar=mes&acumulado=true`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(200);

    const data = (await res.json()) as BalancePorPeriodo;
    expect(data.acumulado).toBe(true);

    // Enero: ingresos 500.00, gastos 100.50
    expect(data.periodos[0].ingresos).toBe('500.00');
    expect(data.periodos[0].gastos).toBe('100.50');

    // Febrero: sin movimientos nuevos -> mantiene acumulado
    expect(data.periodos[1].ingresos).toBe('500.00');
    expect(data.periodos[1].gastos).toBe('100.50');

    // Marzo: +200.00 gastos -> 300.50 acumulado
    expect(data.periodos[2].ingresos).toBe('500.00');
    expect(data.periodos[2].gastos).toBe('300.50');
  });

  it('respeta el inicio dentro de la ventana cuando desde no coincide con el inicio del periodo', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2026-01-10&hasta=2026-02-28&agrupar=mes`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(200);

    const data = (await res.json()) as BalancePorPeriodo;
    expect(data.periodos[0].periodo).toBe('2026-01');
    expect(data.periodos[0].inicio).toBe('2026-01-10'); // inicio dentro de la ventana
    expect(data.periodos[1].periodo).toBe('2026-02');
    expect(data.periodos[1].inicio).toBe('2026-02-01');
  });

  it('aísla los datos por usuario: Usuario B no ve movimientos de Usuario A ni viceversa', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2026-01-01&hasta=2026-01-31&agrupar=mes`,
      { headers: { Cookie: cookiesB } },
    );
    expect(res.status).toBe(200);

    const data = (await res.json()) as BalancePorPeriodo;
    expect(data.periodos[0].gastos).toBe('999.99');
    expect(data.periodos[0].ingresos).toBe('0.00');
  });

  it('rechaza con 400 si agrupar está fuera de la lista', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2026-01-01&hasta=2026-01-31&agrupar=semana`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(400);
    const err = (await res.json()) as ErrorRespuesta;
    expect(err.codigo).toBe('VALIDACION');
  });

  it('rechaza con 400 si se superan los 8 trimestres', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2025-01-01&hasta=2027-01-01&agrupar=trimestre`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(400);
    const err = (await res.json()) as ErrorRespuesta;
    expect(err.codigo).toBe('VALIDACION');
  });

  it('rechaza con 400 si se superan los 24 meses', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2025-01-01&hasta=2027-01-01&agrupar=mes`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(400);
    const err = (await res.json()) as ErrorRespuesta;
    expect(err.codigo).toBe('VALIDACION');
  });

  it('rechaza con 400 si se superan los 62 días', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2026-01-01&hasta=2026-03-05&agrupar=dia`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(400);
    const err = (await res.json()) as ErrorRespuesta;
    expect(err.codigo).toBe('VALIDACION');
  });

  it('rechaza con 400 si desde es posterior a hasta', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2026-03-01&hasta=2026-01-01&agrupar=mes`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(400);
    const err = (await res.json()) as ErrorRespuesta;
    expect(err.codigo).toBe('VALIDACION');
  });

  it('rechaza con 401 sin sesión autenticada', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2026-01-01&hasta=2026-01-31&agrupar=mes`,
    );
    expect(res.status).toBe(401);
  });
});
