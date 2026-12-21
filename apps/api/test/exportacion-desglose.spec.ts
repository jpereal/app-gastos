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

import { Prisma } from '@prisma/client';
import type { DesglosePorCategoria } from '@gastos/shared';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { ErrorFilter } from '../src/common/error.filter';
import { DecimalInterceptor } from '../src/common/decimal.interceptor';
import { crearValidationPipe } from '../src/common/validation.pipe';
import { leerXlsx } from './utilidades/leer-xlsx';

function extraerCookies(res: Response): string {
  const cabecerasSetCookie = res.headers.getSetCookie();
  return cabecerasSetCookie.map((c) => c.split(';')[0]).join('; ');
}

describe('T318 · Exportación del desglose (RF-229, RF-230, RF-232, CE-017)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;

  const timestamp = Date.now();
  const credenciales = {
    email: `export_desglose_${timestamp}@ejemplo.com`,
    password: 'ClaveSegura123!',
    nombre: 'Usuario Export Desglose',
    codPais: 'ES',
    codMoneda: 'EUR',
  };

  let idUser: string;
  let cookies: string;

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

    const resReg = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credenciales),
    });
    expect(resReg.status).toBe(201);
    const usuario = await prisma.usuario.findFirst({ where: { email: credenciales.email } });
    idUser = usuario!.idUser;
    await prisma.usuario.update({
      where: { idUser },
      data: { correoVerificadoEn: new Date() },
    });
    const resLogin = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: credenciales.email, password: credenciales.password }),
    });
    expect(resLogin.status).toBe(200);
    cookies = extraerCookies(resLogin);

    // 1) Hogar (10000): 10.00 en N1 directo + 20.00 en N2 (10100) directo + 30.00 en N3 (10101)
    //    -> 3 puntos con movimientos clasificados directamente
    // 2) Alimentación (20000): 40.00 todo directo en N1 -> 1 punto
    // 3) Trabajo (500000): 250.50 ingreso directo en N1 -> 1 punto
    const movs = [
      { tipo: 'gasto', imp: '10.00', fecha: '2026-07-01', cat: 10000 },
      { tipo: 'gasto', imp: '20.00', fecha: '2026-07-02', cat: 10100 },
      { tipo: 'gasto', imp: '30.00', fecha: '2026-07-03', cat: 10101 },
      { tipo: 'gasto', imp: '40.00', fecha: '2026-07-04', cat: 20000 },
      { tipo: 'ingreso', imp: '250.50', fecha: '2026-07-05', cat: 500000 },
    ];

    for (const m of movs) {
      await prisma.movimiento.create({
        data: {
          idUser,
          tipoMovimiento: m.tipo,
          dscMovimiento: `Mov ${m.cat}`,
          valueMovimiento: m.imp,
          codMoneda: 'EUR',
          fechaMovimiento: new Date(`${m.fecha}T00:00:00Z`),
          codCategoria: m.cat,
        },
      });
    }
  });

  afterAll(async () => {
    if (idUser) {
      await prisma.movimiento.deleteMany({ where: { idUser } });
      await prisma.usuario.delete({ where: { idUser } }).catch(() => {});
    }
    await app.close();
  });

  it('devuelve 204 sin cuerpo cuando no hay datos en el periodo', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/desglose/exportacion?tipo=gasto&desde=2020-01-01&hasta=2020-01-31`,
      { headers: { Cookie: cookies } },
    );
    expect(res.status).toBe(204);
    const cuerpo = await res.arrayBuffer();
    expect(cuerpo.byteLength).toBe(0);
  });

  it('rechaza con 400 si desde es posterior a hasta o supera 731 días', async () => {
    const resOrden = await fetch(
      `${baseUrl}/analisis/desglose/exportacion?tipo=gasto&desde=2026-07-31&hasta=2026-07-01`,
      { headers: { Cookie: cookies } },
    );
    expect(resOrden.status).toBe(400);

    const resDias = await fetch(
      `${baseUrl}/analisis/desglose/exportacion?tipo=gasto&desde=2024-01-01&hasta=2026-01-02`,
      { headers: { Cookie: cookies } },
    );
    expect(resDias.status).toBe(400);
  });

  it('exporta gastos en hoja Detalle con una fila por punto directo, sin subtotales, celdas vacías y CE-017', async () => {
    const [resDesglose, resExport] = await Promise.all([
      fetch(`${baseUrl}/analisis/desglose?tipo=gasto&desde=2026-07-01&hasta=2026-07-31`, {
        headers: { Cookie: cookies },
      }),
      fetch(
        `${baseUrl}/analisis/desglose/exportacion?tipo=gasto&desde=2026-07-01&hasta=2026-07-31`,
        { headers: { Cookie: cookies } },
      ),
    ]);

    expect(resDesglose.status).toBe(200);
    expect(resExport.status).toBe(200);
    expect(resExport.headers.get('content-disposition')).toBe(
      'attachment; filename="detalle-gastos_2026-07-01_2026-07-31.xlsx"',
    );
    expect(resExport.headers.get('cache-control')).toBe('private, no-store');

    const desglose = (await resDesglose.json()) as DesglosePorCategoria;
    const hoja = leerXlsx(Buffer.from(await resExport.arrayBuffer()));

    expect(hoja.nombreHoja).toBe('Detalle');
    expect(hoja.filas).toHaveLength(5); // 1 cabecera + 4 puntos directos

    expect(hoja.filas[0].map((c) => c.valor)).toEqual([
      'Grupo',
      'Categoría',
      'Subcategoría',
      'Importe',
      'Porcentaje',
    ]);

    const filasDatos = hoja.filas.slice(1);

    // Recorre el árbol de /analisis/desglose en el mismo orden que el fichero:
    // hijos primero y después el punto directo de cada nivel
    const esperadas: Array<{
      grupo: string;
      categoria: string;
      subcategoria: string;
      importe: string;
      porcentaje: string;
    }> = [];
    for (const g of desglose.grupos) {
      if (g.hijos.length === 0) {
        esperadas.push({
          grupo: g.dscCategoria,
          categoria: '',
          subcategoria: '',
          importe: g.importe,
          porcentaje: g.porcentaje,
        });
        continue;
      }
      for (const c of g.hijos) {
        if (c.hijos.length === 0) {
          esperadas.push({
            grupo: g.dscCategoria,
            categoria: c.dscCategoria,
            subcategoria: '',
            importe: c.importe,
            porcentaje: c.porcentaje,
          });
          continue;
        }
        for (const s of c.hijos) {
          esperadas.push({
            grupo: g.dscCategoria,
            categoria: c.dscCategoria,
            subcategoria: s.dscCategoria,
            importe: s.importe,
            porcentaje: s.porcentaje,
          });
        }
        if (c.directo) {
          esperadas.push({
            grupo: g.dscCategoria,
            categoria: c.dscCategoria,
            subcategoria: '',
            importe: c.directo.importe,
            porcentaje: c.directo.porcentaje,
          });
        }
      }
      if (g.directo) {
        esperadas.push({
          grupo: g.dscCategoria,
          categoria: '',
          subcategoria: '',
          importe: g.directo.importe,
          porcentaje: g.directo.porcentaje,
        });
      }
    }

    expect(filasDatos).toHaveLength(esperadas.length);
    for (let i = 0; i < esperadas.length; i += 1) {
      expect(filasDatos[i][0].valor).toBe(esperadas[i].grupo);
      expect(filasDatos[i][1].valor).toBe(esperadas[i].categoria);
      expect(filasDatos[i][2].valor).toBe(esperadas[i].subcategoria);
      expect(
        new Prisma.Decimal(filasDatos[i][3].valor).equals(
          new Prisma.Decimal(esperadas[i].importe),
        ),
      ).toBe(true);
      expect(
        new Prisma.Decimal(filasDatos[i][4].valor).equals(
          new Prisma.Decimal(esperadas[i].porcentaje),
        ),
      ).toBe(true);
    }

    // CE-017: la columna de importes suma el total de /analisis/desglose al céntimo
    const sumaImportes = filasDatos.reduce(
      (acum, f) => acum.add(new Prisma.Decimal(f[3].valor)),
      new Prisma.Decimal('0.00'),
    );
    expect(sumaImportes.equals(new Prisma.Decimal(desglose.total))).toBe(true);
    expect(sumaImportes.toFixed(2)).toBe('100.00');
  });

  it('exporta ingresos con el nombre de fichero detalle-ingresos_...', async () => {
    const res = await fetch(
      `${baseUrl}/analisis/desglose/exportacion?tipo=ingreso&desde=2026-07-01&hasta=2026-07-31`,
      { headers: { Cookie: cookies } },
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('content-disposition')).toBe(
      'attachment; filename="detalle-ingresos_2026-07-01_2026-07-31.xlsx"',
    );

    const hoja = leerXlsx(Buffer.from(await res.arrayBuffer()));
    expect(hoja.filas).toHaveLength(2);
    expect(new Prisma.Decimal(hoja.filas[1][3].valor).toFixed(2)).toBe('250.50');
    expect(new Prisma.Decimal(hoja.filas[1][4].valor).toFixed(2)).toBe('100.00');
  });
});
