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
import type {
  UsuarioPerfil,
  Movimiento,
  ListaMovimientos,
  Resumen,
  CategoriaPropia,
} from '@gastos/shared';

/**
 * T187 · Escenarios de aceptación automatizados (CE-008, spec.md §3)
 *
 * Cubre los escenarios de las historias prioritarias P1 y P2:
 *   - HU-1 (P1): Tener una cuenta propia y privada
 *   - HU-2 (P1): Registrar gastos e ingresos y saber cómo voy
 *   - HU-3 (P2): Consultar y corregir un movimiento concreto
 *   - HU-4 (P2): Encontrar un movimiento entre muchos
 *   - HU-6 (P2): Organizar mis movimientos con categorías propias
 */

function extraerCookies(res: Response): string {
  const cabecerasSetCookie = res.headers.getSetCookie();
  return cabecerasSetCookie.map((c) => c.split(';')[0]).join('; ');
}

describe('T187 · Escenarios de aceptación automatizados (CE-008)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;

  const ts = Date.now();
  const pass = 'ClaveAceptacion123!';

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
  }, 30000);

  afterAll(async () => {
    try {
      if (prisma) {
        await prisma.usuario.deleteMany({
          where: { email: { contains: `aceptacion_` } },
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

  // ─── HU-1 · Cuenta propia y privada (P1) ────────────────────────────────────

  describe('HU-1: Cuenta propia y privada (P1)', () => {
    it('Escenario 1: Alta con correo no registrado crea cuenta y da acceso directo', async () => {
      const email = `aceptacion_hu1_1_${ts}@ejemplo.com`;
      const res = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password: pass,
          nombre: 'Persona HU1',
          codPais: 'ES',
          codMoneda: 'EUR',
        }),
      });
      expect(res.status).toBe(201);
      const cookies = extraerCookies(res);
      expect(cookies).toContain('access_token=');

      const resMe = await fetch(`${baseUrl}/auth/me`, { headers: { Cookie: cookies } });
      expect(resMe.status).toBe(200);
      const perfil = (await resMe.json()) as UsuarioPerfil;
      expect(perfil.email).toBe(email);
    });

    it('Escenario 2: Correo ya registrado no crea una segunda cuenta', async () => {
      const email = `aceptacion_hu1_2_${ts}@ejemplo.com`;
      const datos = { email, password: pass, nombre: 'Duplicado', codPais: 'ES', codMoneda: 'EUR' };
      const res1 = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos),
      });
      expect(res1.status).toBe(201);

      const res2 = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos),
      });
      expect(res2.status).toBe(409);
      const err = (await res2.json()) as { codigo: string };
      expect(err.codigo).toBe('EMAIL_YA_REGISTRADO');
    });

    it('Escenario 3: Acceso con credenciales correctas', async () => {
      const email = `aceptacion_hu1_3_${ts}@ejemplo.com`;
      await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass, nombre: 'Login OK', codPais: 'ES', codMoneda: 'EUR' }),
      });

      const resLogin = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass }),
      });
      expect(resLogin.status).toBe(200);
      const cookies = extraerCookies(resLogin);

      const resMe = await fetch(`${baseUrl}/auth/me`, { headers: { Cookie: cookies } });
      expect(resMe.status).toBe(200);
    });

    it('Escenario 4: Credenciales incorrectas no revelan si el fallo es correo o contraseña', async () => {
      const email = `aceptacion_hu1_4_${ts}@ejemplo.com`;
      await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass, nombre: 'Login Err', codPais: 'ES', codMoneda: 'EUR' }),
      });

      const resPassErr = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: 'MalaPassword999!' }),
      });
      expect(resPassErr.status).toBe(401);
      const errPass = (await resPassErr.json()) as { codigo: string };

      const resEmailErr = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'inexistente@ejemplo.com', password: pass }),
      });
      expect(resEmailErr.status).toBe(401);
      const errEmail = (await resEmailErr.json()) as { codigo: string };

      expect(errPass.codigo).toBe(errEmail.codigo);
    });

    it('Escenario 6: Cierre de sesión y revocación del acceso', async () => {
      const email = `aceptacion_hu1_6_${ts}@ejemplo.com`;
      const resReg = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass, nombre: 'Logout User', codPais: 'ES', codMoneda: 'EUR' }),
      });
      const cookies = extraerCookies(resReg);

      const resLogout = await fetch(`${baseUrl}/auth/logout`, {
        method: 'POST',
        headers: { Cookie: cookies },
      });
      expect(resLogout.status).toBe(204);

      // El logout devuelve Set-Cookie con Max-Age=0 que borra la sesión
      const cookiesBorradas = extraerCookies(resLogout);
      const resMe = await fetch(`${baseUrl}/auth/me`, { headers: { Cookie: cookiesBorradas } });
      expect(resMe.status).toBe(401);

      // Y presentar el token de refresco revocado para refrescar falla con 401
      const resRefresh = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { Cookie: cookies },
      });
      expect(resRefresh.status).toBe(401);
    });
  });

  // ─── HU-2 · Registrar gastos e ingresos y saber cómo voy (P1) ───────────────

  describe('HU-2: Registrar gastos e ingresos y balance (P1)', () => {
    let cookiesHU2: string;

    beforeAll(async () => {
      const email = `aceptacion_hu2_${ts}@ejemplo.com`;
      const resReg = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass, nombre: 'HU2 User', codPais: 'ES', codMoneda: 'EUR' }),
      });
      cookiesHU2 = extraerCookies(resReg);
    });

    it('Escenario 1: Cuenta nueva sin movimientos tiene indicadores en cero y lista vacía', async () => {
      const resLista = await fetch(`${baseUrl}/movimientos`, { headers: { Cookie: cookiesHU2 } });
      expect(resLista.status).toBe(200);
      const lista = (await resLista.json()) as ListaMovimientos;
      expect(lista.datos.length).toBe(0);

      const resResumen = await fetch(
        `${baseUrl}/movimientos/resumen?desde=2026-01-01&hasta=2026-12-31&agrupar=total`,
        { headers: { Cookie: cookiesHU2 } },
      );
      expect(resResumen.status).toBe(200);
      const resumen = (await resResumen.json()) as Resumen;
      expect(resumen.periodos[0].ingresos).toBe('0.00');
      expect(resumen.periodos[0].gastos).toBe('0.00');
      expect(resumen.periodos[0].balance).toBe('0.00');
    });

    it('Escenario 2: Alta de gasto queda registrado con su categoría', async () => {
      const res = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesHU2 },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Cena restaurante',
          valueMovimiento: '45.00',
          fechaMovimiento: '2026-10-15',
          codCategoria: 10000,
        }),
      });
      expect(res.status).toBe(201);
      const m = (await res.json()) as Movimiento;
      expect(m.tipoMovimiento).toBe('gasto');
      expect(m.valueMovimiento).toBe('45.00');
      expect(m.codPublico).toBeDefined();
    });

    it('Escenario 3: Alta de ingreso solo permite categorías de ingreso', async () => {
      // Intento de ingreso con categoría de gasto (10000)
      const resMala = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesHU2 },
        body: JSON.stringify({
          tipoMovimiento: 'ingreso',
          dscMovimiento: 'Ingreso invalido',
          valueMovimiento: '100.00',
          fechaMovimiento: '2026-10-15',
          codCategoria: 10000,
        }),
      });
      expect(resMala.status).toBe(400);

      // Ingreso con categoría de ingreso válida (500000)
      const resBuena = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesHU2 },
        body: JSON.stringify({
          tipoMovimiento: 'ingreso',
          dscMovimiento: 'Nómina',
          valueMovimiento: '2000.00',
          fechaMovimiento: '2026-10-01',
          codCategoria: 500000,
        }),
      });
      expect(resBuena.status).toBe(201);
      const m = (await resBuena.json()) as Movimiento;
      expect(m.tipoMovimiento).toBe('ingreso');
    });

    it('Escenario 4: Indicadores reflejan los importes registrados', async () => {
      const resResumen = await fetch(
        `${baseUrl}/movimientos/resumen?desde=2026-10-01&hasta=2026-10-31&agrupar=total`,
        { headers: { Cookie: cookiesHU2 } },
      );
      expect(resResumen.status).toBe(200);
      const resumen = (await resResumen.json()) as Resumen;
      expect(resumen.periodos[0].ingresos).toBe('2000.00');
      expect(resumen.periodos[0].gastos).toBe('45.00');
      expect(resumen.periodos[0].balance).toBe('1955.00');
    });

    it('Escenario 5: Balance con signo negativo si los gastos superan los ingresos', async () => {
      // Añadir gasto de 3000.00
      await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesHU2 },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto grande',
          valueMovimiento: '3000.00',
          fechaMovimiento: '2026-10-20',
          codCategoria: 10000,
        }),
      });

      const resResumen = await fetch(
        `${baseUrl}/movimientos/resumen?desde=2026-10-01&hasta=2026-10-31&agrupar=total`,
        { headers: { Cookie: cookiesHU2 } },
      );
      const resumen = (await resResumen.json()) as Resumen;
      // Ingresos: 2000.00, Gastos: 3045.00 → Balance: -1045.00
      expect(resumen.periodos[0].balance).toBe('-1045.00');
    });

    it('Escenario 6: Rechazo de movimiento con importe cero o negativo', async () => {
      const resCero = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesHU2 },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Importe cero',
          valueMovimiento: '0.00',
          fechaMovimiento: '2026-10-15',
          codCategoria: 10000,
        }),
      });
      expect(resCero.status).toBe(400);

      const resNeg = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesHU2 },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Importe negativo',
          valueMovimiento: '-10.00',
          fechaMovimiento: '2026-10-15',
          codCategoria: 10000,
        }),
      });
      expect(resNeg.status).toBe(400);
    });

    it('Escenario 7: Movimiento de otro año no aparece en los indicadores del año actual', async () => {
      await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesHU2 },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto del año pasado',
          valueMovimiento: '800.00',
          fechaMovimiento: '2025-05-10',
          codCategoria: 10000,
        }),
      });

      const resResumen2026 = await fetch(
        `${baseUrl}/movimientos/resumen?desde=2026-01-01&hasta=2026-12-31&agrupar=total`,
        { headers: { Cookie: cookiesHU2 } },
      );
      const r2026 = (await resResumen2026.json()) as Resumen;
      // Gastos del 2026 siguen siendo 3045.00 (sin los 800 de 2025)
      expect(r2026.periodos[0].gastos).toBe('3045.00');
    });
  });

  // ─── HU-3 · Consultar y corregir un movimiento concreto (P2) ───────────────

  describe('HU-3: Consultar y corregir un movimiento (P2)', () => {
    let cookiesHU3: string;
    let codPublicoMov: string;

    beforeAll(async () => {
      const email = `aceptacion_hu3_${ts}@ejemplo.com`;
      const resReg = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass, nombre: 'HU3 User', codPais: 'ES', codMoneda: 'EUR' }),
      });
      cookiesHU3 = extraerCookies(resReg);

      const resM = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesHU3 },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Movimiento para corregir',
          valueMovimiento: '50.00',
          fechaMovimiento: '2026-10-15',
          codCategoria: 10000,
        }),
      });
      const m = (await resM.json()) as Movimiento;
      codPublicoMov = m.codPublico;
    });

    it('Escenario 1 y 7: Consulta devuelve detalle y URL con UUID opaco (sin id secuencial)', async () => {
      const res = await fetch(`${baseUrl}/movimientos/${codPublicoMov}`, {
        headers: { Cookie: cookiesHU3 },
      });
      expect(res.status).toBe(200);
      const m = (await res.json()) as Movimiento;
      expect(m.codPublico).toBe(codPublicoMov);
      expect(m.codPublico).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
      expect(m).not.toHaveProperty('idMovimiento');
      expect(m).not.toHaveProperty('id_movimiento');
    });

    it('Escenario 2: Edición de descripción e importe actualiza los datos y los indicadores', async () => {
      const resEdit = await fetch(`${baseUrl}/movimientos/${codPublicoMov}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesHU3 },
        body: JSON.stringify({
          dscMovimiento: 'Movimiento corregido',
          valueMovimiento: '65.00',
        }),
      });
      expect(resEdit.status).toBe(200);
      const editado = (await resEdit.json()) as Movimiento;
      expect(editado.dscMovimiento).toBe('Movimiento corregido');
      expect(editado.valueMovimiento).toBe('65.00');

      const resResumen = await fetch(
        `${baseUrl}/movimientos/resumen?desde=2026-10-01&hasta=2026-10-31&agrupar=total`,
        { headers: { Cookie: cookiesHU3 } },
      );
      const r = (await resResumen.json()) as Resumen;
      expect(r.periodos[0].gastos).toBe('65.00');
    });

    it('Escenario 3: Cambio de tipo exige elegir categoría del nuevo árbol', async () => {
      // Cambiar tipo de gasto a ingreso sin codCategoria devuelve 400
      const resSinCat = await fetch(`${baseUrl}/movimientos/${codPublicoMov}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesHU3 },
        body: JSON.stringify({
          tipoMovimiento: 'ingreso',
        }),
      });
      expect(resSinCat.status).toBe(400);

      // Cambiar tipo con categoría de ingreso válida tiene éxito
      const resConCat = await fetch(`${baseUrl}/movimientos/${codPublicoMov}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesHU3 },
        body: JSON.stringify({
          tipoMovimiento: 'ingreso',
          codCategoria: 500000,
        }),
      });
      expect(resConCat.status).toBe(200);
      const m = (await resConCat.json()) as Movimiento;
      expect(m.tipoMovimiento).toBe('ingreso');
    });

    it('Escenario 4: Guardar sin modificaciones no cambia la fila en base de datos', async () => {
      const resAntes = await fetch(`${baseUrl}/movimientos/${codPublicoMov}`, {
        headers: { Cookie: cookiesHU3 },
      });
      const antes = (await resAntes.json()) as Movimiento;

      const resSinCambios = await fetch(`${baseUrl}/movimientos/${codPublicoMov}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesHU3 },
        body: JSON.stringify({}),
      });
      expect(resSinCambios.status).toBe(200);
      const despues = (await resSinCambios.json()) as Movimiento;

      expect(despues.dscMovimiento).toBe(antes.dscMovimiento);
      expect(despues.valueMovimiento).toBe(antes.valueMovimiento);
    });

    it('Escenario 6: Eliminación hace desaparecer el movimiento y actualiza indicadores', async () => {
      const resDel = await fetch(`${baseUrl}/movimientos/${codPublicoMov}`, {
        method: 'DELETE',
        headers: { Cookie: cookiesHU3 },
      });
      expect(resDel.status).toBe(204);

      const resGet = await fetch(`${baseUrl}/movimientos/${codPublicoMov}`, {
        headers: { Cookie: cookiesHU3 },
      });
      expect(resGet.status).toBe(404);

      const resResumen = await fetch(
        `${baseUrl}/movimientos/resumen?desde=2026-10-01&hasta=2026-10-31&agrupar=total`,
        { headers: { Cookie: cookiesHU3 } },
      );
      const r = (await resResumen.json()) as Resumen;
      expect(r.periodos[0].ingresos).toBe('0.00');
    });
  });

  // ─── HU-4 · Encontrar un movimiento entre muchos (P2) ─────────────────────────

  describe('HU-4: Encontrar un movimiento entre muchos (P2)', () => {
    let cookiesHU4: string;

    beforeAll(async () => {
      const email = `aceptacion_hu4_${ts}@ejemplo.com`;
      const resReg = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass, nombre: 'HU4 User', codPais: 'ES', codMoneda: 'EUR' }),
      });
      cookiesHU4 = extraerCookies(resReg);

      // Crear varios movimientos
      for (const [dsc, val, tipo, fecha] of [
        ['Factura Electricidad Iberdrola', '85.20', 'gasto', '2026-10-10'],
        ['Compra en Frutería del Barrio', '18.50', 'gasto', '2026-10-11'],
        ['Ingreso por Clases Particulares', '150.00', 'ingreso', '2026-10-12'],
        ['Factura Internet Fibra', '42.00', 'gasto', '2026-10-12'],
      ] as Array<[string, string, string, string]>) {
        await fetch(`${baseUrl}/movimientos`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: cookiesHU4 },
          body: JSON.stringify({
            tipoMovimiento: tipo,
            dscMovimiento: dsc,
            valueMovimiento: val,
            fechaMovimiento: fecha,
            codCategoria: tipo === 'gasto' ? 10000 : 500000,
          }),
        });
      }
    });

    it('Escenario 1 y 2: Lista paginada devuelve resultados ordenados con su fecha', async () => {
      const res = await fetch(`${baseUrl}/movimientos?limite=2`, {
        headers: { Cookie: cookiesHU4 },
      });
      expect(res.status).toBe(200);
      const lista = (await res.json()) as ListaMovimientos;
      expect(lista.datos.length).toBe(2);
      expect(lista.siguienteCursor).toBeDefined();
    });

    it('Escenario 3: Búsqueda por texto devuelve coincidencias sobre toda la base', async () => {
      const res = await fetch(`${baseUrl}/movimientos?busqueda=factura`, {
        headers: { Cookie: cookiesHU4 },
      });
      expect(res.status).toBe(200);
      const lista = (await res.json()) as ListaMovimientos;
      expect(lista.datos.length).toBe(2);
      expect(lista.datos.every((m) => m.dscMovimiento.toLowerCase().includes('factura'))).toBe(true);
    });

    it('Escenario 4: Filtro de tipo solo devuelve movimientos de ese tipo', async () => {
      const resIngresos = await fetch(`${baseUrl}/movimientos?tipo=ingreso`, {
        headers: { Cookie: cookiesHU4 },
      });
      expect(resIngresos.status).toBe(200);
      const lista = (await resIngresos.json()) as ListaMovimientos;
      expect(lista.datos.length).toBe(1);
      expect(lista.datos[0].tipoMovimiento).toBe('ingreso');
    });

    it('Escenario 7: Filtro sin resultados devuelve lista vacía y no un error', async () => {
      const res = await fetch(`${baseUrl}/movimientos?busqueda=palabraqueinnoexiste`, {
        headers: { Cookie: cookiesHU4 },
      });
      expect(res.status).toBe(200);
      const lista = (await res.json()) as ListaMovimientos;
      expect(lista.datos.length).toBe(0);
    });
  });

  // ─── HU-6 · Organizar mis movimientos con categorías propias (P2) ───────────

  describe('HU-6: Categorías propias (P2)', () => {
    let cookiesHU6: string;
    let codCatCreada: number;

    beforeAll(async () => {
      const email = `aceptacion_hu6_${ts}@ejemplo.com`;
      const resReg = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass, nombre: 'HU6 User', codPais: 'ES', codMoneda: 'EUR' }),
      });
      cookiesHU6 = extraerCookies(resReg);
    });

    it('Escenario 1: Estado inicial sin categorías propias devuelve lista vacía', async () => {
      const res = await fetch(`${baseUrl}/categorias/propias`, { headers: { Cookie: cookiesHU6 } });
      expect(res.status).toBe(200);
      const cats = (await res.json()) as CategoriaPropia[];
      expect(cats.length).toBe(0);
    });

    it('Escenario 2: Alta de rama en un solo paso (raíz + subcategoría)', async () => {
      const res = await fetch(`${baseUrl}/categorias/propias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesHU6 },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscCategoria: 'Tiendas HU6',
          codIcono: 1,
          subcategorias: [{ dscCategoria: 'Perfumería HU6' }],
        }),
      });
      expect(res.status).toBe(201);
      const rama = (await res.json()) as CategoriaPropia[];
      expect(rama.length).toBe(2);
      const raiz = rama.find((c) => c.dscCategoria === 'Tiendas HU6');
      expect(raiz).toBeDefined();
      codCatCreada = raiz!.codCategoria;
    });

    it('Escenario 3: Categoría propia se puede asignar a un movimiento', async () => {
      const res = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesHU6 },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Compra perfume',
          valueMovimiento: '45.00',
          fechaMovimiento: '2026-10-15',
          codCategoria: codCatCreada,
        }),
      });
      expect(res.status).toBe(201);
      const m = (await res.json()) as Movimiento;
      expect(m.codCategoria).toBe(codCatCreada);
    });

    it('Escenario 4: Rechazo por nombre duplicado entre hermanas', async () => {
      const resDuplicada = await fetch(`${baseUrl}/categorias/propias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesHU6 },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscCategoria: 'Tiendas HU6',
          codIcono: 2,
        }),
      });
      expect(resDuplicada.status).toBe(409);
      const err = (await resDuplicada.json()) as { codigo: string };
      expect(err.codigo).toBe('NOMBRE_REPETIDO');
    });

    it('Escenario 5: Eliminar categoría propia sin movimientos la borra definitivamente', async () => {
      // Crear una sin movimientos
      const resCrear = await fetch(`${baseUrl}/categorias/propias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesHU6 },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscCategoria: 'Sin Movimientos HU6',
          codIcono: 3,
        }),
      });
      const [cat] = (await resCrear.json()) as CategoriaPropia[];

      const resDel = await fetch(`${baseUrl}/categorias/propias/${cat.codCategoria}`, {
        method: 'DELETE',
        headers: { Cookie: cookiesHU6 },
      });
      expect(resDel.status).toBe(200);
      const resultado = (await resDel.json()) as { resultado: string };
      expect(resultado.resultado).toBe('borrada');
    });

    it('Escenario 6: Eliminar con movimientos sin recategorizar la desactiva', async () => {
      const resDel = await fetch(`${baseUrl}/categorias/propias/${codCatCreada}`, {
        method: 'DELETE',
        headers: { Cookie: cookiesHU6 },
      });
      expect(resDel.status).toBe(200);
      const resultado = (await resDel.json()) as { resultado: string };
      expect(resultado.resultado).toBe('desactivada');
    });

    it('Escenario 8: Aislamiento: otra persona no ve las categorías propias ni puede usarlas', async () => {
      const emailOtro = `aceptacion_hu6_otro_${ts}@ejemplo.com`;
      const resRegOtro = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailOtro, password: pass, nombre: 'Otro User', codPais: 'ES', codMoneda: 'EUR' }),
      });
      const cookiesOtro = extraerCookies(resRegOtro);

      // No aparece en su lista de categorías propias
      const resLista = await fetch(`${baseUrl}/categorias/propias`, { headers: { Cookie: cookiesOtro } });
      const catsOtro = (await resLista.json()) as CategoriaPropia[];
      expect(catsOtro.some((c) => c.codCategoria === codCatCreada)).toBe(false);

      // Tratarla como inexistente al intentar usarla
      const resMov = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesOtro },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Intento con cat ajena',
          valueMovimiento: '10.00',
          fechaMovimiento: '2026-10-15',
          codCategoria: codCatCreada,
        }),
      });
      expect(resMov.status).toBe(400);
      const err = (await resMov.json()) as { codigo: string };
      expect(err.codigo).toBe('CATEGORIA_NO_VALIDA');
    });
  });

  // ─── HU-7 · Repetir un movimiento sin volver a escribirlo (P3) ───────────────

  describe('HU-7: Duplicar un movimiento', () => {
    it('Escenario 1: Duplicar crea una copia con la fecha indicada y nuevo codPublico', async () => {
      const email = `aceptacion_hu7_${ts}@ejemplo.com`;
      const resReg = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass, nombre: 'HU7 User', codPais: 'ES', codMoneda: 'EUR' }),
      });
      const cookies = extraerCookies(resReg);

      const resOrig = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Movimiento habitual',
          valueMovimiento: '12.50',
          fechaMovimiento: '2026-10-01',
          codCategoria: 10000,
        }),
      });
      const orig = (await resOrig.json()) as Movimiento;

      const resDup = await fetch(`${baseUrl}/movimientos/${orig.codPublico}/duplicado`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookies },
        body: JSON.stringify({ fechaMovimiento: '2026-10-25' }),
      });
      expect(resDup.status).toBe(201);
      const dup = (await resDup.json()) as Movimiento;

      expect(dup.codPublico).not.toBe(orig.codPublico);
      expect(dup.dscMovimiento).toBe(orig.dscMovimiento);
      expect(dup.valueMovimiento).toBe(orig.valueMovimiento);
      expect(dup.fechaMovimiento).toBe('2026-10-25');
    });
  });
});
