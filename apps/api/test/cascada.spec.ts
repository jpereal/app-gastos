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
import { Prisma } from '@prisma/client';
import { PrismaService } from '../src/prisma/prisma.service';
import { ErrorFilter } from '../src/common/error.filter';
import { DecimalInterceptor } from '../src/common/decimal.interceptor';
import { crearValidationPipe } from '../src/common/validation.pipe';
import type { ListaMovimientos, UsuarioPerfil, CategoriaPropia } from '@gastos/shared';

function extraerCookies(res: Response): string {
  const cabecerasSetCookie = res.headers.getSetCookie();
  return cabecerasSetCookie.map((c) => c.split(';')[0]).join('; ');
}

describe('T184 · Prueba de borrado en cascada (RF-122, RF-123, RF-124)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;

  const timestamp = Date.now();
  const passwordValida = 'PasswordCascada123!';
  const emailCascada = `cascada_${timestamp}@ejemplo.com`;

  const datosRegistro = {
    email: emailCascada,
    password: passwordValida,
    nombre: 'Usuario Cascada',
    codPais: 'ES',
    codMoneda: 'EUR',
  };

  let cookiesAuth = '';
  let idUser = '';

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
  }, 60000);

  afterAll(async () => {
    try {
      if (prisma) {
        await prisma.usuario.deleteMany({
          where: {
            email: {
              contains: `cascada_`,
            },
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

  it('eliminar la cuenta con contraseña incorrecta es rechazado y no elimina nada (RF-121, RF-123)', async () => {
    // 1. Registro del usuario (RF-016: sin sesión hasta verificar)
    const resReg = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datosRegistro),
    });
    expect(resReg.status).toBe(201);

    const usuarioDb = await prisma.usuario.findFirst({
      where: { email: emailCascada.toLowerCase() },
    });
    expect(usuarioDb).toBeDefined();
    idUser = usuarioDb!.idUser;
    await prisma.usuario.update({
      where: { idUser },
      data: { correoVerificadoEn: new Date() },
    });
    const resLogin = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailCascada, password: datosRegistro.password }),
    });
    expect(resLogin.status).toBe(200);
    cookiesAuth = extraerCookies(resLogin);

    // 2. Crear un movimiento y una categoría propia
    const resGasto = await fetch(`${baseUrl}/movimientos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookiesAuth,
      },
      body: JSON.stringify({
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Gasto protegido contra fallo en baja',
        valueMovimiento: '30.00',
        fechaMovimiento: '2026-10-15',
        codCategoria: 10000,
      }),
    });
    expect(resGasto.status).toBe(201);

    const resCat = await fetch(`${baseUrl}/categorias/propias`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookiesAuth },
      body: JSON.stringify({ tipoMovimiento: 'gasto', dscCategoria: 'Cat Propia Cascada', codIcono: 1 }),
    });
    expect(resCat.status).toBe(201);

    // 3. Intento de baja con contraseña errónea
    const resDeleteFallo = await fetch(`${baseUrl}/usuarios/me`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookiesAuth,
      },
      body: JSON.stringify({
        password: 'PasswordIncorrecta999!',
      }),
    });
    expect(resDeleteFallo.status).toBe(401);

    // 4. Verificar que todo permanece intacto en base de datos
    const userSigue = await prisma.usuario.findFirst({ where: { idUser } });
    expect(userSigue).toBeDefined();

    const gastosSiguen = await prisma.movimiento.count({ where: { idUser } });
    expect(gastosSiguen).toBe(1);

    const catsSiguen = await prisma.categoria.count({ where: { idUser } });
    expect(catsSiguen).toBeGreaterThanOrEqual(1);
  });

  it('baja definitiva de la cuenta elimina en cascada usuario, movimientos, tokens y categorías propias (RF-122, RF-123)', async () => {
    // Añadimos movimientos e ingresos adicionales
    for (let i = 2; i <= 3; i++) {
      const resGasto = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesAuth,
        },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: `Gasto adicional ${i}`,
          valueMovimiento: '15.50',
          fechaMovimiento: '2026-10-16',
          codCategoria: 10000,
        }),
      });
      expect(resGasto.status).toBe(201);
    }

    // Añadir otro nivel de categorías propias (subcategoría)
    const resCatsAntes = await fetch(`${baseUrl}/categorias/propias`, {
      headers: { Cookie: cookiesAuth },
    });
    const catsAntes = (await resCatsAntes.json()) as CategoriaPropia[];
    const catNivel1 = catsAntes[0];

    const resSubcat = await fetch(`${baseUrl}/categorias/propias`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookiesAuth },
      body: JSON.stringify({
        tipoMovimiento: 'gasto',
        dscCategoria: 'Subcategoria Cascada',
        codPadre: catNivel1.codCategoria,
      }),
    });
    expect(resSubcat.status).toBe(201);

    // Refrescamos sesión para generar otro registro en refresh_token
    await fetch(`${baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { Cookie: cookiesAuth },
    });

    // Crear un enlace de cuenta para comprobar su borrado en cascada (T384)
    await prisma.enlaceCuenta.create({
      data: {
        idUser,
        tipo: 'verificacion',
        tokenHash: `hash_cascada_${timestamp}`,
        expiraEn: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    // Comprobamos estado previo en BD
    const gastosAntes = await prisma.movimiento.count({ where: { idUser } });
    expect(gastosAntes).toBe(3);

    const tokensAntes = await prisma.refreshToken.count({ where: { idUser } });
    expect(tokensAntes).toBeGreaterThanOrEqual(2);

    const enlacesAntes = await prisma.enlaceCuenta.count({ where: { idUser } });
    expect(enlacesAntes).toBeGreaterThanOrEqual(1);

    const catsAntesCount = await prisma.categoria.count({ where: { idUser } });
    expect(catsAntesCount).toBeGreaterThanOrEqual(2);

    // Ejecutar baja definitiva con la contraseña correcta
    const resDelete = await fetch(`${baseUrl}/usuarios/me`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookiesAuth,
      },
      body: JSON.stringify({
        password: passwordValida,
      }),
    });
    expect(resDelete.status).toBe(204);

    // Verificar borrado de cookies en la respuesta
    const setCookies = resDelete.headers.getSetCookie();
    expect(setCookies.some((c) => c.includes('access_token=;') || c.includes('Max-Age=0'))).toBe(
      true,
    );
    expect(setCookies.some((c) => c.includes('refresh_token=;') || c.includes('Max-Age=0'))).toBe(
      true,
    );

    // VERIFICACIÓN EN BASE DE DATOS: Borrado en cascada total y sin datos residuales
    const usuarioDespues = await prisma.usuario.findFirst({ where: { idUser } });
    expect(usuarioDespues).toBeNull();

    const gastosDespues = await prisma.movimiento.count({ where: { idUser } });
    expect(gastosDespues).toBe(0);

    const tokensDespues = await prisma.refreshToken.count({ where: { idUser } });
    expect(tokensDespues).toBe(0);

    const enlacesDespues = await prisma.enlaceCuenta.count({ where: { idUser } });
    expect(enlacesDespues).toBe(0);

    // RF-122: categorías propias también eliminadas (d_categoria)
    const catsDespues = await prisma.categoria.count({ where: { idUser } });
    expect(catsDespues).toBe(0);
  });

  it('el correo electrónico queda libre para un nuevo alta tras la baja (RF-124)', async () => {
    const resNuevoRegistro = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: emailCascada,
        password: 'NuevaPassword456!',
        nombre: 'Usuario Renacido',
        codPais: 'ES',
        codMoneda: 'EUR',
      }),
    });

    expect(resNuevoRegistro.status).toBe(201);
    const nuevoPerfil = (await resNuevoRegistro.json()) as { email: string };
    expect(nuevoPerfil.email).toBe(emailCascada.toLowerCase());

    await prisma.usuario.updateMany({
      where: { email: emailCascada.toLowerCase() },
      data: { correoVerificadoEn: new Date() },
    });
    const resLoginNuevo = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailCascada, password: 'NuevaPassword456!' }),
    });
    expect(resLoginNuevo.status).toBe(200);
    const nuevasCookies = extraerCookies(resLoginNuevo);

    // La nueva cuenta arranca completamente limpia (0 movimientos)
    const resMovimientos = await fetch(`${baseUrl}/movimientos`, {
      headers: { Cookie: nuevasCookies },
    });
    expect(resMovimientos.status).toBe(200);
    const lista = (await resMovimientos.json()) as ListaMovimientos;
    expect(lista.datos.length).toBe(0);

    // La nueva cuenta tampoco tiene categorías propias
    const resCats = await fetch(`${baseUrl}/categorias/propias`, {
      headers: { Cookie: nuevasCookies },
    });
    expect(resCats.status).toBe(200);
    const cats = (await resCats.json()) as CategoriaPropia[];
    expect(cats.length).toBe(0);
  });

  it('la baja de cuenta borra todos los recurrentes (activos, pausados, terminados, eliminados) y sus movimientos en una sola sentencia (RF-218, Principio I, T280)', async () => {
    const emailRec = `cascada_rec_${Date.now()}@ejemplo.com`;
    const password = 'PasswordRecurrentesCascada123!';

    // 1. Registro del usuario
    const resReg = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: emailRec,
        password,
        nombre: 'Usuario Recurrentes Cascada',
        codPais: 'ES',
        codMoneda: 'EUR',
      }),
    });
    expect(resReg.status).toBe(201);
    await prisma.usuario.updateMany({
      where: { email: emailRec.toLowerCase() },
      data: { correoVerificadoEn: new Date() },
    });
    const resLoginRec = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailRec, password }),
    });
    expect(resLoginRec.status).toBe(200);
    const cookiesRec = extraerCookies(resLoginRec);

    const userDb = await prisma.usuario.findFirst({
      where: { email: emailRec.toLowerCase() },
    });
    expect(userDb).not.toBeNull();
    const idUserRec = userDb!.idUser;

    // 2. Creación de 4 recurrentes en sus 4 estados posibles (activo, pausado, terminado, eliminado)
    const estados = [
      { estado: 'activo', motivoPausa: null, fechaFin: null },
      { estado: 'pausado', motivoPausa: 'persona', fechaFin: null },
      { estado: 'terminado', motivoPausa: null, fechaFin: new Date('2026-01-01') },
      { estado: 'eliminado', motivoPausa: null, fechaFin: null },
    ];

    for (let i = 0; i < estados.length; i++) {
      const e = estados[i];
      const rec = await prisma.recurrente.create({
        data: {
          idUser: idUserRec,
          tipoMovimiento: 'gasto',
          dscRecurrente: `Recurrente estado ${e.estado} ${i}`,
          valueRecurrente: new Prisma.Decimal('50.00'),
          codCategoria: 10000,
          periodicidad: 'mensual',
          fechaInicio: new Date('2026-01-01'),
          fechaFin: e.fechaFin,
          estado: e.estado,
          motivoPausa: e.motivoPausa,
          generadoHasta: new Date('2026-01-01'),
        },
      });

      // Crear un movimiento generado asociado a este recurrente
      await prisma.movimiento.create({
        data: {
          idUser: idUserRec,
          tipoMovimiento: 'gasto',
          dscMovimiento: `Movimiento generado por ${e.estado} ${i}`,
          valueMovimiento: new Prisma.Decimal('50.00'),
          codMoneda: 'EUR',
          codCategoria: 10000,
          fechaMovimiento: new Date(`2026-01-0${i + 1}`),
          idRecurrente: rec.idRecurrente,
          fechaGeneracion: new Date(`2026-01-0${i + 1}`),
        },
      });
    }

    // Comprobamos estado previo en BD: 4 recurrentes y al menos 4 movimientos
    const recsAntes = await prisma.recurrente.count({ where: { idUser: idUserRec } });
    expect(recsAntes).toBe(4);
    const movsAntes = await prisma.movimiento.count({ where: { idUser: idUserRec } });
    expect(movsAntes).toBe(4);

    // 3. Ejecutar la baja de la cuenta
    const resBaja = await fetch(`${baseUrl}/usuarios/me`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookiesRec,
      },
      body: JSON.stringify({ password }),
    });
    expect(resBaja.status).toBe(204);

    // 4. Verificación en BD: usuario, todos los recurrentes (incluidos terminados y eliminados) y movimientos eliminados
    const usuarioDespues = await prisma.usuario.findFirst({ where: { idUser: idUserRec } });
    expect(usuarioDespues).toBeNull();

    const recsDespues = await prisma.recurrente.count({ where: { idUser: idUserRec } });
    expect(recsDespues).toBe(0);

    const movsDespues = await prisma.movimiento.count({ where: { idUser: idUserRec } });
    expect(movsDespues).toBe(0);
  });
});
