import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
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
import { RecurrentesService } from '../src/recurrentes/recurrentes.service';
import { RecurrentesRepository } from '../src/recurrentes/recurrentes.repository';
import { ErrorFilter } from '../src/common/error.filter';
import { DecimalInterceptor } from '../src/common/decimal.interceptor';
import { crearValidationPipe } from '../src/common/validation.pipe';
import type {
  Recurrente,
  Movimiento,
  ErrorRespuesta,
  CategoriaPropia,
  ResultadoEliminacionCategoria,
} from '@gastos/shared';

function extraerCookies(res: Response): string {
  const cabecerasSetCookie = res.headers.getSetCookie();
  return cabecerasSetCookie.map((c) => c.split(';')[0]).join('; ');
}

describe('T275 · Listar y crear recurrentes (RF-209, RF-210, RF-211, RN-030)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;
  let recurrentesService: RecurrentesService;
  let recurrentesRepository: RecurrentesRepository;

  const timestamp = Date.now();
  const passwordComun = 'ClaveRecurrentes123!';

  const credenciales = {
    email: `recurrentes_t275_${timestamp}@ejemplo.com`,
    password: passwordComun,
    nombre: 'Usuario Recurrentes',
    codPais: 'ES',
    codMoneda: 'EUR',
  };

  const credencialesAjeno = {
    email: `recurrentes_ajeno_${timestamp}@ejemplo.com`,
    password: passwordComun,
    nombre: 'Usuario Ajeno',
    codPais: 'ES',
    codMoneda: 'EUR',
  };

  let cookies = '';
  let cookiesAjeno = '';
  let idUser = '';
  let idUserAjeno = '';

  beforeAll(async () => {
    const appModule = AppModule.forRoot();
    app = await NestFactory.create(appModule, { logger: false });
    app.setGlobalPrefix('api');
    app.use(cookieParser());
    app.useGlobalPipes(crearValidationPipe());
    app.useGlobalFilters(new ErrorFilter());
    app.useGlobalInterceptors(new DecimalInterceptor());
    await app.listen(0);

    const address = app.getHttpServer().address();
    const port = typeof address === 'string' ? 3000 : address.port;
    baseUrl = `http://localhost:${port}`;

    prisma = app.get(PrismaService);
    recurrentesService = app.get(RecurrentesService);
    recurrentesRepository = app.get(RecurrentesRepository);

    // Registro del usuario principal (RF-016)
    const resReg = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credenciales),
    });
    expect(resReg.status).toBe(201);
    const usuarioDb = await prisma.usuario.findFirst({ where: { email: credenciales.email } });
    idUser = usuarioDb!.idUser;
    await prisma.usuario.update({
      where: { idUser },
      data: { correoVerificadoEn: new Date() },
    });
    const resLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: credenciales.email, password: credenciales.password }),
    });
    expect(resLogin.status).toBe(200);
    cookies = extraerCookies(resLogin);

    // Registro del usuario ajeno
    const resRegAjeno = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credencialesAjeno),
    });
    expect(resRegAjeno.status).toBe(201);
    const usuarioAjenoDb = await prisma.usuario.findFirst({ where: { email: credencialesAjeno.email } });
    idUserAjeno = usuarioAjenoDb!.idUser;
    await prisma.usuario.update({
      where: { idUser: idUserAjeno },
      data: { correoVerificadoEn: new Date() },
    });
    const resLoginAjeno = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: credencialesAjeno.email, password: credencialesAjeno.password }),
    });
    expect(resLoginAjeno.status).toBe(200);
    cookiesAjeno = extraerCookies(resLoginAjeno);
  });

  afterAll(async () => {
    if (idUser) {
      await prisma.movimiento.deleteMany({
        where: { idUser: { in: [idUser, idUserAjeno] } },
      });
      await prisma.recurrente.deleteMany({
        where: { idUser: { in: [idUser, idUserAjeno] } },
      });
      await prisma.usuario.deleteMany({
        where: { idUser: { in: [idUser, idUserAjeno] } },
      });
    }
    await app.close();
  });

  it('GET /api/recurrentes devuelve lista vacía si no hay recurrentes', async () => {
    const res = await fetch(`${baseUrl}/api/recurrentes`, {
      headers: { Cookie: cookies },
    });
    expect(res.status).toBe(200);
    const lista = (await res.json()) as Recurrente[];
    expect(lista).toEqual([]);
  });

  it('POST /api/recurrentes crea un recurrente sin generar movimientos y deja generado_hasta en ayer', async () => {
    const movsAntes = await prisma.movimiento.count({ where: { idUser } });

    // Obtenemos ayer según hora de España desde PostgreSQL
    const [{ ayerEsperado }] = await prisma.$queryRaw<{ ayerEsperado: string }[]>`
      SELECT to_char((now() AT TIME ZONE 'Europe/Madrid')::date - 1, 'YYYY-MM-DD') AS "ayerEsperado"
    `;

    const res = await fetch(`${baseUrl}/api/recurrentes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookies },
      body: JSON.stringify({
        tipoMovimiento: 'gasto',
        dscRecurrente: 'Gimnasio mensual',
        valueRecurrente: '35.50',
        codCategoria: 10000, // Categoría del sistema (Otros gastos)
        periodicidad: 'mensual',
        fechaInicio: '2026-01-15',
        fechaFin: null,
      }),
    });

    expect(res.status).toBe(201);
    const body = (await res.json()) as Recurrente;
    expect(body.codPublico).toBeDefined();
    expect(body.dscRecurrente).toBe('Gimnasio mensual');
    expect(body.valueRecurrente).toBe('35.50');
    expect(body.periodicidad).toBe('mensual');
    expect(body.enPausa).toBe(false);
    expect(body.motivoPausa).toBeNull();
    expect(body.codCategoria).toBe(10000);
    expect(body.categoria.codN1).toBe(10000);

    // No debe haber registrado ningún movimiento (RF-211)
    const movsDespues = await prisma.movimiento.count({ where: { idUser } });
    expect(movsDespues).toBe(movsAntes);

    // Comprobamos en base que generado_hasta coincide con ayer (hora de España)
    const recurrenteDb = await prisma.recurrente.findUnique({
      where: { codPublico: body.codPublico },
    });
    expect(recurrenteDb).toBeDefined();
    const generadoHastaIso = recurrenteDb!.generadoHasta.toISOString().slice(0, 10);
    expect(generadoHastaIso).toBe(ayerEsperado);
  });

  it('GET /api/recurrentes excluye terminados y eliminados, y ordena gastos antes que ingresos y alfabéticamente sin acentos ni mayúsculas', async () => {
    // Limpiamos los recurrentes creados en tests anteriores para este usuario
    await prisma.recurrente.deleteMany({ where: { idUser } });

    // Creamos gastos e ingresos variados con acentos y mayúsculas
    const itemsACrear = [
      { dsc: 'Zapatería', tipo: 'gasto' },
      { dsc: 'alquiler', tipo: 'gasto' },
      { dsc: 'Ático comunidad', tipo: 'gasto' },
      { dsc: 'Bizum mensual', tipo: 'ingreso' },
      { dsc: 'nómina', tipo: 'ingreso' },
    ];

    for (const item of itemsACrear) {
      await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: item.tipo,
          dscRecurrente: item.dsc,
          valueRecurrente: '50.00',
          codCategoria: item.tipo === 'gasto' ? 10000 : 500000,
          periodicidad: 'mensual',
          fechaInicio: '2026-01-01',
        }),
      });
    }

    // Insertamos directamente uno terminado y uno eliminado
    await prisma.recurrente.createMany({
      data: [
        {
          idUser,
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Recurrente Terminado',
          valueRecurrente: 10,
          codCategoria: 10000,
          periodicidad: 'mensual',
          fechaInicio: new Date('2025-01-01'),
          generadoHasta: new Date('2025-12-31'),
          estado: 'terminado',
        },
        {
          idUser,
          tipoMovimiento: 'ingreso',
          dscRecurrente: 'Recurrente Eliminado',
          valueRecurrente: 10,
          codCategoria: 500000,
          periodicidad: 'mensual',
          fechaInicio: new Date('2025-01-01'),
          generadoHasta: new Date('2025-12-31'),
          estado: 'eliminado',
        },
      ],
    });

    const res = await fetch(`${baseUrl}/api/recurrentes`, {
      headers: { Cookie: cookies },
    });
    expect(res.status).toBe(200);
    const lista = (await res.json()) as Recurrente[];

    // Debe contener solo los 5 activos (excluye terminado y eliminado)
    expect(lista).toHaveLength(5);
    const descripciones = lista.map((r) => r.dscRecurrente);

    // Gastos primero (alquiler < Ático < Zapatería), luego Ingresos (Bizum < nómina)
    expect(descripciones).toEqual([
      'alquiler',
      'Ático comunidad',
      'Zapatería',
      'Bizum mensual',
      'nómina',
    ]);
  });

  describe('validaciones de POST /api/recurrentes', () => {
    it('rechaza categoría inexistente con 400 CATEGORIA_NO_VALIDA', async () => {
      const res = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Prueba categoría',
          valueRecurrente: '10.00',
          codCategoria: 999999, // Inexistente
          periodicidad: 'mensual',
          fechaInicio: '2026-01-01',
        }),
      });

      expect(res.status).toBe(400);
      const error = (await res.json()) as ErrorRespuesta;
      expect(error.codigo).toBe('CATEGORIA_NO_VALIDA');
    });

    it('rechaza categoría ajena con 400 CATEGORIA_NO_VALIDA', async () => {
      // Creamos una categoría propia para el usuario ajeno
      const catAjena = await prisma.categoria.create({
        data: {
          idUser: idUserAjeno,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Privada Ajena',
          nivel: 1,
          orden: 1,
          codIcono: 1,
        },
      });

      const res = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Prueba ajena',
          valueRecurrente: '10.00',
          codCategoria: catAjena.codCategoria,
          periodicidad: 'mensual',
          fechaInicio: '2026-01-01',
        }),
      });

      expect(res.status).toBe(400);
      const error = (await res.json()) as ErrorRespuesta;
      expect(error.codigo).toBe('CATEGORIA_NO_VALIDA');
    });

    it('rechaza categoría de otro tipo con 400 CATEGORIA_NO_VALIDA', async () => {
      const res = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Prueba tipo distinto',
          valueRecurrente: '10.00',
          codCategoria: 500000, // Trabajo (tipo ingreso)
          periodicidad: 'mensual',
          fechaInicio: '2026-01-01',
        }),
      });

      expect(res.status).toBe(400);
      const error = (await res.json()) as ErrorRespuesta;
      expect(error.codigo).toBe('CATEGORIA_NO_VALIDA');
    });

    it('rechaza categoría propia desactivada con 409 CATEGORIA_DESACTIVADA', async () => {
      const catDesactivada = await prisma.categoria.create({
        data: {
          idUser,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Desactivada propia',
          nivel: 1,
          orden: 99,
          codIcono: 1,
          activo: false,
        },
      });

      const res = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Prueba desactivada',
          valueRecurrente: '10.00',
          codCategoria: catDesactivada.codCategoria,
          periodicidad: 'mensual',
          fechaInicio: '2026-01-01',
        }),
      });

      expect(res.status).toBe(409);
      const error = (await res.json()) as ErrorRespuesta;
      expect(error.codigo).toBe('CATEGORIA_DESACTIVADA');
    });

    it('rechaza fechaFin anterior a fechaInicio con 400 VALIDACION', async () => {
      const res = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Prueba fechas',
          valueRecurrente: '10.00',
          codCategoria: 10000,
          periodicidad: 'mensual',
          fechaInicio: '2026-06-01',
          fechaFin: '2026-05-31',
        }),
      });

      expect(res.status).toBe(400);
      const error = (await res.json()) as ErrorRespuesta;
      expect(error.codigo).toBe('VALIDACION');
    });

    it('rechaza importe cero con 400 VALIDACION', async () => {
      const res = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Prueba importe cero',
          valueRecurrente: '0.00',
          codCategoria: 10000,
          periodicidad: 'mensual',
          fechaInicio: '2026-01-01',
        }),
      });

      expect(res.status).toBe(400);
      const error = (await res.json()) as ErrorRespuesta;
      expect(error.codigo).toBe('VALIDACION');
    });
  });

  describe('límite de 50 recurrentes y concurrencia (RN-030, D-26)', () => {
    it('alcanzar 50 recurrentes y realizar dos altas concurrentes deja exactamente 50 y una es rechazada con 409 LIMITE_RECURRENTES', async () => {
      // Limpiamos los recurrentes del usuario
      await prisma.recurrente.deleteMany({ where: { idUser } });

      // Insertamos directamente 49 recurrentes vivos
      const datos49 = Array.from({ length: 49 }, (_, i) => ({
        idUser,
        tipoMovimiento: 'gasto',
        dscRecurrente: `Recurrente base ${i + 1}`,
        valueRecurrente: 15.00,
        codCategoria: 10000,
        periodicidad: 'mensual',
        fechaInicio: new Date('2026-01-01'),
        generadoHasta: new Date('2025-12-31'),
        estado: 'activo',
      }));

      await prisma.recurrente.createMany({ data: datos49 });

      const vivosIniciales = await prisma.recurrente.count({
        where: { idUser, estado: { in: ['activo', 'pausado'] } },
      });
      expect(vivosIniciales).toBe(49);

      // Lanzamos DOS altas simultáneas compitiendo por el slot 50
      const peticionA = fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Recurrente Concurrente A',
          valueRecurrente: '20.00',
          codCategoria: 10000,
          periodicidad: 'mensual',
          fechaInicio: '2026-01-01',
        }),
      });

      const peticionB = fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Recurrente Concurrente B',
          valueRecurrente: '20.00',
          codCategoria: 10000,
          periodicidad: 'mensual',
          fechaInicio: '2026-01-01',
        }),
      });

      const [resA, resB] = await Promise.all([peticionA, peticionB]);
      const codigos = [resA.status, resB.status].sort();

      // Uno debe tener éxito (201) y el otro debe fallar por límite (409)
      expect(codigos).toEqual([201, 409]);

      const res409 = resA.status === 409 ? resA : resB;
      const error409 = (await res409.json()) as ErrorRespuesta;
      expect(error409.codigo).toBe('LIMITE_RECURRENTES');

      // En la base de datos deben quedar EXACTAMENTE 50 recurrentes vivos
      const vivosFinales = await prisma.recurrente.count({
        where: { idUser, estado: { in: ['activo', 'pausado'] } },
      });
      expect(vivosFinales).toBe(50);

      // Una petición posterior (la 51) también es rechazada con 409 LIMITE_RECURRENTES
      const res51 = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Recurrente 51',
          valueRecurrente: '20.00',
          codCategoria: 10000,
          periodicidad: 'mensual',
          fechaInicio: '2026-01-01',
        }),
      });

      expect(res51.status).toBe(409);
      const error51 = (await res51.json()) as ErrorRespuesta;
      expect(error51.codigo).toBe('LIMITE_RECURRENTES');
    });
  });

  describe('T276 · Editar, pausar, reanudar y eliminar recurrentes (RF-212, RF-213, RF-214)', () => {
    let codPublicoTest: string;

    beforeAll(async () => {
      // Limpiamos los 50 recurrentes creados en la prueba anterior para no saturar el límite
      await prisma.recurrente.deleteMany({ where: { idUser } });

      // Creamos un recurrente para las pruebas de edición
      const res = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Gimnasio',
          valueRecurrente: '45.00',
          codCategoria: 10000,
          periodicidad: 'mensual',
          fechaInicio: '2026-01-01',
        }),
      });
      const creado = (await res.json()) as Recurrente;
      codPublicoTest = creado.codPublico;
    });

    it('PATCH /recurrentes/{codPublico} modifica campos y no cambia tipoMovimiento', async () => {
      const res = await fetch(`${baseUrl}/api/recurrentes/${codPublicoTest}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          dscRecurrente: 'Gimnasio Premium',
          valueRecurrente: '55.50',
          periodicidad: 'semanal',
          fechaInicio: '2026-02-01',
          fechaFin: '2026-12-31',
        }),
      });

      expect(res.status).toBe(200);
      const modificado = (await res.json()) as Recurrente;
      expect(modificado.dscRecurrente).toBe('Gimnasio Premium');
      expect(modificado.valueRecurrente).toBe('55.50');
      expect(modificado.periodicidad).toBe('semanal');
      expect(modificado.fechaInicio).toBe('2026-02-01');
      expect(modificado.fechaFin).toBe('2026-12-31');
    });

    it('PATCH /recurrentes/{codPublico} rechaza tipoMovimiento con 400 VALIDACION (RF-212)', async () => {
      const res = await fetch(`${baseUrl}/api/recurrentes/${codPublicoTest}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'ingreso',
        }),
      });

      expect(res.status).toBe(400);
      const error = (await res.json()) as ErrorRespuesta;
      expect(error.codigo).toBe('VALIDACION');
    });

    it('PATCH /recurrentes/{codPublico} rechaza fechaFin anterior a fechaInicio con 400 VALIDACION', async () => {
      const res = await fetch(`${baseUrl}/api/recurrentes/${codPublicoTest}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          fechaFin: '2025-01-01',
        }),
      });

      expect(res.status).toBe(400);
      const error = (await res.json()) as ErrorRespuesta;
      expect(error.codigo).toBe('VALIDACION');
    });

    it('PATCH /recurrentes/{codPublico} rechaza fechas no AAAA-MM-DD con 400 VALIDACION (H-02)', async () => {
      const res1 = await fetch(`${baseUrl}/api/recurrentes/${codPublicoTest}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ fechaInicio: '2026-02' }),
      });
      expect(res1.status).toBe(400);
      const err1 = (await res1.json()) as ErrorRespuesta;
      expect(err1.codigo).toBe('VALIDACION');

      const res2 = await fetch(`${baseUrl}/api/recurrentes/${codPublicoTest}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ fechaFin: '2026-02-01T10:00:00Z' }),
      });
      expect(res2.status).toBe(400);
      const err2 = (await res2.json()) as ErrorRespuesta;
      expect(err2.codigo).toBe('VALIDACION');
    });

    it('pausar (enPausa: true) y reanudar (enPausa: false) (RF-213)', async () => {
      // Pausar
      const resPausar = await fetch(`${baseUrl}/api/recurrentes/${codPublicoTest}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ enPausa: true }),
      });

      expect(resPausar.status).toBe(200);
      const enPausa = (await resPausar.json()) as Recurrente;
      expect(enPausa.enPausa).toBe(true);
      expect(enPausa.motivoPausa).toBe('persona');

      // Reanudar
      const resReanudar = await fetch(`${baseUrl}/api/recurrentes/${codPublicoTest}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ enPausa: false }),
      });

      expect(resReanudar.status).toBe(200);
      const reanudado = (await resReanudar.json()) as Recurrente;
      expect(reanudado.enPausa).toBe(false);
      expect(reanudado.motivoPausa).toBeNull();
    });

    it('al reanudar, generado_hasta no retrocede si ya era posterior a ayer y sube a ayer si era anterior (M-34, data-model.md §5.5)', async () => {
      const [{ hoy, ayer }] = await prisma.$queryRaw<{ hoy: string; ayer: string }[]>`
        SELECT
          to_char((now() AT TIME ZONE 'Europe/Madrid')::date, 'YYYY-MM-DD') AS hoy,
          to_char((now() AT TIME ZONE 'Europe/Madrid')::date - 1, 'YYYY-MM-DD') AS ayer
      `;

      const resAlta = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Reanudar sin retroceso',
          valueRecurrente: '19.00',
          codCategoria: 10000,
          periodicidad: 'semanal',
          fechaInicio: hoy,
        }),
      });
      expect(resAlta.status).toBe(201);
      const rec = (await resAlta.json()) as Recurrente;

      const recDbInicial = await prisma.recurrente.findUnique({
        where: { codPublico: rec.codPublico },
      });
      const idRecurrente = recDbInicial!.idRecurrente;

      // 1. Generamos el movimiento de hoy y lo borramos
      await recurrentesRepository.procesarRecurrente(idRecurrente, hoy);
      const movsGenerados = await prisma.movimiento.findMany({
        where: { idRecurrente },
      });
      expect(movsGenerados).toHaveLength(1);

      const resBorrar = await fetch(`${baseUrl}/api/movimientos/${movsGenerados[0].codPublico}`, {
        method: 'DELETE',
        headers: { Cookie: cookies },
      });
      expect(resBorrar.status).toBe(204);

      // 2. Pausamos y reanudamos el mismo día: generado_hasta debe seguir en hoy
      const resPausa1 = await fetch(`${baseUrl}/api/recurrentes/${rec.codPublico}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ enPausa: true }),
      });
      expect(resPausa1.status).toBe(200);

      const resReanudar1 = await fetch(`${baseUrl}/api/recurrentes/${rec.codPublico}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ enPausa: false }),
      });
      expect(resReanudar1.status).toBe(200);

      const recTrasReanudar = await prisma.recurrente.findUnique({
        where: { idRecurrente },
      });
      expect(recTrasReanudar!.generadoHasta.toISOString().slice(0, 10)).toBe(hoy);

      // La ejecución siguiente no vuelve a crear el movimiento borrado
      await recurrentesRepository.procesarRecurrente(idRecurrente, hoy);
      const movsTrasReanudar = await prisma.movimiento.findMany({
        where: { idRecurrente },
      });
      expect(movsTrasReanudar).toHaveLength(0);

      // 3. Si la marca era anterior a ayer, al reanudar queda en ayer
      const resPausa2 = await fetch(`${baseUrl}/api/recurrentes/${rec.codPublico}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ enPausa: true }),
      });
      expect(resPausa2.status).toBe(200);

      await prisma.recurrente.update({
        where: { idRecurrente },
        data: { generadoHasta: new Date('2025-01-01') },
      });

      const resReanudar2 = await fetch(`${baseUrl}/api/recurrentes/${rec.codPublico}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ enPausa: false }),
      });
      expect(resReanudar2.status).toBe(200);

      const recMarcaAyer = await prisma.recurrente.findUnique({
        where: { idRecurrente },
      });
      expect(recMarcaAyer!.generadoHasta.toISOString().slice(0, 10)).toBe(ayer);
    });

    it('reanudar con categoría desactivada exige categoría activa (RF-213)', async () => {
      // Creamos una categoría propia para pausar con ella
      const catPropia = await prisma.categoria.create({
        data: {
          idUser,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Gimnasio Exclusivo',
          nivel: 1,
          orden: 50,
          codIcono: 1,
          activo: true,
        },
      });

      // Creamos un recurrente con esa categoría
      const resCrear = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Cuota gym',
          valueRecurrente: '30.00',
          codCategoria: catPropia.codCategoria,
          periodicidad: 'mensual',
          fechaInicio: '2026-01-01',
        }),
      });
      const recGym = (await resCrear.json()) as Recurrente;

      // Pausamos el recurrente
      await fetch(`${baseUrl}/api/recurrentes/${recGym.codPublico}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ enPausa: true }),
      });

      // Desactivamos la categoría en BD
      await prisma.categoria.update({
        where: { codCategoria: catPropia.codCategoria },
        data: { activo: false },
      });

      // Intentamos reanudar sin enviar nueva categoría: 409 CATEGORIA_DESACTIVADA
      const resFallo = await fetch(`${baseUrl}/api/recurrentes/${recGym.codPublico}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ enPausa: false }),
      });

      expect(resFallo.status).toBe(409);
      const errFallo = (await resFallo.json()) as ErrorRespuesta;
      expect(errFallo.codigo).toBe('CATEGORIA_DESACTIVADA');

      // Reanudamos enviando una categoría activa del sistema (10000): 200 OK
      const resExito = await fetch(`${baseUrl}/api/recurrentes/${recGym.codPublico}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          enPausa: false,
          codCategoria: 10000,
        }),
      });

      expect(resExito.status).toBe(200);
      const reanudadoOk = (await resExito.json()) as Recurrente;
      expect(reanudadoOk.enPausa).toBe(false);
      expect(reanudadoOk.codCategoria).toBe(10000);
    });

    it('un recurrente ajeno responde 404 NO_ENCONTRADO ante PATCH y DELETE (Principio I, RF-097)', async () => {
      // Intentamos editar el recurrente del usuario con las cookies del usuario ajeno
      const resPatch = await fetch(`${baseUrl}/api/recurrentes/${codPublicoTest}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesAjeno },
        body: JSON.stringify({ dscRecurrente: 'Hack ajeno' }),
      });
      expect(resPatch.status).toBe(404);

      // Intentamos eliminar el recurrente con cookies del usuario ajeno
      const resDelete = await fetch(`${baseUrl}/api/recurrentes/${codPublicoTest}`, {
        method: 'DELETE',
        headers: { Cookie: cookiesAjeno },
      });
      expect(resDelete.status).toBe(404);
    });

    it('DELETE /recurrentes/{codPublico} realiza borrado lógico y no se vuelve a listar ni editar (RF-214, DP-107)', async () => {
      const resDelete = await fetch(`${baseUrl}/api/recurrentes/${codPublicoTest}`, {
        method: 'DELETE',
        headers: { Cookie: cookies },
      });
      expect(resDelete.status).toBe(204);

      // En BD sigue existiendo con estado 'eliminado' (DP-107)
      const recurrenteEnDb = await prisma.recurrente.findFirst({
        where: { codPublico: codPublicoTest },
      });
      expect(recurrenteEnDb).not.toBeNull();
      expect(recurrenteEnDb!.estado).toBe('eliminado');

      // Ya no aparece en GET /recurrentes
      const resListar = await fetch(`${baseUrl}/api/recurrentes`, {
        headers: { Cookie: cookies },
      });
      const lista = (await resListar.json()) as Recurrente[];
      expect(lista.some((r) => r.codPublico === codPublicoTest)).toBe(false);

      // Intentar editar o eliminar de nuevo responde 404 NO_ENCONTRADO
      const resRePatch = await fetch(`${baseUrl}/api/recurrentes/${codPublicoTest}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ dscRecurrente: 'Otro' }),
      });
      expect(resRePatch.status).toBe(404);

      const resReDelete = await fetch(`${baseUrl}/api/recurrentes/${codPublicoTest}`, {
        method: 'DELETE',
        headers: { Cookie: cookies },
      });
      expect(resReDelete.status).toBe(404);
    });
  });

  describe('T277 · «Repetir» en el alta y movimientos generados (RF-207, RF-208, RN-030)', () => {
    it('POST /movimientos sin repetir devuelve generadoPorRecurrente: false', async () => {
      const res = await fetch(`${baseUrl}/api/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Compra suelta',
          valueMovimiento: '15.00',
          fechaMovimiento: '2026-02-10',
          codCategoria: 10000,
        }),
      });

      expect(res.status).toBe(201);
      const mov = (await res.json()) as Movimiento;
      expect(mov.generadoPorRecurrente).toBe(false);
    });

    it('POST /movimientos con repetir crea recurrente y movimiento enlazado (RF-207, RF-208)', async () => {
      // Limpiamos los recurrentes para no topar con el límite
      await prisma.recurrente.deleteMany({ where: { idUser } });

      const res = await fetch(`${baseUrl}/api/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Suscripción streaming',
          valueMovimiento: '12.99',
          fechaMovimiento: '2026-02-10',
          codCategoria: 10000,
          repetir: {
            periodicidad: 'mensual',
            fechaFin: '2026-12-31',
          },
        }),
      });

      expect(res.status).toBe(201);
      const mov = (await res.json()) as Movimiento;
      expect(mov.generadoPorRecurrente).toBe(true);

      // Verificamos en BD que el recurrente se haya creado con los datos y generado_hasta en ayer
      const recDb = await prisma.recurrente.findFirst({
        where: {
          idUser,
          dscRecurrente: 'Suscripción streaming',
        },
      });
      expect(recDb).not.toBeNull();
      expect(recDb!.tipoMovimiento).toBe('gasto');
      expect(recDb!.periodicidad).toBe('mensual');
      expect(recDb!.codCategoria).toBe(10000);
      expect(recDb!.estado).toBe('activo');

      // Verificamos en BD que el movimiento tenga el id_recurrente y fecha_generacion
      const movDb = await prisma.movimiento.findFirst({
        where: { codPublico: mov.codPublico },
      });
      expect(movDb).not.toBeNull();
      expect(movDb!.idRecurrente).not.toBeNull();
      expect(movDb!.idRecurrente).toBe(recDb!.idRecurrente);
      expect(movDb!.fechaGeneracion).not.toBeNull();

      // Comprobamos que GET /movimientos y GET /movimientos/{codPublico} devuelven generadoPorRecurrente: true
      const resDetalle = await fetch(`${baseUrl}/api/movimientos/${mov.codPublico}`, {
        headers: { Cookie: cookies },
      });
      expect(resDetalle.status).toBe(200);
      const detalle = (await resDetalle.json()) as Movimiento;
      expect(detalle.generadoPorRecurrente).toBe(true);

      const resLista = await fetch(`${baseUrl}/api/movimientos`, {
        headers: { Cookie: cookies },
      });
      expect(resLista.status).toBe(200);
      const lista = (await resLista.json()) as { datos: Movimiento[] };
      const encontradoEnLista = lista.datos.find((m) => m.codPublico === mov.codPublico);
      expect(encontradoEnLista).toBeDefined();
      expect(encontradoEnLista!.generadoPorRecurrente).toBe(true);
    });

    it('rechaza repetir con fechaFin anterior a fechaMovimiento con 400 VALIDACION (RF-208)', async () => {
      const res = await fetch(`${baseUrl}/api/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Fin anterior',
          valueMovimiento: '20.00',
          fechaMovimiento: '2026-05-15',
          codCategoria: 10000,
          repetir: {
            periodicidad: 'mensual',
            fechaFin: '2026-05-14',
          },
        }),
      });

      expect(res.status).toBe(400);
      const error = (await res.json()) as ErrorRespuesta;
      expect(error.codigo).toBe('VALIDACION');
    });

    it('alcanzado el límite de 50 recurrentes, alta con repetir responde 409 LIMITE_RECURRENTES y no crea nada (RN-030)', async () => {
      // Limpiamos los movimientos y recurrentes e insertamos 50 directamente
      await prisma.movimiento.deleteMany({ where: { idUser } });
      await prisma.recurrente.deleteMany({ where: { idUser } });

      const recurrentes50 = Array.from({ length: 50 }, (_, i) => ({
        idUser,
        tipoMovimiento: 'gasto',
        dscRecurrente: `Recurrente Masivo ${i + 1}`,
        valueRecurrente: 10,
        codCategoria: 10000,
        periodicidad: 'mensual',
        fechaInicio: new Date('2026-01-01'),
        generadoHasta: new Date('2026-01-01'),
        estado: 'activo',
      }));
      await prisma.recurrente.createMany({ data: recurrentes50 });

      const res = await fetch(`${baseUrl}/api/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Intento 51 con repetir',
          valueMovimiento: '25.00',
          fechaMovimiento: '2026-02-10',
          codCategoria: 10000,
          repetir: {
            periodicidad: 'semanal',
          },
        }),
      });

      expect(res.status).toBe(409);
      const error = (await res.json()) as ErrorRespuesta;
      expect(error.codigo).toBe('LIMITE_RECURRENTES');

      // No debe haberse creado el movimiento en BD
      const noCreado = await prisma.movimiento.findFirst({
        where: { idUser, dscMovimiento: 'Intento 51 con repetir' },
      });
      expect(noCreado).toBeNull();
    });

    it('duplicar un movimiento generado produce uno sin recurrente y generadoPorRecurrente: false (RF-207, RF-215)', async () => {
      // Limpiamos movimientos y recurrentes para poder dar de alta uno con repetir
      await prisma.movimiento.deleteMany({ where: { idUser } });
      await prisma.recurrente.deleteMany({ where: { idUser } });

      const resAlta = await fetch(`${baseUrl}/api/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Original para duplicar',
          valueMovimiento: '30.00',
          fechaMovimiento: '2026-02-10',
          codCategoria: 10000,
          repetir: {
            periodicidad: 'mensual',
          },
        }),
      });
      const original = (await resAlta.json()) as Movimiento;
      expect(original.generadoPorRecurrente).toBe(true);

      // Duplicamos el movimiento
      const resDuplicado = await fetch(`${baseUrl}/api/movimientos/${original.codPublico}/duplicado`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          fechaMovimiento: '2026-02-11',
        }),
      });

      expect(resDuplicado.status).toBe(201);
      const copia = (await resDuplicado.json()) as Movimiento;
      expect(copia.generadoPorRecurrente).toBe(false);

      // Comprobamos en BD que id_recurrente y fecha_generacion sean null
      const copiaDb = await prisma.movimiento.findFirst({
        where: { codPublico: copia.codPublico },
      });
      expect(copiaDb!.idRecurrente).toBeNull();
      expect(copiaDb!.fechaGeneracion).toBeNull();
    });

    it('modificar un movimiento generado conserva id_recurrente y fecha_generacion intactos (RF-215)', async () => {
      // Creamos un movimiento generado
      const resAlta = await fetch(`${baseUrl}/api/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Para editar',
          valueMovimiento: '40.00',
          fechaMovimiento: '2026-02-10',
          codCategoria: 10000,
          repetir: {
            periodicidad: 'mensual',
          },
        }),
      });
      const mov = (await resAlta.json()) as Movimiento;

      const movDbAntes = await prisma.movimiento.findFirst({
        where: { codPublico: mov.codPublico },
      });
      const idRecurrenteAntes = movDbAntes!.idRecurrente;
      const fechaGenAntes = movDbAntes!.fechaGeneracion;

      // Editamos el movimiento
      const resPatch = await fetch(`${baseUrl}/api/movimientos/${mov.codPublico}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          dscMovimiento: 'Editado con recurrente',
          valueMovimiento: '42.00',
        }),
      });

      expect(resPatch.status).toBe(200);
      const modificado = (await resPatch.json()) as Movimiento;
      expect(modificado.generadoPorRecurrente).toBe(true);

      const movDbDespues = await prisma.movimiento.findFirst({
        where: { codPublico: mov.codPublico },
      });
      expect(movDbDespues!.idRecurrente).toBe(idRecurrenteAntes);
      expect(movDbDespues!.fechaGeneracion?.toISOString()).toBe(fechaGenAntes?.toISOString());
    });
  });

  describe('T278 · Categorías propias con recurrentes (RF-166, RF-167, RF-168, RF-169)', () => {
    it('GET /categorias/propias calcula tieneRecurrentesEnRama reflejando recurrentes activos o pausados', async () => {
      // Creamos una categoría propia raíz y una hija
      const catRaiz = await prisma.categoria.create({
        data: {
          idUser,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Raiz con Recurrente',
          nivel: 1,
          orden: 1,
          codIcono: 1,
          activo: true,
        },
      });

      const catHija = await prisma.categoria.create({
        data: {
          idUser,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Hija con Recurrente',
          codPadre: catRaiz.codCategoria,
          nivel: 2,
          orden: 1,
          activo: true,
        },
      });

      // Antes de crear el recurrente, ambas tienen tieneRecurrentesEnRama: false
      const resAntes = await fetch(`${baseUrl}/api/categorias/propias`, {
        headers: { Cookie: cookies },
      });
      const listaAntes = (await resAntes.json()) as CategoriaPropia[];
      const rAntes = listaAntes.find((c) => c.codCategoria === catRaiz.codCategoria);
      const hAntes = listaAntes.find((c) => c.codCategoria === catHija.codCategoria);
      expect(rAntes!.tieneRecurrentesEnRama).toBe(false);
      expect(hAntes!.tieneRecurrentesEnRama).toBe(false);

      // Creamos un recurrente en la categoría hija
      await prisma.recurrente.create({
        data: {
          idUser,
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Recurrente en Hija',
          valueRecurrente: 50,
          codCategoria: catHija.codCategoria,
          periodicidad: 'mensual',
          fechaInicio: new Date('2026-01-01'),
          generadoHasta: new Date('2026-01-01'),
          estado: 'activo',
        },
      });

      // Ahora ambas tienen tieneRecurrentesEnRama: true
      const resDespues = await fetch(`${baseUrl}/api/categorias/propias`, {
        headers: { Cookie: cookies },
      });
      const listaDespues = (await resDespues.json()) as CategoriaPropia[];
      const rDespues = listaDespues.find((c) => c.codCategoria === catRaiz.codCategoria);
      const hDespues = listaDespues.find((c) => c.codCategoria === catHija.codCategoria);
      expect(rDespues!.tieneRecurrentesEnRama).toBe(true);
      expect(hDespues!.tieneRecurrentesEnRama).toBe(true);
    });

    it('borrado sin uso (RF-166): borra la rama y pasa recurrentes terminados/eliminados a «Otros gastos» (110000)', async () => {
      // Creamos categoría propia
      const cat = await prisma.categoria.create({
        data: {
          idUser,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Para Borrar Sin Uso',
          nivel: 1,
          orden: 2,
          codIcono: 2,
          activo: true,
        },
      });

      // Creamos dos recurrentes asociados a ella: uno terminado y uno eliminado
      const recTerminado = await prisma.recurrente.create({
        data: {
          idUser,
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Terminado en rama',
          valueRecurrente: 15,
          codCategoria: cat.codCategoria,
          periodicidad: 'mensual',
          fechaInicio: new Date('2025-01-01'),
          generadoHasta: new Date('2025-12-31'),
          estado: 'terminado',
        },
      });

      const recEliminado = await prisma.recurrente.create({
        data: {
          idUser,
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Eliminado en rama',
          valueRecurrente: 20,
          codCategoria: cat.codCategoria,
          periodicidad: 'mensual',
          fechaInicio: new Date('2025-01-01'),
          generadoHasta: new Date('2025-12-31'),
          estado: 'eliminado',
        },
      });

      // Llamamos a DELETE /categorias/propias/:codCategoria
      const resDelete = await fetch(`${baseUrl}/api/categorias/propias/${cat.codCategoria}`, {
        method: 'DELETE',
        headers: { Cookie: cookies },
      });

      expect(resDelete.status).toBe(200);
      const resJson = (await resDelete.json()) as ResultadoEliminacionCategoria;
      expect(resJson).toEqual({
        resultado: 'borrada',
        movimientosRecategorizados: 0,
        recurrentesRecategorizados: 0,
        recurrentesPausados: 0,
      });

      // La categoría se ha borrado físicamente
      const catDb = await prisma.categoria.findUnique({
        where: { codCategoria: cat.codCategoria },
      });
      expect(catDb).toBeNull();

      // Los recurrentes terminados y eliminados ahora apuntan a «Otros gastos» (140000)
      const recTDb = await prisma.recurrente.findUnique({
        where: { idRecurrente: recTerminado.idRecurrente },
      });
      const recEDb = await prisma.recurrente.findUnique({
        where: { idRecurrente: recEliminado.idRecurrente },
      });
      expect(recTDb!.codCategoria).toBe(140000);
      expect(recEDb!.codCategoria).toBe(140000);
    });

    it('recategorizar y borrar con uso (RF-167, RF-168): mueve movimientos y todos los recurrentes a la categoría destino', async () => {
      // Creamos categoría propia
      const cat = await prisma.categoria.create({
        data: {
          idUser,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Recategorizar con recurrentes',
          nivel: 1,
          orden: 3,
          codIcono: 3,
          activo: true,
        },
      });

      // Creamos 1 movimiento
      const mov = await prisma.movimiento.create({
        data: {
          idUser,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Movimiento a recategorizar',
          valueMovimiento: new Prisma.Decimal('25.00'),
          codMoneda: 'EUR',
          codCategoria: cat.codCategoria,
          fechaMovimiento: new Date('2026-02-10T00:00:00.000Z'),
        },
      });

      // Creamos 2 recurrentes (uno activo y uno pausado)
      const recActivo = await prisma.recurrente.create({
        data: {
          idUser,
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Recurrente activo a mover',
          valueRecurrente: 35,
          codCategoria: cat.codCategoria,
          periodicidad: 'mensual',
          fechaInicio: new Date('2026-01-01'),
          generadoHasta: new Date('2026-01-01'),
          estado: 'activo',
        },
      });

      const recPausado = await prisma.recurrente.create({
        data: {
          idUser,
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Recurrente pausado a mover',
          valueRecurrente: 40,
          codCategoria: cat.codCategoria,
          periodicidad: 'semanal',
          fechaInicio: new Date('2026-01-01'),
          generadoHasta: new Date('2026-01-01'),
          estado: 'pausado',
          motivoPausa: 'persona',
        },
      });

      // Llamamos a DELETE con recategorizarEn: 10000 (Hogar del sistema)
      const resDelete = await fetch(`${baseUrl}/api/categorias/propias/${cat.codCategoria}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ recategorizarEn: 10000 }),
      });

      expect(resDelete.status).toBe(200);
      const resJson = (await resDelete.json()) as ResultadoEliminacionCategoria;
      expect(resJson).toEqual({
        resultado: 'borrada',
        movimientosRecategorizados: 1,
        recurrentesRecategorizados: 2,
        recurrentesPausados: 0,
      });

      // La categoría se ha borrado
      const catDb = await prisma.categoria.findUnique({
        where: { codCategoria: cat.codCategoria },
      });
      expect(catDb).toBeNull();

      // Movimiento y recurrentes apuntan a 10000
      const movDb = await prisma.movimiento.findUnique({
        where: { idMovimiento: mov.idMovimiento },
      });
      expect(movDb!.codCategoria).toBe(10000);

      const recADb = await prisma.recurrente.findUnique({
        where: { idRecurrente: recActivo.idRecurrente },
      });
      const recPDb = await prisma.recurrente.findUnique({
        where: { idRecurrente: recPausado.idRecurrente },
      });
      expect(recADb!.codCategoria).toBe(10000);
      expect(recPDb!.codCategoria).toBe(10000);
    });

    it('desactivar rama con uso (RF-168): desactiva la rama y pausa recurrentes vivos con categoria_desactivada', async () => {
      // Creamos categoría propia
      const cat = await prisma.categoria.create({
        data: {
          idUser,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Desactivar con recurrentes',
          nivel: 1,
          orden: 4,
          codIcono: 4,
          activo: true,
        },
      });

      // Creamos 2 recurrentes activos
      const rec1 = await prisma.recurrente.create({
        data: {
          idUser,
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Recurrente 1 a pausar',
          valueRecurrente: 18,
          codCategoria: cat.codCategoria,
          periodicidad: 'mensual',
          fechaInicio: new Date('2026-01-01'),
          generadoHasta: new Date('2026-01-01'),
          estado: 'activo',
        },
      });

      const rec2 = await prisma.recurrente.create({
        data: {
          idUser,
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Recurrente 2 a pausar',
          valueRecurrente: 22,
          codCategoria: cat.codCategoria,
          periodicidad: 'semanal',
          fechaInicio: new Date('2026-01-01'),
          generadoHasta: new Date('2026-01-01'),
          estado: 'activo',
        },
      });

      // Llamamos a DELETE sin destino
      const resDelete = await fetch(`${baseUrl}/api/categorias/propias/${cat.codCategoria}`, {
        method: 'DELETE',
        headers: { Cookie: cookies },
      });

      expect(resDelete.status).toBe(200);
      const resJson = (await resDelete.json()) as ResultadoEliminacionCategoria;
      expect(resJson).toEqual({
        resultado: 'desactivada',
        movimientosRecategorizados: 0,
        recurrentesRecategorizados: 0,
        recurrentesPausados: 2,
      });

      // La categoría se desactiva pero sigue existiendo
      const catDb = await prisma.categoria.findUnique({
        where: { codCategoria: cat.codCategoria },
      });
      expect(catDb!.activo).toBe(false);

      // Los dos recurrentes quedan en estado 'pausado' con motivo 'categoria_desactivada'
      const rec1Db = await prisma.recurrente.findUnique({
        where: { idRecurrente: rec1.idRecurrente },
      });
      const rec2Db = await prisma.recurrente.findUnique({
        where: { idRecurrente: rec2.idRecurrente },
      });
      expect(rec1Db!.estado).toBe('pausado');
      expect(rec1Db!.motivoPausa).toBe('categoria_desactivada');
      expect(rec2Db!.estado).toBe('pausado');
      expect(rec2Db!.motivoPausa).toBe('categoria_desactivada');
    });
  });

  describe('T279 · Generación diaria de los movimientos (RF-215, RF-216, RN-028, RN-029, CE-014, D-47)', () => {
    beforeEach(async () => {
      // Limpiamos movimientos y recurrentes antes de cada prueba de generación
      await prisma.movimiento.deleteMany({
        where: { idUser: { in: [idUser, idUserAjeno] } },
      });
      await prisma.recurrente.deleteMany({
        where: { idUser: { in: [idUser, idUserAjeno] } },
      });
    });

    it('sin retroactivos al crear con fecha pasada y al reanudar (RF-211, RF-213, RN-028, D-47)', async () => {
      // 1. Crear recurrente con fecha de inicio pasada: 2026-01-15 mensual
      const resAlta = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Gimnasio pasado',
          valueRecurrente: '45.00',
          codCategoria: 10000,
          periodicidad: 'mensual',
          fechaInicio: '2026-01-15',
        }),
      });
      expect(resAlta.status).toBe(201);
      const creado = (await resAlta.json()) as Recurrente;

      // Fijamos generado_hasta en el día antes de la ejecución simulada (2026-03-14)
      await prisma.recurrente.update({
        where: { codPublico: creado.codPublico },
        data: { generadoHasta: new Date('2026-03-14') },
      });

      // Ejecutamos para hoy = 2026-03-15
      await recurrentesService.generarPendientes('2026-03-15');

      // Comprobamos que SOLO se generó el de 2026-03-15 y NO los de enero o febrero
      const movs1 = await prisma.movimiento.findMany({
        where: { idUser },
        orderBy: { fechaMovimiento: 'asc' },
      });
      expect(movs1).toHaveLength(1);
      expect(movs1[0].fechaMovimiento.toISOString().slice(0, 10)).toBe('2026-03-15');

      // 2. Pausamos el recurrente
      const resPausa = await fetch(`${baseUrl}/api/recurrentes/${creado.codPublico}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ enPausa: true }),
      });
      expect(resPausa.status).toBe(200);

      // Reanudamos simulando que estamos a 2026-04-20 (pasó el 2026-04-15 estando en pausa)
      const resReanudar = await fetch(`${baseUrl}/api/recurrentes/${creado.codPublico}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ enPausa: false }),
      });
      expect(resReanudar.status).toBe(200);

      // Al reanudar, generado_hasta queda en ayer. Para la prueba simulada en 2026-04-20, fijamos generado_hasta = 2026-04-19
      await prisma.recurrente.update({
        where: { codPublico: creado.codPublico },
        data: { generadoHasta: new Date('2026-04-19') },
      });

      // Ejecutamos para hoy = 2026-04-20
      await recurrentesService.generarPendientes('2026-04-20');

      // Comprobamos que no se ha generado la fecha 2026-04-15 (pasó en pausa)
      const movs2 = await prisma.movimiento.findMany({
        where: { idUser },
      });
      expect(movs2).toHaveLength(1); // Sigue teniendo solo el de marzo
    });

    it('recuperación de varios días sin ejecutar y un movimiento borrado no vuelve (RN-029, D-47)', async () => {
      // Recurrente semanal que inicia lunes 2026-05-04
      const resAlta = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Clases de tenis',
          valueRecurrente: '30.00',
          codCategoria: 10000,
          periodicidad: 'semanal',
          fechaInicio: '2026-05-04',
        }),
      });
      expect(resAlta.status).toBe(201);
      const creado = (await resAlta.json()) as Recurrente;

      // Supongamos que el proceso no se ejecutó y generado_hasta quedó en 2026-05-03
      await prisma.recurrente.update({
        where: { codPublico: creado.codPublico },
        data: { generadoHasta: new Date('2026-05-03') },
      });

      // Ejecutamos en domingo 2026-05-17 (14 días después)
      await recurrentesService.generarPendientes('2026-05-17');

      const movs = await prisma.movimiento.findMany({
        where: { idUser },
        orderBy: { fechaMovimiento: 'asc' },
      });
      expect(movs).toHaveLength(2);
      expect(movs[0].fechaMovimiento.toISOString().slice(0, 10)).toBe('2026-05-04');
      expect(movs[1].fechaMovimiento.toISOString().slice(0, 10)).toBe('2026-05-11');

      // Un movimiento generado y borrado a mano no vuelve:
      const resDeleteMov = await fetch(`${baseUrl}/api/movimientos/${movs[0].codPublico}`, {
        method: 'DELETE',
        headers: { Cookie: cookies },
      });
      expect(resDeleteMov.status).toBe(204);

      // Volvemos a ejecutar el proceso para hoy y días siguientes
      await recurrentesService.generarPendientes('2026-05-17');
      await recurrentesService.generarPendientes('2026-05-18');

      // El movimiento de 2026-05-04 NO vuelve a generarse
      const movsFinales = await prisma.movimiento.findMany({
        where: { idUser },
        orderBy: { fechaMovimiento: 'asc' },
      });
      // Contiene el de 2026-05-11 y el nuevo generado de 2026-05-18, pero no el 04
      expect(movsFinales.some((m) => m.fechaMovimiento.toISOString().slice(0, 10) === '2026-05-04')).toBe(false);
      expect(movsFinales.some((m) => m.fechaMovimiento.toISOString().slice(0, 10) === '2026-05-11')).toBe(true);
      expect(movsFinales.some((m) => m.fechaMovimiento.toISOString().slice(0, 10) === '2026-05-18')).toBe(true);
    });

    it('un recurrente en pausa no genera movimientos', async () => {
      const resAlta = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Suscripción pausada',
          valueRecurrente: '12.00',
          codCategoria: 10000,
          periodicidad: 'mensual',
          fechaInicio: '2026-06-01',
        }),
      });
      const creado = (await resAlta.json()) as Recurrente;

      // Pausamos
      await fetch(`${baseUrl}/api/recurrentes/${creado.codPublico}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ enPausa: true }),
      });

      await prisma.recurrente.update({
        where: { codPublico: creado.codPublico },
        data: { generadoHasta: new Date('2026-05-31') },
      });

      // Ejecutamos en el día que le tocaría (2026-06-01)
      await recurrentesService.generarPendientes('2026-06-01');

      const movs = await prisma.movimiento.findMany({ where: { idUser } });
      expect(movs).toHaveLength(0);
    });

    it('termina los vencidos, también en pausa (RF-216, D-47)', async () => {
      // 1. Recurrente activo con fechaFin 2026-06-15
      const resAlta1 = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Seguro temporal activo',
          valueRecurrente: '50.00',
          codCategoria: 10000,
          periodicidad: 'semanal',
          fechaInicio: '2026-06-01',
          fechaFin: '2026-06-15',
        }),
      });
      const recActivo = (await resAlta1.json()) as Recurrente;
      await prisma.recurrente.update({
        where: { codPublico: recActivo.codPublico },
        data: { generadoHasta: new Date('2026-06-07') },
      });

      // 2. Recurrente en pausa con fechaFin 2026-06-15
      const resAlta2 = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Suscripción temporal pausada',
          valueRecurrente: '10.00',
          codCategoria: 10000,
          periodicidad: 'semanal',
          fechaInicio: '2026-06-01',
          fechaFin: '2026-06-15',
        }),
      });
      const recPausado = (await resAlta2.json()) as Recurrente;
      await fetch(`${baseUrl}/api/recurrentes/${recPausado.codPublico}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ enPausa: true }),
      });
      await prisma.recurrente.update({
        where: { codPublico: recPausado.codPublico },
        data: { generadoHasta: new Date('2026-06-07') },
      });

      // Ejecutamos en 2026-06-20 (fechaFin < hoy)
      await recurrentesService.generarPendientes('2026-06-20');

      // Comprobamos en base de datos: ambos están terminados y motivo_pausa es null
      const recActivoDb = await prisma.recurrente.findUnique({
        where: { codPublico: recActivo.codPublico },
      });
      const recPausadoDb = await prisma.recurrente.findUnique({
        where: { codPublico: recPausado.codPublico },
      });
      expect(recActivoDb!.estado).toBe('terminado');
      expect(recActivoDb!.motivoPausa).toBeNull();
      expect(recPausadoDb!.estado).toBe('terminado');
      expect(recPausadoDb!.motivoPausa).toBeNull();

      // Ninguno aparece ya en GET /recurrentes (RF-216)
      const resListar = await fetch(`${baseUrl}/api/recurrentes`, {
        headers: { Cookie: cookies },
      });
      const lista = (await resListar.json()) as Recurrente[];
      expect(lista.some((r) => r.codPublico === recActivo.codPublico)).toBe(false);
      expect(lista.some((r) => r.codPublico === recPausado.codPublico)).toBe(false);
    });

    it('dos llamadas simultáneas no duplican ningún movimiento (CE-014, D-47)', async () => {
      const resAlta = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Alquiler concurrente',
          valueRecurrente: '800.00',
          codCategoria: 10000,
          periodicidad: 'mensual',
          fechaInicio: '2026-07-01',
        }),
      });
      const creado = (await resAlta.json()) as Recurrente;
      await prisma.recurrente.update({
        where: { codPublico: creado.codPublico },
        data: { generadoHasta: new Date('2026-06-30') },
      });

      // Dos ejecuciones simultáneas
      await Promise.all([
        recurrentesService.generarPendientes('2026-07-01'),
        recurrentesService.generarPendientes('2026-07-01'),
      ]);

      // En la base de datos hay exactamente UN movimiento generado para esa fecha
      const movs = await prisma.movimiento.findMany({
        where: { idUser },
      });
      expect(movs).toHaveLength(1);
      expect(movs[0].fechaMovimiento.toISOString().slice(0, 10)).toBe('2026-07-01');
    });

    it('con recurrentes de dos personas, cada movimiento lleva la persona, la moneda y la categoría de su propio recurrente (Principio I 1.3.0)', async () => {
      // Ajustamos la moneda de usuario ajeno a USD para verificar que se respeta
      await prisma.usuario.update({
        where: { idUser: idUserAjeno },
        data: { codMoneda: 'USD' },
      });

      // Recurrente de usuario 1
      const res1 = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Gasto persona 1',
          valueRecurrente: '100.00',
          codCategoria: 10000, // Vivienda
          periodicidad: 'mensual',
          fechaInicio: '2026-08-01',
        }),
      });
      const rec1 = (await res1.json()) as Recurrente;

      // Recurrente de usuario 2 (ajeno)
      const res2 = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesAjeno },
        body: JSON.stringify({
          tipoMovimiento: 'ingreso',
          dscRecurrente: 'Nómina persona 2',
          valueRecurrente: '2500.00',
          codCategoria: 500100, // Nómina
          periodicidad: 'mensual',
          fechaInicio: '2026-08-01',
        }),
      });
      expect(res2.status).toBe(201);
      const rec2 = (await res2.json()) as Recurrente;

      await prisma.recurrente.update({
        where: { codPublico: rec1.codPublico },
        data: { generadoHasta: new Date('2026-07-31') },
      });
      await prisma.recurrente.update({
        where: { codPublico: rec2.codPublico },
        data: { generadoHasta: new Date('2026-07-31') },
      });

      // Ejecutamos generación para 2026-08-01
      await recurrentesService.generarPendientes('2026-08-01');

      // Verificamos el movimiento de la persona 1
      const movs1 = await prisma.movimiento.findMany({
        where: { idUser },
      });
      expect(movs1).toHaveLength(1);
      const mov1 = movs1[0];
      expect(mov1.idUser).toBe(idUser);
      expect(mov1.codMoneda).toBe('EUR');
      expect(mov1.codCategoria).toBe(10000);
      expect(mov1.tipoMovimiento).toBe('gasto');
      expect(mov1.valueMovimiento.toString()).toBe('100');

      // Verificamos el movimiento de la persona 2
      const movs2 = await prisma.movimiento.findMany({
        where: { idUser: idUserAjeno },
      });
      expect(movs2).toHaveLength(1);
      const mov2 = movs2[0];
      expect(mov2.idUser).toBe(idUserAjeno);
      expect(mov2.codMoneda).toBe('USD');
      expect(mov2.codCategoria).toBe(500100);
      expect(mov2.tipoMovimiento).toBe('ingreso');
      expect(mov2.valueMovimiento.toString()).toBe('2500');
    });

    it('el importe pasa como Decimal y se persiste exactamente sin number', async () => {
      const resAlta = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Importe con decimales exactos',
          valueRecurrente: '123.45',
          codCategoria: 10000,
          periodicidad: 'mensual',
          fechaInicio: '2026-09-01',
        }),
      });
      const creado = (await resAlta.json()) as Recurrente;
      await prisma.recurrente.update({
        where: { codPublico: creado.codPublico },
        data: { generadoHasta: new Date('2026-08-31') },
      });

      await recurrentesService.generarPendientes('2026-09-01');

      const mov = await prisma.movimiento.findFirst({ where: { idUser } });
      expect(mov).not.toBeNull();
      expect(mov!.valueMovimiento instanceof Prisma.Decimal).toBe(true);
      expect(mov!.valueMovimiento.toFixed(2)).toBe('123.45');
    });

    it('la marca generado_hasta no retrocede y un movimiento borrado no vuelve (D-47, data-model.md §5.5)', async () => {
      // 1. Recurrente activo con generado_hasta posterior al hoy fijado
      const resAltaActivo = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Marca no retrocede activo',
          valueRecurrente: '25.00',
          codCategoria: 10000,
          periodicidad: 'mensual',
          fechaInicio: '2026-10-01',
        }),
      });
      expect(resAltaActivo.status).toBe(201);
      const recActivo = (await resAltaActivo.json()) as Recurrente;

      await prisma.recurrente.update({
        where: { codPublico: recActivo.codPublico },
        data: { generadoHasta: new Date('2026-10-15') },
      });

      // 2. Recurrente que pasa a terminado con generado_hasta posterior al hoy fijado
      const resAltaTerminado = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Marca no retrocede terminado',
          valueRecurrente: '15.00',
          codCategoria: 10000,
          periodicidad: 'mensual',
          fechaInicio: '2026-10-01',
          fechaFin: '2026-10-05',
        }),
      });
      expect(resAltaTerminado.status).toBe(201);
      const recTerminado = (await resAltaTerminado.json()) as Recurrente;

      await prisma.recurrente.update({
        where: { codPublico: recTerminado.codPublico },
        data: { generadoHasta: new Date('2026-10-15') },
      });

      // Ejecutamos con hoy = 2026-10-10 (anterior a generado_hasta = 2026-10-15)
      await recurrentesService.generarPendientes('2026-10-10');

      const movsTrasRetroceso = await prisma.movimiento.findMany({ where: { idUser } });
      expect(movsTrasRetroceso).toHaveLength(0);

      const recActivoDb = await prisma.recurrente.findUnique({
        where: { codPublico: recActivo.codPublico },
      });
      expect(recActivoDb!.generadoHasta.toISOString().slice(0, 10)).toBe('2026-10-15');

      const recTerminadoDb = await prisma.recurrente.findUnique({
        where: { codPublico: recTerminado.codPublico },
      });
      expect(recTerminadoDb!.estado).toBe('terminado');
      expect(recTerminadoDb!.generadoHasta.toISOString().slice(0, 10)).toBe('2026-10-15');

      // 3. Generamos el de 2026-11-01, lo borramos y ejecutamos con hoy anterior (2026-10-20) y luego posterior (2026-11-05)
      await recurrentesService.generarPendientes('2026-11-01');
      const movsNov = await prisma.movimiento.findMany({ where: { idUser } });
      expect(movsNov).toHaveLength(1);
      expect(movsNov[0].fechaMovimiento.toISOString().slice(0, 10)).toBe('2026-11-01');

      const resBorrar = await fetch(`${baseUrl}/api/movimientos/${movsNov[0].codPublico}`, {
        method: 'DELETE',
        headers: { Cookie: cookies },
      });
      expect(resBorrar.status).toBe(204);

      await recurrentesService.generarPendientes('2026-10-20');
      const recActivoTrasBorrar = await prisma.recurrente.findUnique({
        where: { codPublico: recActivo.codPublico },
      });
      expect(recActivoTrasBorrar!.generadoHasta.toISOString().slice(0, 10)).toBe('2026-11-01');

      await recurrentesService.generarPendientes('2026-11-05');
      const movsFinales = await prisma.movimiento.findMany({ where: { idUser } });
      expect(movsFinales).toHaveLength(0);
    });

    it('con la fila de la persona bloqueada (FOR NO KEY UPDATE), el recurrente se genera igualmente (H-01, D-26, D-47)', async () => {
      const resAlta = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Con bloqueo de persona',
          valueRecurrente: '33.00',
          codCategoria: 10000,
          periodicidad: 'mensual',
          fechaInicio: '2026-12-01',
        }),
      });
      expect(resAlta.status).toBe(201);
      const creado = (await resAlta.json()) as Recurrente;

      await prisma.recurrente.update({
        where: { codPublico: creado.codPublico },
        data: { generadoHasta: new Date('2026-11-30') },
      });

      await prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT 1 FROM f_usuario WHERE id_user = ${idUser}::uuid FOR NO KEY UPDATE`;
        await recurrentesService.generarPendientes('2026-12-01');
      });

      const movs = await prisma.movimiento.findMany({ where: { idUser } });
      expect(movs).toHaveLength(1);
      expect(movs[0].dscMovimiento).toBe('Con bloqueo de persona');
      expect(movs[0].fechaMovimiento.toISOString().slice(0, 10)).toBe('2026-12-01');
    });

    it('con varios recurrentes de la misma persona, dos llamadas simultáneas generan exactamente uno de cada (H-01, CE-014, D-47)', async () => {
      const descripciones = ['Recurrente A', 'Recurrente B', 'Recurrente C', 'Recurrente D'];
      for (const dsc of descripciones) {
        const resAlta = await fetch(`${baseUrl}/api/recurrentes`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: cookies },
          body: JSON.stringify({
            tipoMovimiento: 'gasto',
            dscRecurrente: dsc,
            valueRecurrente: '10.00',
            codCategoria: 10000,
            periodicidad: 'mensual',
            fechaInicio: '2026-12-01',
          }),
        });
        expect(resAlta.status).toBe(201);
        const creado = (await resAlta.json()) as Recurrente;
        await prisma.recurrente.update({
          where: { codPublico: creado.codPublico },
          data: { generadoHasta: new Date('2026-11-30') },
        });
      }

      await Promise.all([
        recurrentesService.generarPendientes('2026-12-01'),
        recurrentesService.generarPendientes('2026-12-01'),
      ]);

      const movs = await prisma.movimiento.findMany({ where: { idUser } });
      expect(movs).toHaveLength(4);
      expect(movs.map((m) => m.dscMovimiento).sort()).toEqual(descripciones);
    });

    it('al cambiar el importe de un recurrente, el movimiento ya generado conserva el suyo y el siguiente sale con el nuevo (HU-8.3, RF-212)', async () => {
      const resAlta = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Alquiler HU-8.3',
          valueRecurrente: '800.00',
          codCategoria: 10000,
          periodicidad: 'mensual',
          fechaInicio: '2026-11-01',
        }),
      });
      expect(resAlta.status).toBe(201);
      const creado = (await resAlta.json()) as Recurrente;

      await prisma.recurrente.update({
        where: { codPublico: creado.codPublico },
        data: { generadoHasta: new Date('2026-10-31') },
      });

      await recurrentesService.generarPendientes('2026-11-01');

      const resPatch = await fetch(`${baseUrl}/api/recurrentes/${creado.codPublico}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ valueRecurrente: '850.00' }),
      });
      expect(resPatch.status).toBe(200);

      await recurrentesService.generarPendientes('2026-12-01');

      const movs = await prisma.movimiento.findMany({
        where: { idUser },
        orderBy: { fechaMovimiento: 'asc' },
      });
      expect(movs).toHaveLength(2);
      expect(movs[0].fechaMovimiento.toISOString().slice(0, 10)).toBe('2026-11-01');
      expect(movs[0].valueMovimiento.toFixed(2)).toBe('800.00');
      expect(movs[1].fechaMovimiento.toISOString().slice(0, 10)).toBe('2026-12-01');
      expect(movs[1].valueMovimiento.toFixed(2)).toBe('850.00');
    });

    it('alta con «Repetir» registra el movimiento inicial y el mes siguiente genera otro igual sin duplicar el primero (HU-8.1, RF-208, RF-215)', async () => {
      const resAlta = await fetch(`${baseUrl}/api/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Alquiler HU-8.1',
          valueMovimiento: '900.00',
          fechaMovimiento: '2026-11-05',
          codCategoria: 10000,
          repetir: {
            periodicidad: 'mensual',
          },
        }),
      });
      expect(resAlta.status).toBe(201);

      const rec = await prisma.recurrente.findFirstOrThrow({
        where: { idUser, dscRecurrente: 'Alquiler HU-8.1' },
      });

      await prisma.recurrente.update({
        where: { idRecurrente: rec.idRecurrente },
        data: { generadoHasta: new Date('2026-11-04') },
      });

      await recurrentesRepository.procesarRecurrente(rec.idRecurrente, '2026-11-05');
      let movs = await prisma.movimiento.findMany({
        where: { idUser },
        orderBy: { fechaMovimiento: 'asc' },
      });
      expect(movs).toHaveLength(1);

      await recurrentesRepository.procesarRecurrente(rec.idRecurrente, '2026-12-05');
      movs = await prisma.movimiento.findMany({
        where: { idUser },
        orderBy: { fechaMovimiento: 'asc' },
      });
      expect(movs).toHaveLength(2);
      expect(movs[0].fechaMovimiento.toISOString().slice(0, 10)).toBe('2026-11-05');
      expect(movs[1].fechaMovimiento.toISOString().slice(0, 10)).toBe('2026-12-05');
      expect(movs[1].dscMovimiento).toBe('Alquiler HU-8.1');
      expect(movs[1].valueMovimiento.toFixed(2)).toBe('900.00');
    });

    it('recurrente con fecha de inicio futura no genera antes de esa fecha y genera al llegar el día de inicio (HU-8.2, RF-211, RF-215)', async () => {
      const resAlta = await fetch(`${baseUrl}/api/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Cuota futura HU-8.2',
          valueRecurrente: '49.90',
          codCategoria: 10000,
          periodicidad: 'mensual',
          fechaInicio: '2099-06-15',
        }),
      });
      expect(resAlta.status).toBe(201);
      const creado = (await resAlta.json()) as Recurrente;

      const rec = await prisma.recurrente.findUniqueOrThrow({
        where: { codPublico: creado.codPublico },
      });

      await prisma.recurrente.update({
        where: { idRecurrente: rec.idRecurrente },
        data: { generadoHasta: new Date('2099-06-09') },
      });

      await recurrentesRepository.procesarRecurrente(rec.idRecurrente, '2099-06-10');
      let movs = await prisma.movimiento.findMany({ where: { idUser } });
      expect(movs).toHaveLength(0);

      await recurrentesRepository.procesarRecurrente(rec.idRecurrente, '2099-06-15');
      movs = await prisma.movimiento.findMany({ where: { idUser } });
      expect(movs).toHaveLength(1);
      expect(movs[0].dscMovimiento).toBe('Cuota futura HU-8.2');
      expect(movs[0].fechaMovimiento.toISOString().slice(0, 10)).toBe('2099-06-15');
    });
  });
});
