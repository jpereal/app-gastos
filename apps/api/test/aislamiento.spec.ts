import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { NestFactory } from '@nestjs/core';
import { Logger, type INestApplication } from '@nestjs/common';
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
import { EnlacesService } from '../src/auth/enlaces.service';
import { HashService } from '../src/auth/hash.service';
import { ThrottleEnviosService, ThrottleService } from '../src/auth/throttle';
import { TransporteSimulado } from '../src/correo/simulado.transporte';
import { ErrorFilter } from '../src/common/error.filter';
import { DecimalInterceptor } from '../src/common/decimal.interceptor';
import { crearValidationPipe } from '../src/common/validation.pipe';
import type {
  UsuarioPerfil,
  Movimiento,
  ListaMovimientos,
  Resumen,
  CategoriaPropia,
  Categoria,
  Recurrente,
  ErrorRespuesta,
  FechaMasAntigua,
  DesglosePorCategoria,
} from '@gastos/shared';
import { leerXlsx } from './utilidades/leer-xlsx';

function extraerCookies(res: Response): string {
  const cabecerasSetCookie = res.headers.getSetCookie();
  return cabecerasSetCookie.map((c) => c.split(';')[0]).join('; ');
}

describe('T182 · Prueba de aislamiento ampliada (Principio I, RF-133, RF-176, CE-004)', () => {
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

  // codCategoria de categorías propias de cada usuario
  let codCatPropiaA: number;
  let codCatPropiaB: number;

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

    // 1. Registro de Usuario A (RF-016: sin sesión hasta verificar)
    const resRegA = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credencialesA),
    });
    expect(resRegA.status).toBe(201);

    // 2. Registro de Usuario B
    const resRegB = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credencialesB),
    });
    expect(resRegB.status).toBe(201);

    // Obtener idUser de cada usuario desde la BD, verificar correo y abrir sesión
    const registroDbA = await prisma.usuario.findFirst({
      where: { email: credencialesA.email.toLowerCase() },
    });
    const registroDbB = await prisma.usuario.findFirst({
      where: { email: credencialesB.email.toLowerCase() },
    });

    if (!registroDbA || !registroDbB) {
      throw new Error('No se pudieron recuperar los usuarios creados para la prueba');
    }

    await prisma.usuario.updateMany({
      where: { idUser: { in: [registroDbA.idUser, registroDbB.idUser] } },
      data: { correoVerificadoEn: new Date() },
    });

    const resLoginA = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: credencialesA.email, password: credencialesA.password }),
    });
    expect(resLoginA.status).toBe(200);
    cookiesA = extraerCookies(resLoginA);

    const resLoginB = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: credencialesB.email, password: credencialesB.password }),
    });
    expect(resLoginB.status).toBe(200);
    cookiesB = extraerCookies(resLoginB);
    idUserA = registroDbA.idUser;
    idUserB = registroDbB.idUser;

    // 3. Crear categorías propias de cada usuario (nivel 1, tipo gasto)
    const resCatA = await fetch(`${baseUrl}/categorias/propias`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
      body: JSON.stringify({ tipoMovimiento: 'gasto', dscCategoria: 'Categoria Propia A', codIcono: 1 }),
    });
    expect(resCatA.status).toBe(201);
    const jsonCatA = (await resCatA.json()) as CategoriaPropia[];
    codCatPropiaA = jsonCatA[0].codCategoria;

    const resCatB = await fetch(`${baseUrl}/categorias/propias`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookiesB },
      body: JSON.stringify({ tipoMovimiento: 'gasto', dscCategoria: 'Categoria Propia B', codIcono: 2 }),
    });
    expect(resCatB.status).toBe(201);
    const jsonCatB = (await resCatB.json()) as CategoriaPropia[];
    codCatPropiaB = jsonCatB[0].codCategoria;

    // 4. Crear un movimiento para cada usuario
    const resGastoA = await fetch(`${baseUrl}/movimientos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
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

    const resGastoB = await fetch(`${baseUrl}/movimientos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookiesB },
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
      await prisma.usuario.updateMany({
        where: { email: credAux.email.toLowerCase() },
        data: { correoVerificadoEn: new Date() },
      });
      const resLoginAux = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: credAux.email, password: credAux.password }),
      });
      expect(resLoginAux.status).toBe(200);
      const cookiesAux = extraerCookies(resLoginAux);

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
      await prisma.usuario.updateMany({
        where: { email: userEliminar.email.toLowerCase() },
        data: { correoVerificadoEn: new Date() },
      });
      const resLoginEliminar = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEliminar.email, password: userEliminar.password }),
      });
      expect(resLoginEliminar.status).toBe(200);
      const cookiesEliminar = extraerCookies(resLoginEliminar);

      const resRegConservar = await fetch(`${baseUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userConservar),
      });
      expect(resRegConservar.status).toBe(201);
      await prisma.usuario.updateMany({
        where: { email: userConservar.email.toLowerCase() },
        data: { correoVerificadoEn: new Date() },
      });
      const resLoginConservar = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userConservar.email, password: userConservar.password }),
      });
      expect(resLoginConservar.status).toBe(200);
      const cookiesConservar = extraerCookies(resLoginConservar);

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

  describe('7. GET /api/movimientos (Lista de movimientos y filtros)', () => {
    it('el usuario A ve solo sus propios movimientos y ninguno de los de B', async () => {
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

    it('buscar texto del movimiento de B desde la sesión de A no produce coincidencias', async () => {
      const res = await fetch(`${baseUrl}/movimientos?busqueda=confidencial`, {
        headers: { Cookie: cookiesA },
      });
      expect(res.status).toBe(200);
      const lista = (await res.json()) as ListaMovimientos;
      expect(lista.datos.length).toBe(0);
    });
  });

  describe('8. POST /api/movimientos (Creación de movimiento)', () => {
    it('crear un movimiento desde la sesión de A lo asocia a A y no es visible desde B', async () => {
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

    it('A no puede usar la categoría propia de B al crear un movimiento (400 CATEGORIA_NO_VALIDA, indistinguible de inexistente)', async () => {
      const resAjena = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesA,
        },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Intento con categoria de B',
          valueMovimiento: '10.00',
          fechaMovimiento: '2026-10-17',
          codCategoria: codCatPropiaB,
        }),
      });
      expect(resAjena.status).toBe(400);
      const jsonAjena = (await resAjena.json()) as { codigo: string; mensaje: string };
      expect(jsonAjena.codigo).toBe('CATEGORIA_NO_VALIDA');

      // Indistinguible de un código inexistente
      const resInexistente = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesA,
        },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Intento con categoria inexistente',
          valueMovimiento: '10.00',
          fechaMovimiento: '2026-10-17',
          codCategoria: 99999999,
        }),
      });
      expect(resInexistente.status).toBe(400);
      const jsonInexistente = (await resInexistente.json()) as { codigo: string; mensaje: string };
      expect(jsonInexistente.codigo).toBe('CATEGORIA_NO_VALIDA');
      expect(jsonAjena.mensaje).toBe(jsonInexistente.mensaje);
    });
  });

  describe('9. GET /api/movimientos/resumen (Acumulados)', () => {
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
      expect(resRegA.status).toBe(201);
      await prisma.usuario.updateMany({
        where: { email: `aislamiento_resumen_a_${stamp}@ejemplo.com` },
        data: { correoVerificadoEn: new Date() },
      });
      const resLoginA = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: `aislamiento_resumen_a_${stamp}@ejemplo.com`,
          password: passwordComun,
        }),
      });
      expect(resLoginA.status).toBe(200);
      cookiesResumenA = extraerCookies(resLoginA);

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
      expect(resRegB.status).toBe(201);
      await prisma.usuario.updateMany({
        where: { email: `aislamiento_resumen_b_${stamp}@ejemplo.com` },
        data: { correoVerificadoEn: new Date() },
      });
      const resLoginB = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: `aislamiento_resumen_b_${stamp}@ejemplo.com`,
          password: passwordComun,
        }),
      });
      expect(resLoginB.status).toBe(200);
      cookiesResumenB = extraerCookies(resLoginB);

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

    it('el resumen de A suma únicamente los movimientos de A sin incluir importes de B', async () => {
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

      // Gasto 1 de B: 99.90
      expect(resumenB.periodos.length).toBe(1);
      expect(resumenB.periodos[0].gastos).toBe('99.90');
      expect(resumenB.periodos[0].balance).toBe('-99.90');
    });
  });

  describe('10. GET /api/movimientos/:codPublico (Detalle de movimiento)', () => {
    it('el usuario A recibe HTTP 404 al consultar un movimiento de B (indistinguible de inexistente)', async () => {
      const res = await fetch(`${baseUrl}/movimientos/${codPublicoB}`, {
        headers: { Cookie: cookiesA },
      });

      // No debe ser 200, ni 403 (Principio IV)
      expect(res.status).toBe(404);
      const errorJson = (await res.json()) as { codigo: string; mensaje: string };
      expect(errorJson.codigo).toBe('NO_ENCONTRADO');
    });

    it('el usuario B sí puede acceder al detalle de su propio movimiento', async () => {
      const res = await fetch(`${baseUrl}/movimientos/${codPublicoB}`, {
        headers: { Cookie: cookiesB },
      });
      expect(res.status).toBe(200);
      const movimiento = (await res.json()) as Movimiento;
      expect(movimiento.codPublico).toBe(codPublicoB);
      expect(movimiento.dscMovimiento).toBe('Gasto confidencial de B');
    });
  });

  describe('11. PATCH /api/movimientos/:codPublico (Edición de movimiento)', () => {
    it('el usuario A recibe HTTP 404 al intentar editar un movimiento de B y el movimiento de B no cambia', async () => {
      const res = await fetch(`${baseUrl}/movimientos/${codPublicoB}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesA,
        },
        body: JSON.stringify({
          dscMovimiento: 'Movimiento adulterado por A',
          valueMovimiento: '0.01',
        }),
      });

      expect(res.status).toBe(404);

      // Comprobar con la sesión de B que el movimiento permanece intacto
      const resMov = await fetch(`${baseUrl}/movimientos/${codPublicoB}`, {
        headers: { Cookie: cookiesB },
      });
      expect(resMov.status).toBe(200);
      const movimiento = (await resMov.json()) as Movimiento;
      expect(movimiento.dscMovimiento).toBe('Gasto confidencial de B');
      expect(movimiento.valueMovimiento).toBe('99.90');
    });

    it('A no puede asignar a su movimiento una categoría propia de B', async () => {
      const res = await fetch(`${baseUrl}/movimientos/${codPublicoA}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesA,
        },
        body: JSON.stringify({ codCategoria: codCatPropiaB }),
      });

      expect(res.status).toBe(400);
      const errorJson = (await res.json()) as { codigo: string; mensaje: string };
      expect(errorJson.codigo).toBe('CATEGORIA_NO_VALIDA');
      expect(errorJson.mensaje).toBe('La categoría elegida no es válida');

      const resMovimiento = await fetch(`${baseUrl}/movimientos/${codPublicoA}`, {
        headers: { Cookie: cookiesA },
      });
      expect(resMovimiento.status).toBe(200);
      const movimiento = (await resMovimiento.json()) as Movimiento;
      expect(movimiento.codCategoria).toBe(10000);
      expect(movimiento.dscMovimiento).toBe('Gasto exclusivo de A');
    });
  });

  describe('12. DELETE /api/movimientos/:codPublico (Baja de movimiento)', () => {
    it('el usuario A recibe HTTP 404 al intentar eliminar un movimiento de B y el movimiento de B no se borra', async () => {
      const res = await fetch(`${baseUrl}/movimientos/${codPublicoB}`, {
        method: 'DELETE',
        headers: { Cookie: cookiesA },
      });

      expect(res.status).toBe(404);

      // Comprobar con la sesión de B que el movimiento sigue existiendo
      const resMov = await fetch(`${baseUrl}/movimientos/${codPublicoB}`, {
        headers: { Cookie: cookiesB },
      });
      expect(resMov.status).toBe(200);
      const movimiento = (await resMov.json()) as Movimiento;
      expect(movimiento.codPublico).toBe(codPublicoB);
    });
  });

  describe('13. POST /api/movimientos/:codPublico/duplicado (Duplicado de movimiento)', () => {
    it('A no puede duplicar un movimiento de B (404)', async () => {
      const res = await fetch(`${baseUrl}/movimientos/${codPublicoB}/duplicado`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesA,
        },
        body: JSON.stringify({ fechaMovimiento: '2026-10-20' }),
      });

      expect(res.status).toBe(404);
    });

    it('A puede duplicar su propio movimiento y el duplicado no es visible desde B', async () => {
      const res = await fetch(`${baseUrl}/movimientos/${codPublicoA}/duplicado`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesA,
        },
        body: JSON.stringify({ fechaMovimiento: '2026-10-20' }),
      });

      expect(res.status).toBe(201);
      const duplicado = (await res.json()) as Movimiento;
      expect(duplicado.codPublico).toBeDefined();
      expect(duplicado.codPublico).not.toBe(codPublicoA);

      // El duplicado no es visible desde B
      const resB = await fetch(`${baseUrl}/movimientos/${duplicado.codPublico}`, {
        headers: { Cookie: cookiesB },
      });
      expect(resB.status).toBe(404);
    });
  });

  describe('14. GET /api/categorias/propias (Listar categorías propias)', () => {
    it('A solo ve sus propias categorías y no las de B', async () => {
      const resA = await fetch(`${baseUrl}/categorias/propias`, {
        headers: { Cookie: cookiesA },
      });
      expect(resA.status).toBe(200);
      const catsA = (await resA.json()) as CategoriaPropia[];
      const codsA = catsA.map((c) => c.codCategoria);
      expect(codsA).toContain(codCatPropiaA);
      expect(codsA).not.toContain(codCatPropiaB);

      const resB = await fetch(`${baseUrl}/categorias/propias`, {
        headers: { Cookie: cookiesB },
      });
      expect(resB.status).toBe(200);
      const catsB = (await resB.json()) as CategoriaPropia[];
      const codsB = catsB.map((c) => c.codCategoria);
      expect(codsB).toContain(codCatPropiaB);
      expect(codsB).not.toContain(codCatPropiaA);
    });
  });

  describe('15. POST /api/categorias/propias (Alta de categoría propia)', () => {
    it('A no puede usar la categoría propia de B como madre (400 CATEGORIA_NO_VALIDA, indistinguible de inexistente)', async () => {
      const resAjena = await fetch(`${baseUrl}/categorias/propias`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesA,
        },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscCategoria: 'Subcategoria con madre ajena',
          codPadre: codCatPropiaB,
        }),
      });
      expect(resAjena.status).toBe(400);
      const jsonAjena = (await resAjena.json()) as { codigo: string; mensaje: string };
      expect(jsonAjena.codigo).toBe('CATEGORIA_NO_VALIDA');

      // Indistinguible de un código de madre inexistente
      const resInexistente = await fetch(`${baseUrl}/categorias/propias`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesA,
        },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscCategoria: 'Subcategoria con madre inexistente',
          codPadre: 99999999,
        }),
      });
      expect(resInexistente.status).toBe(400);
      const jsonInexistente = (await resInexistente.json()) as { codigo: string; mensaje: string };
      expect(jsonInexistente.codigo).toBe('CATEGORIA_NO_VALIDA');
      expect(jsonAjena.mensaje).toBe(jsonInexistente.mensaje);
    });
  });

  describe('16. PATCH /api/categorias/propias/:codCategoria (Editar categoría propia)', () => {
    it('A no puede editar la categoría propia de B (404)', async () => {
      const res = await fetch(`${baseUrl}/categorias/propias/${codCatPropiaB}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookiesA,
        },
        body: JSON.stringify({ dscCategoria: 'Renombrado por A' }),
      });
      expect(res.status).toBe(404);

      // La categoría de B sigue con el nombre original
      const resB = await fetch(`${baseUrl}/categorias/propias`, {
        headers: { Cookie: cookiesB },
      });
      const catsB = (await resB.json()) as CategoriaPropia[];
      const catBOriginal = catsB.find((c) => c.codCategoria === codCatPropiaB);
      expect(catBOriginal?.dscCategoria).toBe('Categoria Propia B');
    });

    it('A no puede mover su categoría propia para que cuelgue de la categoría propia de B (400 CATEGORIA_NO_VALIDA)', async () => {
      // Crear una subcategoría de A para intentar moverla
      const resSubcat = await fetch(`${baseUrl}/categorias/propias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscCategoria: 'Subcat temporal A',
          codPadre: codCatPropiaA,
        }),
      });
      expect(resSubcat.status).toBe(201);
      const subcatsA = (await resSubcat.json()) as CategoriaPropia[];
      const subcatA = subcatsA.find((c) => c.dscCategoria === 'Subcat temporal A');
      expect(subcatA).toBeDefined();

      // Intentar moverla bajo la categoría de B
      const resMover = await fetch(`${baseUrl}/categorias/propias/${subcatA!.codCategoria}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ codPadre: codCatPropiaB }),
      });
      expect(resMover.status).toBe(400);
      const jsonMover = (await resMover.json()) as { codigo: string };
      expect(jsonMover.codigo).toBe('CATEGORIA_NO_VALIDA');
    });
  });

  describe('17. DELETE /api/categorias/propias/:codCategoria (Eliminar categoría propia)', () => {
    it('A no puede eliminar la categoría propia de B (404)', async () => {
      const res = await fetch(`${baseUrl}/categorias/propias/${codCatPropiaB}`, {
        method: 'DELETE',
        headers: { Cookie: cookiesA },
      });
      expect(res.status).toBe(404);

      // La categoría de B sigue existiendo
      const resB = await fetch(`${baseUrl}/categorias/propias`, {
        headers: { Cookie: cookiesB },
      });
      const catsB = (await resB.json()) as CategoriaPropia[];
      const catBSigue = catsB.find((c) => c.codCategoria === codCatPropiaB);
      expect(catBSigue).toBeDefined();
    });

    it('A no puede usar la categoría propia de B como destino de recategorización (400 CATEGORIA_NO_VALIDA)', async () => {
      // Crear un movimiento en A con categoría propia de A para que tenga movimientos
      const resMovCatA = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Movimiento con cat propia A',
          valueMovimiento: '5.00',
          fechaMovimiento: '2026-10-15',
          codCategoria: codCatPropiaA,
        }),
      });
      expect(resMovCatA.status).toBe(201);

      // Intentar eliminar la categoría de A recategorizando en B
      const resElim = await fetch(`${baseUrl}/categorias/propias/${codCatPropiaA}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({ recategorizarEn: codCatPropiaB }),
      });
      expect(resElim.status).toBe(400);
      const jsonElim = (await resElim.json()) as { codigo: string };
      expect(jsonElim.codigo).toBe('CATEGORIA_NO_VALIDA');
    });
  });

  describe('18. GET /api/movimientos?categoria_n1 (Filtro por categoría propia ajena)', () => {
    it('las categorías propias ajenas se tratan como inexistentes en los tres niveles', async () => {
      const resCrear = await fetch(`${baseUrl}/categorias/propias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesB },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscCategoria: 'Subcategoría B aislamiento',
          codPadre: codCatPropiaB,
          subcategorias: [{ dscCategoria: 'Subcategoría nivel 3 B aislamiento' }],
        }),
      });
      expect(resCrear.status).toBe(201);
      const ramaB = (await resCrear.json()) as CategoriaPropia[];
      const codCatNivel2B = ramaB.find((categoria) => categoria.dscCategoria === 'Subcategoría B aislamiento')
        ?.codCategoria;
      const codCatNivel3B = ramaB.find((categoria) => categoria.dscCategoria === 'Subcategoría nivel 3 B aislamiento')
        ?.codCategoria;
      expect(codCatNivel2B).toBeDefined();
      expect(codCatNivel3B).toBeDefined();

      for (const [codCategoria, dscMovimiento] of [
        [codCatPropiaB, 'Movimiento B nivel 1'],
        [codCatNivel2B!, 'Movimiento B nivel 2'],
        [codCatNivel3B!, 'Movimiento B nivel 3'],
      ] as const) {
        const resMovimiento = await fetch(`${baseUrl}/movimientos`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Cookie: cookiesB },
          body: JSON.stringify({
            tipoMovimiento: 'gasto',
            dscMovimiento,
            valueMovimiento: '3.00',
            fechaMovimiento: '2026-10-15',
            codCategoria,
          }),
        });
        expect(resMovimiento.status).toBe(201);
      }

      for (const [filtro, codCategoria] of [
        ['categoria_n1', codCatPropiaB],
        ['categoria_n2', codCatNivel2B!],
        ['categoria_n3', codCatNivel3B!],
      ] as const) {
        const resAjena = await fetch(`${baseUrl}/movimientos?${filtro}=${codCategoria}`, {
          headers: { Cookie: cookiesA },
        });
        const resInexistente = await fetch(`${baseUrl}/movimientos?${filtro}=2147483647`, {
          headers: { Cookie: cookiesA },
        });
        expect(resAjena.status).toBe(200);
        expect(resInexistente.status).toBe(200);

        const listaAjena = (await resAjena.json()) as ListaMovimientos;
        const listaInexistente = (await resInexistente.json()) as ListaMovimientos;
        expect(listaAjena).toEqual(listaInexistente);
        expect(listaAjena.datos).toHaveLength(0);
      }
    });
  });

  describe('19. GET /api/categorias (Catálogo del sistema: no incluye propias)', () => {
    it('GET /categorias devuelve solo categorías del sistema (id_user IS NULL) para ambos usuarios', async () => {
      const resA = await fetch(`${baseUrl}/categorias`, {
        headers: { Cookie: cookiesA },
      });
      expect(resA.status).toBe(200);
      const catsA = (await resA.json()) as Categoria[];
      // Ninguna categoría propia de A ni de B debe aparecer aquí
      const codsA = catsA.map((c) => c.codCategoria);
      expect(codsA).not.toContain(codCatPropiaA);
      expect(codsA).not.toContain(codCatPropiaB);
      // Todas deben ser del sistema (códigos del catálogo, no propios)
      // Las categorías propias tienen códigos >= 10000000 (secuencia seq_categoria_propia)
      // Ninguna debe venir de la tabla d_categoria (propias)
      for (const cat of catsA) {
        expect(cat.codCategoria).toBeLessThan(10000000);
      }
    });
  });

  describe('20. Aislamiento de recurrentes (T280 · Principio I, RF-097, RF-218)', () => {
    let codPublicoRecA: string;
    let codPublicoRecB: string;

    beforeAll(async () => {
      // Creamos un recurrente para el Usuario A
      const resA = await fetch(`${baseUrl}/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Recurrente Usuario A',
          valueRecurrente: '55.00',
          codCategoria: codCatPropiaA,
          periodicidad: 'mensual',
          fechaInicio: '2026-05-01',
        }),
      });
      expect(resA.status).toBe(201);
      const recA = (await resA.json()) as Recurrente;
      codPublicoRecA = recA.codPublico;

      // Creamos un recurrente para el Usuario B
      const resB = await fetch(`${baseUrl}/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesB },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Recurrente Usuario B',
          valueRecurrente: '88.00',
          codCategoria: codCatPropiaB,
          periodicidad: 'semanal',
          fechaInicio: '2026-05-01',
        }),
      });
      expect(resB.status).toBe(201);
      const recB = (await resB.json()) as Recurrente;
      codPublicoRecB = recB.codPublico;
    });

    it('GET /recurrentes devuelve solo los recurrentes de la persona autenticada', async () => {
      // Usuario A solo ve su recurrente
      const resA = await fetch(`${baseUrl}/recurrentes`, {
        headers: { Cookie: cookiesA },
      });
      expect(resA.status).toBe(200);
      const listaA = (await resA.json()) as Recurrente[];
      const codsA = listaA.map((r) => r.codPublico);
      expect(codsA).toContain(codPublicoRecA);
      expect(codsA).not.toContain(codPublicoRecB);

      // Usuario B solo ve su recurrente
      const resB = await fetch(`${baseUrl}/recurrentes`, {
        headers: { Cookie: cookiesB },
      });
      expect(resB.status).toBe(200);
      const listaB = (await resB.json()) as Recurrente[];
      const codsB = listaB.map((r) => r.codPublico);
      expect(codsB).toContain(codPublicoRecB);
      expect(codsB).not.toContain(codPublicoRecA);
    });

    it('POST /recurrentes con categoría propia ajena responde 400 CATEGORIA_NO_VALIDA, nunca 403', async () => {
      // Usuario A intenta crear recurrente con categoría de B
      const res = await fetch(`${baseUrl}/recurrentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscRecurrente: 'Intruso en categoría ajena',
          valueRecurrente: '20.00',
          codCategoria: codCatPropiaB,
          periodicidad: 'mensual',
          fechaInicio: '2026-05-01',
        }),
      });

      expect(res.status).toBe(400);
      expect(res.status).not.toBe(403);
      const err = (await res.json()) as ErrorRespuesta;
      expect(err.codigo).toBe('CATEGORIA_NO_VALIDA');
    });

    it('POST /movimientos con repetir y categoría ajena responde 400 CATEGORIA_NO_VALIDA, nunca 403', async () => {
      // Usuario A intenta crear movimiento con repetir en categoría de B
      const res = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Movimiento con repetir ajeno',
          valueMovimiento: '25.00',
          fechaMovimiento: '2026-05-01',
          codCategoria: codCatPropiaB,
          repetir: {
            periodicidad: 'mensual',
          },
        }),
      });

      expect(res.status).toBe(400);
      expect(res.status).not.toBe(403);
      const err = (await res.json()) as ErrorRespuesta;
      expect(err.codigo).toBe('CATEGORIA_NO_VALIDA');
    });

    it('PATCH /recurrentes/{codPublico} sobre recurrente ajeno responde 404 NO_ENCONTRADO, nunca 403', async () => {
      // Usuario A intenta modificar recurrente de B
      const res = await fetch(`${baseUrl}/recurrentes/${codPublicoRecB}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({
          dscRecurrente: 'Modificación no autorizada',
        }),
      });

      expect(res.status).toBe(404);
      expect(res.status).not.toBe(403);
      const err = (await res.json()) as ErrorRespuesta;
      expect(err.codigo).toBe('NO_ENCONTRADO');

      // Comprobamos que el recurrente de B permanece sin cambios
      const resB = await fetch(`${baseUrl}/recurrentes`, {
        headers: { Cookie: cookiesB },
      });
      const listaB = (await resB.json()) as Recurrente[];
      const recB = listaB.find((r) => r.codPublico === codPublicoRecB);
      expect(recB!.dscRecurrente).toBe('Recurrente Usuario B');
    });

    it('PATCH /recurrentes/{codPublico} propio cambiando a categoría ajena responde 400 CATEGORIA_NO_VALIDA, nunca 403', async () => {
      // Usuario A intenta cambiar su propio recurrente a la categoría de B
      const res = await fetch(`${baseUrl}/recurrentes/${codPublicoRecA}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({
          codCategoria: codCatPropiaB,
        }),
      });

      expect(res.status).toBe(400);
      expect(res.status).not.toBe(403);
      const err = (await res.json()) as ErrorRespuesta;
      expect(err.codigo).toBe('CATEGORIA_NO_VALIDA');
    });

    it('DELETE /recurrentes/{codPublico} sobre recurrente ajeno responde 404 NO_ENCONTRADO, nunca 403', async () => {
      // Usuario A intenta borrar el recurrente de B
      const res = await fetch(`${baseUrl}/recurrentes/${codPublicoRecB}`, {
        method: 'DELETE',
        headers: { Cookie: cookiesA },
      });

      expect(res.status).toBe(404);
      expect(res.status).not.toBe(403);
      const err = (await res.json()) as ErrorRespuesta;
      expect(err.codigo).toBe('NO_ENCONTRADO');

      // Comprobamos que el recurrente de B sigue existiendo activo
      const resB = await fetch(`${baseUrl}/recurrentes`, {
        headers: { Cookie: cookiesB },
      });
      const listaB = (await resB.json()) as Recurrente[];
      expect(listaB.some((r) => r.codPublico === codPublicoRecB)).toBe(true);
    });
  });

  describe('18. T319 · Aislamiento de las rutas nuevas de la V6 (RF-133, Principio I)', () => {
    beforeAll(async () => {
      // Movimientos con categorías propias para A y B, con fecha más antigua distinta para B
      const resMovPropioA = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto propio A V6',
          valueMovimiento: '15.00',
          fechaMovimiento: '2025-05-10',
          codCategoria: codCatPropiaA,
        }),
      });
      expect(resMovPropioA.status).toBe(201);

      const resMovPropioB = await fetch(`${baseUrl}/movimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookiesB },
        body: JSON.stringify({
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto propio B V6',
          valueMovimiento: '88.00',
          fechaMovimiento: '2024-02-01',
          codCategoria: codCatPropiaB,
        }),
      });
      expect(resMovPropioB.status).toBe(201);
    });

    it('GET /movimientos/fecha-mas-antigua devuelve solo la fecha propia de cada persona', async () => {
      const [resA, resB] = await Promise.all([
        fetch(`${baseUrl}/movimientos/fecha-mas-antigua`, { headers: { Cookie: cookiesA } }),
        fetch(`${baseUrl}/movimientos/fecha-mas-antigua`, { headers: { Cookie: cookiesB } }),
      ]);
      expect(resA.status).toBe(200);
      expect(resB.status).toBe(200);

      const fechaA = (await resA.json()) as FechaMasAntigua;
      const fechaB = (await resB.json()) as FechaMasAntigua;

      expect(fechaA.fecha).toBe('2025-05-10');
      expect(fechaB.fecha).toBe('2024-02-01');
    });

    it('GET /analisis/desglose no muestra ni cuenta categorías ni movimientos ajenos', async () => {
      const resA = await fetch(
        `${baseUrl}/analisis/desglose?tipo=gasto&desde=2025-05-01&hasta=2025-05-31`,
        { headers: { Cookie: cookiesA } },
      );
      expect(resA.status).toBe(200);
      const desgloseA = (await resA.json()) as DesglosePorCategoria;
      expect(desgloseA.total).toBe('15.00');
      const codsA = desgloseA.grupos.flatMap((g) => [
        g.codCategoria,
        ...g.hijos.map((h) => h.codCategoria),
      ]);
      expect(codsA).toContain(codCatPropiaA);
      expect(codsA).not.toContain(codCatPropiaB);

      // A consulta el periodo donde solo B tiene movimientos -> 0.00 y grupos vacío
      const resASinDatos = await fetch(
        `${baseUrl}/analisis/desglose?tipo=gasto&desde=2024-02-01&hasta=2024-02-29`,
        { headers: { Cookie: cookiesA } },
      );
      expect(resASinDatos.status).toBe(200);
      const vacioA = (await resASinDatos.json()) as DesglosePorCategoria;
      expect(vacioA.total).toBe('0.00');
      expect(vacioA.grupos).toEqual([]);
    });

    it('GET /movimientos/exportacion solo exporta datos propios y filtrar por categoría ajena devuelve 204 (nunca 403)', async () => {
      const resA = await fetch(
        `${baseUrl}/movimientos/exportacion?desde=2024-01-01&hasta=2026-12-31`,
        { headers: { Cookie: cookiesA } },
      );
      expect(resA.status).toBe(200);
      const hojaA = leerXlsx(Buffer.from(await resA.arrayBuffer()));
      const descripcionesA = hojaA.filas.slice(1).map((f) => f[2].valor);
      expect(descripcionesA).toContain('Gasto propio A V6');
      expect(descripcionesA).not.toContain('Gasto propio B V6');
      expect(descripcionesA).not.toContain('Gasto confidencial de B');

      // Filtrar por categoría propia de B como nivel 1 o nivel 2 -> 204, nunca 403
      const [resFiltroN1, resFiltroN2] = await Promise.all([
        fetch(
          `${baseUrl}/movimientos/exportacion?desde=2024-01-01&hasta=2026-12-31&categoria_n1=${codCatPropiaB}`,
          { headers: { Cookie: cookiesA } },
        ),
        fetch(
          `${baseUrl}/movimientos/exportacion?desde=2024-01-01&hasta=2026-12-31&categoria_n2=${codCatPropiaB}`,
          { headers: { Cookie: cookiesA } },
        ),
      ]);
      expect(resFiltroN1.status).toBe(204);
      expect(resFiltroN1.status).not.toBe(403);
      expect(resFiltroN2.status).toBe(204);
      expect(resFiltroN2.status).not.toBe(403);
    });

    it('GET /analisis/desglose/exportacion solo contiene datos propios y devuelve 204 en periodos con datos solo ajenos', async () => {
      const resA = await fetch(
        `${baseUrl}/analisis/desglose/exportacion?tipo=gasto&desde=2025-05-01&hasta=2025-05-31`,
        { headers: { Cookie: cookiesA } },
      );
      expect(resA.status).toBe(200);
      const hojaA = leerXlsx(Buffer.from(await resA.arrayBuffer()));
      expect(hojaA.filas).toHaveLength(2);
      expect(hojaA.filas[1][3].valor).toBe('15');

      const resASoloB = await fetch(
        `${baseUrl}/analisis/desglose/exportacion?tipo=gasto&desde=2024-02-01&hasta=2024-02-29`,
        { headers: { Cookie: cookiesA } },
      );
      expect(resASoloB.status).toBe(204);
    });
  });

  describe('T397 · Aislamiento y respuestas sin fugas en rutas V8 (CE-004, CE-026, RF-261)', () => {
    function cabecerasSinFecha(res: Response): Record<string, string> {
      const out: Record<string, string> = {};
      res.headers.forEach((v, k) => {
        const kl = k.toLowerCase();
        if (kl !== 'date' && kl !== 'etag') {
          out[kl] = v;
        }
      });
      return out;
    }

    it('un enlace de la cuenta A no verifica ni cambia la contraseña de la cuenta B', async () => {
      const hashService = app.get(HashService);
      const enlacesService = app.get(EnlacesService);
      const passHash = await hashService.hashearPassword(passwordComun);

      const uSinVerifB = await prisma.usuario.create({
        data: {
          email: `aisl_v8_b_${timestamp}@ejemplo.com`,
          passHash,
          nombre: 'SinVerifB',
          codPais: 'ES',
          codMoneda: 'EUR',
          correoVerificadoEn: null,
        },
      });
      const uSinVerifA = await prisma.usuario.create({
        data: {
          email: `aisl_v8_a_${timestamp}@ejemplo.com`,
          passHash,
          nombre: 'SinVerifA',
          codPais: 'ES',
          codMoneda: 'EUR',
          correoVerificadoEn: null,
        },
      });

      try {
        // Enlace de verificación de A enviado con cookies de B: verifica A, nunca B
        const { secreto: secVerifA } = await enlacesService.crear(uSinVerifA.idUser, 'verificacion');
        const resVerif = await fetch(`${baseUrl}/auth/verificacion`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Cookie: cookiesB,
          },
          body: JSON.stringify({ enlace: secVerifA }),
        });
        expect(resVerif.status).toBe(200);
        const perfilVerif = (await resVerif.json()) as UsuarioPerfil;
        expect(perfilVerif.email).toBe(uSinVerifA.email);

        const bTrasVerif = await prisma.usuario.findUniqueOrThrow({ where: { idUser: uSinVerifB.idUser } });
        expect(bTrasVerif.correoVerificadoEn).toBeNull();

        // Enlace de recuperación de A: cambia contraseña de A, nunca la de B
        const { secreto: secRecupA } = await enlacesService.crear(idUserA, 'recuperacion');
        const nuevaPassA = 'NuevaClaveAislA123!';
        const resPwd = await fetch(`${baseUrl}/auth/recuperacion/password`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Cookie: cookiesB,
          },
          body: JSON.stringify({ enlace: secRecupA, password: nuevaPassA }),
        });
        expect(resPwd.status).toBe(204);

        // B sigue entrando con passwordComun
        const resLoginB = await fetch(`${baseUrl}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: credencialesB.email, password: passwordComun }),
        });
        expect(resLoginB.status).toBe(200);
      } finally {
        await prisma.usuario.deleteMany({
          where: { idUser: { in: [uSinVerifA.idUser, uSinVerifB.idUser] } },
        });
      }
    });

    it('ninguna ruta nueva acepta un identificador de persona en el cuerpo (Principio I)', async () => {
      const rutasYCuerpos: Array<[string, Record<string, unknown>]> = [
        ['/auth/verificacion', { enlace: 'a'.repeat(43), idUser: idUserB }],
        ['/auth/verificacion/reenvio', { email: credencialesA.email, password: passwordComun, id_user: idUserB }],
        ['/auth/recuperacion', { email: credencialesA.email, idUser: idUserB }],
        ['/auth/recuperacion/comprobacion', { enlace: 'a'.repeat(43), idUser: idUserB }],
        ['/auth/recuperacion/password', { enlace: 'a'.repeat(43), password: 'ClaveValida123!', idUser: idUserB }],
      ];

      for (const [ruta, cuerpo] of rutasYCuerpos) {
        const res = await fetch(`${baseUrl}${ruta}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(cuerpo),
        });
        expect(res.status).toBe(400);
      }
    });

    it('CE-026: las respuestas de recuperación (5 casos) y de login con contraseña incorrecta (3 casos) son indistinguibles', async () => {
      const hashService = app.get(HashService);
      const throttleEnvios = app.get(ThrottleEnviosService);
      const throttle = app.get(ThrottleService);
      const transporteSimulado = app.get(TransporteSimulado);

      throttleEnvios.purgarExpirados(Date.now() + 2 * 60 * 60 * 1000);
      throttle.purgarExpirados(Date.now() + 2 * 60 * 60 * 1000);
      transporteSimulado.limpiar();

      const passHash = await hashService.hashearPassword(passwordComun);
      const uSinVerif = await prisma.usuario.create({
        data: {
          email: `aisl_ce026_sinverif_${timestamp}@ejemplo.com`,
          passHash,
          nombre: 'SinVerif',
          codPais: 'ES',
          codMoneda: 'EUR',
          correoVerificadoEn: null,
        },
      });
      const uDemo = await prisma.usuario.create({
        data: {
          email: `aisl_ce026_demo_${timestamp}@example.com`,
          passHash,
          nombre: 'Demo',
          codPais: 'ES',
          codMoneda: 'EUR',
          correoVerificadoEn: new Date(),
          esDemostracion: true,
        },
      });

      try {
        // 1. Recuperación: 5 casos
        const correosRecup = [
          credencialesB.email, // verificada
          uSinVerif.email, // sin verificar
          uDemo.email, // demostración
          `aisl_ce026_noexiste_${timestamp}@ejemplo.com`, // inexistente
          credencialesB.email, // límite por cuenta superado
        ];
        const respuestasRecup: Array<{ status: number; body: string; headers: Record<string, string> }> = [];
        for (const email of correosRecup) {
          const res = await fetch(`${baseUrl}/auth/recuperacion`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
          });
          respuestasRecup.push({
            status: res.status,
            body: await res.text(),
            headers: cabecerasSinFecha(res),
          });
        }
        await new Promise((r) => setTimeout(r, 150));

        for (const r of respuestasRecup.slice(1)) {
          expect(r.status).toBe(respuestasRecup[0].status);
          expect(r.body).toBe(respuestasRecup[0].body);
          expect(r.headers).toEqual(respuestasRecup[0].headers);
        }

        // RF-261: una cuenta de demostración nunca recibe un correo
        expect(transporteSimulado.ultimoPara(uDemo.email)).toBeUndefined();

        // 2. Login con contraseña incorrecta: verificada, sin verificar e inexistente
        const correosLogin = [
          credencialesB.email,
          uSinVerif.email,
          `aisl_ce026_noexiste_${timestamp}@ejemplo.com`,
        ];
        const respuestasLogin: Array<{
          status: number;
          body: Omit<ErrorRespuesta, 'idCorrelacion'>;
          headers: Record<string, string>;
        }> = [];
        for (const email of correosLogin) {
          const res = await fetch(`${baseUrl}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password: 'PasswordIncorrecta123!' }),
          });
          const json = (await res.json()) as ErrorRespuesta;
          const { idCorrelacion: _, ...sinCorr } = json;
          respuestasLogin.push({
            status: res.status,
            body: sinCorr,
            headers: cabecerasSinFecha(res),
          });
        }

        for (const r of respuestasLogin.slice(1)) {
          expect(r.status).toBe(respuestasLogin[0].status);
          expect(r.body).toEqual(respuestasLogin[0].body);
          expect(r.headers).toEqual(respuestasLogin[0].headers);
        }
      } finally {
        await prisma.usuario.deleteMany({
          where: { idUser: { in: [uSinVerif.idUser, uDemo.idUser] } },
        });
      }
    });

    it('ninguna respuesta ni registro contiene un secreto de enlace', async () => {
      const throttleEnvios = app.get(ThrottleEnviosService);
      const transporteSimulado = app.get(TransporteSimulado);
      throttleEnvios.purgarExpirados(Date.now() + 2 * 60 * 60 * 1000);
      transporteSimulado.limpiar();
      await prisma.$executeRaw`
        DELETE FROM f_enlace_cuenta WHERE id_user = ${idUserA}::uuid
      `;

      const registrosCapturados: string[] = [];
      const capturar = (msg: unknown) => {
        registrosCapturados.push(typeof msg === 'string' ? msg : JSON.stringify(msg));
      };
      const spyLog = vi.spyOn(Logger.prototype, 'log').mockImplementation(capturar);
      const spyError = vi.spyOn(Logger.prototype, 'error').mockImplementation(capturar);
      const spyWarn = vi.spyOn(Logger.prototype, 'warn').mockImplementation(capturar);

      try {
        const resRecup = await fetch(`${baseUrl}/auth/recuperacion`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: credencialesA.email }),
        });
        expect(resRecup.status).toBe(202);
        const bodyRecup = await resRecup.text();

        let secreto = '';
        await vi.waitFor(() => {
          const correo = transporteSimulado.ultimoPara(credencialesA.email);
          expect(correo).toBeDefined();
          secreto = correo!.url.split('#')[1];
          expect(secreto).toMatch(/^[A-Za-z0-9_-]{43}$/);
        });

        const resComp = await fetch(`${baseUrl}/auth/recuperacion/comprobacion`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ enlace: secreto }),
        });
        expect(resComp.status).toBe(204);
        const bodyComp = await resComp.text();

        expect(bodyRecup).not.toContain(secreto);
        expect(bodyComp).not.toContain(secreto);
        for (const linea of registrosCapturados) {
          expect(linea).not.toContain(secreto);
        }
      } finally {
        spyLog.mockRestore();
        spyError.mockRestore();
        spyWarn.mockRestore();
      }
    });
  });
});
