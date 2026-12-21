import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';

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
import { ProcesoProgramadoService } from '../src/proceso-programado/proceso-programado.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { RecurrentesService } from '../src/recurrentes/recurrentes.service';
import { RefreshService } from '../src/auth/refresh.service';
import { EnlacesService } from '../src/auth/enlaces.service';
import { HashService } from '../src/auth/hash.service';

describe('T285 · Proceso programado diario y al arrancar (RF-215, RF-200, D-45, D-48)', () => {
  let app: INestApplication;
  let service: ProcesoProgramadoService;
  let prisma: PrismaService;

  beforeAll(async () => {
    const appModule = AppModule.forRoot();
    app = await NestFactory.create(appModule, { logger: false });
    await app.init();

    service = app.get(ProcesoProgramadoService);
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('el servicio ProcesoProgramadoService está registrado y disponible', () => {
    expect(service).toBeDefined();
    expect(typeof service.ejecutarProceso).toBe('function');
    expect(typeof service.obtenerHoy).toBe('function');
  });

  it('«hoy» sale de la base de datos en hora de España con formato YYYY-MM-DD (D-47, RN-028)', async () => {
    const hoy = await service.obtenerHoy();
    expect(hoy).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    const filas = await prisma.$queryRaw<{ hoy_bd: string }[]>`
      SELECT to_char((now() AT TIME ZONE 'Europe/Madrid')::date, 'YYYY-MM-DD') AS hoy_bd
    `;
    expect(hoy).toBe(filas[0].hoy_bd);
  });

  it('ejecuta recurrentes y limpieza con un «hoy» fijado coordinando ambas tareas (D-45, D-48)', async () => {
    const recurrentesService = app.get(RecurrentesService);
    const refreshService = app.get(RefreshService);

    const spyRecurrentes = vi.spyOn(recurrentesService, 'generarPendientes').mockResolvedValueOnce({
      recurrentesProcesados: 1,
      movimientosGenerados: 2,
      recurrentesTerminados: 0,
    });
    const spyLimpieza = vi.spyOn(refreshService, 'limpiarSesionesMuertas').mockResolvedValueOnce({
      familias: 1,
      tokens: 3,
    });

    const hoyFijado = '2026-11-30';
    const resultado = await service.ejecutarProceso(hoyFijado);

    expect(spyRecurrentes).toHaveBeenCalledWith(hoyFijado);
    expect(spyLimpieza).toHaveBeenCalledWith(30);

    expect(resultado.hoy).toBe(hoyFijado);
    expect(resultado.errorRecurrentes).toBeUndefined();
    expect(resultado.errorLimpieza).toBeUndefined();

    expect(resultado.recurrentes).toEqual({
      recurrentesProcesados: 1,
      movimientosGenerados: 2,
      recurrentesTerminados: 0,
    });
    expect(resultado.limpieza).toEqual({
      familias: 1,
      tokens: 3,
    });
  });

  it('con PROCESO_PROGRAMADO_ACTIVO=false el método de bootstrap y cron no realizan ejecuciones no deseadas', async () => {
    const spyEjecutar = vi.spyOn(service, 'ejecutarProceso');

    await service.onApplicationBootstrap();
    await service.ejecutarCron();

    expect(spyEjecutar).not.toHaveBeenCalled();
  });

  it('T396 · borra cuentas sin verificar > 7 días (con sus enlaces) y enlaces caducados > 1 día sin tocar el resto (RF-250, CE-028)', async () => {
    const enlacesService = app.get(EnlacesService);
    const hashService = app.get(HashService);
    const ts = Date.now();
    const passHash = await hashService.hashearPassword('PasswordProc123!');

    const prefijo = `proc_v8_${ts}_`;

    const ahoraMs = Date.now();
    const diaMs = 24 * 60 * 60 * 1000;

    // 1. Sin verificar de 8 días (debe borrarse junto con su enlace)
    const u8d = await prisma.usuario.create({
      data: {
        email: `${prefijo}8d@ejemplo.com`,
        passHash,
        nombre: 'SinVerif8d',
        codPais: 'ES',
        codMoneda: 'EUR',
        correoVerificadoEn: null,
        fechaRegistro: new Date(ahoraMs - 8 * diaMs),
      },
    });
    await enlacesService.crear(u8d.idUser, 'verificacion');

    // 2. Sin verificar de 6 días (NO debe borrarse)
    const u6d = await prisma.usuario.create({
      data: {
        email: `${prefijo}6d@ejemplo.com`,
        passHash,
        nombre: 'SinVerif6d',
        codPais: 'ES',
        codMoneda: 'EUR',
        correoVerificadoEn: null,
        fechaRegistro: new Date(ahoraMs - 6 * diaMs),
      },
    });

    // 3. Verificada antigua con un movimiento (NO debe borrarse ni cambiar sus datos)
    const uVerif = await prisma.usuario.create({
      data: {
        email: `${prefijo}verif@ejemplo.com`,
        passHash,
        nombre: 'VerificadaAntigua',
        codPais: 'ES',
        codMoneda: 'EUR',
        correoVerificadoEn: new Date(),
        fechaRegistro: new Date(ahoraMs - 30 * diaMs),
      },
    });
    const categoriaSistema = await prisma.categoria.findFirstOrThrow({
      where: { idUser: null, tipoMovimiento: 'gasto', nivel: 1 },
    });
    const mov = await prisma.movimiento.create({
      data: {
        idUser: uVerif.idUser,
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Compra protegida',
        valueMovimiento: '15.00',
        codMoneda: 'EUR',
        codCategoria: categoriaSistema.codCategoria,
        fechaMovimiento: new Date('2026-11-15'),
      },
    });

    // Enlace caducado hace > 1 día en uVerif (debe limpiarse)
    const { secreto: secretoCad } = await enlacesService.crear(uVerif.idUser, 'recuperacion');
    const hashCad = hashService.hashearToken(secretoCad);
    await prisma.$executeRaw`
      UPDATE f_enlace_cuenta
      SET created_at = now() - interval '3 days',
          expira_en = now() - interval '2 days'
      WHERE token_hash = ${hashCad}
    `;

    // Enlace reciente (última hora) en uVerif (NO debe limpiarse)
    const { secreto: secretoRec } = await enlacesService.crear(uVerif.idUser, 'recuperacion');
    const hashRec = hashService.hashearToken(secretoRec);

    // 4. Cuenta de demostración antigua (NO debe borrarse)
    const uDemo = await prisma.usuario.create({
      data: {
        email: `${prefijo}demo@example.com`,
        passHash,
        nombre: 'DemoAntigua',
        codPais: 'ES',
        codMoneda: 'EUR',
        correoVerificadoEn: new Date(),
        esDemostracion: true,
        fechaRegistro: new Date(ahoraMs - 30 * diaMs),
      },
    });

    try {
      const borradas1 = await service.ejecutarBorradoCuentasSinVerificar();
      const enlacesBorrados1 = await service.ejecutarLimpiezaEnlaces();

      expect(borradas1).toBeGreaterThanOrEqual(1);
      expect(enlacesBorrados1).toBeGreaterThanOrEqual(1);

      // u8d y sus enlaces han desaparecido
      expect(await prisma.usuario.findUnique({ where: { idUser: u8d.idUser } })).toBeNull();
      const enlacesU8d = await prisma.$queryRaw<Array<{ total: number }>>`
        SELECT count(*)::int AS total FROM f_enlace_cuenta WHERE id_user = ${u8d.idUser}::uuid
      `;
      expect(enlacesU8d[0].total).toBe(0);

      // u6d, uVerif (con su movimiento) y uDemo siguen intactas
      expect(await prisma.usuario.findUnique({ where: { idUser: u6d.idUser } })).not.toBeNull();
      expect(await prisma.usuario.findUnique({ where: { idUser: uVerif.idUser } })).not.toBeNull();
      expect(await prisma.usuario.findUnique({ where: { idUser: uDemo.idUser } })).not.toBeNull();
      expect(await prisma.movimiento.findUnique({ where: { idMovimiento: mov.idMovimiento } })).not.toBeNull();

      // El enlace caducado hace > 1 día se borró; el reciente sigue
      const enlaceCad = await prisma.$queryRaw<Array<{ total: number }>>`
        SELECT count(*)::int AS total FROM f_enlace_cuenta WHERE token_hash = ${hashCad}
      `;
      const enlaceRec = await prisma.$queryRaw<Array<{ total: number }>>`
        SELECT count(*)::int AS total FROM f_enlace_cuenta WHERE token_hash = ${hashRec}
      `;
      expect(enlaceCad[0].total).toBe(0);
      expect(enlaceRec[0].total).toBe(1);

      // Repetir el proceso no tiene efecto
      const borradas2 = await service.ejecutarBorradoCuentasSinVerificar();
      const enlacesBorrados2 = await service.ejecutarLimpiezaEnlaces();
      expect(borradas2).toBe(0);
      expect(enlacesBorrados2).toBe(0);
    } finally {
      await prisma.usuario.deleteMany({
        where: { email: { startsWith: prefijo } },
      });
    }
  });
});
