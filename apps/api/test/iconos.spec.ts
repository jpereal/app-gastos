import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { CODIGOS_ICONO } from '@gastos/shared';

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

describe('T136 · Comprobación de catálogo de iconos (d_icono frente a icono.ts, plan.md §10.8)', () => {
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
});
