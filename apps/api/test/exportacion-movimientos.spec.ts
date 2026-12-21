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
import type { ListaMovimientos } from '@gastos/shared';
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

describe('T317 · Exportación de la lista de movimientos (RF-226 a RF-228, RF-230, RF-232, CE-017)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;

  const timestamp = Date.now();
  const credenciales = {
    email: `export_lista_${timestamp}@ejemplo.com`,
    password: 'ClaveSegura123!',
    nombre: 'Usuario Export Lista',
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

    // Movimientos en los 3 niveles de categoría y de ambos tipos, más una descripción con '='
    const movimientosPrueba = [
      {
        tipo: 'gasto',
        dsc: '=SUMA(A1:A10) Compra café',
        imp: '12.35',
        fecha: '2026-06-01',
        cat: 10000, // Nivel 1 (Hogar) -> Categoría y Subcategoría vacías
      },
      {
        tipo: 'gasto',
        dsc: 'Recibo agua',
        imp: '45.60',
        fecha: '2026-06-05',
        cat: 10100, // Nivel 2 (Hogar > ...) -> Subcategoría vacía
      },
      {
        tipo: 'gasto',
        dsc: 'Factura luz',
        imp: '80.05',
        fecha: '2026-06-10',
        cat: 10101, // Nivel 3 -> 3 niveles rellenos
      },
      {
        tipo: 'ingreso',
        dsc: 'Nómina junio',
        imp: '1500.00',
        fecha: '2026-06-15',
        cat: 500000, // Nivel 1 (Trabajo)
      },
      {
        tipo: 'gasto',
        dsc: 'Compra supermercado',
        imp: '62.00',
        fecha: '2026-06-20',
        cat: 20000, // Nivel 1 (Alimentación)
      },
      // En mayo para probar búsqueda sin acentos + filtro por grupo con subcategorías sin alterar los totales de junio
      {
        tipo: 'gasto',
        dsc: 'Revisión calefacción',
        imp: '25.00',
        fecha: '2026-05-05',
        cat: 10101, // Subcategoría del grupo 10000, con tilde
      },
      {
        tipo: 'gasto',
        dsc: 'Calefaccion gas',
        imp: '35.00',
        fecha: '2026-05-10',
        cat: 10100, // Categoría del grupo 10000, sin tilde
      },
      {
        tipo: 'gasto',
        dsc: 'Mantenimiento calefacción',
        imp: '15.00',
        fecha: '2026-05-15',
        cat: 10000, // Grupo 10000, con tilde
      },
      {
        tipo: 'gasto',
        dsc: 'Calefacción coche',
        imp: '10.00',
        fecha: '2026-05-20',
        cat: 20000, // Otro grupo, debe quedar excluido por categoria_n1=10000
      },
    ];

    for (const m of movimientosPrueba) {
      await prisma.movimiento.create({
        data: {
          idUser,
          tipoMovimiento: m.tipo,
          dscMovimiento: m.dsc,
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

  it('rechaza con 400 si faltan desde o hasta, o si desde es posterior a hasta, o si lleva cursor/limite', async () => {
    const resSinFechas = await fetch(`${baseUrl}/movimientos/exportacion`, {
      headers: { Cookie: cookies },
    });
    expect(resSinFechas.status).toBe(400);

    const resOrden = await fetch(
      `${baseUrl}/movimientos/exportacion?desde=2026-06-30&hasta=2026-06-01`,
      { headers: { Cookie: cookies } },
    );
    expect(resOrden.status).toBe(400);

    const resConLimite = await fetch(
      `${baseUrl}/movimientos/exportacion?desde=2026-06-01&hasta=2026-06-30&limite=10`,
      { headers: { Cookie: cookies } },
    );
    expect(resConLimite.status).toBe(400);
  });

  it('devuelve 204 sin cuerpo cuando no hay movimientos en el periodo', async () => {
    const res = await fetch(
      `${baseUrl}/movimientos/exportacion?desde=2020-01-01&hasta=2020-01-31`,
      { headers: { Cookie: cookies } },
    );
    expect(res.status).toBe(204);
    const cuerpo = await res.arrayBuffer();
    expect(cuerpo.byteLength).toBe(0);
  });

  it('exporta la hoja Movimientos con las 8 columnas, cabeceras HTTP, niveles vacíos, = como texto y CE-017', async () => {
    const res = await fetch(
      `${baseUrl}/movimientos/exportacion?desde=2026-06-01&hasta=2026-06-30`,
      { headers: { Cookie: cookies } },
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('content-disposition')).toBe(
      'attachment; filename="movimientos_2026-06-01_2026-06-30.xlsx"',
    );
    expect(res.headers.get('cache-control')).toBe('private, no-store');

    const buffer = Buffer.from(await res.arrayBuffer());
    const hoja = leerXlsx(buffer);
    expect(hoja.nombreHoja).toBe('Movimientos');
    expect(hoja.filas).toHaveLength(6); // 1 cabecera + 5 movimientos

    // Cabeceras exactas
    expect(hoja.filas[0].map((c) => c.valor)).toEqual([
      'Fecha',
      'Tipo',
      'Descripción',
      'Grupo',
      'Categoría',
      'Subcategoría',
      'Importe',
      'Moneda',
    ]);

    // Mismo orden que GET /movimientos
    const resLista = await fetch(
      `${baseUrl}/movimientos?desde=2026-06-01&hasta=2026-06-30&limite=100`,
      { headers: { Cookie: cookies } },
    );
    expect(resLista.status).toBe(200);
    const lista = (await resLista.json()) as ListaMovimientos;
    expect(lista.datos).toHaveLength(5);

    const filasDatos = hoja.filas.slice(1);
    expect(filasDatos.map((f) => f[2].valor)).toEqual(
      lista.datos.map((m) => m.dscMovimiento),
    );

    // Niveles sin usar vacíos (fila del movimiento en nivel 1 y en nivel 2)
    const filaNivel1 = filasDatos.find((f) => f[2].valor.startsWith('=SUMA'));
    expect(filaNivel1).toBeDefined();
    expect(filaNivel1![1].valor).toBe('Gasto');
    expect(filaNivel1![2].esTexto).toBe(true);
    expect(filaNivel1![2].tieneFormula).toBe(false);
    expect(filaNivel1![2].valor).toBe('=SUMA(A1:A10) Compra café');
    expect(filaNivel1![4].valor).toBe(''); // Categoría vacía
    expect(filaNivel1![5].valor).toBe(''); // Subcategoría vacía
    expect(filaNivel1![6].valor).toBe('-12.35');
    expect(filaNivel1![7].valor).toBe('EUR');

    const filaNivel2 = filasDatos.find((f) => f[2].valor === 'Recibo agua');
    expect(filaNivel2).toBeDefined();
    expect(filaNivel2![4].valor).not.toBe('');
    expect(filaNivel2![5].valor).toBe(''); // Subcategoría vacía

    const filaNivel3 = filasDatos.find((f) => f[2].valor === 'Factura luz');
    expect(filaNivel3).toBeDefined();
    expect(filaNivel3![4].valor).not.toBe('');
    expect(filaNivel3![5].valor).not.toBe('');

    const filaIngreso = filasDatos.find((f) => f[2].valor === 'Nómina junio');
    expect(filaIngreso).toBeDefined();
    expect(filaIngreso![1].valor).toBe('Ingreso');
    expect(filaIngreso![6].valor).toBe('1500');

    // CE-017: cada importe coincide al céntimo con la base y la columna suma el balance
    let sumaExcel = new Prisma.Decimal('0.00');
    for (let i = 0; i < filasDatos.length; i += 1) {
      const mov = lista.datos[i];
      const esperado =
        mov.tipoMovimiento === 'gasto'
          ? new Prisma.Decimal(mov.valueMovimiento).negated()
          : new Prisma.Decimal(mov.valueMovimiento);
      const leido = new Prisma.Decimal(filasDatos[i][6].valor);
      expect(leido.equals(esperado)).toBe(true);
      sumaExcel = sumaExcel.add(leido);
    }

    // Balance esperado: 1500.00 - (12.35 + 45.60 + 80.05 + 62.00) = 1500.00 - 200.00 = 1300.00
    expect(sumaExcel.toFixed(2)).toBe('1300.00');
  });

  it('con búsqueda y filtros activos exporta exactamente los mismos movimientos y en el orden de la lista', async () => {
    const query = 'tipo=gasto&busqueda=calefaccion&categoria_n1=10000';
    const [resLista, resExport] = await Promise.all([
      fetch(`${baseUrl}/movimientos?${query}&desde=2026-05-01&hasta=2026-06-30`, {
        headers: { Cookie: cookies },
      }),
      fetch(`${baseUrl}/movimientos/exportacion?${query}&desde=2026-05-01&hasta=2026-06-30`, {
        headers: { Cookie: cookies },
      }),
    ]);

    expect(resLista.status).toBe(200);
    expect(resExport.status).toBe(200);

    const lista = (await resLista.json()) as ListaMovimientos;
    const hoja = leerXlsx(Buffer.from(await resExport.arrayBuffer()));

    expect(lista.datos.length).toBe(3);
    expect(hoja.filas.slice(1)).toHaveLength(lista.datos.length);
    expect(hoja.filas.slice(1).map((f) => f[2].valor)).toEqual(
      lista.datos.map((m) => m.dscMovimiento),
    );
  });
});
