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
process.env.PROCESO_PROGRAMADO_ACTIVO = 'false';
process.env.CORREO_TRANSPORTE = 'simulado';
process.env.URL_PUBLICA = process.env.URL_PUBLICA || 'http://localhost:4200';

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
    app = await NestFactory.create(AppModule.forRoot(), { logger: false });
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

    // Registro de usuario de prueba (RF-016)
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

    const usuarioDb = await prisma.usuario.findFirst({
      where: { email: emailTest.toLowerCase() },
    });
    expect(usuarioDb).not.toBeNull();
    idUser = usuarioDb!.idUser;
    await prisma.usuario.update({
      where: { idUser },
      data: { correoVerificadoEn: new Date() },
    });
    const resLogin = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailTest, password: passwordTest }),
    });
    expect(resLogin.status).toBe(200);
    cookiesAuth = extraerCookies(resLogin);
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

  it('con movimientos empatados en fecha y created_at, altas, duplicados y bajas entre bloques no repiten ni omiten movimientos preexistentes (RF-067, CE-010, H-01)', async () => {
    // Limpiamos los movimientos anteriores para este escenario
    await prisma.$executeRaw`DELETE FROM f_movimiento WHERE id_user = ${idUser}::uuid`;

    const fechaGrupo = '2026-10-20';
    const createdAtFijo = new Date('2026-10-20T12:00:00.000000Z');
    const totalInicial = 50;
    const movimientosIniciales = new Set<string>();

    // 50 movimientos con la misma fecha y el mismo created_at exacto (desempate por cod_publico)
    for (let i = 1; i <= totalInicial; i++) {
      const codPublico = crypto.randomUUID();
      movimientosIniciales.add(codPublico);

      await prisma.$executeRaw`
        INSERT INTO f_movimiento (
          cod_publico, id_user, tipo_movimiento, dsc_movimiento, value_movimiento,
          cod_moneda, fecha_movimiento, cod_categoria, created_at, updated_at
        ) VALUES (
          ${codPublico}::uuid,
          ${idUser}::uuid,
          'gasto',
          ${`Movimiento base ${i}`},
          10.00,
          'EUR',
          ${fechaGrupo}::date,
          10000,
          ${createdAtFijo}::timestamptz,
          ${createdAtFijo}::timestamptz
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
    // El cursor del bloque 1 corresponde al 20º elemento (dentro del grupo empatado)
    const filaCursor = bloque1.datos[19].codPublico;
    const filaOtraMostrada = bloque1.datos[0].codPublico;

    // 2. Intercalar mutaciones entre la carga del bloque 1 y los siguientes (D-25, H-01):
    // a) Alta de un nuevo movimiento con forma real (fecha de hoy, created_at = NOW())
    const nuevoGasto = crypto.randomUUID();
    await prisma.$executeRaw`
      INSERT INTO f_movimiento (
        cod_publico, id_user, tipo_movimiento, dsc_movimiento, value_movimiento,
        cod_moneda, fecha_movimiento, cod_categoria, created_at, updated_at
      ) VALUES (
        ${nuevoGasto}::uuid,
        ${idUser}::uuid,
        'gasto',
        'Alta intercalada de hoy',
        25.00,
        'EUR',
        '2026-10-28'::date,
        10000,
        NOW(),
        NOW()
      )
    `;

    // b) Duplicado de un movimiento con forma real (D-25: fecha del grupo/dispositivo, created_at = NOW())
    const duplicadoGasto = crypto.randomUUID();
    await prisma.$executeRaw`
      INSERT INTO f_movimiento (
        cod_publico, id_user, tipo_movimiento, dsc_movimiento, value_movimiento,
        cod_moneda, fecha_movimiento, cod_categoria, created_at, updated_at
      ) VALUES (
        ${duplicadoGasto}::uuid,
        ${idUser}::uuid,
        'gasto',
        'Movimiento base 1 duplicado',
        10.00,
        'EUR',
        ${fechaGrupo}::date,
        10000,
        NOW(),
        NOW()
      )
    `;

    // c) Baja de la fila que hace de cursor (el 20º elemento del bloque 1)
    await prisma.$executeRaw`
      DELETE FROM f_movimiento WHERE cod_publico = ${filaCursor}::uuid AND id_user = ${idUser}::uuid
    `;

    // d) Baja de otra fila del grupo ya mostrada en el bloque 1
    await prisma.$executeRaw`
      DELETE FROM f_movimiento WHERE cod_publico = ${filaOtraMostrada}::uuid AND id_user = ${idUser}::uuid
    `;

    // 3. Recorrer todos los bloques restantes usando el cursor hasta siguienteCursor = null
    const todosRecopilados: Movimiento[] = [...bloque1.datos];
    let cursorActual: string | null = cursorBloque1;

    while (cursorActual !== null) {
      const res = await fetch(
        `${baseUrl}/movimientos?limite=20&cursor=${encodeURIComponent(cursorActual)}`,
        { headers: { Cookie: cookiesAuth } },
      );
      expect(res.status).toBe(200);
      const pagina = (await res.json()) as ListaMovimientos;
      todosRecopilados.push(...pagina.datos);
      cursorActual = pagina.siguienteCursor;
    }

    // 4. Comprobaciones de consistencia (RF-067, CE-010):
    // Ningún movimiento se repite a lo largo de toda la paginación
    const codigosVistos = new Set<string>();
    for (const mov of todosRecopilados) {
      expect(codigosVistos.has(mov.codPublico)).toBe(false);
      codigosVistos.add(mov.codPublico);
    }

    // Todos los preexistentes que no se borraron aparecen exactamente una vez
    const esperadosNoBorrados = [...movimientosIniciales].filter(
      (id) => id !== filaCursor && id !== filaOtraMostrada,
    );
    expect(esperadosNoBorrados).toHaveLength(48); // 50 iniciales - 2 borrados

    for (const esperado of esperadosNoBorrados) {
      expect(codigosVistos.has(esperado)).toBe(true);
    }

    // Las filas borradas del bloque 1 no vuelven a aparecer en los bloques siguientes
    const bloquesSiguientes = todosRecopilados.slice(20);
    const idsBloquesSiguientes = new Set(bloquesSiguientes.map((m) => m.codPublico));
    expect(idsBloquesSiguientes.has(filaCursor)).toBe(false);
    expect(idsBloquesSiguientes.has(filaOtraMostrada)).toBe(false);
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
