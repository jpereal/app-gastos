import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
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
import type { CategoriaPropia, ListaMovimientos } from '@gastos/shared';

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

    // Registro de usuario A (RF-016)
    const resRegA = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credencialesA),
    });
    expect(resRegA.status).toBe(201);

    const userA = await prisma.usuario.findFirst({
      where: { email: credencialesA.email },
    });
    idUserA = userA!.idUser;
    await prisma.usuario.update({
      where: { idUser: idUserA },
      data: { correoVerificadoEn: new Date() },
    });
    const resLoginA = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: credencialesA.email, password: credencialesA.password }),
    });
    expect(resLoginA.status).toBe(200);
    cookiesA = extraerCookies(resLoginA);

    // Registro de usuario B
    const resRegB = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credencialesB),
    });
    expect(resRegB.status).toBe(201);

    const userB = await prisma.usuario.findFirst({
      where: { email: credencialesB.email },
    });
    idUserB = userB!.idUser;
    await prisma.usuario.update({
      where: { idUser: idUserB },
      data: { correoVerificadoEn: new Date() },
    });
    const resLoginB = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: credencialesB.email, password: credencialesB.password }),
    });
    expect(resLoginB.status).toBe(200);
    cookiesB = extraerCookies(resLoginB);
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

      // Todas las propias se crean con orden = 1000 según data-model.md §4.3
      for (const c of creadas) {
        expect(c.orden).toBe(1000);
      }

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
      // 1. Categoría del sistema (ej. Hogar = 10000)
      const resSistema = await fetch(`${baseUrl}/categorias/propias/10000`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ dscCategoria: 'Hogar Modificado' }),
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

    it('rechaza cambiar el icono sin mover la categoría a nivel 1 (H-02)', async () => {
      const catN1 = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Deporte N1 Icono',
          codPadre: null,
          nivel: 1,
          orden: 1000,
          codIcono: 1,
          activo: true,
        },
      });

      // 1. PATCH solo con codIcono sobre una categoría que ya es de nivel 1 -> 400
      const resSoloIcono = await fetch(`${baseUrl}/categorias/propias/${catN1.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ codIcono: 2 }),
      });
      expect(resSoloIcono.status).toBe(400);
      const json1 = await resSoloIcono.json();
      expect(json1.codigo).toBe('CATEGORIA_NO_VALIDA');

      // 2. PATCH con codPadre: null y codIcono sobre una que ya es de nivel 1 -> 400
      const resNullIcono = await fetch(`${baseUrl}/categorias/propias/${catN1.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ codPadre: null, codIcono: 2 }),
      });
      expect(resNullIcono.status).toBe(400);
      const json2 = await resNullIcono.json();
      expect(json2.codigo).toBe('CATEGORIA_NO_VALIDA');

      // El icono original no ha variado
      const enDb = await prisma.categoria.findUnique({
        where: { codCategoria: catN1.codCategoria },
      });
      expect(enDb!.codIcono).toBe(1);
    });
  });

  describe('T159 · PATCH /categorias/propias/:codCategoria (mover una categoría propia)', () => {
    it('rechaza superar el nivel 3, cambiar de tipo, madre desactivada y madre de la propia rama (RF-161, RN-019)', async () => {
      // 1. Madre de la propia rama (intento de ciclo)
      const raizA = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Raíz Ciclo',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 1,
          activo: true,
        },
      });

      const hijaA = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Hija Ciclo',
          codPadre: raizA.codCategoria,
          nivel: 2,
          orden: 1,
          codIcono: null,
          activo: true,
        },
      });

      const resCiclo = await fetch(`${baseUrl}/categorias/propias/${raizA.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ codPadre: hijaA.codCategoria }),
      });
      expect(resCiclo.status).toBe(400);
      const jsonCiclo = await resCiclo.json();
      expect(jsonCiclo.codigo).toBe('CATEGORIA_NO_VALIDA');
      expect(jsonCiclo.mensaje).toContain('propia rama');

      // 2. Madre desactivada
      const madreDesact = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Madre Inactiva Mover',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 1,
          activo: false,
        },
      });

      const resDesact = await fetch(`${baseUrl}/categorias/propias/${hijaA.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ codPadre: madreDesact.codCategoria }),
      });
      expect(resDesact.status).toBe(409);
      const jsonDesact = await resDesact.json();
      expect(jsonDesact.codigo).toBe('CATEGORIA_DESACTIVADA');

      // 3. Cambiar de tipo (madre de 'ingreso' para categoría de 'gasto')
      const madreIngreso = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'ingreso',
          dscCategoria: 'Nóminas y rentas',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 21,
          activo: true,
        },
      });

      const resTipo = await fetch(`${baseUrl}/categorias/propias/${hijaA.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ codPadre: madreIngreso.codCategoria }),
      });
      expect(resTipo.status).toBe(400);
      const jsonTipo = await resTipo.json();
      expect(jsonTipo.codigo).toBe('CATEGORIA_NO_VALIDA');

      // 4. Superar nivel 3 (rama de 2 niveles colgada bajo madre de nivel 2 => nivel 4)
      await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Nieta Mover',
          codPadre: hijaA.codCategoria,
          nivel: 3,
          orden: 1,
          codIcono: null,
          activo: true,
        },
      });

      // Creamos otra madre de nivel 2 (hija de Hogar codCategoria 10000 del sistema)
      const madreNivel2 = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Madre Nivel 2 Test',
          codPadre: 10000,
          nivel: 2,
          orden: 1,
          codIcono: null,
          activo: true,
        },
      });

      // Mover hijaA (que tiene a nietaA como descendiente) bajo madreNivel2: hijaA pasaría a nivel 3 y nietaA a nivel 4!
      const resNivel = await fetch(`${baseUrl}/categorias/propias/${hijaA.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ codPadre: madreNivel2.codCategoria }),
      });
      expect(resNivel.status).toBe(400);
      const jsonNivel = await resNivel.json();
      expect(jsonNivel.codigo).toBe('CATEGORIA_NO_VALIDA');
      expect(jsonNivel.mensaje).toContain('nivel 3');
    });

    it('al pasar a nivel 1 exige codIcono y al dejarlo lo descarta y no lo admite (RN-018, RF-161)', async () => {
      // Creamos categoría en nivel 2 colgada de Hogar (10000)
      const catNivel2 = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Subcat Icono Test',
          codPadre: 10000,
          nivel: 2,
          orden: 1,
          codIcono: null,
          activo: true,
        },
      });

      // 1. Mover a nivel 1 sin codIcono -> Rechazado 400
      const resSinIcono = await fetch(`${baseUrl}/categorias/propias/${catNivel2.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ codPadre: null }),
      });
      expect(resSinIcono.status).toBe(400);
      const jsonSin = await resSinIcono.json();
      expect(jsonSin.codigo).toBe('CATEGORIA_NO_VALIDA');

      // 2. Mover a nivel 1 con codIcono -> Exitoso
      const resConIcono = await fetch(`${baseUrl}/categorias/propias/${catNivel2.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ codPadre: null, codIcono: 41 }),
      });
      expect(resConIcono.status).toBe(200);

      const enDbN1 = await prisma.categoria.findUnique({
        where: { codCategoria: catNivel2.codCategoria },
      });
      expect(enDbN1!.nivel).toBe(1);
      expect(enDbN1!.codIcono).toBe(41);
      expect(enDbN1!.codPadre).toBeNull();

      // 3. Mover de nuevo a nivel 2 intentando enviar codIcono -> Rechazado 400
      const resIlegalIcono = await fetch(`${baseUrl}/categorias/propias/${catNivel2.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ codPadre: 10000, codIcono: 41 }),
      });
      expect(resIlegalIcono.status).toBe(400);
      const jsonIlegal = await resIlegalIcono.json();
      expect(jsonIlegal.codigo).toBe('CATEGORIA_NO_VALIDA');

      // 4. Mover a nivel 2 sin codIcono -> Exitoso y su codIcono previo queda descartado (null)
      const resBajar = await fetch(`${baseUrl}/categorias/propias/${catNivel2.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ codPadre: 10000 }),
      });
      expect(resBajar.status).toBe(200);

      const enDbBajar = await prisma.categoria.findUnique({
        where: { codCategoria: catNivel2.codCategoria },
      });
      expect(enDbBajar!.nivel).toBe(2);
      expect(enDbBajar!.codIcono).toBeNull();
      expect(enDbBajar!.codPadre).toBe(10000);
    });

    it('mueve una rama de tres niveles hacia arriba y hacia abajo y comprueba el nivel de cada descendiente en la base (criterio T159, H-M01)', async () => {
      // Creamos una estructura inicial de 3 niveles:
      // R: nivel 1
      // D: nivel 2 (hija de R)
      // G: nivel 3 (hija de D)
      const R = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Rama Raiz R',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 10,
          activo: true,
        },
      });

      const D = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Rama Hija D',
          codPadre: R.codCategoria,
          nivel: 2,
          orden: 1,
          codIcono: null,
          activo: true,
        },
      });

      const G = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Rama Nieta G',
          codPadre: D.codCategoria,
          nivel: 3,
          orden: 1,
          codIcono: null,
          activo: true,
        },
      });

      // Movimiento asignado a la categoría G
      const movG = await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto en nieta G',
          valueMovimiento: '99.50',
          codMoneda: 'EUR',
          codCategoria: G.codCategoria,
          fechaMovimiento: new Date('2026-10-20T00:00:00.000Z'),
        },
      });

      // PASO 1: Mover hacia ARRIBA: D (y su descendiente G) sube a nivel 1
      const resSubir = await fetch(`${baseUrl}/categorias/propias/${D.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ codPadre: null, codIcono: 25 }),
      });
      expect(resSubir.status).toBe(200);

      // Comprobación directa en base de datos
      const dDbSubida = await prisma.categoria.findUnique({ where: { codCategoria: D.codCategoria } });
      const gDbSubida = await prisma.categoria.findUnique({ where: { codCategoria: G.codCategoria } });
      expect(dDbSubida!.nivel).toBe(1);
      expect(dDbSubida!.codPadre).toBeNull();
      expect(dDbSubida!.codIcono).toBe(25);

      expect(gDbSubida!.nivel).toBe(2);
      expect(gDbSubida!.codPadre).toBe(D.codCategoria);
      expect(gDbSubida!.codIcono).toBeNull();

      // Los movimientos no se tocan (RF-161)
      const movDespuesSubir = await prisma.movimiento.findUnique({ where: { codPublico: movG.codPublico } });
      expect(movDespuesSubir!.codCategoria).toBe(G.codCategoria);

      // PASO 2: Mover hacia ABAJO: D (y su descendiente G) vuelve bajo R (nivel 1)
      const resBajar = await fetch(`${baseUrl}/categorias/propias/${D.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ codPadre: R.codCategoria }),
      });
      expect(resBajar.status).toBe(200);

      // Comprobación directa en base de datos
      const dDbBajada = await prisma.categoria.findUnique({ where: { codCategoria: D.codCategoria } });
      const gDbBajada = await prisma.categoria.findUnique({ where: { codCategoria: G.codCategoria } });
      expect(dDbBajada!.nivel).toBe(2);
      expect(dDbBajada!.codPadre).toBe(R.codCategoria);
      expect(dDbBajada!.codIcono).toBeNull();

      expect(gDbBajada!.nivel).toBe(3);
      expect(gDbBajada!.codPadre).toBe(D.codCategoria);
      expect(gDbBajada!.codIcono).toBeNull();

      // Los movimientos siguen sin tocarse
      const movDespuesBajar = await prisma.movimiento.findUnique({ where: { codPublico: movG.codPublico } });
      expect(movDespuesBajar!.codCategoria).toBe(G.codCategoria);
    });
  });

  describe('T160 · PATCH /categorias/propias/:codCategoria (reactivar una categoría propia)', () => {
    it('reactiva toda la rama con activo: true cuando la madre está activa (RF-173)', async () => {
      // Creamos rama desactivada (raíz nivel 1 + hija nivel 2)
      const raizInactiva = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Raíz Para Reactivar',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 2,
          activo: false,
        },
      });

      const hijaInactiva = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Hija Para Reactivar',
          codPadre: raizInactiva.codCategoria,
          nivel: 2,
          orden: 1,
          codIcono: null,
          activo: false,
        },
      });

      const res = await fetch(`${baseUrl}/categorias/propias/${raizInactiva.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ activo: true }),
      });

      expect(res.status).toBe(200);
      const rama: CategoriaPropia[] = await res.json();
      expect(rama).toHaveLength(2);
      expect(rama.every((c) => c.activo === true)).toBe(true);

      // Comprobar en DB
      const rDb = await prisma.categoria.findUnique({ where: { codCategoria: raizInactiva.codCategoria } });
      const hDb = await prisma.categoria.findUnique({ where: { codCategoria: hijaInactiva.codCategoria } });
      expect(rDb!.activo).toBe(true);
      expect(hDb!.activo).toBe(true);
    });

    it('con la madre desactivada responde 409 CATEGORIA_DESACTIVADA (RN-019, RF-173)', async () => {
      // Madre desactivada
      const madre = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Madre Bloqueante Inactiva',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 3,
          activo: false,
        },
      });

      // Hija desactivada
      const hija = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Hija Sola Inactiva',
          codPadre: madre.codCategoria,
          nivel: 2,
          orden: 1,
          codIcono: null,
          activo: false,
        },
      });

      // Intentar reactivar solo la hija
      const res = await fetch(`${baseUrl}/categorias/propias/${hija.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ activo: true }),
      });

      expect(res.status).toBe(409);
      const json = await res.json();
      expect(json.codigo).toBe('CATEGORIA_DESACTIVADA');
    });

    it('si un nombre de la rama choca con una hermana activa responde 409 NOMBRE_REPETIDO', async () => {
      // Hermana activa existente
      await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Fotografía',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 4,
          activo: true,
        },
      });

      // Categoría desactivada con el mismo nombre
      const inactivaRepetida = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'fotografia',
          codPadre: null,
          nivel: 1,
          orden: 2,
          codIcono: 4,
          activo: false,
        },
      });

      // Intentar reactivar sin renombrar
      const res = await fetch(`${baseUrl}/categorias/propias/${inactivaRepetida.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ activo: true }),
      });

      expect(res.status).toBe(409);
      const json = await res.json();
      expect(json.codigo).toBe('NOMBRE_REPETIDO');
      expect(json.mensaje).toContain('fotografia');
    });

    it('combinada con dscCategoria reactiva y renombra en la misma petición (RF-173)', async () => {
      // Categoría desactivada con nombre en conflicto
      const inactiva = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Nombre Conflicto',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 5,
          activo: false,
        },
      });

      // Reactivar renombrando a un nuevo nombre libre
      const res = await fetch(`${baseUrl}/categorias/propias/${inactiva.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ activo: true, dscCategoria: 'Nombre Sin Conflicto' }),
      });

      expect(res.status).toBe(200);
      const rama: CategoriaPropia[] = await res.json();
      expect(rama[0].activo).toBe(true);
      expect(rama[0].dscCategoria).toBe('Nombre Sin Conflicto');

      const enDb = await prisma.categoria.findUnique({ where: { codCategoria: inactiva.codCategoria } });
      expect(enDb!.activo).toBe(true);
      expect(enDb!.dscCategoria).toBe('Nombre Sin Conflicto');
    });
  });

  describe('T161 · DELETE /categorias/propias/:codCategoria (eliminar o desactivar una rama)', () => {
    it('sin sesión responde 401 NO_AUTENTICADO', async () => {
      const res = await fetch(`${baseUrl}/categorias/propias/10000001`, {
        method: 'DELETE',
      });
      expect(res.status).toBe(401);
      const json = await res.json();
      expect(json.codigo).toBe('NO_AUTENTICADO');
    });

    it('categoría del sistema o ajena responde 404 NO_ENCONTRADO (RF-162, RF-176, Principio I)', async () => {
      // 1. Sistema (Hogar = 10000)
      const resSistema = await fetch(`${baseUrl}/categorias/propias/10000`, {
        method: 'DELETE',
        headers: { Cookie: cookiesA },
      });
      expect(resSistema.status).toBe(404);

      // 2. Ajena (pertenece a A, intentada borrar por B)
      const catA = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Cat Para Borrar A',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 1,
          activo: true,
        },
      });

      const resAjena = await fetch(`${baseUrl}/categorias/propias/${catA.codCategoria}`, {
        method: 'DELETE',
        headers: { Cookie: cookiesB },
      });
      expect(resAjena.status).toBe(404);
    });

    it('sin movimientos borra la rama definitivamente de nietas a raíz e ignora destino (RF-166)', async () => {
      const raiz = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Raiz Sin Movs',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 1,
          activo: true,
        },
      });

      const hija = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Hija Sin Movs',
          codPadre: raiz.codCategoria,
          nivel: 2,
          orden: 1,
          codIcono: null,
          activo: true,
        },
      });

      const nieta = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Nieta Sin Movs',
          codPadre: hija.codCategoria,
          nivel: 3,
          orden: 1,
          codIcono: null,
          activo: true,
        },
      });

      const res = await fetch(`${baseUrl}/categorias/propias/${raiz.codCategoria}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ recategorizarEn: 10000 }),
      });

      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json).toEqual({
        resultado: 'borrada',
        movimientosRecategorizados: 0,
        recurrentesRecategorizados: 0,
        recurrentesPausados: 0,
      });

      // Verificamos que no existe ninguna en DB
      const rDb = await prisma.categoria.findUnique({ where: { codCategoria: raiz.codCategoria } });
      const hDb = await prisma.categoria.findUnique({ where: { codCategoria: hija.codCategoria } });
      const nDb = await prisma.categoria.findUnique({ where: { codCategoria: nieta.codCategoria } });
      expect(rDb).toBeNull();
      expect(hDb).toBeNull();
      expect(nDb).toBeNull();
    });

    it('con movimientos y destino válido recategoriza todos los movimientos y borra la rama (RF-167, RF-168, RF-169)', async () => {
      const raiz = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Raiz Con Movs',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 2,
          activo: true,
        },
      });

      const hija = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Hija Con Movs',
          codPadre: raiz.codCategoria,
          nivel: 2,
          orden: 1,
          codIcono: null,
          activo: true,
        },
      });

      // Crear 2 movimientos en la rama
      const mov1 = await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Mov 1 en Raiz',
          valueMovimiento: '10.00',
          codMoneda: 'EUR',
          codCategoria: raiz.codCategoria,
          fechaMovimiento: new Date('2026-10-10T00:00:00.000Z'),
        },
      });

      const mov2 = await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Mov 2 en Hija',
          valueMovimiento: '20.00',
          codMoneda: 'EUR',
          codCategoria: hija.codCategoria,
          fechaMovimiento: new Date('2026-10-11T00:00:00.000Z'),
        },
      });

      // Borrar pasando movimientos a Hogar (10000)
      const res = await fetch(`${baseUrl}/categorias/propias/${raiz.codCategoria}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ recategorizarEn: 10000 }),
      });

      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json).toEqual({
        resultado: 'borrada',
        movimientosRecategorizados: 2,
        recurrentesRecategorizados: 0,
        recurrentesPausados: 0,
      });

      // La rama ya no existe en la base
      const rDb = await prisma.categoria.findUnique({ where: { codCategoria: raiz.codCategoria } });
      const hDb = await prisma.categoria.findUnique({ where: { codCategoria: hija.codCategoria } });
      expect(rDb).toBeNull();
      expect(hDb).toBeNull();

      // Los movimientos ahora apuntan a la categoría 10000
      const m1Db = await prisma.movimiento.findUnique({ where: { codPublico: mov1.codPublico } });
      const m2Db = await prisma.movimiento.findUnique({ where: { codPublico: mov2.codPublico } });
      expect(m1Db!.codCategoria).toBe(10000);
      expect(m2Db!.codCategoria).toBe(10000);
    });

    it('con movimientos y sin destino desactiva la rama y conserva los movimientos (RF-168, RF-171)', async () => {
      const raiz = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Raiz Para Desactivar',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 3,
          activo: true,
        },
      });

      const hija = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Hija Para Desactivar',
          codPadre: raiz.codCategoria,
          nivel: 2,
          orden: 1,
          codIcono: null,
          activo: true,
        },
      });

      const mov = await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto que conserva categoria',
          valueMovimiento: '30.00',
          codMoneda: 'EUR',
          codCategoria: hija.codCategoria,
          fechaMovimiento: new Date('2026-10-12T00:00:00.000Z'),
        },
      });

      const res = await fetch(`${baseUrl}/categorias/propias/${raiz.codCategoria}`, {
        method: 'DELETE',
        headers: { Cookie: cookiesA },
      });

      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json).toEqual({
        resultado: 'desactivada',
        movimientosRecategorizados: 0,
        recurrentesRecategorizados: 0,
        recurrentesPausados: 0,
      });

      // La rama sigue existiendo pero inactiva
      const rDb = await prisma.categoria.findUnique({ where: { codCategoria: raiz.codCategoria } });
      const hDb = await prisma.categoria.findUnique({ where: { codCategoria: hija.codCategoria } });
      expect(rDb!.activo).toBe(false);
      expect(hDb!.activo).toBe(false);

      // El movimiento conserva la categoría
      const mDb = await prisma.movimiento.findUnique({ where: { codPublico: mov.codPublico } });
      expect(mDb!.codCategoria).toBe(hija.codCategoria);
    });

    it('rechaza destino perteneciente a la propia rama, de otro tipo o ajeno con 400 CATEGORIA_NO_VALIDA', async () => {
      const raiz = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Raiz Validar Destino',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 4,
          activo: true,
        },
      });

      const hija = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Hija Validar Destino',
          codPadre: raiz.codCategoria,
          nivel: 2,
          orden: 1,
          codIcono: null,
          activo: true,
        },
      });

      await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto Test Validacion',
          valueMovimiento: '15.00',
          codMoneda: 'EUR',
          codCategoria: hija.codCategoria,
          fechaMovimiento: new Date('2026-10-13T00:00:00.000Z'),
        },
      });

      // 1. Destino de la propia rama
      const resPropia = await fetch(`${baseUrl}/categorias/propias/${raiz.codCategoria}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ recategorizarEn: hija.codCategoria }),
      });
      expect(resPropia.status).toBe(400);
      const jsonPropia = await resPropia.json();
      expect(jsonPropia.codigo).toBe('CATEGORIA_NO_VALIDA');

      // 2. Destino de otro tipo (ingreso: Trabajo = 500000)
      const resOtroTipo = await fetch(`${baseUrl}/categorias/propias/${raiz.codCategoria}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ recategorizarEn: 500000 }),
      });
      expect(resOtroTipo.status).toBe(400);
      const jsonOtroTipo = await resOtroTipo.json();
      expect(jsonOtroTipo.codigo).toBe('CATEGORIA_NO_VALIDA');

      // 3. Destino ajeno (pertenece a usuario B)
      const catB = await prisma.categoria.create({
        data: {
          idUser: idUserB,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Exclusiva B Test',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 1,
          activo: true,
        },
      });

      const resAjeno = await fetch(`${baseUrl}/categorias/propias/${raiz.codCategoria}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ recategorizarEn: catB.codCategoria }),
      });
      expect(resAjeno.status).toBe(400);
      const jsonAjeno = await resAjeno.json();
      expect(jsonAjeno.codigo).toBe('CATEGORIA_NO_VALIDA');
    });

    it('rechaza destino desactivado con 409 CATEGORIA_DESACTIVADA', async () => {
      const raiz = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Raiz Destino Inactivo',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 5,
          activo: true,
        },
      });

      await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto Test Inactivo',
          valueMovimiento: '18.00',
          codMoneda: 'EUR',
          codCategoria: raiz.codCategoria,
          fechaMovimiento: new Date('2026-10-14T00:00:00.000Z'),
        },
      });

      const destinoDesact = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Destino Apagado',
          codPadre: null,
          nivel: 1,
          orden: 2,
          codIcono: 6,
          activo: false,
        },
      });

      const res = await fetch(`${baseUrl}/categorias/propias/${raiz.codCategoria}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ recategorizarEn: destinoDesact.codCategoria }),
      });

      expect(res.status).toBe(409);
      const json = await res.json();
      expect(json.codigo).toBe('CATEGORIA_DESACTIVADA');
    });

    it('si la recategorización falla, la transacción revierte y no cambia nada (atomicidad, RF-169)', async () => {
      const raiz = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Raiz Atomicidad',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 7,
          activo: true,
        },
      });

      const mov = await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto Atomicidad',
          valueMovimiento: '25.00',
          codMoneda: 'EUR',
          codCategoria: raiz.codCategoria,
          fechaMovimiento: new Date('2026-10-14T00:00:00.000Z'),
        },
      });

      // Intento con destino inexistente
      const res = await fetch(`${baseUrl}/categorias/propias/${raiz.codCategoria}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ recategorizarEn: 99999999 }),
      });

      expect(res.status).toBe(400);

      // Verificamos que la categoría sigue existiendo y activa
      const catDb = await prisma.categoria.findUnique({ where: { codCategoria: raiz.codCategoria } });
      expect(catDb).not.toBeNull();
      expect(catDb!.activo).toBe(true);

      // El movimiento sigue apuntando a la categoría original
      const movDb = await prisma.movimiento.findUnique({ where: { codPublico: mov.codPublico } });
      expect(movDb!.codCategoria).toBe(raiz.codCategoria);
    });
  });

  describe('T162 · Prueba de serialización de categorías (RN-016, RN-017)', () => {
    beforeEach(async () => {
      await prisma.movimiento.deleteMany({ where: { idUser: idUserA } });
      await prisma.categoria.deleteMany({ where: { idUser: idUserA } });
    });

    it('dos altas simultáneas con el mismo nombre en el mismo lugar dejan una sola creada y la otra rechazada con NOMBRE_REPETIDO (RN-016)', async () => {
      const payload = {
        tipoMovimiento: 'gasto',
        dscCategoria: 'Mascotas Concurrente',
        codIcono: 1,
      };

      const [res1, res2] = await Promise.all([
        fetch(`${baseUrl}/categorias/propias`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
          body: JSON.stringify(payload),
        }),
        fetch(`${baseUrl}/categorias/propias`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
          body: JSON.stringify(payload),
        }),
      ]);

      const statuses = [res1.status, res2.status].sort();
      expect(statuses).toEqual([201, 409]);

      const exitosa = res1.status === 201 ? res1 : res2;
      const fallida = res1.status === 409 ? res1 : res2;

      const jsonExito = await exitosa.json();
      expect(jsonExito[0].dscCategoria).toBe('Mascotas Concurrente');

      const jsonFallo = await fallida.json();
      expect(jsonFallo.codigo).toBe('NOMBRE_REPETIDO');

      // En la base de datos solo existe una categoría con ese nombre
      const enDb = await prisma.categoria.findMany({
        where: {
          idUser: idUserA,
          dscCategoria: 'Mascotas Concurrente',
        },
      });
      expect(enDb).toHaveLength(1);
    });

    it('dos altas simultáneas que superarían juntas el límite dejan una sola creada y la otra rechazada con LIMITE_CATEGORIAS (RN-017)', async () => {
      // Preparamos 99 categorías de gasto para el usuario (alcanzando 99/100)
      const categoriasBase = Array.from({ length: 99 }, (_, i) => ({
        idUser: idUserA,
        tipoMovimiento: 'gasto' as const,
        dscCategoria: `Cat Base ${i + 1}`,
        codPadre: null,
        nivel: 1,
        orden: i + 1,
        codIcono: 1,
        activo: true,
      }));
      await prisma.categoria.createMany({ data: categoriasBase });

      const payload1 = {
        tipoMovimiento: 'gasto',
        dscCategoria: 'Gasto Concurrente A',
        codIcono: 1,
      };
      const payload2 = {
        tipoMovimiento: 'gasto',
        dscCategoria: 'Gasto Concurrente B',
        codIcono: 1,
      };

      const [res1, res2] = await Promise.all([
        fetch(`${baseUrl}/categorias/propias`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
          body: JSON.stringify(payload1),
        }),
        fetch(`${baseUrl}/categorias/propias`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
          body: JSON.stringify(payload2),
        }),
      ]);

      const statuses = [res1.status, res2.status].sort();
      expect(statuses).toEqual([201, 409]);

      const exitosa = res1.status === 201 ? res1 : res2;
      const fallida = res1.status === 409 ? res1 : res2;

      const jsonExito = await exitosa.json();
      expect(['Gasto Concurrente A', 'Gasto Concurrente B']).toContain(jsonExito[0].dscCategoria);

      const jsonFallo = await fallida.json();
      expect(jsonFallo.codigo).toBe('LIMITE_CATEGORIAS');

      // El total en base de datos es exactamente 100
      const total = await prisma.categoria.count({
        where: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
        },
      });
      expect(total).toBe(100);
    });
  });

  describe('T163 · Búsqueda y filtros con categorías propias (RF-054, RF-062, RF-063, RF-065, RF-172, RF-175, RF-176, RN-013)', () => {
    let catPropiaN1: { codCategoria: number };
    let catPropiaN2: { codCategoria: number };
    let catPropiaN3: { codCategoria: number };
    let catPropiaDesactivada: { codCategoria: number };
    let movN1: { codPublico: string };
    let movN2: { codPublico: string };
    let movN3: { codPublico: string };
    let movDesactivada: { codPublico: string };

    let catPropiaB: { codCategoria: number };

    beforeAll(async () => {
      await prisma.movimiento.deleteMany({ where: { idUser: { in: [idUserA, idUserB] } } });
      await prisma.categoria.deleteMany({ where: { idUser: { in: [idUserA, idUserB] } } });

      // 1. Árbol de 3 niveles para Usuario A:
      catPropiaN1 = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Jardinería y Huerto',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 43,
          activo: true,
        },
      });

      catPropiaN2 = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Herramientas de Jardín',
          codPadre: catPropiaN1.codCategoria,
          nivel: 2,
          orden: 1,
          codIcono: null,
          activo: true,
        },
      });

      catPropiaN3 = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Podadora Eléctrica',
          codPadre: catPropiaN2.codCategoria,
          nivel: 3,
          orden: 1,
          codIcono: null,
          activo: true,
        },
      });

      // Categoría propia desactivada para Usuario A
      catPropiaDesactivada = await prisma.categoria.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Mascotas Antiguas',
          codPadre: null,
          nivel: 1,
          orden: 2,
          codIcono: 1,
          activo: false,
        },
      });

      // 2. Movimientos para Usuario A:
      movN1 = await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Abono orgánico café',
          valueMovimiento: '15.50',
          codMoneda: 'EUR',
          codCategoria: catPropiaN1.codCategoria,
          fechaMovimiento: new Date('2026-10-10T00:00:00.000Z'),
        },
      });

      movN2 = await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Rastrillo metálico',
          valueMovimiento: '22.00',
          codMoneda: 'EUR',
          codCategoria: catPropiaN2.codCategoria,
          fechaMovimiento: new Date('2026-10-11T00:00:00.000Z'),
        },
      });

      movN3 = await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Cuchilla repuesto para podar',
          valueMovimiento: '35.00',
          codMoneda: 'EUR',
          codCategoria: catPropiaN3.codCategoria,
          fechaMovimiento: new Date('2026-10-12T00:00:00.000Z'),
        },
      });

      movDesactivada = await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Pienso especial gato',
          valueMovimiento: '18.00',
          codMoneda: 'EUR',
          codCategoria: catPropiaDesactivada.codCategoria,
          fechaMovimiento: new Date('2026-10-13T00:00:00.000Z'),
        },
      });

      // 3. Categoría propia y movimiento para Usuario B:
      catPropiaB = await prisma.categoria.create({
        data: {
          idUser: idUserB,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Categoría Secreta B',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 1,
          activo: true,
        },
      });

      await prisma.movimiento.create({
        data: {
          idUser: idUserB,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto Confidencial B',
          valueMovimiento: '99.00',
          codMoneda: 'EUR',
          codCategoria: catPropiaB.codCategoria,
          fechaMovimiento: new Date('2026-10-14T00:00:00.000Z'),
        },
      });
    });

    afterAll(async () => {
      await prisma.movimiento.deleteMany({ where: { idUser: { in: [idUserA, idUserB] } } });
      await prisma.categoria.deleteMany({ where: { idUser: { in: [idUserA, idUserB] } } });
    });

    it('la búsqueda cubre la descripción y nombres de la categoría y todas sus ascendientes sin mayúsculas ni acentos (RF-054, RF-065)', async () => {
      // 1. Búsqueda por nombre de ascendiente nivel 1 sin acento ("jardineria")
      const resN1 = await fetch(`${baseUrl}/movimientos?busqueda=jardineria`, {
        headers: { Cookie: cookiesA },
      });
      expect(resN1.status).toBe(200);
      const listaN1: ListaMovimientos = await resN1.json();
      const codigosN1 = listaN1.datos.map((m) => m.codPublico);
      expect(codigosN1).toContain(movN1.codPublico);
      expect(codigosN1).toContain(movN2.codPublico);
      expect(codigosN1).toContain(movN3.codPublico);
      expect(codigosN1).not.toContain(movDesactivada.codPublico);

      // 2. Búsqueda por nombre de ascendiente nivel 2 en mayúsculas ("HERRAMIENTAS")
      const resN2 = await fetch(`${baseUrl}/movimientos?busqueda=HERRAMIENTAS`, {
        headers: { Cookie: cookiesA },
      });
      expect(resN2.status).toBe(200);
      const listaN2: ListaMovimientos = await resN2.json();
      const codigosN2 = listaN2.datos.map((m) => m.codPublico);
      expect(codigosN2).not.toContain(movN1.codPublico);
      expect(codigosN2).toContain(movN2.codPublico);
      expect(codigosN2).toContain(movN3.codPublico);

      // 3. Búsqueda por nombre de categoría hoja nivel 3 ("podadora")
      const resN3 = await fetch(`${baseUrl}/movimientos?busqueda=podadora`, {
        headers: { Cookie: cookiesA },
      });
      expect(resN3.status).toBe(200);
      const listaN3: ListaMovimientos = await resN3.json();
      const codigosN3 = listaN3.datos.map((m) => m.codPublico);
      expect(codigosN3).toEqual([movN3.codPublico]);

      // 4. Búsqueda por descripción sin acento y en mayúsculas ("CAFE" para "Abono orgánico café")
      const resDesc = await fetch(`${baseUrl}/movimientos?busqueda=CAFE`, {
        headers: { Cookie: cookiesA },
      });
      expect(resDesc.status).toBe(200);
      const listaDesc: ListaMovimientos = await resDesc.json();
      const codigosDesc = listaDesc.datos.map((m) => m.codPublico);
      expect(codigosDesc).toEqual([movN1.codPublico]);
    });

    it('la búsqueda encuentra movimientos en categorías propias desactivadas (RF-054, RF-171)', async () => {
      const res = await fetch(`${baseUrl}/movimientos?busqueda=mascotas`, {
        headers: { Cookie: cookiesA },
      });
      expect(res.status).toBe(200);
      const lista: ListaMovimientos = await res.json();
      const codigos = lista.datos.map((m) => m.codPublico);
      expect(codigos).toContain(movDesactivada.codPublico);
    });

    it('los filtros van contra las columnas de nivel de la vista e incluyen descendientes (RF-062, RN-013)', async () => {
      // 1. Filtro nivel 1 incluye movimientos en nivel 1, 2 y 3
      const resFiltroN1 = await fetch(`${baseUrl}/movimientos?categoria_n1=${catPropiaN1.codCategoria}`, {
        headers: { Cookie: cookiesA },
      });
      expect(resFiltroN1.status).toBe(200);
      const listaFiltroN1: ListaMovimientos = await resFiltroN1.json();
      const codigosFiltroN1 = listaFiltroN1.datos.map((m) => m.codPublico);
      expect(codigosFiltroN1).toHaveLength(3);
      expect(codigosFiltroN1).toContain(movN1.codPublico);
      expect(codigosFiltroN1).toContain(movN2.codPublico);
      expect(codigosFiltroN1).toContain(movN3.codPublico);

      // 2. Filtro nivel 2 incluye movimientos en nivel 2 y 3
      const resFiltroN2 = await fetch(`${baseUrl}/movimientos?categoria_n2=${catPropiaN2.codCategoria}`, {
        headers: { Cookie: cookiesA },
      });
      expect(resFiltroN2.status).toBe(200);
      const listaFiltroN2: ListaMovimientos = await resFiltroN2.json();
      const codigosFiltroN2 = listaFiltroN2.datos.map((m) => m.codPublico);
      expect(codigosFiltroN2).toHaveLength(2);
      expect(codigosFiltroN2).toContain(movN2.codPublico);
      expect(codigosFiltroN2).toContain(movN3.codPublico);

      // 3. Filtro nivel 3 incluye solo nivel 3
      const resFiltroN3 = await fetch(`${baseUrl}/movimientos?categoria_n3=${catPropiaN3.codCategoria}`, {
        headers: { Cookie: cookiesA },
      });
      expect(resFiltroN3.status).toBe(200);
      const listaFiltroN3: ListaMovimientos = await resFiltroN3.json();
      const codigosFiltroN3 = listaFiltroN3.datos.map((m) => m.codPublico);
      expect(codigosFiltroN3).toEqual([movN3.codPublico]);
    });

    it('una categoría propia desactivada con movimientos se puede filtrar y devuelve sus movimientos (RF-172)', async () => {
      const res = await fetch(`${baseUrl}/movimientos?categoria_n1=${catPropiaDesactivada.codCategoria}`, {
        headers: { Cookie: cookiesA },
      });
      expect(res.status).toBe(200);
      const lista: ListaMovimientos = await res.json();
      const codigos = lista.datos.map((m) => m.codPublico);
      expect(codigos).toEqual([movDesactivada.codPublico]);
    });

    it('una categoría ajena en un filtro no devuelve nada (RF-176, Principio I)', async () => {
      // Usuario A filtra por la categoría propia de Usuario B
      const resAjenaA = await fetch(`${baseUrl}/movimientos?categoria_n1=${catPropiaB.codCategoria}`, {
        headers: { Cookie: cookiesA },
      });
      expect(resAjenaA.status).toBe(200);
      const listaAjenaA: ListaMovimientos = await resAjenaA.json();
      expect(listaAjenaA.datos).toEqual([]);

      // Usuario B filtra por la categoría propia de Usuario A
      const resAjenaB = await fetch(`${baseUrl}/movimientos?categoria_n1=${catPropiaN1.codCategoria}`, {
        headers: { Cookie: cookiesB },
      });
      expect(resAjenaB.status).toBe(200);
      const listaAjenaB: ListaMovimientos = await resAjenaB.json();
      expect(listaAjenaB.datos).toEqual([]);
    });
  });
});
