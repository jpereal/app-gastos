import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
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
import { HashService } from '../src/auth/hash.service';
import { EnlacesService } from '../src/auth/enlaces.service';
import { TransporteSimulado } from '../src/correo/simulado.transporte';
import { ErrorFilter } from '../src/common/error.filter';
import { DecimalInterceptor } from '../src/common/decimal.interceptor';
import { crearValidationPipe } from '../src/common/validation.pipe';
import type { UsuarioPerfil } from '@gastos/shared';

function extraerCookies(res: Response): string {
  return res.headers
    .getSetCookie()
    .map((c) => c.split(';')[0])
    .join('; ');
}

function extraerSecretoDeUrl(url: string): string {
  const idx = url.indexOf('#');
  if (idx === -1) {
    throw new Error(`La URL no contiene fragmento: ${url}`);
  }
  return url.slice(idx + 1);
}

describe('T392 · Verificación del correo (RF-248, RF-256, RF-262, RN-033)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;
  let hashService: HashService;
  let enlacesService: EnlacesService;
  let transporteSimulado: TransporteSimulado;

  const ts = Date.now();
  const passwordComun = 'PasswordVerif123!';

  beforeAll(async () => {
    app = await NestFactory.create(AppModule.forRoot(), { logger: false });
    app.use(cookieParser());
    app.setGlobalPrefix('api');
    app.useGlobalFilters(new ErrorFilter());
    app.useGlobalInterceptors(new DecimalInterceptor());
    app.useGlobalPipes(crearValidationPipe());

    await app.listen(0);
    const servidor = app.getHttpServer() as { address: () => { port: number } };
    baseUrl = `http://127.0.0.1:${servidor.address().port}/api`;

    prisma = app.get(PrismaService);
    hashService = app.get(HashService);
    enlacesService = app.get(EnlacesService);
    transporteSimulado = app.get(TransporteSimulado);
  }, 60000);

  afterAll(async () => {
    try {
      if (prisma) {
        await prisma.usuario.deleteMany({
          where: { email: { contains: `verif_${ts}_` } },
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

  it('verificación correcta marca correo_verificado_en, abre sesión y segundo uso responde 410 ENLACE_NO_VALIDO', async () => {
    const email = `verif_${ts}_ok@ejemplo.com`;
    const resReg = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        password: passwordComun,
        nombre: 'Ana Verif',
        codPais: 'ES',
        codMoneda: 'EUR',
      }),
    });
    expect(resReg.status).toBe(201);

    let secreto = '';
    await vi.waitFor(() => {
      const correo = transporteSimulado.ultimoPara(email);
      expect(correo).toBeDefined();
      secreto = extraerSecretoDeUrl(correo!.url);
    });

    const resVerif = await fetch(`${baseUrl}/auth/verificacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enlace: secreto }),
    });
    expect(resVerif.status).toBe(200);
    const perfil = (await resVerif.json()) as UsuarioPerfil;
    expect(perfil.email).toBe(email);

    const cookies = extraerCookies(resVerif);
    expect(cookies).toContain('access_token=');
    expect(cookies).toContain('refresh_token=');

    // Sesión abierta después
    const resMe = await fetch(`${baseUrl}/auth/me`, {
      headers: { Cookie: cookies },
    });
    expect(resMe.status).toBe(200);

    // correo_verificado_en poblado en BD
    const usuarioDb = await prisma.usuario.findFirstOrThrow({ where: { email } });
    expect(usuarioDb.correoVerificadoEn).not.toBeNull();
    const fechaVerifInicial = usuarioDb.correoVerificadoEn!;

    // Segundo uso del mismo enlace -> 410 ENLACE_NO_VALIDO
    const resSegundo = await fetch(`${baseUrl}/auth/verificacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enlace: secreto }),
    });
    expect(resSegundo.status).toBe(410);
    const errSegundo = (await resSegundo.json()) as { codigo: string };
    expect(errSegundo.codigo).toBe('ENLACE_NO_VALIDO');

    // correo_verificado_en no vuelve a NULL ni cambia
    const usuarioDespues = await prisma.usuario.findFirstOrThrow({ where: { email } });
    expect(usuarioDespues.correoVerificadoEn?.getTime()).toBe(fechaVerifInicial.getTime());
  });

  it('enlace caducado, anulado y de recuperación responden 410 ENLACE_NO_VALIDO', async () => {
    const email = `verif_${ts}_estados@ejemplo.com`;
    const passHash = await hashService.hashearPassword(passwordComun);
    const usuario = await prisma.usuario.create({
      data: {
        email,
        passHash,
        nombre: 'Estados',
        codPais: 'ES',
        codMoneda: 'EUR',
      },
    });

    // 1. Enlace caducado
    const enlaceCaducado = await enlacesService.crear(usuario.idUser, 'verificacion');
    await prisma.enlaceCuenta.updateMany({
      where: { idUser: usuario.idUser, tipo: 'verificacion' },
      data: {
        createdAt: new Date(Date.now() - 25 * 3600_000),
        expiraEn: new Date(Date.now() - 60_000),
      },
    });

    const resCad = await fetch(`${baseUrl}/auth/verificacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enlace: enlaceCaducado.secreto }),
    });
    expect(resCad.status).toBe(410);
    expect(((await resCad.json()) as { codigo: string }).codigo).toBe('ENLACE_NO_VALIDO');

    // 2. Enlace anulado por uno nuevo
    const enlace1 = await enlacesService.crear(usuario.idUser, 'verificacion');
    const enlace2 = await enlacesService.crear(usuario.idUser, 'verificacion');
    void enlace2;

    const resAnulado = await fetch(`${baseUrl}/auth/verificacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enlace: enlace1.secreto }),
    });
    expect(resAnulado.status).toBe(410);
    expect(((await resAnulado.json()) as { codigo: string }).codigo).toBe('ENLACE_NO_VALIDO');

    // 3. Enlace de tipo recuperación usado en /auth/verificacion
    const enlaceRecup = await enlacesService.crear(usuario.idUser, 'recuperacion');
    const resRecup = await fetch(`${baseUrl}/auth/verificacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enlace: enlaceRecup.secreto }),
    });
    expect(resRecup.status).toBe(410);
    expect(((await resRecup.json()) as { codigo: string }).codigo).toBe('ENLACE_NO_VALIDO');

    // La cuenta sigue sin verificar
    const usuarioFinal = await prisma.usuario.findUniqueOrThrow({ where: { idUser: usuario.idUser } });
    expect(usuarioFinal.correoVerificadoEn).toBeNull();
  });

  it('con cookie de otra cuenta: enlace válido la revoca y entra en la verificada; enlace inválido no toca la sesión (RF-262)', async () => {
    const emailA = `verif_${ts}_otra_a@ejemplo.com`;
    const emailB = `verif_${ts}_otra_b@ejemplo.com`;
    const passHash = await hashService.hashearPassword(passwordComun);

    await prisma.usuario.create({
      data: {
        email: emailA,
        passHash,
        nombre: 'Cuenta A',
        codPais: 'ES',
        codMoneda: 'EUR',
        correoVerificadoEn: new Date(),
      },
    });
    const usuarioB = await prisma.usuario.create({
      data: {
        email: emailB,
        passHash,
        nombre: 'Cuenta B',
        codPais: 'ES',
        codMoneda: 'EUR',
      },
    });

    // Sesión abierta en Cuenta A
    const resLoginA = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailA, password: passwordComun }),
    });
    expect(resLoginA.status).toBe(200);
    const cookiesA = extraerCookies(resLoginA);

    // 1. Enlace que no vale con cookie de A -> 410 y sesión de A intacta
    const resInvalido = await fetch(`${baseUrl}/auth/verificacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
      body: JSON.stringify({ enlace: 'A'.repeat(43) }),
    });
    expect(resInvalido.status).toBe(410);

    const resMeA = await fetch(`${baseUrl}/auth/me`, { headers: { Cookie: cookiesA } });
    expect(resMeA.status).toBe(200);

    // 2. Enlace válido de B con cookie de A -> revoca A y entra en B
    const enlaceB = await enlacesService.crear(usuarioB.idUser, 'verificacion');
    const resVerifB = await fetch(`${baseUrl}/auth/verificacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookiesA },
      body: JSON.stringify({ enlace: enlaceB.secreto }),
    });
    expect(resVerifB.status).toBe(200);
    const perfilB = (await resVerifB.json()) as UsuarioPerfil;
    expect(perfilB.email).toBe(emailB);

    const cookiesB = extraerCookies(resVerifB);
    const resMeB = await fetch(`${baseUrl}/auth/me`, { headers: { Cookie: cookiesB } });
    expect(resMeB.status).toBe(200);
    expect(((await resMeB.json()) as UsuarioPerfil).email).toBe(emailB);

    // La sesión previa de A quedó revocada (refresh falla con 401)
    const resRefreshA = await fetch(`${baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { Cookie: cookiesA },
    });
    expect(resRefreshA.status).toBe(401);
  });

  it('enlace con formato inválido responde 400 VALIDACION', async () => {
    const res = await fetch(`${baseUrl}/auth/verificacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enlace: 'corto' }),
    });
    expect(res.status).toBe(400);
    expect(((await res.json()) as { codigo: string }).codigo).toBe('VALIDACION');
  });
});
