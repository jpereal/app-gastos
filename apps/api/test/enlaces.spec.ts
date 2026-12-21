import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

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

import { EnlacesRepository } from '../src/auth/enlaces.repository';
import { EnlacesService } from '../src/auth/enlaces.service';
import { HashService } from '../src/auth/hash.service';
import type { ConfiguracionEntorno } from '../src/config/env';
import { PrismaService } from '../src/prisma/prisma.service';

const configPrueba: ConfiguracionEntorno = {
  DATABASE_URL: process.env.DATABASE_URL!,
  DATABASE_URL_UNPOOLED: process.env.DATABASE_URL_UNPOOLED!,
  JWT_SECRET: 'clave-prueba',
  JWT_ACCESS_TTL: '15m',
  JWT_REFRESH_TTL: '7d',
  CORS_ORIGIN: 'http://localhost:4200',
  NODE_ENV: 'test',
  PROCESO_PROGRAMADO_ACTIVO: false,
  CORREO_TRANSPORTE: 'simulado',
  CORREO_REMITENTE: 'no-responder@puntoclaro.es',
  URL_PUBLICA: 'https://puntoclaro.es',
  accessTtlMs: 900_000,
  refreshTtlMs: 604_800_000,
};

describe('EnlacesService y EnlacesRepository (T388, RN-034, RF-256, D-75, D-79)', () => {
  const prisma = new PrismaService();
  const hashService = new HashService();
  const repo = new EnlacesRepository(prisma);
  const service = new EnlacesService(repo, hashService, configPrueba);

  let idUsuarioPrueba: string;

  beforeAll(async () => {
    await prisma.$connect();
    const usuario = await prisma.usuario.create({
      data: {
        email: `enlaces-test-${Date.now()}@example.com`,
        passHash: 'hash-irrelevant',
        nombre: 'Prueba',
        codPais: 'ES',
        codMoneda: 'EUR',
      },
    });
    idUsuarioPrueba = usuario.idUser;
  });

  afterAll(async () => {
    if (idUsuarioPrueba) {
      await prisma.usuario.delete({ where: { idUser: idUsuarioPrueba } }).catch(() => {});
    }
    await prisma.$disconnect();
  });

  it('genera secreto base64url de 43 caracteres, URL con URL_PUBLICA en el fragmento y solo guarda el SHA-256 en la base', async () => {
    const generado = await service.crear(idUsuarioPrueba, 'verificacion');

    expect(generado.secreto).toHaveLength(43);
    expect(generado.secreto).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(generado.url).toBe(`https://puntoclaro.es/verificar#${generado.secreto}`);

    const filas = await prisma.enlaceCuenta.findMany({
      where: { idUser: idUsuarioPrueba },
    });
    expect(filas.length).toBeGreaterThanOrEqual(1);
    for (const fila of filas) {
      expect(fila.tokenHash).not.toBe(generado.secreto);
      expect(fila.tokenHash).toHaveLength(64);
    }
    const hashEsperado = hashService.hashearToken(generado.secreto);
    expect(filas.some((f) => f.tokenHash === hashEsperado)).toBe(true);
  });

  it('gasta el enlace una sola vez y devuelve la dueña; un segundo intento devuelve null', async () => {
    const { secreto } = await service.crear(idUsuarioPrueba, 'verificacion');

    const primera = await service.gastar(secreto, 'verificacion');
    expect(primera).toBe(idUsuarioPrueba);

    const segunda = await service.gastar(secreto, 'verificacion');
    expect(segunda).toBeNull();
  });

  it('dos gastos simultáneos a la vez: solo uno gana', async () => {
    const { secreto } = await service.crear(idUsuarioPrueba, 'verificacion');

    const [res1, res2] = await Promise.all([
      service.gastar(secreto, 'verificacion'),
      service.gastar(secreto, 'verificacion'),
    ]);

    const ganadores = [res1, res2].filter((r) => r !== null);
    expect(ganadores).toEqual([idUsuarioPrueba]);
  });

  it('crear un nuevo enlace anula los anteriores del mismo tipo y cuenta, sin anular el otro tipo', async () => {
    const verif1 = await service.crear(idUsuarioPrueba, 'verificacion');
    const recup1 = await service.crear(idUsuarioPrueba, 'recuperacion');
    expect(recup1.url).toBe(`https://puntoclaro.es/recuperar#${recup1.secreto}`);

    const verif2 = await service.crear(idUsuarioPrueba, 'verificacion');

    expect(await service.gastar(verif1.secreto, 'verificacion')).toBeNull();
    expect(await service.comprobarRecuperacion(recup1.secreto)).toBe(true);
    expect(await service.gastar(verif2.secreto, 'verificacion')).toBe(idUsuarioPrueba);
  });

  it('rechaza un enlace del otro tipo', async () => {
    const verif = await service.crear(idUsuarioPrueba, 'verificacion');
    expect(await service.gastar(verif.secreto, 'recuperacion')).toBeNull();
    expect(await service.comprobarRecuperacion(verif.secreto)).toBe(false);
    // Sigue válido para su tipo
    expect(await service.gastar(verif.secreto, 'verificacion')).toBe(idUsuarioPrueba);
  });

  it('comprobarRecuperacion no gasta el enlace; luego se puede gastar una vez', async () => {
    const recup = await service.crear(idUsuarioPrueba, 'recuperacion');

    expect(await service.comprobarRecuperacion(recup.secreto)).toBe(true);
    expect(await service.comprobarRecuperacion(recup.secreto)).toBe(true);
    expect(await service.gastar(recup.secreto, 'recuperacion')).toBe(idUsuarioPrueba);
    expect(await service.comprobarRecuperacion(recup.secreto)).toBe(false);
  });

  it('rechaza un enlace caducado según now() de la base', async () => {
    const recup = await service.crear(idUsuarioPrueba, 'recuperacion');
    const hash = hashService.hashearToken(recup.secreto);

    await prisma.$executeRaw`
      UPDATE f_enlace_cuenta
      SET created_at = now() - interval '2 hours',
          expira_en = now() - interval '1 minute'
      WHERE token_hash = ${hash}
    `;

    expect(await service.comprobarRecuperacion(recup.secreto)).toBe(false);
    expect(await service.gastar(recup.secreto, 'recuperacion')).toBeNull();
  });

  it('cuenta los envíos del último minuto y última hora sumando ambos tipos', async () => {
    const otroUsuario = await prisma.usuario.create({
      data: {
        email: `enlaces-conteo-${Date.now()}@example.com`,
        passHash: 'hash-irrelevant',
        nombre: 'Conteo',
        codPais: 'ES',
        codMoneda: 'EUR',
      },
    });

    try {
      await service.crear(otroUsuario.idUser, 'verificacion');
      await service.crear(otroUsuario.idUser, 'recuperacion');

      // Enlace creado hace 10 minutos (entra en última hora, no en último minuto)
      const antiguo = await service.crear(otroUsuario.idUser, 'verificacion');
      const hashAntiguo = hashService.hashearToken(antiguo.secreto);
      await prisma.$executeRaw`
        UPDATE f_enlace_cuenta
        SET created_at = now() - interval '10 minutes'
        WHERE token_hash = ${hashAntiguo}
      `;

      // Enlace creado hace 2 horas (no entra ni en último minuto ni en última hora)
      const muyAntiguo = await service.crear(otroUsuario.idUser, 'recuperacion');
      const hashMuyAntiguo = hashService.hashearToken(muyAntiguo.secreto);
      await prisma.$executeRaw`
        UPDATE f_enlace_cuenta
        SET created_at = now() - interval '2 hours'
        WHERE token_hash = ${hashMuyAntiguo}
      `;

      const conteo = await service.contarEnviosRecientes(otroUsuario.idUser);
      expect(conteo).toEqual({
        ultimoMinuto: 2,
        ultimaHora: 3,
      });
    } finally {
      await prisma.usuario.delete({ where: { idUser: otroUsuario.idUser } }).catch(() => {});
    }
  });
});
