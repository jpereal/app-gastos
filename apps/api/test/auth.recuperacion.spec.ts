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
import { PrismaService } from '../src/prisma/prisma.service';
import { HashService } from '../src/auth/hash.service';
import { AuthRepository } from '../src/auth/auth.repository';
import { ThrottleEnviosService } from '../src/auth/throttle';
import { TransporteSimulado } from '../src/correo/simulado.transporte';
import { ErrorFilter } from '../src/common/error.filter';
import { DecimalInterceptor } from '../src/common/decimal.interceptor';
import { crearValidationPipe } from '../src/common/validation.pipe';

function cabecerasComparables(res: Response): Record<string, string> {
  const resultado: Record<string, string> = {};
  res.headers.forEach((valor, clave) => {
    const k = clave.toLowerCase();
    if (k !== 'date' && k !== 'etag') {
      resultado[k] = valor;
    }
  });
  return resultado;
}

describe('T394 · Petición de recuperación (RF-252, RF-253, RF-261, RN-034, RN-035, D-78)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let prisma: PrismaService;
  let hashService: HashService;
  let authRepository: AuthRepository;
  let throttleEnvios: ThrottleEnviosService;
  let transporteSimulado: TransporteSimulado;

  const ts = Date.now();
  const passwordComun = 'PasswordRecup123!';
  let passHashComun: string;

  let idVerificada: string;
  const emailVerificada = `recup_${ts}_verificada@ejemplo.com`;
  let idVerificada2: string;
  const emailVerificada2 = `recup_${ts}_verificada2@ejemplo.com`;
  let idSinVerificar: string;
  const emailSinVerificar = `recup_${ts}_sinverif@ejemplo.com`;
  let idDemo: string;
  const emailDemo = `recup_${ts}_demo@example.com`;
  const emailInexistente = `recup_${ts}_noexiste@ejemplo.com`;

  beforeAll(async () => {
    app = await NestFactory.create(AppModule.forRoot(), { logger: false });
    app.setGlobalPrefix('api');
    app.useGlobalFilters(new ErrorFilter());
    app.useGlobalInterceptors(new DecimalInterceptor());
    app.useGlobalPipes(crearValidationPipe());

    await app.listen(0);
    const servidor = app.getHttpServer() as { address: () => { port: number } };
    baseUrl = `http://127.0.0.1:${servidor.address().port}/api`;

    prisma = app.get(PrismaService);
    hashService = app.get(HashService);
    authRepository = app.get(AuthRepository);
    throttleEnvios = app.get(ThrottleEnviosService);
    transporteSimulado = app.get(TransporteSimulado);

    passHashComun = await hashService.hashearPassword(passwordComun);

    const u1 = await prisma.usuario.create({
      data: {
        email: emailVerificada,
        passHash: passHashComun,
        nombre: 'Verificada',
        codPais: 'ES',
        codMoneda: 'EUR',
        correoVerificadoEn: new Date(),
      },
    });
    idVerificada = u1.idUser;

    const u2 = await prisma.usuario.create({
      data: {
        email: emailVerificada2,
        passHash: passHashComun,
        nombre: 'Verificada Dos',
        codPais: 'ES',
        codMoneda: 'EUR',
        correoVerificadoEn: new Date(),
      },
    });
    idVerificada2 = u2.idUser;

    const u3 = await prisma.usuario.create({
      data: {
        email: emailSinVerificar,
        passHash: passHashComun,
        nombre: 'Sin Verificar',
        codPais: 'ES',
        codMoneda: 'EUR',
        correoVerificadoEn: null,
      },
    });
    idSinVerificar = u3.idUser;

    const u4 = await prisma.usuario.create({
      data: {
        email: emailDemo,
        passHash: passHashComun,
        nombre: 'Demo',
        codPais: 'ES',
        codMoneda: 'EUR',
        correoVerificadoEn: new Date(),
        esDemostracion: true,
      },
    });
    idDemo = u4.idUser;
  }, 60000);

  afterAll(async () => {
    try {
      if (prisma) {
        await prisma.usuario.deleteMany({
          where: { email: { contains: `recup_${ts}_` } },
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

  it('rechaza con 400 si el correo no tiene formato válido', async () => {
    const res = await fetch(`${baseUrl}/auth/recuperacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'no-es-un-correo' }),
    });
    expect(res.status).toBe(400);
  });

  it('responde 202 antes de buscar la cuenta (D-78)', async () => {
    throttleEnvios.purgarExpirados(Date.now() + 2 * 60 * 60 * 1000);

    let liberarBusqueda!: () => void;
    const esperaBusqueda = new Promise<void>((resolve) => {
      liberarBusqueda = resolve;
    });
    let busquedaTerminada = false;

    const origBuscar = authRepository.buscarPorEmail.bind(authRepository);
    const spyBuscar = vi
      .spyOn(authRepository, 'buscarPorEmail')
      .mockImplementation(async (email: string) => {
        await esperaBusqueda;
        busquedaTerminada = true;
        return origBuscar(email);
      });

    try {
      const res = await fetch(`${baseUrl}/auth/recuperacion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInexistente }),
      });

      expect(res.status).toBe(202);
      expect(busquedaTerminada).toBe(false);
    } finally {
      liberarBusqueda();
      await vi.waitFor(() => {
        expect(busquedaTerminada).toBe(true);
      });
      spyBuscar.mockRestore();
    }
  });

  it('los cinco casos de RF-252 dan el mismo estado, cuerpo y cabeceras, y solo el primero envía correo', async () => {
    throttleEnvios.purgarExpirados(Date.now() + 2 * 60 * 60 * 1000);
    transporteSimulado.limpiar();

    // Caso 1: cuenta verificada, no demo, dentro de límites
    const resVerificada = await fetch(`${baseUrl}/auth/recuperacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailVerificada }),
    });
    const cuerpoVerificada = await resVerificada.text();
    expect(resVerificada.status).toBe(202);
    expect(cuerpoVerificada).toBe('');

    await vi.waitFor(() => {
      const correo = transporteSimulado.ultimoPara(emailVerificada);
      expect(correo).toBeDefined();
      expect(correo?.tipo).toBe('recuperacion');
      expect(correo?.url).toMatch(/\/recuperar#[A-Za-z0-9_-]{43}$/);
    });

    // Caso 2: cuenta sin verificar
    const resSinVerif = await fetch(`${baseUrl}/auth/recuperacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailSinVerificar }),
    });
    const cuerpoSinVerif = await resSinVerif.text();

    // Caso 3: cuenta de demostración
    const resDemo = await fetch(`${baseUrl}/auth/recuperacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailDemo }),
    });
    const cuerpoDemo = await resDemo.text();

    // Caso 4: correo sin cuenta
    const resNoExiste = await fetch(`${baseUrl}/auth/recuperacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailInexistente }),
    });
    const cuerpoNoExiste = await resNoExiste.text();

    // Caso 5a: límite por cuenta superado (1/min sobre emailVerificada)
    const resLimiteCuenta = await fetch(`${baseUrl}/auth/recuperacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailVerificada }),
    });
    const cuerpoLimiteCuenta = await resLimiteCuenta.text();

    // Esperar un poco para que terminen las tareas en segundo plano
    await new Promise((r) => setTimeout(r, 150));

    for (const [res, cuerpo] of [
      [resSinVerif, cuerpoSinVerif],
      [resDemo, cuerpoDemo],
      [resNoExiste, cuerpoNoExiste],
      [resLimiteCuenta, cuerpoLimiteCuenta],
    ] as const) {
      expect(res.status).toBe(resVerificada.status);
      expect(cuerpo).toBe(cuerpoVerificada);
      expect(cabecerasComparables(res)).toEqual(cabecerasComparables(resVerificada));
    }

    // Solo el primer caso produjo un correo
    expect(transporteSimulado.obtenerEnviados().length).toBe(1);
    expect(transporteSimulado.ultimoPara(emailSinVerificar)).toBeUndefined();
    expect(transporteSimulado.ultimoPara(emailDemo)).toBeUndefined();
    expect(transporteSimulado.ultimoPara(emailInexistente)).toBeUndefined();

    // Verificar en BD que solo idVerificada tiene 1 enlace
    const enlacesSinVerif = await prisma.$queryRaw<Array<{ total: number }>>`
      SELECT count(*)::int AS total FROM f_enlace_cuenta WHERE id_user = ${idSinVerificar}::uuid
    `;
    const enlacesDemo = await prisma.$queryRaw<Array<{ total: number }>>`
      SELECT count(*)::int AS total FROM f_enlace_cuenta WHERE id_user = ${idDemo}::uuid
    `;
    const enlacesVerif = await prisma.$queryRaw<Array<{ total: number }>>`
      SELECT count(*)::int AS total FROM f_enlace_cuenta WHERE id_user = ${idVerificada}::uuid
    `;
    expect(enlacesSinVerif[0].total).toBe(0);
    expect(enlacesDemo[0].total).toBe(0);
    expect(enlacesVerif[0].total).toBe(1);
  });

  it('el límite por origen de red (RN-035) responde 202 igual y no envía correo (Caso 5b)', async () => {
    throttleEnvios.purgarExpirados(Date.now() + 2 * 60 * 60 * 1000);
    transporteSimulado.limpiar();

    // Consumir las 10 peticiones por hora desde la misma IP con un correo inexistente
    for (let i = 0; i < 10; i++) {
      const res = await fetch(`${baseUrl}/auth/recuperacion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInexistente }),
      });
      expect(res.status).toBe(202);
    }

    // Petición 11 con una cuenta verificada limpia: debe responder 202 y NO enviar nada
    const resBloqueada = await fetch(`${baseUrl}/auth/recuperacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailVerificada2 }),
    });
    expect(resBloqueada.status).toBe(202);
    expect(await resBloqueada.text()).toBe('');

    await new Promise((r) => setTimeout(r, 150));

    expect(transporteSimulado.obtenerEnviados().length).toBe(0);
    const enlacesVerif2 = await prisma.$queryRaw<Array<{ total: number }>>`
      SELECT count(*)::int AS total FROM f_enlace_cuenta WHERE id_user = ${idVerificada2}::uuid
    `;
    expect(enlacesVerif2[0].total).toBe(0);
  });

  it('un segundo envío de recuperación válido anula el enlace anterior (RN-034)', async () => {
    throttleEnvios.purgarExpirados(Date.now() + 2 * 60 * 60 * 1000);
    transporteSimulado.limpiar();

    // Retroceder el enlace existente de idVerificada más de 1 minuto
    await prisma.$executeRaw`
      UPDATE f_enlace_cuenta
      SET created_at = now() - interval '2 minutes'
      WHERE id_user = ${idVerificada}::uuid
    `;

    const res = await fetch(`${baseUrl}/auth/recuperacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: emailVerificada }),
    });
    expect(res.status).toBe(202);

    await vi.waitFor(() => {
      expect(transporteSimulado.obtenerEnviados().length).toBe(1);
    });

    const filas = await prisma.$queryRaw<
      Array<{ anulado_en: Date | null }>
    >`
      SELECT anulado_en
      FROM f_enlace_cuenta
      WHERE id_user = ${idVerificada}::uuid AND tipo = 'recuperacion'
      ORDER BY created_at ASC
    `;
    expect(filas.length).toBe(2);
    expect(filas[0].anulado_en).not.toBeNull();
    expect(filas[1].anulado_en).toBeNull();
  });
});
