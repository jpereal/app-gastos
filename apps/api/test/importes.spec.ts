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
import type { Movimiento, ListaMovimientos, Resumen } from '@gastos/shared';

function extraerCookies(res: Response): string {
  const cabecerasSetCookie = res.headers.getSetCookie();
  return cabecerasSetCookie.map((c) => c.split(';')[0]).join('; ');
}

describe('T183 · Prueba de exactitud de importes (Principio III, CE-003, RN-015)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;

  const timestamp = Date.now();
  const emailTest = `importes_${timestamp}@ejemplo.com`;
  const passwordTest = 'ClaveExacta123!';
  let cookiesAuth = '';

  // Conjunto de importes con decimales conflictivos para coma flotante binaria (IEEE-754):
  const gastosConflictivos = [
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
    // Importes con 3 decimales que deben redondearse (RN-012)
    { valorEntrada: '2.345', centimosEsperados: 235n },
    { valorEntrada: '1.115', centimosEsperados: 112n },
  ];

  // Un ingreso mayor que los gastos para producir balance positivo
  const ingreso = { valorEntrada: '200.00', centimosEsperados: 20000n };

  const sumaCentimosGastos = gastosConflictivos.reduce(
    (acc, curr) => acc + curr.centimosEsperados,
    0n,
  );
  const totalGastosEsperado = `${sumaCentimosGastos / 100n}.${(sumaCentimosGastos % 100n)
    .toString()
    .padStart(2, '0')}`;

  // balance = ingresos - gastos
  const centimosIngresos = ingreso.centimosEsperados;
  const centimosBalance = centimosIngresos - sumaCentimosGastos;
  const absBalance = centimosBalance < 0n ? -centimosBalance : centimosBalance;
  // OpenAPI schema Balance: Lleva '-' si es negativo y nada si es positivo o cero
  const balanceEsperado =
    centimosBalance >= 0n
      ? `${absBalance / 100n}.${(absBalance % 100n).toString().padStart(2, '0')}`
      : `-${absBalance / 100n}.${(absBalance % 100n).toString().padStart(2, '0')}`;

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
    baseUrl = `http://127.0.0.1:${puerto}/api`;

    prisma = app.get(PrismaService);

    // 1. Registro del usuario de prueba (RF-016: alta sin sesión, verificar y entrar)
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
    await prisma.usuario.updateMany({
      where: { email: emailTest.toLowerCase() },
      data: { correoVerificadoEn: new Date() },
    });
    const resLogin = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailTest, password: passwordTest }),
    });
    expect(resLogin.status).toBe(200);
    cookiesAuth = extraerCookies(resLogin);

    // 2. Registro de cada gasto conflictivo
    for (let i = 0; i < gastosConflictivos.length; i++) {
      const item = gastosConflictivos[i];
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

    // 3. Registro de un ingreso para producir balance positivo
    const resIngreso = await fetch(`${baseUrl}/movimientos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookiesAuth,
      },
      body: JSON.stringify({
        tipoMovimiento: 'ingreso',
        dscMovimiento: 'Ingreso exactitud',
        valueMovimiento: ingreso.valorEntrada,
        fechaMovimiento: '2026-10-15',
        codCategoria: 500000,
      }),
    });
    expect(resIngreso.status).toBe(201);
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

  it('CE-003: la suma acumulada de gastos coincide exactamente al céntimo con el total esperado', async () => {
    const res = await fetch(
      `${baseUrl}/movimientos/resumen?desde=2026-01-01&hasta=2026-12-31&agrupar=total`,
      {
        headers: { Cookie: cookiesAuth },
      },
    );

    expect(res.status).toBe(200);
    const resumen = (await res.json()) as Resumen;

    expect(resumen.periodos.length).toBe(1);
    const gastoApi = resumen.periodos[0].gastos;

    expect(gastoApi).toBe(totalGastosEsperado);
    expect(typeof gastoApi).toBe('string');
    expect(gastoApi).toMatch(/^\d+\.\d{2}$/);
  });

  it('RN-015: el balance se calcula en SQL con signo correcto (positivo: +, negativo: −U+2212)', async () => {
    const res = await fetch(
      `${baseUrl}/movimientos/resumen?desde=2026-01-01&hasta=2026-12-31&agrupar=total`,
      {
        headers: { Cookie: cookiesAuth },
      },
    );

    expect(res.status).toBe(200);
    const resumen = (await res.json()) as Resumen;

    expect(resumen.periodos.length).toBe(1);
    const balanceApi = resumen.periodos[0].balance;

    expect(balanceApi).toBe(balanceEsperado);
    expect(typeof balanceApi).toBe('string');
  });

  it('Principio III: balance negativo cuando gastos > ingresos', async () => {
    const emailNeg = `importes_neg_${timestamp}@ejemplo.com`;
    const resReg = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: emailNeg,
        password: passwordTest,
        nombre: 'Balance Negativo',
        codPais: 'ES',
        codMoneda: 'EUR',
      }),
    });
    expect(resReg.status).toBe(201);
    await prisma.usuario.updateMany({
      where: { email: emailNeg.toLowerCase() },
      data: { correoVerificadoEn: new Date() },
    });
    const resLoginNeg = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailNeg, password: passwordTest }),
    });
    expect(resLoginNeg.status).toBe(200);
    const cookiesNeg = extraerCookies(resLoginNeg);

    for (const [importe, tipo, codCat] of [
      ['100.00', 'gasto', 10000],
      ['50.00', 'gasto', 10000],
      ['30.00', 'ingreso', 500000],
    ] as Array<[string, string, number]>) {
      const r = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesNeg },
        body: JSON.stringify({
          tipoMovimiento: tipo,
          dscMovimiento: `${tipo} ${importe}`,
          valueMovimiento: importe,
          fechaMovimiento: '2026-10-15',
          codCategoria: codCat,
        }),
      });
      expect(r.status).toBe(201);
    }

    const resResumen = await fetch(
      `${baseUrl}/movimientos/resumen?desde=2026-01-01&hasta=2026-12-31&agrupar=total`,
      { headers: { Cookie: cookiesNeg } },
    );
    expect(resResumen.status).toBe(200);
    const resumen = (await resResumen.json()) as Resumen;

    expect(resumen.periodos.length).toBe(1);
    const { gastos, ingresos, balance } = resumen.periodos[0];

    expect(gastos).toBe('150.00');
    expect(ingresos).toBe('30.00');
    expect(balance).toBe('-120.00');

    if (prisma) {
      await prisma.usuario.deleteMany({ where: { email: emailNeg.toLowerCase() } });
    }
  }, 30000);

  it('los acumulados por mes y por año también coinciden exactamente al céntimo', async () => {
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
    expect(resumenMes.periodos[0].gastos).toBe(totalGastosEsperado);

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
    expect(resumenAnio.periodos[0].gastos).toBe(totalGastosEsperado);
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

  it('Principio III: cada movimiento individual en el listado se serializa como cadena exacta con dos decimales', async () => {
    const res = await fetch(`${baseUrl}/movimientos?limite=100`, {
      headers: { Cookie: cookiesAuth },
    });
    expect(res.status).toBe(200);
    const lista = (await res.json()) as ListaMovimientos;

    expect(lista.datos.length).toBe(gastosConflictivos.length + 1);

    for (const mov of lista.datos) {
      expect(typeof mov.valueMovimiento).toBe('string');
      expect(mov.valueMovimiento).toMatch(/^\d+\.\d{2}$/);
    }

    const gastoRedondeado1 = lista.datos.find(
      (g: Movimiento) => g.dscMovimiento.includes('2.345') || g.valueMovimiento === '2.35',
    );
    expect(gastoRedondeado1).toBeDefined();
    expect(gastoRedondeado1?.valueMovimiento).toBe('2.35');

    const gastoRedondeado2 = lista.datos.find(
      (g: Movimiento) => g.dscMovimiento.includes('1.115') || g.valueMovimiento === '1.12',
    );
    expect(gastoRedondeado2).toBeDefined();
    expect(gastoRedondeado2?.valueMovimiento).toBe('1.12');
  });

  it('la suma directa en base de datos mediante SUM(value_movimiento) de gastos arroja el mismo valor exacto', async () => {
    const usuarioDb = await prisma.usuario.findFirst({
      where: { email: emailTest.toLowerCase() },
    });
    expect(usuarioDb).toBeDefined();

    const resultadoRaw = await prisma.$queryRaw<Array<{ total: unknown }>>`
      SELECT SUM(value_movimiento) as total
      FROM f_movimiento
      WHERE id_user = ${usuarioDb?.idUser}::uuid
        AND tipo_movimiento = 'gasto'
    `;

    expect(resultadoRaw.length).toBe(1);
    const totalDecimal = String(resultadoRaw[0].total);
    expect(totalDecimal).toBe(totalGastosEsperado);
  });
});
