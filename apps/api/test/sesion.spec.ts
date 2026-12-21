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
import { HashService } from '../src/auth/hash.service';
import type { UsuarioPerfil } from '@gastos/shared';

function extraerCookie(res: Response, nombre: string): string | undefined {
  const setCookies = res.headers.getSetCookie();
  const encontrada = setCookies.find((c) => c.startsWith(`${nombre}=`));
  if (!encontrada) return undefined;
  return encontrada.split(';')[0].split('=')[1];
}

function crearCookieHeader(access?: string, refresh?: string): string {
  const partes: string[] = [];
  if (access) partes.push(`access_token=${access}`);
  if (refresh) partes.push(`refresh_token=${refresh}`);
  return partes.join('; ');
}

describe('T103 · Prueba del ciclo de tokens (RF-024 a RF-027, Dep: T094)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;
  let hashService: HashService;

  const timestamp = Date.now();
  const passwordInicial = 'PasswordSegura123!';
  const usuarioPrueba = {
    email: `sesion_tokens_${timestamp}@ejemplo.com`,
    password: passwordInicial,
    nombre: 'Usuario Sesion',
    codPais: 'ES',
    codMoneda: 'EUR',
  };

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
    hashService = app.get(HashService);

    // Registro del usuario inicial (RF-016: alta sin sesión; se verifica para probar el ciclo de tokens)
    const resReg = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(usuarioPrueba),
    });
    expect(resReg.status).toBe(201);

    await prisma.usuario.updateMany({
      where: { email: usuarioPrueba.email.toLowerCase() },
      data: { correoVerificadoEn: new Date() },
    });
  }, 60000);

  afterAll(async () => {
    try {
      if (prisma) {
        await prisma.usuario.deleteMany({
          where: {
            email: {
              contains: `sesion_tokens_`,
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

  describe('1. Caducidad e integridad de tokens', () => {
    it('un access_token manipulado o con firma inválida devuelve 401 NO_AUTENTICADO', async () => {
      const tokenManipulado = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0In0.invalida';
      const res = await fetch(`${baseUrl}/auth/me`, {
        headers: {
          Cookie: `access_token=${tokenManipulado}`,
        },
      });

      expect(res.status).toBe(401);
      const json = (await res.json()) as { codigo: string };
      expect(json.codigo).toBe('NO_AUTENTICADO');
    });

    it('un refresh_token no existente devuelve 401 SESION_EXPIRADA', async () => {
      const res = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: {
          Cookie: 'refresh_token=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
        },
      });

      expect(res.status).toBe(401);
      const json = (await res.json()) as { codigo: string };
      expect(json.codigo).toBe('SESION_EXPIRADA');
    });

    it('un refresh_token con fecha de expiración pasada devuelve 401 SESION_EXPIRADA', async () => {
      const user = await prisma.usuario.findFirst({
        where: { email: usuarioPrueba.email.toLowerCase() },
      });
      expect(user).toBeDefined();

      const tokenCaducadoHex = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
      const tokenHash = hashService.hashearToken(tokenCaducadoHex);

      // Insertar token caducado directamente en base de datos
      await prisma.refreshToken.create({
        data: {
          idUser: user!.idUser,
          idFamilia: '11111111-1111-1111-1111-111111111111',
          tokenHash,
          expiraEn: new Date(Date.now() - 60000), // Expirado hace un minuto
        },
      });

      const res = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: {
          Cookie: `refresh_token=${tokenCaducadoHex}`,
        },
      });

      expect(res.status).toBe(401);
      const json = (await res.json()) as { codigo: string };
      expect(json.codigo).toBe('SESION_EXPIRADA');
    });
  });

  describe('2. Refresco con rotación (RF-024, RF-025)', () => {
    it('refrescar con token válido emite nuevo par y marca el anterior como usado en la misma familia', async () => {
      // Iniciar sesión para obtener par nuevo
      const resLogin = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: usuarioPrueba.email,
          password: usuarioPrueba.password,
        }),
      });
      expect(resLogin.status).toBe(200);

      const accessInicial = extraerCookie(resLogin, 'access_token');
      const refreshInicial = extraerCookie(resLogin, 'refresh_token');
      expect(accessInicial).toBeDefined();
      expect(refreshInicial).toBeDefined();

      // Esperar 1.05s para garantizar que la marca temporal de JWT (iat en segundos) avance
      await new Promise((resolve) => setTimeout(resolve, 1050));

      // Ejecutar refresco
      const resRefresh = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: {
          Cookie: `refresh_token=${refreshInicial}`,
        },
      });
      expect(resRefresh.status).toBe(204);

      const accessNuevo = extraerCookie(resRefresh, 'access_token');
      const refreshNuevo = extraerCookie(resRefresh, 'refresh_token');
      expect(accessNuevo).toBeDefined();
      expect(refreshNuevo).toBeDefined();

      // Rotación: los tokens nuevos son diferentes
      expect(accessNuevo).not.toBe(accessInicial);
      expect(refreshNuevo).not.toBe(refreshInicial);

      // El nuevo access_token es plenamente válido
      const resMe = await fetch(`${baseUrl}/auth/me`, {
        headers: {
          Cookie: `access_token=${accessNuevo}`,
        },
      });
      expect(resMe.status).toBe(200);
      const perfil = (await resMe.json()) as UsuarioPerfil;
      expect(perfil.email).toBe(usuarioPrueba.email.toLowerCase());
    });
  });

  describe('3. Detección de reuso de token de refresco (RF-024, D-10)', () => {
    it('presentar un token ya usado dispara detección de reuso y revoca la familia completa', async () => {
      // Iniciar sesión
      const resLogin = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: usuarioPrueba.email,
          password: usuarioPrueba.password,
        }),
      });
      expect(resLogin.status).toBe(200);

      const refresh1 = extraerCookie(resLogin, 'refresh_token')!;
      expect(refresh1).toBeDefined();

      // Primer refresco legítimo: de refresh1 se genera refresh2
      const resRefresh1 = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { Cookie: `refresh_token=${refresh1}` },
      });
      expect(resRefresh1.status).toBe(204);
      const refresh2 = extraerCookie(resRefresh1, 'refresh_token')!;
      expect(refresh2).toBeDefined();
      expect(refresh2).not.toBe(refresh1);

      // ATAQUE/REUSO: se vuelve a presentar refresh1 que ya fue usado
      const resReuso = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { Cookie: `refresh_token=${refresh1}` },
      });
      expect(resReuso.status).toBe(401);
      const jsonReuso = (await resReuso.json()) as { codigo: string };
      expect(jsonReuso.codigo).toBe('SESION_EXPIRADA');

      // Comprobar que la familia completa quedó revocada:
      // El refresh2 (que era el token legítimo en vuelo) ahora TAMBIÉN falla con 401
      const resRefresh2TrasReuso = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { Cookie: `refresh_token=${refresh2}` },
      });
      expect(resRefresh2TrasReuso.status).toBe(401);
      const jsonTrasReuso = (await resRefresh2TrasReuso.json()) as { codigo: string };
      expect(jsonTrasReuso.codigo).toBe('SESION_EXPIRADA');
    });

    it('dos refrescos simultáneos del mismo token no dejan dos tokens activos de la misma familia (EM-027)', async () => {
      for (let i = 0; i < 5; i++) {
        const resLogin = await fetch(`${baseUrl}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: usuarioPrueba.email,
            password: usuarioPrueba.password,
          }),
        });
        expect(resLogin.status).toBe(200);
        const refreshToken = extraerCookie(resLogin, 'refresh_token')!;

        const hash = hashService.hashearToken(refreshToken);
        const tokenRec = await prisma.refreshToken.findUnique({ where: { tokenHash: hash } });
        const idFamilia = tokenRec!.idFamilia;

        const [res1, res2] = await Promise.all([
          fetch(`${baseUrl}/auth/refresh`, {
            method: 'POST',
            headers: { Cookie: `refresh_token=${refreshToken}` },
          }),
          fetch(`${baseUrl}/auth/refresh`, {
            method: 'POST',
            headers: { Cookie: `refresh_token=${refreshToken}` },
          }),
        ]);

        const statuses = [res1.status, res2.status].sort();
        expect(statuses).toEqual([204, 401]);

        const resGanador = res1.status === 204 ? res1 : res2;
        const nuevoToken = extraerCookie(resGanador, 'refresh_token');
        expect(nuevoToken).toBeDefined();
        const resNuevo = await fetch(`${baseUrl}/auth/refresh`, {
          method: 'POST',
          headers: { Cookie: `refresh_token=${nuevoToken!}` },
        });
        expect(resNuevo.status).toBe(401);

        const activos = await prisma.refreshToken.count({
          where: {
            idFamilia,
            usadoEn: null,
            revocadoEn: null,
          },
        });
        expect(activos).toBeLessThanOrEqual(1);
      }
    });
  });

  describe('4. Revocación al cerrar sesión (RF-026)', () => {
    it('cerrar sesión revoca el token en base de datos e impide su uso posterior para refrescar', async () => {
      // Iniciar sesión
      const resLogin = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: usuarioPrueba.email,
          password: usuarioPrueba.password,
        }),
      });
      expect(resLogin.status).toBe(200);

      const access = extraerCookie(resLogin, 'access_token')!;
      const refresh = extraerCookie(resLogin, 'refresh_token')!;

      // Cerrar sesión
      const resLogout = await fetch(`${baseUrl}/auth/logout`, {
        method: 'POST',
        headers: {
          Cookie: crearCookieHeader(access, refresh),
        },
      });
      expect(resLogout.status).toBe(204);

      // Las cookies enviadas por Set-Cookie tienen Max-Age=0 (borrado)
      const setCookies = resLogout.headers.getSetCookie();
      expect(setCookies.some((c) => c.includes('access_token=;') || c.includes('Max-Age=0'))).toBe(
        true,
      );
      expect(setCookies.some((c) => c.includes('refresh_token=;') || c.includes('Max-Age=0'))).toBe(
        true,
      );

      // Intentar refrescar con el token que se acaba de cerrar devuelve 401
      const resIntentoRefresh = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: {
          Cookie: `refresh_token=${refresh}`,
        },
      });
      expect(resIntentoRefresh.status).toBe(401);
      const json = (await resIntentoRefresh.json()) as { codigo: string };
      expect(json.codigo).toBe('SESION_EXPIRADA');
    });

    it('cerrar sesión enviando solo refresh_token revoca la sesión en base de datos (EM-026)', async () => {
      const resLogin = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: usuarioPrueba.email,
          password: usuarioPrueba.password,
        }),
      });
      expect(resLogin.status).toBe(200);

      const refresh = extraerCookie(resLogin, 'refresh_token')!;

      const resLogout = await fetch(`${baseUrl}/auth/logout`, {
        method: 'POST',
        headers: {
          Cookie: `refresh_token=${refresh}`,
        },
      });
      expect(resLogout.status).toBe(204);

      const setCookies = resLogout.headers.getSetCookie();
      expect(setCookies.some((c) => c.includes('access_token=;') && c.includes('Max-Age=0'))).toBe(true);
      expect(setCookies.some((c) => c.includes('refresh_token=;') && c.includes('Max-Age=0'))).toBe(true);

      const resIntentoRefresh = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: {
          Cookie: `refresh_token=${refresh}`,
        },
      });
      expect(resIntentoRefresh.status).toBe(401);
      const json = (await resIntentoRefresh.json()) as { codigo: string };
      expect(json.codigo).toBe('SESION_EXPIRADA');
    });
  });

  describe('5. Revocación total al cambiar la contraseña (RF-027, Dep: T094)', () => {
    it('cambiar la contraseña revoca todas las sesiones y familias activas del usuario', async () => {
      // Simular dos sesiones iniciadas ("Dispositivo A" y "Dispositivo B")
      const resSesionA = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: usuarioPrueba.email,
          password: usuarioPrueba.password,
        }),
      });
      expect(resSesionA.status).toBe(200);
      const accessA = extraerCookie(resSesionA, 'access_token')!;
      const refreshA = extraerCookie(resSesionA, 'refresh_token')!;

      const resSesionB = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: usuarioPrueba.email,
          password: usuarioPrueba.password,
        }),
      });
      expect(resSesionB.status).toBe(200);
      const refreshB = extraerCookie(resSesionB, 'refresh_token')!;

      // Desde dispositivo A se cambia la contraseña
      const nuevaPassword = 'PasswordNueva456!';
      const resCambioPass = await fetch(`${baseUrl}/usuarios/me/password`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: `access_token=${accessA}`,
        },
        body: JSON.stringify({
          passwordActual: usuarioPrueba.password,
          passwordNueva: nuevaPassword,
        }),
      });
      expect(resCambioPass.status).toBe(204);

      // Actualizar la contraseña del usuario en el fixture
      usuarioPrueba.password = nuevaPassword;

      // El refresh token de la sesión A queda revocado
      const resRefreshA = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { Cookie: `refresh_token=${refreshA}` },
      });
      expect(resRefreshA.status).toBe(401);

      // El refresh token de la sesión B (otro dispositivo) TAMBIÉN queda revocado
      const resRefreshB = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { Cookie: `refresh_token=${refreshB}` },
      });
      expect(resRefreshB.status).toBe(401);

      // Se puede volver a iniciar sesión con la nueva contraseña
      const resNuevoLogin = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: usuarioPrueba.email,
          password: nuevaPassword,
        }),
      });
      expect(resNuevoLogin.status).toBe(200);
    });
  });
});
