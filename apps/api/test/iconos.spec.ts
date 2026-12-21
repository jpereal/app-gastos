import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { CODIGOS_ICONO } from '@gastos/shared';
import { CatalogosRepository } from '../src/catalogos/catalogos.repository';
import { PrismaService } from '../src/prisma/prisma.service';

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

describe('T136 · Comprobación de catálogo de iconos (d_icono frente a icono.ts, plan.md §10.8) y T153 · Repositorio de iconos', () => {
  let prisma: PrismaClient;

  beforeAll(() => {
    prisma = new PrismaClient();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('los códigos de icono.ts coinciden exactamente con la tabla d_icono (34 iconos)', async () => {
    const filas = await prisma.$queryRaw<Array<{ cod_icono: number; dsc_icono: string }>>`
      SELECT cod_icono, dsc_icono FROM d_icono ORDER BY cod_icono ASC
    `;

    expect(filas).toHaveLength(34);
    const codigosDb = filas.map((f) => f.cod_icono);
    expect(codigosDb).toEqual([...CODIGOS_ICONO]);
  });

  it('T153 · CatalogosRepository.listarIconos devuelve los 34 iconos en su orden', async () => {
    const repo = new CatalogosRepository(prisma as unknown as PrismaService);
    const iconos = await repo.listarIconos();

    expect(iconos).toHaveLength(34);
    for (let i = 0; i < iconos.length - 1; i++) {
      expect(iconos[i].orden).toBeLessThanOrEqual(iconos[i + 1].orden);
    }
    const codigos = iconos.map((i) => i.codIcono);
    expect(new Set(codigos).size).toBe(34);
  });
});
