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
import type { UsuarioPerfil, Movimiento, ListaMovimientos, Resumen } from '@gastos/shared';

function extraerCookies(res: Response): string {
  const cabecerasSetCookie = res.headers.getSetCookie();
  return cabecerasSetCookie.map((c) => c.split(';')[0]).join('; ');
}

describe('T101 · Prueba de aislamiento por usuario (Principio I, RF-133, CE-004)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;

  const timestamp = Date.now();
  const passwordComun = 'ClaveAislamiento123!';

  const credencialesA = {
    email: `aislamiento_a_${timestamp}@ejemplo.com`,
    password: passwordComun,
    nombre: 'Usuario A',
    apellidos: 'Aislamiento',
    codPais: 'ES',
    codMoneda: 'EUR',
  };

  const credencialesB = {
    email: `aislamiento_b_${timestamp}@ejemplo.com`,
    password: passwordComun,
    nombre: 'Usuario B',
    apellidos: 'Aislamiento',
    codPais: 'ES',
    codMoneda: 'EUR',
  };

  let cookiesA = '';
  let cookiesB = '';
  let idUserA = '';
  let idUserB = '';

  let codPublicoA: string;
  let codPublicoB: string;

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

    // 1. Registro de Usuario A
    const resRegA = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credencialesA),
    });
    expect(resRegA.status).toBe(201);
    cookiesA = extraerCookies(resRegA);

    // 2. Registro de Usuario B
    const resRegB = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credencialesB),
    });
    expect(resRegB.status).toBe(201);
    cookiesB = extraerCookies(resRegB);

    // Obtener idUser de cada usuario desde la BD
    const registroDbA = await prisma.usuario.findFirst({
      where: { email: credencialesA.email.toLowerCase() },
    });
    const registroDbB = await prisma.usuario.findFirst({
      where: { email: credencialesB.email.toLowerCase() },
    });

    if (!registroDbA || !registroDbB) {
      throw new Error('No se pudieron recuperar los usuarios creados para la prueba');
    }
    idUserA = registroDbA.idUser;
    idUserB = registroDbB.idUser;

    // 3. Crear gasto para Usuario A
    const resGastoA = await fetch(`${baseUrl}/movimientos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookiesA,
      },
      body: JSON.stringify({
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Gasto exclusivo de A',
        valueMovimiento: '45.50',
        fechaMovimiento: '2026-10-15',
        codCategoria: 10000,
      }),
    });
    expect(resGastoA.status).toBe(201);
    const jsonGastoA = (await resGastoA.json()) as Movimiento;
    codPublicoA = jsonGastoA.codPublico;

    // 4. Crear gasto para Usuario B
    const resGastoB = await fetch(`${baseUrl}/movimientos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookiesB,
      },
      body: JSON.stringify({
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Gasto confidencial de B',
        valueMovimiento: '99.90',
        fechaMovimiento: '2026-10-16',
        codCategoria: 10000,
      }),
    });
    expect(resGastoB.status).toBe(201);
    const jsonGastoB = (await resGastoB.json()) as Movimiento;
    codPublicoB = jsonGastoB.codPublico;
  }, 60000);

  afterAll(async () => {
    try {
      if (prisma) {
        // Limpiar usuarios creados en este test y en subpruebas
        await prisma.usuario.deleteMany({
          where: {
            email: {
              contains: `aislamiento_`,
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

  describe('1. GET /api/auth/me', () => {
    it('el usuario A recibe su propia sesión y nunca la del usuario B', async () => {
      const resA = await fetch(`${baseUrl}/auth/me`, {
        headers: { Cookie: cookiesA },
      });
      expect(resA.status).toBe(200);
      const perfilA = (await resA.json()) as UsuarioPerfil;
      expect(perfilA.email).toBe(credencialesA.email.toLowerCase());
      expect(perfilA.nombre).toBe(credencialesA.nombre);

      const resB = await fetch(`${baseUrl}/auth/me`, {
        headers: { Cookie: cookiesB },
      });
      expect(resB.status).toBe(200);
      const perfilB = (await resB.json()) as UsuarioPerfil;
      expect(perfilB.email).toBe(credencialesB.email.toLowerCase());
      expect(perfilB.nombre).toBe(credencialesB.nombre);
    });
  });

  describe('2. POST /api/auth/logout', () => {
    it('cerrar sesión del usuario A revoca la sesión de A pero no afecta a la sesión de B', async () => {
      const resLogoutA = await fetch(`${baseUrl}/auth/logout`, {
        method: 'POST',
        headers: { Cookie: cookiesA },
      });
      expect(resLogoutA.status).toBe(204);

      // La sesión de B sigue activa e inalterada
      const resB = await fetch(`${baseUrl}/auth/me`, {
        headers: { Cookie: cookiesB },
      });
      expect(resB.status).toBe(200);
      const perfilB = (await resB.json()) as UsuarioPerfil;
      expect(perfilB.email).toBe(credencialesB.email.toLowerCase());

      // Volvemos a iniciar sesión como A para las siguientes pruebas
      const resLoginA = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: credencialesA.email,
          password: credencialesA.password,
        }),
      });
      expect(resLoginA.status).toBe(200);
      cookiesA = extraerCookies(resLoginA);
    });
  });

  describe('2b. POST /api/auth/refresh', () => {
    it('refrescar la sesión con el token de A emite credenciales de A sin alterar ni revocar la sesión de B', async () => {
      const resRefreshA = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { Cookie: cookiesA },
      });
      expect(resRefreshA.status).toBe(204);
      const cookiesRefrescadasA = extraerCookies(resRefreshA);

      // El nuevo access token de A resuelve estrictamente al perfil de A en /auth/me
      const resMeA = await fetch(`${baseUrl}/auth/me`, {
        headers: { Cookie: cookiesRefrescadasA },
      });
      expect(resMeA.status).toBe(200);
      const perfilA = (await resMeA.json()) as UsuarioPerfil;
      expect(perfilA.email).toBe(credencialesA.email.toLowerCase());
      expect(perfilA.email).not.toBe(credencialesB.email.toLowerCase());

      // La sesión de B y su familia de tokens permanecen intactas e inalteradas
      const resMeB = await fetch(`${baseUrl}/auth/me`, {
        headers: { Cookie: cookiesB },
      });
      expect(resMeB.status).toBe(200);
      const perfilB = (await resMeB.json()) as UsuarioPerfil;
      expect(perfilB.email).toBe(credencialesB.email.toLowerCase());

      // Actualizar cookiesA para las siguientes pruebas
      cookiesA = cookiesRefrescadasA;
    });
  });

  describe('3. GET /api/usuarios/me', () => {
    it('el usuario A obtiene únicamente sus datos y no los de B, incluso si intenta enviar parámetros', async () => {
      const resA = await fetch(`${baseUrl}/usuarios/me?id=${idUserB}&idUser=${idUserB}`, {
        headers: { Cookie: cookiesA },
      });
      expect(resA.status).toBe(200);
      const perfilA = (await resA.json()) as UsuarioPerfil;
      expect(perfilA.email).toBe(credencialesA.email.toLowerCase());
      expect(perfilA.nombre).toBe(credencialesA.nombre);
      expect(perfilA.email).not.toBe(credencialesB.email.toLowerCase());

      // Verificación inversa: B pasando el id de A recibe su propio perfil B
      const resB = await fetch(`${baseUrl}/usuarios/me?id=${idUserA}&idUser=${idUserA}`, {
        headers: { Cookie: cookiesB },
      });
      expect(resB.status).toBe(200);
      const perfilB = (await resB.json()) as UsuarioPerfil;
      expect(perfilB.email).toBe(credencialesB.email.toLowerCase());
      expect(perfilB.email).not.toBe(credencialesA.email.toLowerCase());
    });
  });

  describe('4. PATCH /api/usuarios/me', () => {
    it('modificar el perfil como usuario A altera solo a A y deja el perfil de B intacto', async () => {
      const resPatchA = await fetch(`${baseUrl}/usuarios/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesA,
        },
        body: JSON.stringify({
          nombre: 'Ana Modificada',
        }),
      });
      expect(resPatchA.status).toBe(200);
      const perfilActualizadoA = (await resPatchA.json()) as UsuarioPerfil;
      expect(perfilActualizadoA.nombre).toBe('Ana Modificada');

      // Comprobar que el usuario B no se modificó
      const resGetB = await fetch(`${baseUrl}/usuarios/me`, {
        headers: { Cookie: cookiesB },
      });
      expect(resGetB.status).toBe(200);
      const perfilB = (await resGetB.json()) as UsuarioPerfil;
      expect(perfilB.nombre).toBe(credencialesB.nombre);
    });

    it('intentar inyectar idUser en el cuerpo produce HTTP 400 y no modifica a otro usuario', async () => {
      const res = await fetch(`${baseUrl}/usuarios/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesA,
        },
        body: JSON.stringify({
          idUser: idUserB,
          nombre: 'Hacker',
        }),
      });
      expect(res.status).toBe(400);

      // B sigue intacto
      const resGetB = await fetch(`${baseUrl}/usuarios/me`, {
        headers: { Cookie: cookiesB },
      });
      expect(resGetB.status).toBe(200);
      const perfilB = (await resGetB.json()) as UsuarioPerfil;
      expect(perfilB.nombre).toBe(credencialesB.nombre);
    });
  });

  describe('5. PATCH /api/usuarios/me/password', () => {
    it('cambiar la contraseña de un usuario no afecta la sesión ni la contraseña de otro', async () => {
      // Creamos un usuario auxiliar para cambio de contraseña
      const credAux = {
        email: `aislamiento_aux_${timestamp}@ejemplo.com`,
        password: passwordComun,
        nombre: 'Auxiliar',
        codPais: 'ES',
        codMoneda: 'EUR',
      };
      const resRegAux = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credAux),
      });
      expect(resRegAux.status).toBe(201);
      const cookiesAux = extraerCookies(resRegAux);

      const nuevaPassAux = 'NuevaPasswordSegura123!';
      const resPass = await fetch(`${baseUrl}/usuarios/me/password`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesAux,
        },
        body: JSON.stringify({
          passwordActual: passwordComun,
          passwordNueva: nuevaPassAux,
        }),
      });
      expect(resPass.status).toBe(204);

      // La sesión de B sigue activa
      const resB = await fetch(`${baseUrl}/auth/me`, {
        headers: { Cookie: cookiesB },
      });
      expect(resB.status).toBe(200);

      // Las credenciales de B siguen siendo las suyas
      const resLoginB = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: credencialesB.email,
          password: credencialesB.password,
        }),
      });
      expect(resLoginB.status).toBe(200);
    });

    it('intentar inyectar idUser / idUsuario en el cuerpo produce HTTP 400 y no altera las credenciales de B', async () => {
      const res = await fetch(`${baseUrl}/usuarios/me/password`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesA,
        },
        body: JSON.stringify({
          idUser: idUserB,
          passwordActual: credencialesA.password,
          passwordNueva: 'NuevaPasswordInyectada123!',
        }),
      });
      expect(res.status).toBe(400);

      // La contraseña de B permanece inalterada
      const resLoginB = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: credencialesB.email,
          password: credencialesB.password,
        }),
      });
      expect(resLoginB.status).toBe(200);
    });
  });

  describe('6. DELETE /api/usuarios/me', () => {
    it('dar de baja la cuenta de un usuario elimina solo sus datos y deja a los demás intactos', async () => {
      // Registramos dos usuarios específicos para esta prueba
      const userEliminar = {
        email: `aislamiento_eliminar_${timestamp}@ejemplo.com`,
        password: passwordComun,
        nombre: 'Por Eliminar',
        codPais: 'ES',
        codMoneda: 'EUR',
      };
      const userConservar = {
        email: `aislamiento_conservar_${timestamp}@ejemplo.com`,
        password: passwordComun,
        nombre: 'Intacto',
        codPais: 'ES',
        codMoneda: 'EUR',
      };

      const resRegEliminar = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userEliminar),
      });
      expect(resRegEliminar.status).toBe(201);
      const cookiesEliminar = extraerCookies(resRegEliminar);

      const resRegConservar = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userConservar),
      });
      expect(resRegConservar.status).toBe(201);
      const cookiesConservar = extraerCookies(resRegConservar);

      // Crear un gasto para userConservar
      const resGastoConservar = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesConservar,
        },
        body: JSON.stringify({
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Gasto usuario conservado',
          valueMovimiento: '75.00',
          fechaMovimiento: '2026-10-18',
          codCategoria: 10000,
        }),
      });
      expect(resGastoConservar.status).toBe(201);
      const gastoConservado = (await resGastoConservar.json()) as Movimiento;

      // userEliminar elimina su cuenta
      const resDelete = await fetch(`${baseUrl}/usuarios/me`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesEliminar,
        },
        body: JSON.stringify({
          password: passwordComun,
        }),
      });
      expect(resDelete.status).toBe(204);

      // userEliminar ya no existe
      const resCheckEliminado = await fetch(`${baseUrl}/auth/me`, {
        headers: { Cookie: cookiesEliminar },
      });
      expect(resCheckEliminado.status).toBe(401);

      // userConservar y su gasto siguen 100% intactos
      const resCheckConservar = await fetch(`${baseUrl}/auth/me`, {
        headers: { Cookie: cookiesConservar },
      });
      expect(resCheckConservar.status).toBe(200);

      const resCheckGastoConservar = await fetch(`${baseUrl}/movimientos/${gastoConservado.codPublico}`, {
        headers: { Cookie: cookiesConservar },
      });
      expect(resCheckGastoConservar.status).toBe(200);
      const jsonConservado = (await resCheckGastoConservar.json()) as Movimiento;
      expect(jsonConservado.dscMovimiento).toBe('Gasto usuario conservado');
    });
  });

  describe('7. GET /api/gastos (Lista de gastos y filtros)', () => {
    it('el usuario A ve solo sus propios gastos y ninguno de los gastos del usuario B', async () => {
      const resA = await fetch(`${baseUrl}/movimientos`, {
        headers: { Cookie: cookiesA },
      });
      expect(resA.status).toBe(200);
      const listaA = (await resA.json()) as ListaMovimientos;

      expect(listaA.datos.some((g) => g.codPublico === codPublicoA)).toBe(true);
      expect(listaA.datos.some((g) => g.codPublico === codPublicoB)).toBe(false);
      expect(listaA.datos.some((g) => g.dscMovimiento.includes('confidencial de B'))).toBe(false);

      const resB = await fetch(`${baseUrl}/movimientos`, {
        headers: { Cookie: cookiesB },
      });
      expect(resB.status).toBe(200);
      const listaB = (await resB.json()) as ListaMovimientos;

      expect(listaB.datos.some((g) => g.codPublico === codPublicoB)).toBe(true);
      expect(listaB.datos.some((g) => g.codPublico === codPublicoA)).toBe(false);
      expect(listaB.datos.some((g) => g.dscMovimiento.includes('exclusivo de A'))).toBe(false);
    });

    it('buscar texto del gasto de B desde la sesión de A no produce coincidencias', async () => {
      const res = await fetch(`${baseUrl}/movimientos?busqueda=confidencial`, {
        headers: { Cookie: cookiesA },
      });
      expect(res.status).toBe(200);
      const lista = (await res.json()) as ListaMovimientos;
      expect(lista.total).toBe(0);
      expect(lista.datos.length).toBe(0);
    });
  });

  describe('8. POST /api/gastos (Creación de gasto)', () => {
    it('crear un gasto desde la sesión de A lo asocia a A y no afecta a B', async () => {
      const res = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesA,
        },
        body: JSON.stringify({
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Segundo gasto de A',
          valueMovimiento: '12.00',
          fechaMovimiento: '2026-10-17',
          codCategoria: 10000,
        }),
      });
      expect(res.status).toBe(201);
      const gastoNuevoA = (await res.json()) as Movimiento;

      // No aparece en B
      const resB = await fetch(`${baseUrl}/movimientos/${gastoNuevoA.codPublico}`, {
        headers: { Cookie: cookiesB },
      });
      expect(resB.status).toBe(404);
    });

    it('intentar enviar idUser o campos no permitidos en el alta produce HTTP 400', async () => {
      const res = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesA,
        },
        body: JSON.stringify({
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Intento inyección',
          valueMovimiento: '10.00',
          fechaMovimiento: '2026-10-17',
          codCategoria: 10000,
          idUser: idUserB,
        }),
      });
      expect(res.status).toBe(400);
    });
  });

  describe('9. GET /api/gastos/resumen (Acumulados)', () => {
    let cookiesResumenA: string;
    let cookiesResumenB: string;

    beforeAll(async () => {
      const stamp = Date.now();
      const resRegA = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: `aislamiento_resumen_a_${stamp}@ejemplo.com`,
          password: passwordComun,
          nombre: 'Resumen A',
          codPais: 'ES',
          codMoneda: 'EUR',
        }),
      });
      cookiesResumenA = extraerCookies(resRegA);

      const resRegB = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: `aislamiento_resumen_b_${stamp}@ejemplo.com`,
          password: passwordComun,
          nombre: 'Resumen B',
          codPais: 'ES',
          codMoneda: 'EUR',
        }),
      });
      cookiesResumenB = extraerCookies(resRegB);

      await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesResumenA },
        body: JSON.stringify({
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Gasto 1 de A para resumen',
          valueMovimiento: '35.50',
          fechaMovimiento: '2026-10-15',
          codCategoria: 10000,
        }),
      });
      await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesResumenA },
        body: JSON.stringify({
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Gasto 2 de A para resumen',
          valueMovimiento: '22.00',
          fechaMovimiento: '2026-10-16',
          codCategoria: 10000,
        }),
      });

      await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesResumenB },
        body: JSON.stringify({
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Gasto 1 de B para resumen',
          valueMovimiento: '99.90',
          fechaMovimiento: '2026-10-16',
          codCategoria: 10000,
        }),
      });
    });

    it('el resumen de A suma únicamente los gastos de A sin incluir importes de B', async () => {
      const resA = await fetch(
        `${baseUrl}/movimientos/resumen?desde=2026-01-01&hasta=2026-12-31&agrupar=total`,
        { headers: { Cookie: cookiesResumenA } },
      );
      expect(resA.status).toBe(200);
      const resumenA = (await resA.json()) as Resumen;

      // Gasto 1 (35.50) + Gasto 2 (22.00) = 57.50
      expect(resumenA.periodos.length).toBe(1);
      expect(resumenA.periodos[0].gastos).toBe('57.50');
      expect(resumenA.periodos[0].balance).toBe('-57.50');

      const resB = await fetch(
        `${baseUrl}/movimientos/resumen?desde=2026-01-01&hasta=2026-12-31&agrupar=total`,
        { headers: { Cookie: cookiesResumenB } },
      );
      expect(resB.status).toBe(200);
      const resumenB = (await resB.json()) as Resumen;

      // Gasto 1 de B: 99.90 -> Total = 99.90
      expect(resumenB.periodos.length).toBe(1);
      expect(resumenB.periodos[0].gastos).toBe('99.90');
      expect(resumenB.periodos[0].balance).toBe('-99.90');
    });
  });

  describe('10. GET /api/gastos/:id (Detalle de gasto)', () => {
    it('el usuario A recibe HTTP 404 al consultar un gasto del usuario B (indistinguible de inexistente)', async () => {
      const res = await fetch(`${baseUrl}/movimientos/${codPublicoB}`, {
        headers: { Cookie: cookiesA },
      });

      // No debe ser 200, ni 403 (Principio IV y D-03: un recurso ajeno devuelve 404)
      expect(res.status).toBe(404);
      const errorJson = (await res.json()) as { codigo: string; mensaje: string };
      expect(errorJson.codigo).toBe('NO_ENCONTRADO');
    });

    it('el usuario B sí puede acceder al detalle de su propio gasto', async () => {
      const res = await fetch(`${baseUrl}/movimientos/${codPublicoB}`, {
        headers: { Cookie: cookiesB },
      });
      expect(res.status).toBe(200);
      const gasto = (await res.json()) as Movimiento;
      expect(gasto.codPublico).toBe(codPublicoB);
      expect(gasto.dscMovimiento).toBe('Gasto confidencial de B');
    });
  });

  describe('11. PATCH /api/gastos/:id (Modificación de gasto)', () => {
    it('el usuario A recibe HTTP 404 al intentar modificar un gasto de B y el gasto de B no cambia', async () => {
      const res = await fetch(`${baseUrl}/movimientos/${codPublicoB}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesA,
        },
        body: JSON.stringify({
        dscMovimiento: 'Gasto adulterado por usuario A',
          valueMovimiento: '0.01',
        }),
      });

      expect(res.status).toBe(404);

      // Comprobar con la sesión de B que el gasto permanece intacto
      const resGastoB = await fetch(`${baseUrl}/movimientos/${codPublicoB}`, {
        headers: { Cookie: cookiesB },
      });
      expect(resGastoB.status).toBe(200);
      const gastoB = (await resGastoB.json()) as Movimiento;
      expect(gastoB.dscMovimiento).toBe('Gasto confidencial de B');
      expect(gastoB.valueMovimiento).toBe('99.90');
    });
  });

  describe('12. DELETE /api/gastos/:id (Eliminación de gasto)', () => {
    it('el usuario A recibe HTTP 404 al intentar eliminar un gasto de B y el gasto de B no se borra', async () => {
      const res = await fetch(`${baseUrl}/movimientos/${codPublicoB}`, {
        method: 'DELETE',
        headers: { Cookie: cookiesA },
      });

      expect(res.status).toBe(404);

      // Comprobar con la sesión de B que el gasto sigue existiendo
      const resGastoB = await fetch(`${baseUrl}/movimientos/${codPublicoB}`, {
        headers: { Cookie: cookiesB },
      });
      expect(resGastoB.status).toBe(200);
      const gastoB = (await resGastoB.json()) as Movimiento;
      expect(gastoB.codPublico).toBe(codPublicoB);
    });
  });
});
