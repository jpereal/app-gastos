import path from 'node:path';
import dotenv from 'dotenv';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { PrismaClient } from '@prisma/client';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

describe('Prueba de reconstrucción del esquema (Principio VII)', () => {
  let prisma: PrismaClient;

  beforeAll(() => {
    prisma = new PrismaClient();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('debe contener todas las tablas de hechos y dimensiones', async () => {
    const tablas: Array<{ tablename: string }> = await prisma.$queryRawUnsafe(`
      SELECT tablename
      FROM pg_tables
      WHERE schemaname = 'public'
    `);
    const nombres = tablas.map((t) => t.tablename);

    expect(nombres).toContain('f_usuario');
    expect(nombres).toContain('f_gasto');
    expect(nombres).toContain('refresh_token');
    expect(nombres).toContain('d_pais');
    expect(nombres).toContain('d_moneda');
    expect(nombres).toContain('d_sexo');
    expect(nombres).toContain('d_categoria');
  });

  it('debe tener instaladas las extensiones unaccent y pg_trgm', async () => {
    const exts: Array<{ extname: string }> = await prisma.$queryRawUnsafe(`
      SELECT extname
      FROM pg_extension
      WHERE extname IN ('unaccent', 'pg_trgm')
    `);
    const nombres = exts.map((e) => e.extname);

    expect(nombres).toContain('unaccent');
    expect(nombres).toContain('pg_trgm');
  });

  it('debe tener definida y consultable la vista v_categoria_plana', async () => {
    const cols: Array<{ column_name: string }> = await prisma.$queryRawUnsafe(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'v_categoria_plana'
    `);
    const nombresCols = cols.map((c) => c.column_name);

    expect(nombresCols).toContain('cod_categoria');
    expect(nombresCols).toContain('cod_categoria_n1');
    expect(nombresCols).toContain('dsc_categoria_n1');
    expect(nombresCols).toContain('cod_categoria_n2');
    expect(nombresCols).toContain('dsc_categoria_n2');
    expect(nombresCols).toContain('cod_categoria_n3');
    expect(nombresCols).toContain('dsc_categoria_n3');
  });

  it('debe tener la función f_unaccent inmutable y su índice GIN', async () => {
    const fn: Array<{ provolatile: string }> = await prisma.$queryRawUnsafe(`
      SELECT provolatile
      FROM pg_proc
      WHERE proname = 'f_unaccent'
    `);
    expect(fn).toHaveLength(1);
    expect(fn[0]?.provolatile).toBe('i'); // 'i' = IMMUTABLE

    const idx: Array<{ indexname: string }> = await prisma.$queryRawUnsafe(`
      SELECT indexname
      FROM pg_indexes
      WHERE indexname = 'idx_gasto_busqueda'
    `);
    expect(idx).toHaveLength(1);
  });

  it('debe tener cargados los catálogos con los volúmenes esperados', async () => {
    const numSexos = await prisma.sexo.count();
    const numMonedas = await prisma.moneda.count();
    const numPaises = await prisma.pais.count();
    const numCategorias = await prisma.categoria.count();

    expect(numSexos).toBe(3);
    expect(numMonedas).toBe(23);
    expect(numPaises).toBe(249);
    expect(numCategorias).toBe(147);
  });

  it('debe cumplir la coherencia jerárquica de los 147 nodos de categorías', async () => {
    const nivelesIncoherentes: Array<{ count: bigint }> = await prisma.$queryRawUnsafe(`
      SELECT count(*) as count FROM d_categoria WHERE
        nivel <> CASE WHEN cod_categoria % 10000 = 0 THEN 1
                      WHEN cod_categoria %   100 = 0 THEN 2 ELSE 3 END
    `);
    expect(Number(nivelesIncoherentes[0]?.count)).toBe(0);

    const padresIncoherentes: Array<{ count: bigint }> = await prisma.$queryRawUnsafe(`
      SELECT count(*) as count FROM d_categoria WHERE cod_padre IS DISTINCT FROM
        CASE WHEN cod_categoria % 10000 = 0 THEN NULL
             WHEN cod_categoria %   100 = 0 THEN cod_categoria - (cod_categoria % 10000)
             ELSE cod_categoria - (cod_categoria % 100) END
    `);
    expect(Number(padresIncoherentes[0]?.count)).toBe(0);
  });
});
