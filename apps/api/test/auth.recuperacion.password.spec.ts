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
import { AuthRepository } from '../src/auth/auth.repository';
import { AuthService } from '../src/auth/auth.service';
import { ErrorFilter } from '../src/common/error.filter';
import { DecimalInterceptor } from '../src/common/decimal.interceptor';
import { crearValidationPipe } from '../src/common/validation.pipe';

function extraerCookies(res: Response): string {
  return res.headers
    .getSetCookie()
    .map((c) => c.split(';')[0])
    .join('; ');
}

describe('T395 · Comprobación del enlace y contraseña nueva (RF-254, RF-255, RF-256, RF-262, RN-001)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;
  let hashService: HashService;
  let enlacesService: EnlacesService;

  const ts = Date.now();
  const passwordInicial = 'PasswordRecup123!';
  const emailPrincipal = `recup_pwd_${ts}_1@ejemplo.com`;
  let idPrincipal: string;

  const emailOtra = `recup_pwd_${ts}_otra@ejemplo.com`;
  let idOtra: string;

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

    const passHash = await hashService.hashearPassword(passwordInicial);
    const u1 = await prisma.usuario.create({
      data: {
        email: emailPrincipal,
        passHash,
        nombre: 'Principal',
        codPais: 'ES',
        codMoneda: 'EUR',
        correoVerificadoEn: new Date(),
      },
    });
    idPrincipal = u1.idUser;

    const u2 = await prisma.usuario.create({
      data: {
        email: emailOtra,
        passHash,
        nombre: 'Otra',
        codPais: 'ES',
        codMoneda: 'EUR',
        correoVerificadoEn: new Date(),
      },
    });
    idOtra = u2.idUser;
  }, 60000);

  afterAll(async () => {
    try {
      if (prisma) {
        await prisma.usuario.deleteMany({
          where: { email: { contains: `recup_pwd_${ts}_` } },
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

  it('comprobar dos veces sigue valiendo y no gasta el enlace; comprobar con sesión previa la revoca', async () => {
    // Iniciar sesión en otra cuenta
    const resLoginOtra = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailOtra, password: passwordInicial }),
    });
    expect(resLoginOtra.status).toBe(200);
    const cookiesOtra = extraerCookies(resLoginOtra);

    const { secreto } = await enlacesService.crear(idPrincipal, 'recuperacion');

    // Primera comprobación sin cookie
    const resComp1 = await fetch(`${baseUrl}/auth/recuperacion/comprobacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enlace: secreto }),
    });
    expect(resComp1.status).toBe(204);

    // Segunda comprobación con la cookie de la otra cuenta (RF-262: revoca y borra cookies)
    const resComp2 = await fetch(`${baseUrl}/auth/recuperacion/comprobacion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookiesOtra,
      },
      body: JSON.stringify({ enlace: secreto }),
    });
    expect(resComp2.status).toBe(204);

    // El refresh de la otra cuenta quedó revocado
    const resRefreshOtra = await fetch(`${baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { Cookie: cookiesOtra },
    });
    expect(resRefreshOtra.status).toBe(401);

    // El enlace sigue siendo válido una tercera vez
    const resComp3 = await fetch(`${baseUrl}/auth/recuperacion/comprobacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enlace: secreto }),
    });
    expect(resComp3.status).toBe(204);
  });

  it('contraseña inválida responde 400 sin gastar el enlace, y luego acepta la misma contraseña que la anterior', async () => {
    const { secreto } = await enlacesService.crear(idPrincipal, 'recuperacion');

    // Contraseña inválida (sin número ni especial)
    const resInvalida = await fetch(`${baseUrl}/auth/recuperacion/password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enlace: secreto, password: 'sololetras' }),
    });
    expect(resInvalida.status).toBe(400);

    // El enlace sigue válido y acepta la misma contraseña que tenía (RF-254)
    const resMisma = await fetch(`${baseUrl}/auth/recuperacion/password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enlace: secreto, password: passwordInicial }),
    });
    expect(resMisma.status).toBe(204);

    // Segundo uso responde 410 ENLACE_NO_VALIDO
    const resSegundoUso = await fetch(`${baseUrl}/auth/recuperacion/password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enlace: secreto, password: 'NuevaPassword123!' }),
    });
    expect(resSegundoUso.status).toBe(410);
    const bodySegundo = (await resSegundoUso.json()) as { codigo: string };
    expect(bodySegundo.codigo).toBe('ENLACE_NO_VALIDO');
  });

  it('guardar contraseña nueva revoca sesiones de dos dispositivos, no abre sesión y permite entrar con la nueva', async () => {
    // Abrir sesiones en dos dispositivos para idPrincipal
    const resDisp1 = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailPrincipal, password: passwordInicial }),
    });
    expect(resDisp1.status).toBe(200);
    const cookiesDisp1 = extraerCookies(resDisp1);

    const resDisp2 = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailPrincipal, password: passwordInicial }),
    });
    expect(resDisp2.status).toBe(200);
    const cookiesDisp2 = extraerCookies(resDisp2);

    const { secreto } = await enlacesService.crear(idPrincipal, 'recuperacion');
    const passwordNueva = 'PasswordNueva999!';

    const resGuardar = await fetch(`${baseUrl}/auth/recuperacion/password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enlace: secreto, password: passwordNueva }),
    });
    expect(resGuardar.status).toBe(204);

    // No abre sesión: las cookies devueltas deben ser de borrado (Max-Age=0)
    const setCookies = resGuardar.headers.getSetCookie();
    expect(setCookies.some((c) => c.startsWith('access_token=;'))).toBe(true);
    expect(setCookies.some((c) => c.startsWith('refresh_token=;'))).toBe(true);

    // Ambas sesiones previas quedan revocadas
    const resRef1 = await fetch(`${baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { Cookie: cookiesDisp1 },
    });
    const resRef2 = await fetch(`${baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { Cookie: cookiesDisp2 },
    });
    expect(resRef1.status).toBe(401);
    expect(resRef2.status).toBe(401);

    // No puede entrar con la antigua
    const resLoginVieja = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailPrincipal, password: passwordInicial }),
    });
    expect(resLoginVieja.status).toBe(401);

    // Entra con la nueva
    const resLoginNueva = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailPrincipal, password: passwordNueva }),
    });
    expect(resLoginNueva.status).toBe(200);
  });

  it('enlace caducado y enlace de verificación responden 410 sin tocar la sesión existente', async () => {
    // Sesión activa en otra cuenta
    const resLoginOtra = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailOtra, password: passwordInicial }),
    });
    expect(resLoginOtra.status).toBe(200);
    const cookiesOtra = extraerCookies(resLoginOtra);

    // Enlace caducado
    const { secreto: secretoCad } = await enlacesService.crear(idPrincipal, 'recuperacion');
    const tokenHashCad = hashService.hashearToken(secretoCad);
    await prisma.$executeRaw`
      UPDATE f_enlace_cuenta
      SET created_at = now() - interval '2 hours',
          expira_en = now() - interval '1 hour'
      WHERE token_hash = ${tokenHashCad}
    `;

    const resCompCad = await fetch(`${baseUrl}/auth/recuperacion/comprobacion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookiesOtra,
      },
      body: JSON.stringify({ enlace: secretoCad }),
    });
    expect(resCompCad.status).toBe(410);

    const resPwdCad = await fetch(`${baseUrl}/auth/recuperacion/password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enlace: secretoCad, password: 'OtraPassword123!' }),
    });
    expect(resPwdCad.status).toBe(410);

    // Enlace de verificación usado en recuperación
    const { secreto: secretoVerif } = await enlacesService.crear(idOtra, 'verificacion');

    const resCompVerif = await fetch(`${baseUrl}/auth/recuperacion/comprobacion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookiesOtra,
      },
      body: JSON.stringify({ enlace: secretoVerif }),
    });
    expect(resCompVerif.status).toBe(410);

    const resPwdVerif = await fetch(`${baseUrl}/auth/recuperacion/password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enlace: secretoVerif, password: 'OtraPassword123!' }),
    });
    expect(resPwdVerif.status).toBe(410);

    // La sesión de la otra cuenta sigue intacta porque los enlaces no valían (RF-262)
    const resMeOtra = await fetch(`${baseUrl}/auth/me`, {
      headers: { Cookie: cookiesOtra },
    });
    expect(resMeOtra.status).toBe(200);
  });

  it('si falla al guardar la contraseña nueva, el enlace de recuperación no queda gastado (rollback)', async () => {
    const { secreto } = await enlacesService.crear(idPrincipal, 'recuperacion');
    const authService = app.get(AuthService);
    const authRepository = app.get(AuthRepository);

    vi.spyOn(authRepository, 'actualizarPassword').mockRejectedValueOnce(
      new Error('Fallo simulado al actualizar contraseña'),
    );

    await expect(
      authService.guardarPasswordRecuperada(secreto, 'PasswordNuevaRollback1!'),
    ).rejects.toThrow('Fallo simulado al actualizar contraseña');

    // El enlace sigue sin gastarse en la base
    const tokenHash = hashService.hashearToken(secreto);
    const enlaceDb = await prisma.enlaceCuenta.findUnique({
      where: { tokenHash },
    });
    expect(enlaceDb?.usadoEn).toBeNull();

    // Un segundo intento sin fallo guarda la contraseña y gasta el enlace
    const resPwd = await fetch(`${baseUrl}/auth/recuperacion/password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enlace: secreto, password: 'PasswordNuevaRollback1!' }),
    });
    expect(resPwd.status).toBe(204);
  });
});
