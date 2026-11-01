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

  describe('T157 · POST /categorias/propias (alta de una rama)', () => {
    it('sin sesión responde 401 NO_AUTENTICADO', async () => {
      const res = await fetch(`${baseUrl}/categorias/propias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscCategoria: 'Sin sesión',
          codIcono: 1,
        }),
      });
      expect(res.status).toBe(401);
      const json = await res.json();
      expect(json.codigo).toBe('NO_AUTENTICADO');
    });

    it('crea una rama completa (raíz nivel 1 + subcategorías) de la raíz a las hojas (RF-155, RF-157, RF-158)', async () => {
      const payload = {
        tipoMovimiento: 'gasto',
        dscCategoria: 'Jardinería',
        codIcono: 43,
        subcategorias: [
          {
            dscCategoria: 'Herramientas jardín',
            subcategorias: [{ dscCategoria: 'Podadora' }],
          },
          {
            dscCategoria: 'Plantas y semillas',
          },
        ],
      };

      const res = await fetch(`${baseUrl}/categorias/propias`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesA,
        },
        body: JSON.stringify(payload),
      });

      expect(res.status).toBe(201);
      const creadas: CategoriaPropia[] = await res.json();
      expect(creadas).toHaveLength(4);

      // 1. Raíz
      const raiz = creadas[0];
      expect(raiz.dscCategoria).toBe('Jardinería');
      expect(raiz.nivel).toBe(1);
      expect(raiz.codPadre).toBeNull();
      expect(raiz.codIcono).toBe(43);
      expect(raiz.activo).toBe(true);
      expect(raiz.tieneMovimientosEnRama).toBe(false);

      // 2. Hija 1
      const hija1 = creadas.find((c) => c.dscCategoria === 'Herramientas jardín')!;
      expect(hija1).toBeDefined();
      expect(hija1.nivel).toBe(2);
      expect(hija1.codPadre).toBe(raiz.codCategoria);
      expect(hija1.codIcono).toBeNull();

      // 3. Nieta
      const nieta = creadas.find((c) => c.dscCategoria === 'Podadora')!;
      expect(nieta).toBeDefined();
      expect(nieta.nivel).toBe(3);
      expect(nieta.codPadre).toBe(hija1.codCategoria);
      expect(nieta.codIcono).toBeNull();

      // 4. Hija 2
      const hija2 = creadas.find((c) => c.dscCategoria === 'Plantas y semillas')!;
      expect(hija2).toBeDefined();
      expect(hija2.nivel).toBe(2);
      expect(hija2.codPadre).toBe(raiz.codCategoria);
      expect(hija2.codIcono).toBeNull();
    });

    it('exige icono si la raíz queda en nivel 1 y lo rechaza si queda en nivel > 1', async () => {
      // Nivel 1 sin icono
      const resSinIcono = await fetch(`${baseUrl}/categorias/propias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscCategoria: 'Sin Icono Raíz',
        }),
      });
      expect(resSinIcono.status).toBe(400);
      const jsonSinIcono = await resSinIcono.json();
      expect(jsonSinIcono.codigo).toBe('CATEGORIA_NO_VALIDA');

      // Nivel 2 (cuelga de Vivienda codCategoria = 1 del sistema) con icono
      const resConIconoEnNivel2 = await fetch(`${baseUrl}/categorias/propias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscCategoria: 'Subcat con icono ilegal',
          codPadre: 1,
          codIcono: 10,
        }),
      });
      expect(resConIconoEnNivel2.status).toBe(400);
      const jsonConIcono = await resConIconoEnNivel2.json();
      expect(jsonConIcono.codigo).toBe('CATEGORIA_NO_VALIDA');
    });

    it('si un nodo falla no se crea ninguno (atomicidad) y el mensaje lo nombra (RF-158)', async () => {
      const conteoAntes = await prisma.categoria.count({ where: { idUser: idUserA } });

      const payloadConError = {
        tipoMovimiento: 'gasto',
        dscCategoria: 'Música y audio',
        codIcono: 44,
        subcategorias: [
          { dscCategoria: 'Guitarras' },
          { dscCategoria: 'guitarras' }, // Duplicada entre hermanas
        ],
      };

      const res = await fetch(`${baseUrl}/categorias/propias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify(payloadConError),
      });

      expect(res.status).toBe(409);
      const json = await res.json();
      expect(json.codigo).toBe('NOMBRE_REPETIDO');
      expect(json.mensaje).toContain('guitarras');

      // Atomicidad comprobada en base de datos: ningún nodo creado
      const conteoDespues = await prisma.categoria.count({ where: { idUser: idUserA } });
      expect(conteoDespues).toBe(conteoAntes);
    });

    it('trata una madre ajena como inexistente respondiendo 400 CATEGORIA_NO_VALIDA (RF-176, Principio I)', async () => {
      // Creamos una categoría para usuario A
      const catA = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Exclusiva A',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 1,
          activo: true,
        },
      });

      // Usuario B intenta colgar una categoría de la categoría de usuario A
      const res = await fetch(`${baseUrl}/categorias/propias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesB },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscCategoria: 'Intento B colgar de A',
          codPadre: catA.codCategoria,
        }),
      });

      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.codigo).toBe('CATEGORIA_NO_VALIDA');
    });

    it('rechaza colgar de una madre desactivada con 409 CATEGORIA_DESACTIVADA', async () => {
      // Creamos una categoría desactivada para usuario A
      const catDesact = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Madre Desactivada Test',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 1,
          activo: false,
        },
      });

      const res = await fetch(`${baseUrl}/categorias/propias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscCategoria: 'Hija de desactivada',
          codPadre: catDesact.codCategoria,
        }),
      });

      expect(res.status).toBe(409);
      const json = await res.json();
      expect(json.codigo).toBe('CATEGORIA_DESACTIVADA');
    });
  });

  describe('T158 · PATCH /categorias/propias/:codCategoria (renombrar una categoría propia)', () => {
    it('sin sesión responde 401 NO_AUTENTICADO', async () => {
      const res = await fetch(`${baseUrl}/categorias/propias/10000001`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dscCategoria: 'Prueba' }),
      });
      expect(res.status).toBe(401);
      const json = await res.json();
      expect(json.codigo).toBe('NO_AUTENTICADO');
    });

    it('un codCategoria del sistema o ajeno responde 404 NO_ENCONTRADO (RF-162, RF-176, Principio I)', async () => {
      // 1. Categoría del sistema (ej. Vivienda = 1)
      const resSistema = await fetch(`${baseUrl}/categorias/propias/1`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ dscCategoria: 'Vivienda Modificada' }),
      });
      expect(resSistema.status).toBe(404);
      const jsonSistema = await resSistema.json();
      expect(jsonSistema.codigo).toBe('NO_ENCONTRADO');

      // 2. Categoría ajena (pertenece a usuario A, intentada modificar por usuario B)
      const catPropiaA = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Privada de A',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 1,
          activo: true,
        },
      });

      const resAjena = await fetch(`${baseUrl}/categorias/propias/${catPropiaA.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesB },
        body: JSON.stringify({ dscCategoria: 'Hackeada por B' }),
      });
      expect(resAjena.status).toBe(404);
      const jsonAjena = await resAjena.json();
      expect(jsonAjena.codigo).toBe('NO_ENCONTRADO');

      // 3. Inexistente
      const resInexistente = await fetch(`${baseUrl}/categorias/propias/99999999`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ dscCategoria: 'Inexistente' }),
      });
      expect(resInexistente.status).toBe(404);
    });

    it('renombra exitosamente respetando la regla de hermanas y devuelve la rama modificada', async () => {
      // Creamos una categoría para usuario A
      const catA = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Nombre Original',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 5,
          activo: true,
        },
      });

      const res = await fetch(`${baseUrl}/categorias/propias/${catA.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ dscCategoria: 'Nombre Renombrado' }),
      });

      expect(res.status).toBe(200);
      const rama: CategoriaPropia[] = await res.json();
      expect(rama).toBeInstanceOf(Array);
      expect(rama.length).toBeGreaterThanOrEqual(1);
      const nodo = rama.find((c) => c.codCategoria === catA.codCategoria);
      expect(nodo).toBeDefined();
      expect(nodo!.dscCategoria).toBe('Nombre Renombrado');

      // Verificamos persistencia en DB
      const enDb = await prisma.categoria.findUnique({
        where: { codCategoria: catA.codCategoria },
      });
      expect(enDb!.dscCategoria).toBe('Nombre Renombrado');
    });

    it('rechaza renombrar si el nuevo nombre choca con una hermana activa (409 NOMBRE_REPETIDO)', async () => {
      // Creamos dos hermanas en nivel 1 para usuario A
      await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Gimnasio',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 1,
          activo: true,
        },
      });

      const hermana2 = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Crossfit',
          codPadre: null,
          nivel: 1,
          orden: 2,
          codIcono: 2,
          activo: true,
        },
      });

      // Intentamos renombrar hermana2 a "gímnásió" (mismo nombre cambiando mayúsculas y acentos)
      const res = await fetch(`${baseUrl}/categorias/propias/${hermana2.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ dscCategoria: 'gímnásió' }),
      });

      expect(res.status).toBe(409);
      const json = await res.json();
      expect(json.codigo).toBe('NOMBRE_REPETIDO');
      expect(json.mensaje).toContain('gímnásió');
    });

    it('permite mantener el mismo nombre o cambiar sólo mayúsculas sobre sí misma', async () => {
      const cat = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'natacion',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 3,
          activo: true,
        },
      });

      const res = await fetch(`${baseUrl}/categorias/propias/${cat.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ dscCategoria: 'Natación' }),
      });

      expect(res.status).toBe(200);
      const enDb = await prisma.categoria.findUnique({
        where: { codCategoria: cat.codCategoria },
      });
      expect(enDb!.dscCategoria).toBe('Natación');
    });
  });
});
