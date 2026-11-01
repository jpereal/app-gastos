import * as fs from 'node:fs';
import * as path from 'node:path';
import * as crypto from 'node:crypto';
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
import type { ListaMovimientos, Movimiento } from '@gastos/shared';

function extraerCookies(res: Response): string {
  const cabecerasSetCookie = res.headers.getSetCookie();
  return cabecerasSetCookie.map((c) => c.split(';')[0]).join('; ');
}

describe('T147 · Prueba de paginación por cursor (RF-067, CE-010, D-20, plan.md §10.5)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;

  const timestamp = Date.now();
  const emailTest = `paginacion_${timestamp}@ejemplo.com`;
  const passwordTest = 'Password123!_Cursor';
  let cookiesAuth = '';
  let idUser = '';

  beforeAll(async () => {
    app = await NestFactory.create(AppModule, { logger: false });
    app.setGlobalPrefix('api');
    app.use(cookieParser());
    app.useGlobalPipes(crearValidationPipe());
    app.useGlobalFilters(new ErrorFilter());
    app.useGlobalInterceptors(new DecimalInterceptor());

    await app.listen(0);
    const address = app.getHttpServer().address();
    const port = typeof address === 'string' ? 3000 : address.port;
    baseUrl = `http://localhost:${port}/api`;

    prisma = app.get(PrismaService);

    // Registro de usuario de prueba
    const resReg = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: emailTest,
        password: passwordTest,
        nombre: 'Usuario',
        apellidos: 'Paginación',
        codPais: 'ES',
        codMoneda: 'EUR',
      }),
    });
    expect(resReg.status).toBe(201);
    cookiesAuth = extraerCookies(resReg);

    const usuarioDb = await prisma.usuario.findFirst({
      where: { email: emailTest.toLowerCase() },
    });
    expect(usuarioDb).not.toBeNull();
    idUser = usuarioDb!.idUser;
  });

  afterAll(async () => {
    if (idUser) {
      await prisma.$executeRaw`DELETE FROM f_movimiento WHERE id_user = ${idUser}::uuid`;
      await prisma.$executeRaw`DELETE FROM refresh_token WHERE id_user = ${idUser}::uuid`;
      await prisma.$executeRaw`DELETE FROM f_usuario WHERE id_user = ${idUser}::uuid`;
    }
    if (app) {
      await app.close();
    }
  });

  it('con 50 movimientos con la misma fecha y el mismo created_at exacto, ningún movimiento se repite ni se omite (CE-010, D-20)', async () => {
    const fechaIdentica = '2026-10-24';
    const createdAtIdentico = new Date('2026-10-24T12:00:00.123456Z');
    const totalMovimientos = 50;

    // Inserción directa de 50 movimientos con misma fecha y mismo instante
    const codigosPublicosEsperados = new Set<string>();

    for (let i = 1; i <= totalMovimientos; i++) {
      const codPublico = crypto.randomUUID();
      codigosPublicosEsperados.add(codPublico);

      await prisma.$executeRaw`
        INSERT INTO f_movimiento (
          cod_publico, id_user, tipo_movimiento, dsc_movimiento, value_movimiento,
          cod_moneda, fecha_movimiento, cod_categoria, created_at, updated_at
        ) VALUES (
          ${codPublico}::uuid,
          ${idUser}::uuid,
          'gasto',
          ${`Gasto idéntico ${i}`},
          10.00,
          'EUR',
          ${fechaIdentica}::date,
          10000,
          ${createdAtIdentico}::timestamptz,
          ${createdAtIdentico}::timestamptz
        )
      `;
    }

    // Recorrido paginado completo con limite 20
    const movimientosRecopilados: Movimiento[] = [];
    let cursor: string | null = null;
    let paginas = 0;

    do {
      paginas++;
      const url = cursor
        ? `${baseUrl}/movimientos?limite=20&cursor=${encodeURIComponent(cursor)}`
        : `${baseUrl}/movimientos?limite=20`;

      const res = await fetch(url, {
        headers: { Cookie: cookiesAuth },
      });
      expect(res.status).toBe(200);

      const lista = (await res.json()) as ListaMovimientos;
      movimientosRecopilados.push(...lista.datos);
      cursor = lista.siguienteCursor;
    } while (cursor !== null);

    // Debe haber recorrido exactamente 3 páginas (20, 20, 10)
    expect(paginas).toBe(3);
    expect(movimientosRecopilados.length).toBe(totalMovimientos);

    // Comprobar que no hay duplicados ni omisiones
    const codigosRecopilados = new Set(movimientosRecopilados.map((m) => m.codPublico));
    expect(codigosRecopilados.size).toBe(totalMovimientos);

    for (const esperado of codigosPublicosEsperados) {
      expect(codigosRecopilados.has(esperado)).toBe(true);
    }
  });

  it('altas, duplicados y bajas entre la carga de un bloque y el siguiente no repiten ni omiten movimientos preexistentes (RF-067, CE-010)', async () => {
    // Limpiamos los movimientos anteriores para este escenario
    await prisma.$executeRaw`DELETE FROM f_movimiento WHERE id_user = ${idUser}::uuid`;

    const fechaBase = '2026-10-20';
    const totalInicial = 40;
    const movimientosIniciales: string[] = [];

    for (let i = 1; i <= totalInicial; i++) {
      const codPublico = crypto.randomUUID();
      movimientosIniciales.push(codPublico);

      await prisma.$executeRaw`
        INSERT INTO f_movimiento (
          cod_publico, id_user, tipo_movimiento, dsc_movimiento, value_movimiento,
          cod_moneda, fecha_movimiento, cod_categoria, created_at, updated_at
        ) VALUES (
          ${codPublico}::uuid,
          ${idUser}::uuid,
          'gasto',
          ${`Movimiento base ${i}`},
          5.00,
          'EUR',
          ${fechaBase}::date,
          10000,
          NOW() - (${i} || ' minutes')::interval,
          NOW() - (${i} || ' minutes')::interval
        )
      `;
    }

    // 1. Cargar el primer bloque de 20
    const resBloque1 = await fetch(`${baseUrl}/movimientos?limite=20`, {
      headers: { Cookie: cookiesAuth },
    });
    expect(resBloque1.status).toBe(200);
    const bloque1 = (await resBloque1.json()) as ListaMovimientos;
    expect(bloque1.datos).toHaveLength(20);
    expect(bloque1.siguienteCursor).not.toBeNull();

    const cursorBloque1 = bloque1.siguienteCursor!;
    const idsBloque1 = new Set(bloque1.datos.map((m) => m.codPublico));

    // 2. Intercalar mutaciones entre la carga del bloque 1 y del bloque 2:
    // a) Alta de un nuevo movimiento más reciente (arriba del cursor)
    const nuevoGastoArriba = crypto.randomUUID();
    await prisma.$executeRaw`
      INSERT INTO f_movimiento (
        cod_publico, id_user, tipo_movimiento, dsc_movimiento, value_movimiento,
        cod_moneda, fecha_movimiento, cod_categoria, created_at, updated_at
      ) VALUES (
        ${nuevoGastoArriba}::uuid,
        ${idUser}::uuid,
        'gasto',
        'Gasto intercalado nuevo arriba',
        25.00,
        'EUR',
        '2026-10-25'::date,
        10000,
        NOW(),
        NOW()
      )
    `;

    // b) Baja de un movimiento del primer bloque (que ya fue mostrado)
    const movABorrar = bloque1.datos[0].codPublico;
    await prisma.$executeRaw`
      DELETE FROM f_movimiento WHERE cod_publico = ${movABorrar}::uuid AND id_user = ${idUser}::uuid
    `;

    // c) Duplicado / alta de otro movimiento con fecha anterior a los que quedan por mostrar
    const duplicadoPosterior = crypto.randomUUID();
    await prisma.$executeRaw`
      INSERT INTO f_movimiento (
        cod_publico, id_user, tipo_movimiento, dsc_movimiento, value_movimiento,
        cod_moneda, fecha_movimiento, cod_categoria, created_at, updated_at
      ) VALUES (
        ${duplicadoPosterior}::uuid,
        ${idUser}::uuid,
        'gasto',
        'Gasto duplicado posterior',
        5.00,
        'EUR',
        '2026-10-01'::date,
        10000,
        NOW() - INTERVAL '30 days',
        NOW() - INTERVAL '30 days'
      )
    `;

    // 3. Cargar el segundo bloque usando el cursor del primero
    const resBloque2 = await fetch(
      `${baseUrl}/movimientos?limite=20&cursor=${encodeURIComponent(cursorBloque1)}`,
      { headers: { Cookie: cookiesAuth } },
    );
    expect(resBloque2.status).toBe(200);
    const bloque2 = (await resBloque2.json()) as ListaMovimientos;

    // Ningún movimiento del bloque 1 debe repetirse en el bloque 2 (RF-067)
    for (const m of bloque2.datos) {
      expect(idsBloque1.has(m.codPublico)).toBe(false);
    }

    // Los 20 movimientos restantes del lote inicial que estaban después del cursor
    // deben haber llegado íntegros sin omisiones (RF-067)
    const idsBloque2 = new Set(bloque2.datos.map((m) => m.codPublico));
    const restantesEsperados = movimientosIniciales.filter((id) => !idsBloque1.has(id));
    expect(restantesEsperados).toHaveLength(20);

    for (const esperado of restantesEsperados) {
      expect(idsBloque2.has(esperado)).toBe(true);
    }
  });

  it('un cursor manipulado o mal formado responde 400 VALIDACION, nunca 500 (D-20)', async () => {
    const respuestas = await Promise.all([
      fetch(`${baseUrl}/movimientos?cursor=no-es-base64-valido!!!`, { headers: { Cookie: cookiesAuth } }),
      fetch(`${baseUrl}/movimientos?cursor=${Buffer.from('{}', 'utf8').toString('base64url')}`, { headers: { Cookie: cookiesAuth } }),
      fetch(`${baseUrl}/movimientos?cursor=${Buffer.from(JSON.stringify({ f: '2026-02-31', c: '2026-02-28T12:00:00Z', p: crypto.randomUUID() })).toString('base64url')}`, { headers: { Cookie: cookiesAuth } }),
      fetch(`${baseUrl}/movimientos?cursor=${Buffer.from(JSON.stringify({ f: '2026-10-24', c: '2026-10-24T12:00:00+18:00', p: crypto.randomUUID() })).toString('base64url')}`, { headers: { Cookie: cookiesAuth } }),
    ]);

    for (const res of respuestas) {
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.codigo).toBe('VALIDACION');
    }
  });
});
