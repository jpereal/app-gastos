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

import { Prisma } from '@prisma/client';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { ErrorFilter } from '../src/common/error.filter';
import { DecimalInterceptor } from '../src/common/decimal.interceptor';
import { crearValidationPipe } from '../src/common/validation.pipe';
import type { BalancePorPeriodo, ErrorRespuesta, RepartoPorGrupo, TipoMovimiento } from '@gastos/shared';

function extraerCookies(res: Response): string {
  const cabecerasSetCookie = res.headers.getSetCookie();
  return cabecerasSetCookie.map((c) => c.split(';')[0]).join('; ');
}

describe('T281 · Balance por periodo (RF-201, RF-206, RN-026)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;

  const timestamp = Date.now();
  const passwordComun = 'ClaveSegura123!';

  const credencialesA = {
    email: `analisis_a_${timestamp}@ejemplo.com`,
    password: passwordComun,
    nombre: 'Usuario Analisis A',
    codPais: 'ES',
    codMoneda: 'EUR',
  };

  const credencialesB = {
    email: `analisis_b_${timestamp}@ejemplo.com`,
    password: passwordComun,
    nombre: 'Usuario Analisis B',
    codPais: 'ES',
    codMoneda: 'EUR',
  };

  let idUserA: string;
  let idUserB: string;
  let cookiesA: string;
  let cookiesB: string;

  beforeAll(async () => {
    app = await NestFactory.create(AppModule.forRoot(), { logger: false });
    app.setGlobalPrefix('api');
    app.use(cookieParser());
    app.useGlobalFilters(new ErrorFilter());
    app.useGlobalInterceptors(new DecimalInterceptor());
    app.useGlobalPipes(crearValidationPipe());

    await app.listen(0);
    const server = app.getHttpServer();
    const address = server.address();
    baseUrl = `http://127.0.0.1:${address.port}/api`;

    prisma = app.get(PrismaService);

    // Registrar Usuario A
    const resRegA = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credencialesA),
    });
    expect(resRegA.status).toBe(201);
    cookiesA = extraerCookies(resRegA);
    const usuarioA = await prisma.usuario.findFirst({ where: { email: credencialesA.email } });
    idUserA = usuarioA!.idUser;

    // Registrar Usuario B
    const resRegB = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credencialesB),
    });
    expect(resRegB.status).toBe(201);
    cookiesB = extraerCookies(resRegB);
    const usuarioB = await prisma.usuario.findFirst({ where: { email: credencialesB.email } });
    idUserB = usuarioB!.idUser;

    // Insertar movimientos para Usuario A
    // Mes 2026-01: Gasto 100.50, Ingreso 500.00
    // Mes 2026-02: Sin movimientos (debe dar ceros)
    // Mes 2026-03: Gasto 200.00
    await prisma.movimiento.create({
      data: {
        idUser: idUserA,
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Supermercado A',
        valueMovimiento: '100.50',
        codMoneda: 'EUR',
        fechaMovimiento: new Date('2026-01-15T00:00:00Z'),
        codCategoria: 10000,
      },
    });

    await prisma.movimiento.create({
      data: {
        idUser: idUserA,
        tipoMovimiento: 'ingreso',
        dscMovimiento: 'Nómina A',
        valueMovimiento: '500.00',
        codMoneda: 'EUR',
        fechaMovimiento: new Date('2026-01-20T00:00:00Z'),
        codCategoria: 500100,
      },
    });

    await prisma.movimiento.create({
      data: {
        idUser: idUserA,
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Ropa A',
        valueMovimiento: '200.00',
        codMoneda: 'EUR',
        fechaMovimiento: new Date('2026-03-10T00:00:00Z'),
        codCategoria: 10000,
      },
    });

    // Insertar movimientos para Usuario B en las mismas fechas para comprobar aislamiento
    await prisma.movimiento.create({
      data: {
        idUser: idUserB,
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Gasto B',
        valueMovimiento: '999.99',
        codMoneda: 'EUR',
        fechaMovimiento: new Date('2026-01-15T00:00:00Z'),
        codCategoria: 10000,
      },
    });
  });

  afterAll(async () => {
    if (idUserA) {
      await prisma.movimiento.deleteMany({ where: { idUser: idUserA } });
      await prisma.usuario.delete({ where: { idUser: idUserA } }).catch(() => {});
    }
    if (idUserB) {
      await prisma.movimiento.deleteMany({ where: { idUser: idUserB } });
      await prisma.usuario.delete({ where: { idUser: idUserB } }).catch(() => {});
    }
    if (app) {
      await app.close();
    }
  });

  it('devuelve todos los periodos en orden, incluidos los vacíos a cero (mensual)', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2026-01-01&hasta=2026-03-31&agrupar=mes`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(200);

    const data = (await res.json()) as BalancePorPeriodo;
    expect(data.codMoneda).toBe('EUR');
    expect(data.agrupar).toBe('mes');
    expect(data.acumulado).toBe(false);
    expect(data.periodos).toHaveLength(3);

    // 2026-01: ingresos 500.00, gastos 100.50
    expect(data.periodos[0]).toEqual({
      periodo: '2026-01',
      inicio: '2026-01-01',
      ingresos: '500.00',
      gastos: '100.50',
    });

    // 2026-02: a cero
    expect(data.periodos[1]).toEqual({
      periodo: '2026-02',
      inicio: '2026-02-01',
      ingresos: '0.00',
      gastos: '0.00',
    });

    // 2026-03: ingresos 0.00, gastos 200.00
    expect(data.periodos[2]).toEqual({
      periodo: '2026-03',
      inicio: '2026-03-01',
      ingresos: '0.00',
      gastos: '200.00',
    });
  });

  it('formatea trimestres naturales con etiqueta YYYY-TQ (trimestral)', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2025-10-01&hasta=2026-06-30&agrupar=trimestre`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(200);

    const data = (await res.json()) as BalancePorPeriodo;
    expect(data.agrupar).toBe('trimestre');
    expect(data.periodos).toHaveLength(3);

    expect(data.periodos[0].periodo).toBe('2025-T4');
    expect(data.periodos[0].inicio).toBe('2025-10-01');
    expect(data.periodos[0].ingresos).toBe('0.00');

    expect(data.periodos[1].periodo).toBe('2026-T1');
    expect(data.periodos[1].inicio).toBe('2026-01-01');
    expect(data.periodos[1].ingresos).toBe('500.00');
    expect(data.periodos[1].gastos).toBe('300.50'); // 100.50 + 200.00 en T1

    expect(data.periodos[2].periodo).toBe('2026-T2');
    expect(data.periodos[2].inicio).toBe('2026-04-01');
  });

  it('con acumulado=true acumula desde "desde"', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2026-01-01&hasta=2026-03-31&agrupar=mes&acumulado=true`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(200);

    const data = (await res.json()) as BalancePorPeriodo;
    expect(data.acumulado).toBe(true);

    // Enero: ingresos 500.00, gastos 100.50
    expect(data.periodos[0].ingresos).toBe('500.00');
    expect(data.periodos[0].gastos).toBe('100.50');

    // Febrero: sin movimientos nuevos -> mantiene acumulado
    expect(data.periodos[1].ingresos).toBe('500.00');
    expect(data.periodos[1].gastos).toBe('100.50');

    // Marzo: +200.00 gastos -> 300.50 acumulado
    expect(data.periodos[2].ingresos).toBe('500.00');
    expect(data.periodos[2].gastos).toBe('300.50');
  });

  it('respeta el inicio dentro de la ventana cuando desde no coincide con el inicio del periodo', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2026-01-10&hasta=2026-02-28&agrupar=mes`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(200);

    const data = (await res.json()) as BalancePorPeriodo;
    expect(data.periodos[0].periodo).toBe('2026-01');
    expect(data.periodos[0].inicio).toBe('2026-01-10'); // inicio dentro de la ventana
    expect(data.periodos[1].periodo).toBe('2026-02');
    expect(data.periodos[1].inicio).toBe('2026-02-01');
  });

  it('aísla los datos por usuario: Usuario B no ve movimientos de Usuario A ni viceversa', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2026-01-01&hasta=2026-01-31&agrupar=mes`,
      { headers: { Cookie: cookiesB } },
    );
    expect(res.status).toBe(200);

    const data = (await res.json()) as BalancePorPeriodo;
    expect(data.periodos[0].gastos).toBe('999.99');
    expect(data.periodos[0].ingresos).toBe('0.00');
  });

  it('rechaza con 400 si agrupar está fuera de la lista', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2026-01-01&hasta=2026-01-31&agrupar=semana`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(400);
    const err = (await res.json()) as ErrorRespuesta;
    expect(err.codigo).toBe('VALIDACION');
  });

  it('rechaza con 400 si se superan los 8 trimestres', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2025-01-01&hasta=2027-01-01&agrupar=trimestre`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(400);
    const err = (await res.json()) as ErrorRespuesta;
    expect(err.codigo).toBe('VALIDACION');
  });

  it('rechaza con 400 si se superan los 24 meses', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2025-01-01&hasta=2027-01-01&agrupar=mes`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(400);
    const err = (await res.json()) as ErrorRespuesta;
    expect(err.codigo).toBe('VALIDACION');
  });

  it('rechaza con 400 si se superan los 62 días', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2026-01-01&hasta=2026-03-05&agrupar=dia`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(400);
    const err = (await res.json()) as ErrorRespuesta;
    expect(err.codigo).toBe('VALIDACION');
  });

  it('rechaza con 400 si desde es posterior a hasta', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2026-03-01&hasta=2026-01-01&agrupar=mes`,
      { headers: { Cookie: cookiesA } },
    );
    expect(res.status).toBe(400);
    const err = (await res.json()) as ErrorRespuesta;
    expect(err.codigo).toBe('VALIDACION');
  });

  it('rechaza con 401 sin sesión autenticada', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/balance?desde=2026-01-01&hasta=2026-01-31&agrupar=mes`,
    );
    expect(res.status).toBe(401);
  });

  describe('T282 · Reparto por grupo (RF-192, RF-202, RF-203, RN-025, RN-027)', () => {
    let catPropiaNivel1: number;
    let catDesactivada: number;
    let grupoNivel1Desactivado: number;

    beforeAll(async () => {
      // Crear un grupo propio para Usuario A
      const prop = await prisma.categoria.create({
        data: {
          tipoMovimiento: 'gasto',
          idUser: idUserA,
          nivel: 1,
          dscCategoria: 'Mi Grupo Propio',
          orden: 1000,
          codIcono: 1,
        },
      });
      catPropiaNivel1 = prop.codCategoria;

      // Crear una subcategoría desactivada para Usuario A
      const desact = await prisma.categoria.create({
        data: {
          tipoMovimiento: 'gasto',
          idUser: idUserA,
          nivel: 2,
          codPadre: 10000, // Cuelga de Hogar
          dscCategoria: 'Subcat Desactivada',
          activo: false,
        },
      });
      catDesactivada = desact.codCategoria;

      // Crear un grupo (nivel 1) desactivado para Usuario A
      const grupoDesact = await prisma.categoria.create({
        data: {
          tipoMovimiento: 'gasto',
          idUser: idUserA,
          nivel: 1,
          dscCategoria: 'Grupo Nivel 1 Desactivado',
          activo: false,
          orden: 1000,
          codIcono: 1,
        },
      });
      grupoNivel1Desactivado = grupoDesact.codCategoria;
    });

    afterAll(async () => {
      if (grupoNivel1Desactivado) {
        await prisma.categoria.delete({ where: { codCategoria: grupoNivel1Desactivado } }).catch(() => {});
      }
      if (catDesactivada) {
        await prisma.categoria.delete({ where: { codCategoria: catDesactivada } }).catch(() => {});
      }
      if (catPropiaNivel1) {
        await prisma.categoria.delete({ where: { codCategoria: catPropiaNivel1 } }).catch(() => {});
      }
    });

    it('sin movimientos devuelve grupos vacío, resto null y total 0.00', async () => {
      const res = await fetch(
        `${baseUrl}/analisis/grupos?tipo=gasto&desde=2020-01-01&hasta=2020-01-31`,
        { headers: { Cookie: cookiesA } },
      );
      expect(res.status).toBe(200);

      const data = (await res.json()) as RepartoPorGrupo;
      expect(data).toEqual<RepartoPorGrupo>({
        codMoneda: 'EUR',
        tipoMovimiento: 'gasto',
        total: '0.00',
        grupos: [],
        resto: null,
      });
    });

    it('ordena por importe descendente, y en empate por orden de catálogo y nombre', async () => {
      // Limpiar movimientos de prueba para este caso en fecha 2026-05
      await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto Ocio',
          valueMovimiento: '50.00',
          codMoneda: 'EUR',
          fechaMovimiento: new Date('2026-05-01T00:00:00Z'),
          codCategoria: 30000, // Ocio y cultura, orden 3
        },
      });

      await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto Alimentacion',
          valueMovimiento: '50.00',
          codMoneda: 'EUR',
          fechaMovimiento: new Date('2026-05-02T00:00:00Z'),
          codCategoria: 20000, // Alimentación, orden 2
        },
      });

      await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto Hogar Mayor',
          valueMovimiento: '100.00',
          codMoneda: 'EUR',
          fechaMovimiento: new Date('2026-05-03T00:00:00Z'),
          codCategoria: 10000, // Hogar, orden 1
        },
      });

      const res = await fetch(
        `${baseUrl}/analisis/grupos?tipo=gasto&desde=2026-05-01&hasta=2026-05-31`,
        { headers: { Cookie: cookiesA } },
      );
      expect(res.status).toBe(200);

      const data = (await res.json()) as RepartoPorGrupo;
      expect(data.total).toBe('200.00');
      expect(data.grupos).toHaveLength(3);

      // 1º Hogar: 100.00 (50.00%)
      expect(data.grupos[0].codCategoria).toBe(10000);
      expect(data.grupos[0].importe).toBe('100.00');
      expect(data.grupos[0].porcentaje).toBe('50.00');

      // 2º Alimentación: 50.00 (orden 2 < orden 3)
      expect(data.grupos[1].codCategoria).toBe(20000);
      expect(data.grupos[1].importe).toBe('50.00');
      expect(data.grupos[1].porcentaje).toBe('25.00');

      // 3º Ocio y cultura: 50.00 (orden 3)
      expect(data.grupos[2].codCategoria).toBe(30000);
      expect(data.grupos[2].importe).toBe('50.00');
      expect(data.grupos[2].porcentaje).toBe('25.00');
    });

    it('en empate de importe y orden, desempata por nombre alfabéticamente', async () => {
      const catZeta = await prisma.categoria.create({
        data: {
          tipoMovimiento: 'gasto',
          idUser: idUserA,
          nivel: 1,
          dscCategoria: 'Zeta Propio',
          orden: 1000,
          codIcono: 1,
        },
      });
      const catAlfa = await prisma.categoria.create({
        data: {
          tipoMovimiento: 'gasto',
          idUser: idUserA,
          nivel: 1,
          dscCategoria: 'Alfa Propio',
          orden: 1000,
          codIcono: 1,
        },
      });

      try {
        await prisma.movimiento.create({
          data: {
            idUser: idUserA,
            tipoMovimiento: 'gasto',
            dscMovimiento: 'Gasto Zeta',
            valueMovimiento: '25.00',
            codMoneda: 'EUR',
            fechaMovimiento: new Date('2026-09-01T00:00:00Z'),
            codCategoria: catZeta.codCategoria,
          },
        });
        await prisma.movimiento.create({
          data: {
            idUser: idUserA,
            tipoMovimiento: 'gasto',
            dscMovimiento: 'Gasto Alfa',
            valueMovimiento: '25.00',
            codMoneda: 'EUR',
            fechaMovimiento: new Date('2026-09-02T00:00:00Z'),
            codCategoria: catAlfa.codCategoria,
          },
        });

        const res = await fetch(
          `${baseUrl}/analisis/grupos?tipo=gasto&desde=2026-09-01&hasta=2026-09-30`,
          { headers: { Cookie: cookiesA } },
        );
        expect(res.status).toBe(200);

        const data = (await res.json()) as RepartoPorGrupo;
        expect(data.total).toBe('50.00');
        expect(data.grupos).toHaveLength(2);
        expect(data.grupos[0].codCategoria).toBe(catAlfa.codCategoria);
        expect(data.grupos[0].dscCategoria).toBe('Alfa Propio');
        expect(data.grupos[1].codCategoria).toBe(catZeta.codCategoria);
        expect(data.grupos[1].dscCategoria).toBe('Zeta Propio');
      } finally {
        await prisma.movimiento.deleteMany({
          where: {
            idUser: idUserA,
            codCategoria: { in: [catAlfa.codCategoria, catZeta.codCategoria] },
          },
        });
        await prisma.categoria.deleteMany({
          where: { codCategoria: { in: [catAlfa.codCategoria, catZeta.codCategoria] } },
        });
      }
    });

    it('incluye grupos propios marcando propia: true', async () => {
      await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto Propio',
          valueMovimiento: '75.00',
          codMoneda: 'EUR',
          fechaMovimiento: new Date('2026-06-01T00:00:00Z'),
          codCategoria: catPropiaNivel1,
        },
      });

      const res = await fetch(
        `${baseUrl}/analisis/grupos?tipo=gasto&desde=2026-06-01&hasta=2026-06-30`,
        { headers: { Cookie: cookiesA } },
      );
      expect(res.status).toBe(200);

      const data = (await res.json()) as RepartoPorGrupo;
      expect(data.grupos).toHaveLength(1);
      expect(data.grupos[0].codCategoria).toBe(catPropiaNivel1);
      expect(data.grupos[0].dscCategoria).toBe('Mi Grupo Propio');
      expect(data.grupos[0].propia).toBe(true);
      expect(data.grupos[0].importe).toBe('75.00');
    });

    it('aísla los datos por usuario: Usuario B no ve los grupos ni el total de Usuario A (Principio I)', async () => {
      const res = await fetch(
        `${baseUrl}/analisis/grupos?tipo=gasto&desde=2026-06-01&hasta=2026-06-30`,
        { headers: { Cookie: cookiesB } },
      );
      expect(res.status).toBe(200);

      const data = (await res.json()) as RepartoPorGrupo;
      expect(data.total).toBe('0.00');
      expect(data.grupos).toEqual([]);
      expect(data.resto).toBeNull();
    });

    it('incluye movimientos clasificados en categorías desactivadas sumando a su grupo', async () => {
      await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto en Desactivada',
          valueMovimiento: '40.00',
          codMoneda: 'EUR',
          fechaMovimiento: new Date('2026-07-01T00:00:00Z'),
          codCategoria: catDesactivada,
        },
      });

      const res = await fetch(
        `${baseUrl}/analisis/grupos?tipo=gasto&desde=2026-07-01&hasta=2026-07-31`,
        { headers: { Cookie: cookiesA } },
      );
      expect(res.status).toBe(200);

      const data = (await res.json()) as RepartoPorGrupo;
      expect(data.grupos).toHaveLength(1);
      // catDesactivada cuelga de 10000 (Hogar)
      expect(data.grupos[0].codCategoria).toBe(10000);
      expect(data.grupos[0].dscCategoria).toBe('Hogar');
      expect(data.grupos[0].importe).toBe('40.00');
    });

    it('incluye movimientos clasificados en un grupo de nivel 1 desactivado', async () => {
      await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto en Grupo Desactivado',
          valueMovimiento: '65.00',
          codMoneda: 'EUR',
          fechaMovimiento: new Date('2026-07-15T00:00:00Z'),
          codCategoria: grupoNivel1Desactivado,
        },
      });

      const res = await fetch(
        `${baseUrl}/analisis/grupos?tipo=gasto&desde=2026-07-15&hasta=2026-07-20`,
        { headers: { Cookie: cookiesA } },
      );
      expect(res.status).toBe(200);

      const data = (await res.json()) as RepartoPorGrupo;
      expect(data.grupos).toHaveLength(1);
      expect(data.grupos[0].codCategoria).toBe(grupoNivel1Desactivado);
      expect(data.grupos[0].dscCategoria).toBe('Grupo Nivel 1 Desactivado');
      expect(data.grupos[0].propia).toBe(true);
      expect(data.grupos[0].importe).toBe('65.00');
      expect(data.grupos[0].porcentaje).toBe('100.00');
    });

    it('con exactamente 6 grupos devuelve los 6 sin sector resto (resto: null)', async () => {
      // Usar fecha 2026-08 para aislar el escenario
      // Insertar movimientos en 6 grupos de sistema distintos: 10000, 20000, 30000, 40000, 50000, 60000
      const cats6 = [10000, 20000, 30000, 40000, 50000, 60000];
      for (let i = 0; i < cats6.length; i++) {
        await prisma.movimiento.create({
          data: {
            idUser: idUserA,
            tipoMovimiento: 'gasto',
            dscMovimiento: `Gasto grupo ${cats6[i]}`,
            valueMovimiento: `${(i + 1) * 10}.00`,
            codMoneda: 'EUR',
            fechaMovimiento: new Date(`2026-08-0${i + 1}T00:00:00Z`),
            codCategoria: cats6[i],
          },
        });
      }

      const res = await fetch(
        `${baseUrl}/analisis/grupos?tipo=gasto&desde=2026-08-01&hasta=2026-08-31&principales=6`,
        { headers: { Cookie: cookiesA } },
      );
      expect(res.status).toBe(200);

      const data = (await res.json()) as RepartoPorGrupo;
      expect(data.grupos).toHaveLength(6);
      expect(data.resto).toBeNull();
      // Total = 10 + 20 + 30 + 40 + 50 + 60 = 210.00
      expect(data.total).toBe('210.00');
    });

    it('con más de 6 grupos devuelve todos en grupos y el resto sumado con principales=6', async () => {
      // En la misma ventana 2026-08, añadimos un 7º grupo: 70000 (Cuidado personal) con 5.00
      await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto grupo 7',
          valueMovimiento: '5.00',
          codMoneda: 'EUR',
          fechaMovimiento: new Date('2026-08-07T00:00:00Z'),
          codCategoria: 70000,
        },
      });

      // Añadimos un 8º grupo: 80000 (Salud) con 3.00
      await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto grupo 8',
          valueMovimiento: '3.00',
          codMoneda: 'EUR',
          fechaMovimiento: new Date('2026-08-08T00:00:00Z'),
          codCategoria: 80000,
        },
      });

      const res = await fetch(
        `${baseUrl}/analisis/grupos?tipo=gasto&desde=2026-08-01&hasta=2026-08-31`,
        { headers: { Cookie: cookiesA } },
      );
      expect(res.status).toBe(200);

      const data = (await res.json()) as RepartoPorGrupo;
      expect(data.grupos).toHaveLength(8);
      // Total = 210 + 5 + 3 = 218.00
      expect(data.total).toBe('218.00');

      // Resto contiene los grupos que van después de los 6 primeros (es decir, grupos 7 y 8)
      expect(data.resto).not.toBeNull();
      expect(data.resto!.numeroGrupos).toBe(2);
      expect(data.resto!.importe).toBe('8.00'); // 5.00 + 3.00
      // 8 / 218 * 100 = 3.6697 -> 3.67%
      expect(data.resto!.porcentaje).toBe('3.67');

      // Cada grupo tiene porcentaje con formato exacto
      for (const g of data.grupos) {
        expect(g.porcentaje).toMatch(/^\d+\.\d{2}$/);
        expect(g.importe).toMatch(/^\d+\.\d{2}$/);
      }
    });

    it('rechaza si la ventana supera 731 días', async () => {
      const res = await fetch(
        `${baseUrl}/analisis/grupos?tipo=gasto&desde=2024-01-01&hasta=2026-01-10`,
        { headers: { Cookie: cookiesA } },
      );
      expect(res.status).toBe(400);
      const err = (await res.json()) as ErrorRespuesta;
      expect(err.codigo).toBe('VALIDACION');
    });

    it('rechaza si desde es posterior a hasta', async () => {
      const res = await fetch(
        `${baseUrl}/analisis/grupos?tipo=gasto&desde=2026-08-31&hasta=2026-08-01`,
        { headers: { Cookie: cookiesA } },
      );
      expect(res.status).toBe(400);
      const err = (await res.json()) as ErrorRespuesta;
      expect(err.codigo).toBe('VALIDACION');
    });

    it('rechaza sin sesión con 401', async () => {
      const res = await fetch(
        `${baseUrl}/analisis/grupos?tipo=gasto&desde=2026-08-01&hasta=2026-08-31`,
      );
      expect(res.status).toBe(401);
    });
  });

  describe('T283 · Coherencia entre balance y reparto con importes conflictivos (CE-013, Principio III)', () => {
    let idUserC: string;
    let cookiesC: string;

    const credencialesC = {
      email: `analisis_c_${timestamp}@ejemplo.com`,
      password: passwordComun,
      nombre: 'Usuario Analisis C (CE-013)',
      codPais: 'ES',
      codMoneda: 'EUR',
    };

    beforeAll(async () => {
      const resRegC = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credencialesC),
      });
      expect(resRegC.status).toBe(201);
      cookiesC = extraerCookies(resRegC);
      const usuarioC = await prisma.usuario.findFirst({ where: { email: credencialesC.email } });
      idUserC = usuarioC!.idUser;

      // Movimientos con decimales conflictivos para gastos e ingresos
      // Gastos: 0.10, 0.20, 0.07, 0.01, 0.29, 19.99, 0.03, 1.40, 2.80, 0.06, 0.14
      // Ingresos: 0.10, 0.20, 0.30, 0.01, 0.02, 100.07, 50.14, 0.03, 0.03
      const movimientosPrueba = [
        // 2026-01-01 (Día 1)
        { tipo: 'gasto', importe: '0.10', fecha: '2026-01-01', cat: 10000 },
        { tipo: 'ingreso', importe: '0.10', fecha: '2026-01-01', cat: 500000 },
        // 2026-01-02 (Día 2)
        { tipo: 'gasto', importe: '0.20', fecha: '2026-01-02', cat: 20000 },
        { tipo: 'ingreso', importe: '0.20', fecha: '2026-01-02', cat: 510000 },
        // 2026-01-03 (Día 3)
        { tipo: 'gasto', importe: '0.07', fecha: '2026-01-03', cat: 30000 },
        { tipo: 'ingreso', importe: '0.30', fecha: '2026-01-03', cat: 520000 },
        // 2026-01-04 (Día 4)
        { tipo: 'gasto', importe: '0.01', fecha: '2026-01-04', cat: 80000 },
        { tipo: 'ingreso', importe: '0.01', fecha: '2026-01-04', cat: 500000 },
        // 2026-01-05 (Día 5)
        { tipo: 'gasto', importe: '0.29', fecha: '2026-01-05', cat: 60000 },
        { tipo: 'ingreso', importe: '0.02', fecha: '2026-01-05', cat: 500000 },
        // Febrero
        { tipo: 'gasto', importe: '19.99', fecha: '2026-02-10', cat: 10000 },
        { tipo: 'ingreso', importe: '100.07', fecha: '2026-02-10', cat: 500000 },
        { tipo: 'gasto', importe: '0.03', fecha: '2026-02-15', cat: 20000 },
        { tipo: 'ingreso', importe: '50.14', fecha: '2026-02-15', cat: 500000 },
        // Marzo
        { tipo: 'gasto', importe: '1.40', fecha: '2026-03-01', cat: 10000 },
        { tipo: 'ingreso', importe: '0.03', fecha: '2026-03-01', cat: 500000 },
        { tipo: 'gasto', importe: '2.80', fecha: '2026-03-02', cat: 20000 },
        { tipo: 'ingreso', importe: '0.03', fecha: '2026-03-02', cat: 500000 },
        // Abril
        { tipo: 'gasto', importe: '0.06', fecha: '2026-04-05', cat: 30000 },
        // Mayo
        { tipo: 'gasto', importe: '0.14', fecha: '2026-05-20', cat: 80000 },
      ];

      for (const m of movimientosPrueba) {
        await prisma.movimiento.create({
          data: {
            idUser: idUserC,
            tipoMovimiento: m.tipo,
            dscMovimiento: `Mov ${m.tipo} ${m.importe}`,
            valueMovimiento: m.importe,
            codMoneda: 'EUR',
            fechaMovimiento: new Date(`${m.fecha}T00:00:00Z`),
            codCategoria: m.cat,
          },
        });
      }
    });

    afterAll(async () => {
      if (idUserC) {
        await prisma.movimiento.deleteMany({ where: { idUser: idUserC } });
        await prisma.usuario.delete({ where: { idUser: idUserC } }).catch(() => {});
      }
    });

    const temporalidades: Array<{
      temporalidad: 'trimestre' | 'mes' | 'dia';
      desde: string;
      hasta: string;
    }> = [
      { temporalidad: 'dia', desde: '2026-01-01', hasta: '2026-01-05' },
      { temporalidad: 'mes', desde: '2026-01-01', hasta: '2026-03-31' },
      { temporalidad: 'trimestre', desde: '2026-01-01', hasta: '2026-06-30' },
    ];

    const tipos: TipoMovimiento[] = ['gasto', 'ingreso'];

    for (const { temporalidad, desde, hasta } of temporalidades) {
      for (const tipo of tipos) {
        it(`coincide al céntimo el total de ${tipo} con la suma de barras del balance en ${temporalidad}`, async () => {
          const resBalance = await fetch(
            `${baseUrl}/analisis/balance?desde=${desde}&hasta=${hasta}&agrupar=${temporalidad}`,
            { headers: { Cookie: cookiesC } },
          );
          expect(resBalance.status).toBe(200);
          const dataBalance = (await resBalance.json()) as BalancePorPeriodo;

          const resReparto = await fetch(
            `${baseUrl}/analisis/grupos?tipo=${tipo}&desde=${desde}&hasta=${hasta}`,
            { headers: { Cookie: cookiesC } },
          );
          expect(resReparto.status).toBe(200);
          const dataReparto = (await resReparto.json()) as RepartoPorGrupo;

          // Suma acumulada en Prisma.Decimal sobre los periodos del balance (nunca number)
          const sumaBalanceDecimal = dataBalance.periodos.reduce(
            (acum, p) => acum.add(new Prisma.Decimal(tipo === 'gasto' ? p.gastos : p.ingresos)),
            new Prisma.Decimal('0.00'),
          );

          const totalRepartoDecimal = new Prisma.Decimal(dataReparto.total);

          // Principio III: exactitud al céntimo comparando Decimal y cadena, nunca number
          expect(totalRepartoDecimal.equals(sumaBalanceDecimal)).toBe(true);
          expect(dataReparto.total).toBe(sumaBalanceDecimal.toFixed(2));
        });
      }
    }
  });
});
