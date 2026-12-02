import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { randomUUID } from 'crypto';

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

import { PrismaService } from '../src/prisma/prisma.service';
import { HashService } from '../src/auth/hash.service';
import { RefreshRepository } from '../src/auth/refresh.repository';
import { DIAS_MARGEN_SESIONES } from '../src/config/env';

describe('T284 · Limpieza de sesiones muertas (RF-200, D-10, data-model.md §5.4)', () => {
  let prisma: PrismaService;
  let refreshRepo: RefreshRepository;
  let idUser: string;

  const hashService = new HashService();
  const timestamp = Date.now();

  beforeAll(async () => {
    prisma = new PrismaService();
    await prisma.$connect();
    refreshRepo = new RefreshRepository(prisma, hashService);

    // Crear usuario de prueba para las FK de refresh_token
    const user = await prisma.usuario.create({
      data: {
        email: `limpieza_sesiones_${timestamp}@ejemplo.com`,
        passHash: 'hash_ficticio',
        nombre: 'Usuario Limpieza',
        codPais: 'ES',
        codMoneda: 'EUR',
      },
    });
    idUser = user.idUser;
  });

  afterAll(async () => {
    if (idUser) {
      await prisma.refreshToken.deleteMany({ where: { idUser } });
      await prisma.usuario.delete({ where: { idUser } }).catch(() => {});
    }
    if (prisma) {
      await prisma.$disconnect();
    }
  });

  it('borra familias muertas hace más de 30 días, preserva vivas y tokens usados, y repetirlo no cambia nada', async () => {
    const ahora = Date.now();
    const msPorDia = 86400000;

    const f1Id = randomUUID(); // Caducada hace 31 días
    const f2Id = randomUUID(); // Revocada hace 31 días
    const f3Id = randomUUID(); // Viva con token usado
    const f4Id = randomUUID(); // Muerta hace 29 días

    // F1: Caducada hace 31 días (expira_en = ahora - 31 días, revocado_en = null)
    await prisma.refreshToken.create({
      data: {
        idUser,
        idFamilia: f1Id,
        tokenHash: hashService.hashearToken(`token_f1_${timestamp}`),
        expiraEn: new Date(ahora - 31 * msPorDia),
        revocadoEn: null,
        createdAt: new Date(ahora - 35 * msPorDia),
      },
    });

    // F2: Revocada hace 31 días (expira_en futuro, revocado_en = ahora - 31 días)
    await prisma.refreshToken.create({
      data: {
        idUser,
        idFamilia: f2Id,
        tokenHash: hashService.hashearToken(`token_f2_${timestamp}`),
        expiraEn: new Date(ahora + 7 * msPorDia),
        revocadoEn: new Date(ahora - 31 * msPorDia),
        createdAt: new Date(ahora - 35 * msPorDia),
      },
    });

    // F3: Familia viva con token usado antiguo y token activo reciente
    // Token 3a (usado hace 35 días, caducado hace 25 días)
    await prisma.refreshToken.create({
      data: {
        idUser,
        idFamilia: f3Id,
        tokenHash: hashService.hashearToken(`token_f3_antiguo_${timestamp}`),
        expiraEn: new Date(ahora - 25 * msPorDia),
        usadoEn: new Date(ahora - 35 * msPorDia),
        revocadoEn: null,
        createdAt: new Date(ahora - 35 * msPorDia),
      },
    });
    // Token 3b (activo, expira en 7 días)
    await prisma.refreshToken.create({
      data: {
        idUser,
        idFamilia: f3Id,
        tokenHash: hashService.hashearToken(`token_f3_activo_${timestamp}`),
        expiraEn: new Date(ahora + 7 * msPorDia),
        usadoEn: null,
        revocadoEn: null,
        createdAt: new Date(ahora - 1 * msPorDia),
      },
    });

    // F4: Muerta hace 29 días (expira_en = ahora - 29 días, no llega a los 30 días de margen)
    await prisma.refreshToken.create({
      data: {
        idUser,
        idFamilia: f4Id,
        tokenHash: hashService.hashearToken(`token_f4_${timestamp}`),
        expiraEn: new Date(ahora - 29 * msPorDia),
        revocadoEn: null,
        createdAt: new Date(ahora - 30 * msPorDia),
      },
    });

    // Ejecutar limpieza con margen de 30 días (por defecto DIAS_MARGEN_SESIONES)
    expect(DIAS_MARGEN_SESIONES).toBe(30);
    const resultado1 = await refreshRepo.limpiarSesionesMuertas();

    // Debe haber borrado al menos las 2 familias muertas de la prueba (F1 y F2)
    expect(resultado1.familias).toBeGreaterThanOrEqual(2);
    expect(resultado1.tokens).toBeGreaterThanOrEqual(2);

    // F1 borrada
    const tokensF1 = await prisma.refreshToken.findMany({ where: { idFamilia: f1Id } });
    expect(tokensF1).toHaveLength(0);

    // F2 borrada
    const tokensF2 = await prisma.refreshToken.findMany({ where: { idFamilia: f2Id } });
    expect(tokensF2).toHaveLength(0);

    // F3 viva: conserva la familia entera, incluidos los tokens usados (D-10)
    const tokensF3 = await prisma.refreshToken.findMany({ where: { idFamilia: f3Id } });
    expect(tokensF3).toHaveLength(2);

    // F4 muerta hace solo 29 días: NO se borra
    const tokensF4 = await prisma.refreshToken.findMany({ where: { idFamilia: f4Id } });
    expect(tokensF4).toHaveLength(1);

    // Repetirlo no cambia nada de las familias de la prueba (idempotente)
    await refreshRepo.limpiarSesionesMuertas();

    // F1 y F2 siguen borradas, F3 y F4 siguen intactas
    expect(await prisma.refreshToken.count({ where: { idFamilia: f1Id } })).toBe(0);
    expect(await prisma.refreshToken.count({ where: { idFamilia: f2Id } })).toBe(0);
    expect(await prisma.refreshToken.count({ where: { idFamilia: f3Id } })).toBe(2);
    expect(await prisma.refreshToken.count({ where: { idFamilia: f4Id } })).toBe(1);
  });
});
