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

function extraerCookies(res: Response): string {
  const cabecerasSetCookie = res.headers.getSetCookie();
  return cabecerasSetCookie.map((c) => c.split(';')[0]).join('; ');
}

/**
 * Comprueba recursivamente que un objeto JSON no contiene ninguna clave
 * cuyo nombre (en snake_case o camelCase) revele el identificador interno.
 */
function contieneIdInterno(valor: unknown): boolean {
  if (valor === null || typeof valor !== 'object') return false;
  if (Array.isArray(valor)) {
    return valor.some((v) => contieneIdInterno(v));
  }
  for (const clave of Object.keys(valor as Record<string, unknown>)) {
    if (clave === 'idMovimiento' || clave === 'id_movimiento') return true;
    if (contieneIdInterno((valor as Record<string, unknown>)[clave])) return true;
  }
  return false;
}

describe('T185 · Prueba del identificador interno (RF-136, plan.md §10.6)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;

  const timestamp = Date.now();
  const emailTest = `identificador_${timestamp}@ejemplo.com`;
  const passwordTest = 'ClaveIdentif123!';
  let cookiesAuth = '';
  let codPublicoCreado: string;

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

    const resReg = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: emailTest,
        password: passwordTest,
        nombre: 'Usuario Identificador',
        codPais: 'ES',
        codMoneda: 'EUR',
      }),
    });
    expect(resReg.status).toBe(201);
    expect(contieneIdInterno(await resReg.json())).toBe(false);

    // RF-016: verificar correo y autenticar para las pruebas de movimientos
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

    const resGasto = await fetch(`${baseUrl}/movimientos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookiesAuth },
      body: JSON.stringify({
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Gasto identificador',
        valueMovimiento: '10.00',
        fechaMovimiento: '2026-10-15',
        codCategoria: 10000,
      }),
    });
    expect(resGasto.status).toBe(201);
    const jsonGasto = (await resGasto.json()) as Record<string, unknown>;
    codPublicoCreado = jsonGasto['codPublico'] as string;
  }, 60000);

  afterAll(async () => {
    try {
      if (prisma) {
        await prisma.usuario.deleteMany({
          where: { email: emailTest.toLowerCase() },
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

  it('POST /movimientos no expone idMovimiento ni id_movimiento en la respuesta', async () => {
    const res = await fetch(`${baseUrl}/movimientos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookiesAuth },
      body: JSON.stringify({
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Gasto sin id interno',
        valueMovimiento: '5.00',
        fechaMovimiento: '2026-10-15',
        codCategoria: 10000,
      }),
    });
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(contieneIdInterno(json)).toBe(false);
  });

  it('GET /movimientos no expone idMovimiento ni id_movimiento en ningún elemento de la lista', async () => {
    const res = await fetch(`${baseUrl}/movimientos`, {
      headers: { Cookie: cookiesAuth },
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(contieneIdInterno(json)).toBe(false);
  });

  it('GET /movimientos/:codPublico no expone idMovimiento ni id_movimiento en el detalle', async () => {
    const res = await fetch(`${baseUrl}/movimientos/${codPublicoCreado}`, {
      headers: { Cookie: cookiesAuth },
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(contieneIdInterno(json)).toBe(false);
  });

  it('PATCH /movimientos/:codPublico no expone idMovimiento ni id_movimiento en la respuesta de edición', async () => {
    const res = await fetch(`${baseUrl}/movimientos/${codPublicoCreado}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: cookiesAuth },
      body: JSON.stringify({ dscMovimiento: 'Gasto editado sin id' }),
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(contieneIdInterno(json)).toBe(false);
  });

  it('POST /movimientos/:codPublico/duplicado no expone idMovimiento ni id_movimiento', async () => {
    const res = await fetch(`${baseUrl}/movimientos/${codPublicoCreado}/duplicado`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookiesAuth },
      body: JSON.stringify({ fechaMovimiento: '2026-10-20' }),
    });
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(contieneIdInterno(json)).toBe(false);
  });

  it('GET /movimientos/resumen no expone idMovimiento ni id_movimiento', async () => {
    const res = await fetch(
      `${baseUrl}/movimientos/resumen?desde=2026-01-01&hasta=2026-12-31&agrupar=total`,
      { headers: { Cookie: cookiesAuth } },
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(contieneIdInterno(json)).toBe(false);
  });

  it('GET /usuarios/me no expone idMovimiento ni id_movimiento', async () => {
    const res = await fetch(`${baseUrl}/usuarios/me`, {
      headers: { Cookie: cookiesAuth },
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(contieneIdInterno(json)).toBe(false);
  });

  it('GET /categorias/propias, POST, PATCH y DELETE no exponen idMovimiento ni id_movimiento', async () => {
    const resPost = await fetch(`${baseUrl}/categorias/propias`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookiesAuth },
      body: JSON.stringify({ tipoMovimiento: 'gasto', dscCategoria: 'Cat para identificador', codIcono: 1 }),
    });
    expect(resPost.status).toBe(201);
    const jsonPost = (await resPost.json()) as Array<Record<string, unknown>>;
    expect(contieneIdInterno(jsonPost)).toBe(false);

    const codCategoria = jsonPost[0]['codCategoria'] as number;

    const resList = await fetch(`${baseUrl}/categorias/propias`, {
      headers: { Cookie: cookiesAuth },
    });
    expect(resList.status).toBe(200);
    const jsonList = await resList.json();
    expect(contieneIdInterno(jsonList)).toBe(false);

    const resPatch = await fetch(`${baseUrl}/categorias/propias/${codCategoria}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: cookiesAuth },
      body: JSON.stringify({ dscCategoria: 'Cat renombrada' }),
    });
    expect(resPatch.status).toBe(200);
    const jsonPatch = await resPatch.json();
    expect(contieneIdInterno(jsonPatch)).toBe(false);

    const resDel = await fetch(`${baseUrl}/categorias/propias/${codCategoria}`, {
      method: 'DELETE',
      headers: { Cookie: cookiesAuth },
    });
    expect(resDel.status).toBe(200);
    const jsonDel = await resDel.json();
    expect(contieneIdInterno(jsonDel)).toBe(false);
  });

  it('Rutas de autenticación (/auth/login, /auth/me) no exponen idMovimiento ni id_movimiento', async () => {
    const resLogin = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailTest, password: passwordTest }),
    });
    expect(resLogin.status).toBe(200);
    const jsonLogin = await resLogin.json();
    expect(contieneIdInterno(jsonLogin)).toBe(false);

    const resMe = await fetch(`${baseUrl}/auth/me`, {
      headers: { Cookie: cookiesAuth },
    });
    expect(resMe.status).toBe(200);
    const jsonMe = await resMe.json();
    expect(contieneIdInterno(jsonMe)).toBe(false);
  });

  it('PATCH /usuarios/me no expone idMovimiento ni id_movimiento', async () => {
    const res = await fetch(`${baseUrl}/usuarios/me`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: cookiesAuth },
      body: JSON.stringify({ nombre: 'Nombre Actualizado' }),
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(contieneIdInterno(json)).toBe(false);
  });

  it('GET /categorias (catálogo del sistema) no expone idMovimiento ni id_movimiento', async () => {
    const res = await fetch(`${baseUrl}/categorias`, {
      headers: { Cookie: cookiesAuth },
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(contieneIdInterno(json)).toBe(false);
  });

  it('Respuestas de error (404, 400) no exponen idMovimiento ni id_movimiento', async () => {
    const res404 = await fetch(`${baseUrl}/movimientos/00000000-0000-0000-0000-000000000000`, {
      headers: { Cookie: cookiesAuth },
    });
    expect(res404.status).toBe(404);
    const json404 = await res404.json();
    expect(contieneIdInterno(json404)).toBe(false);

    const res400 = await fetch(`${baseUrl}/movimientos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookiesAuth },
      body: JSON.stringify({ tipoMovimiento: 'invalido' }),
    });
    expect(res400.status).toBe(400);
    const json400 = await res400.json();
    expect(contieneIdInterno(json400)).toBe(false);
  });

  it.each(['/iconos', '/paises', '/monedas', '/health', '/health/ready'])(
    'GET %s no expone el identificador interno',
    async (ruta) => {
      const res = await fetch(`${baseUrl}${ruta}`, { headers: { Cookie: cookiesAuth } });
      expect(res.status).toBe(200);
      expect(contieneIdInterno(await res.json())).toBe(false);
    },
  );
});
