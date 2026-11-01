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
import type { CategoriaPropia } from '@gastos/shared';

function extraerCookies(res: Response): string {
  const cabecerasSetCookie = res.headers.getSetCookie();
  return cabecerasSetCookie.map((c) => c.split(';')[0]).join('; ');
}

describe('T155 · GET /categorias/propias (RF-150, RF-151, RF-172, RF-175, RF-176)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;

  const timestamp = Date.now();
  const passwordComun = 'ClaveCategorias123!';

  const credencialesA = {
    email: `cat_propias_a_${timestamp}@ejemplo.com`,
    password: passwordComun,
    nombre: 'Usuario A',
    codPais: 'ES',
    codMoneda: 'EUR',
  };

  const credencialesB = {
    email: `cat_propias_b_${timestamp}@ejemplo.com`,
    password: passwordComun,
    nombre: 'Usuario B',
    codPais: 'ES',
    codMoneda: 'EUR',
  };

  let cookiesA = '';
  let cookiesB = '';
  let idUserA = '';
  let idUserB = '';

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

    // Registro de usuario A
    const resRegA = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credencialesA),
    });
    expect(resRegA.status).toBe(201);
    cookiesA = extraerCookies(resRegA);

    const userA = await prisma.usuario.findFirst({
      where: { email: credencialesA.email },
    });
    idUserA = userA!.idUser;

    // Registro de usuario B
    const resRegB = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credencialesB),
    });
    expect(resRegB.status).toBe(201);
    cookiesB = extraerCookies(resRegB);

    const userB = await prisma.usuario.findFirst({
      where: { email: credencialesB.email },
    });
    idUserB = userB!.idUser;
  });

  afterAll(async () => {
    if (idUserA) {
      await prisma.movimiento.deleteMany({ where: { idUser: idUserA } });
      await prisma.categoria.deleteMany({ where: { idUser: idUserA } });
      await prisma.refreshToken.deleteMany({ where: { idUser: idUserA } });
      await prisma.usuario.deleteMany({ where: { idUser: idUserA } });
    }
    if (idUserB) {
      await prisma.movimiento.deleteMany({ where: { idUser: idUserB } });
      await prisma.categoria.deleteMany({ where: { idUser: idUserB } });
      await prisma.refreshToken.deleteMany({ where: { idUser: idUserB } });
      await prisma.usuario.deleteMany({ where: { idUser: idUserB } });
    }
    await app.close();
  });

  it('sin sesión responde 401 NO_AUTENTICADO', async () => {
    const res = await fetch(`${baseUrl}/categorias/propias`);
    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json.codigo).toBe('NO_AUTENTICADO');
  });

  it('sin categorías propias devuelve 200 con lista vacía (RF-152)', async () => {
    const res = await fetch(`${baseUrl}/categorias/propias`, {
      headers: { Cookie: cookiesA },
    });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toEqual([]);
  });

  it('devuelve solo las de la persona, activas y desactivadas, con tieneMovimientosEnRama calculado con EXISTS (RF-151, RF-172, D-26)', async () => {
    // 1. Insertamos árbol de categorías para Usuario A:
    // Raíz: Mascotas (nivel 1, gasto, icono 1)
    const catRaiz = await prisma.categoria.create({
      data: {
        idUser: idUserA,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Mascotas',
        codPadre: null,
        nivel: 1,
        orden: 1,
        codIcono: 1,
        activo: true,
      },
    });

    // Hija activa: Veterinario (nivel 2, madre Mascotas)
    const catHijaActiva = await prisma.categoria.create({
      data: {
        idUser: idUserA,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Veterinario',
        codPadre: catRaiz.codCategoria,
        nivel: 2,
        orden: 1,
        codIcono: null,
        activo: true,
      },
    });

    // Hija desactivada: Acuario (nivel 2, madre Mascotas, activo = false)
    const catHijaDesactivada = await prisma.categoria.create({
      data: {
        idUser: idUserA,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Acuario',
        codPadre: catRaiz.codCategoria,
        nivel: 2,
        orden: 2,
        codIcono: null,
        activo: false,
      },
    });

    // Categoría independiente de ingresos para usuario A: Venta usada (nivel 1, ingreso, icono 21)
    const catIngreso = await prisma.categoria.create({
      data: {
        idUser: idUserA,
        tipoMovimiento: 'ingreso',
        dscCategoria: 'Venta usada',
        codPadre: null,
        nivel: 1,
        orden: 1,
        codIcono: 21,
        activo: true,
      },
    });

    // 2. Insertamos un movimiento en la subcategoría Veterinario
    await prisma.movimiento.create({
      data: {
        idUser: idUserA,
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Vacuna perro',
        valueMovimiento: '45.00',
        codMoneda: 'EUR',
        codCategoria: catHijaActiva.codCategoria,
        fechaMovimiento: new Date('2026-10-15T00:00:00.000Z'),
      },
    });

    // 3. Petición GET /categorias/propias con sesión de Usuario A
    const res = await fetch(`${baseUrl}/categorias/propias`, {
      headers: { Cookie: cookiesA },
    });
    expect(res.status).toBe(200);

    const categorias: CategoriaPropia[] = await res.json();
    expect(categorias).toHaveLength(4);

    // Verificamos que todas pertenecen al usuario y tienen los campos requeridos
    for (const c of categorias) {
      expect(c.codCategoria).toBeGreaterThanOrEqual(10000000);
      expect(typeof c.activo).toBe('boolean');
      expect(typeof c.tieneMovimientosEnRama).toBe('boolean');
    }

    // Raíz Mascotas: tieneMovimientosEnRama debe ser true por su descendiente Veterinario
    const encontradaRaiz = categorias.find((c) => c.codCategoria === catRaiz.codCategoria);
    expect(encontradaRaiz).toBeDefined();
    expect(encontradaRaiz!.activo).toBe(true);
    expect(encontradaRaiz!.tieneMovimientosEnRama).toBe(true);
    expect(encontradaRaiz!.codIcono).toBe(1);

    // Hija activa Veterinario: tieneMovimientosEnRama debe ser true (directo)
    const encontradaActiva = categorias.find((c) => c.codCategoria === catHijaActiva.codCategoria);
    expect(encontradaActiva).toBeDefined();
    expect(encontradaActiva!.activo).toBe(true);
    expect(encontradaActiva!.tieneMovimientosEnRama).toBe(true);
    expect(encontradaActiva!.codPadre).toBe(catRaiz.codCategoria);

    // Hija desactivada Acuario: activa = false, tieneMovimientosEnRama = false
    const encontradaDesactivada = categorias.find((c) => c.codCategoria === catHijaDesactivada.codCategoria);
    expect(encontradaDesactivada).toBeDefined();
    expect(encontradaDesactivada!.activo).toBe(false);
    expect(encontradaDesactivada!.tieneMovimientosEnRama).toBe(false);

    // Categoría de ingreso: activa = true, tieneMovimientosEnRama = false
    const encontradaIngreso = categorias.find((c) => c.codCategoria === catIngreso.codCategoria);
    expect(encontradaIngreso).toBeDefined();
    expect(encontradaIngreso!.tipoMovimiento).toBe('ingreso');
    expect(encontradaIngreso!.tieneMovimientosEnRama).toBe(false);

    // 4. Aislamiento: Usuario B no debe ver ninguna de las categorías de Usuario A (Principio I, RF-176)
    const resB = await fetch(`${baseUrl}/categorias/propias`, {
      headers: { Cookie: cookiesB },
    });
    expect(resB.status).toBe(200);
    const categoriasB = await resB.json();
    expect(categoriasB).toEqual([]);
  });
});
