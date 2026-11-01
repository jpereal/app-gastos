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
import { PrismaService } from '../src/prisma/prisma.service';
import { ErrorFilter } from '../src/common/error.filter';
import { DecimalInterceptor } from '../src/common/decimal.interceptor';
import { crearValidationPipe } from '../src/common/validation.pipe';
import type { Gasto, ListaGastos, Resumen } from '@gastos/shared';

function extraerCookies(res: Response): string {
  const cabecerasSetCookie = res.headers.getSetCookie();
  return cabecerasSetCookie.map((c) => c.split(';')[0]).join('; ');
}

describe('T102 · Prueba de exactitud de importes (Principio III, CE-003, Dep: T064)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;

  const timestamp = Date.now();
  const emailTest = `importes_${timestamp}@ejemplo.com`;
  const passwordTest = 'ClaveExacta123!';
  let cookiesAuth = '';

  // Conjunto de importes con decimales conflictivos para coma flotante binaria (IEEE-754):
  // 0.10 + 0.20 != 0.30 en Number
  // 0.70 + 0.10 != 0.80 en Number
  // 0.14 + 0.01 != 0.15 en Number
  // 10 veces 0.07 != 0.70 en Number
  // 2.345 redondeado a 2 decimales según RN-012 -> 2.35
  // 1.115 redondeado a 2 decimales según RN-012 -> 1.12
  const importesConflictivos = [
    { valorEntrada: '0.10', centimosEsperados: 10n },
    { valorEntrada: '0.20', centimosEsperados: 20n },
    { valorEntrada: '0.70', centimosEsperados: 70n },
    { valorEntrada: '0.10', centimosEsperados: 10n },
    { valorEntrada: '0.14', centimosEsperados: 14n },
    { valorEntrada: '0.01', centimosEsperados: 1n },
    { valorEntrada: '0.29', centimosEsperados: 29n },
    { valorEntrada: '0.01', centimosEsperados: 1n },
    { valorEntrada: '19.99', centimosEsperados: 1999n },
    // 10 importes de 0.07 (suma acumulada 0.70)
    { valorEntrada: '0.07', centimosEsperados: 7n },
    { valorEntrada: '0.07', centimosEsperados: 7n },
    { valorEntrada: '0.07', centimosEsperados: 7n },
    { valorEntrada: '0.07', centimosEsperados: 7n },
    { valorEntrada: '0.07', centimosEsperados: 7n },
    { valorEntrada: '0.07', centimosEsperados: 7n },
    { valorEntrada: '0.07', centimosEsperados: 7n },
    { valorEntrada: '0.07', centimosEsperados: 7n },
    { valorEntrada: '0.07', centimosEsperados: 7n },
    { valorEntrada: '0.07', centimosEsperados: 7n },
    // Importes con 3 decimales que deben redondearse al alza en caso intermedio (RN-012)
    { valorEntrada: '2.345', centimosEsperados: 235n },
    { valorEntrada: '1.115', centimosEsperados: 112n },
  ];

  // Cálculo manual exacto en céntimos enteros (BigInt)
  const sumaCentimosEsperada = importesConflictivos.reduce(
    (acc, curr) => acc + curr.centimosEsperados,
    0n,
  );
  const totalEsperado = `${sumaCentimosEsperada / 100n}.${(sumaCentimosEsperada % 100n)
    .toString()
    .padStart(2, '0')}`;

  beforeAll(async () => {
    app = await NestFactory.create(AppModule, { logger: false });
    app.use(cookieParser());
    app.setGlobalPrefix('api');
    app.useGlobalFilters(new ErrorFilter());
    app.useGlobalInterceptors(new DecimalInterceptor());
    app.useGlobalPipes(crearValidationPipe());

    await app.listen(0);
    const servidor = app.getHttpServer() as { address: () => { port: number } };
    const puerto = servidor.address().port;
    baseUrl = `http://127.0.0.1:${puerto}/api`;

    prisma = app.get(PrismaService);

    // 1. Registro del usuario de prueba
    const resReg = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: emailTest,
        password: passwordTest,
        nombre: 'Usuario Exactitud',
        codPais: 'ES',
        codMoneda: 'EUR',
      }),
    });
    expect(resReg.status).toBe(201);
    cookiesAuth = extraerCookies(resReg);

    // 2. Registro de cada gasto conflictivo
    for (let i = 0; i < importesConflictivos.length; i++) {
      const item = importesConflictivos[i];
      const resGasto = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesAuth,
        },
        body: JSON.stringify({
        tipoMovimiento: 'gasto',
        dscMovimiento: `Gasto conflictivo ${i + 1}`,
          valueMovimiento: item.valorEntrada,
          fechaMovimiento: '2026-10-15',
          codCategoria: 10000,
        }),
      });
      expect(resGasto.status).toBe(201);
    }
  }, 60000);

  afterAll(async () => {
    try {
      if (prisma) {
        await prisma.usuario.deleteMany({
          where: {
            email: emailTest.toLowerCase(),
          },
        });
      }
    } finally {
      if (app) {
        const servidor = app.getHttpServer() as { closeAllConnections?: () => void };
        servidor?.closeAllConnections?.();
        await app.close();
      }
    }
  });

  it('CE-003: la suma acumulada de los indicadores coincide exactamente al céntimo con el total esperado', async () => {
    const res = await fetch(
      `${baseUrl}/movimientos/resumen?desde=2026-01-01&hasta=2026-12-31&agrupar=total`,
      {
        headers: { Cookie: cookiesAuth },
      },
    );

    expect(res.status).toBe(200);
    const resumen = (await res.json()) as Resumen;

    expect(resumen.periodos.length).toBe(1);
    const totalApi = resumen.periodos[0].gastos;

    // Comprobar coincidencia exacta al céntimo
    expect(totalApi).toBe(totalEsperado);
    expect(typeof totalApi).toBe('string');
    // Asegurar que no hay artefactos de coma flotante como "25.610000000000003"
    expect(totalApi).toMatch(/^\d+\.\d{2}$/);
  });

  it('los acumulados por mes y por año también coinciden exactamente al céntimo', async () => {
    // Acumulado agrupado por mes
    const resMes = await fetch(
      `${baseUrl}/movimientos/resumen?desde=2026-10-01&hasta=2026-10-31&agrupar=mes`,
      {
        headers: { Cookie: cookiesAuth },
      },
    );
    expect(resMes.status).toBe(200);
    const resumenMes = (await resMes.json()) as Resumen;
    expect(resumenMes.periodos.length).toBe(1);
    expect(resumenMes.periodos[0].periodo).toBe('2026-10');
    expect(resumenMes.periodos[0].gastos).toBe(totalEsperado);

    // Acumulado agrupado por año
    const resAnio = await fetch(
      `${baseUrl}/movimientos/resumen?desde=2026-01-01&hasta=2026-12-31&agrupar=anio`,
      {
        headers: { Cookie: cookiesAuth },
      },
    );
    expect(resAnio.status).toBe(200);
    const resumenAnio = (await resAnio.json()) as Resumen;
    expect(resumenAnio.periodos.length).toBe(1);
    expect(resumenAnio.periodos[0].periodo).toBe('2026');
    expect(resumenAnio.periodos[0].gastos).toBe(totalEsperado);
  });

  it('T134: GET /movimientos/resumen devuelve 400 VALIDACION ante un rango de fechas invertido (desde > hasta)', async () => {
    const res = await fetch(
      `${baseUrl}/movimientos/resumen?desde=2026-12-31&hasta=2026-01-01`,
      {
        headers: { Cookie: cookiesAuth },
      },
    );

    expect(res.status).toBe(400);
    const error = (await res.json()) as { codigo: string; mensaje: string };
    expect(error.codigo).toBe('VALIDACION');
    expect(error.mensaje).toBe('La fecha inicial no puede ser posterior a la fecha final');
  });

  it('Principio III: cada gasto individual en el listado se serializa como cadena exacta con dos decimales', async () => {
    const res = await fetch(`${baseUrl}/movimientos?limite=100`, {
      headers: { Cookie: cookiesAuth },
    });
    expect(res.status).toBe(200);
    const lista = (await res.json()) as ListaGastos;

    expect(lista.total).toBe(importesConflictivos.length);
    expect(lista.datos.length).toBe(importesConflictivos.length);

    for (const gasto of lista.datos) {
      expect(typeof gasto.valueMovimiento).toBe('string');
      expect(gasto.valueMovimiento).toMatch(/^\d+\.\d{2}$/);
    }

    // Verificar que los importes redondeados de 3 decimales son exactamente 2.35 y 1.12
    const gastoRedondeado1 = lista.datos.find(
      (g: Gasto) => g.dscMovimiento.includes('2.345') || g.valueMovimiento === '2.35',
    );
    expect(gastoRedondeado1).toBeDefined();
    expect(gastoRedondeado1?.valueMovimiento).toBe('2.35');

    const gastoRedondeado2 = lista.datos.find(
      (g: Gasto) => g.dscMovimiento.includes('1.115') || g.valueMovimiento === '1.12',
    );
    expect(gastoRedondeado2).toBeDefined();
    expect(gastoRedondeado2?.valueMovimiento).toBe('1.12');
  });

  it('la suma directa en base de datos mediante SUM(value_movimiento) arroja el mismo valor exacto', async () => {
    const usuarioDb = await prisma.usuario.findFirst({
      where: { email: emailTest.toLowerCase() },
    });
    expect(usuarioDb).toBeDefined();

    const resultadoRaw = await prisma.$queryRaw<Array<{ total: unknown }>>`
      SELECT SUM(value_movimiento) as total
      FROM f_movimiento
      WHERE id_user = ${usuarioDb?.idUser}::uuid
    `;

    expect(resultadoRaw.length).toBe(1);
    const totalDecimal = String(resultadoRaw[0].total);
    expect(totalDecimal).toBe(totalEsperado);
  });
});
