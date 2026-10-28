import { execSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { PrismaClient } from '@prisma/client';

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

describe('Prueba de reconstrucción del esquema (Principio VII)', () => {
  const testDbName = `test_esquema_${Date.now()}`;
  const unpooledUrl = process.env.DATABASE_URL_UNPOOLED || '';
  const testDbUrl = unpooledUrl.replace(/\/([^/?]+)(\?|$)/, `/${testDbName}$2`);
  const rootClient = new PrismaClient({
    datasources: { db: { url: unpooledUrl } },
  });
  let testClient: PrismaClient;

  beforeAll(async () => {
    // 1. Crear base de datos vacía
    await rootClient.$executeRawUnsafe(`CREATE DATABASE ${testDbName};`);

    // 2. Aplicar todas las migraciones en orden contra la base vacía
    const apiDir = path.resolve(buscarRaizMonorepo(__dirname), 'apps/api');
    execSync('npx prisma migrate deploy', {
      cwd: apiDir,
      env: {
        ...process.env,
        DATABASE_URL: testDbUrl,
        DATABASE_URL_UNPOOLED: testDbUrl,
      },
      stdio: 'pipe',
    });

    // 3. Ejecutar la siembra en la base vacía
    execSync('npx ts-node prisma/seed.ts', {
      cwd: apiDir,
      env: {
        ...process.env,
        DATABASE_URL: testDbUrl,
        DATABASE_URL_UNPOOLED: testDbUrl,
      },
      stdio: 'pipe',
    });

    testClient = new PrismaClient({
      datasources: { db: { url: testDbUrl } },
    });
  }, 90000);

  afterAll(async () => {
    if (testClient) {
      await testClient.$disconnect();
    }
    await rootClient.$executeRawUnsafe(`DROP DATABASE IF EXISTS ${testDbName};`);
    await rootClient.$disconnect();
  });

  it('debe contener todas las 7 tablas de hechos y dimensiones', async () => {
    const tablas = await testClient.$queryRaw<Array<{ tablename: string }>>`
      SELECT tablename
      FROM pg_tables
      WHERE schemaname = 'public'
    `;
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
    const exts = await testClient.$queryRaw<Array<{ extname: string }>>`
      SELECT extname
      FROM pg_extension
      WHERE extname IN ('unaccent', 'pg_trgm')
    `;
    const nombres = exts.map((e) => e.extname);

    expect(nombres).toContain('unaccent');
    expect(nombres).toContain('pg_trgm');
  });

  it('debe tener definida la vista v_categoria_plana con sus nueve columnas', async () => {
    const cols = await testClient.$queryRaw<Array<{ column_name: string }>>`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'v_categoria_plana'
    `;
    const nombresCols = cols.map((c) => c.column_name);

    expect(nombresCols).toHaveLength(9);
    expect(nombresCols).toContain('cod_categoria');
    expect(nombresCols).toContain('nivel');
    expect(nombresCols).toContain('activo');
    expect(nombresCols).toContain('cod_categoria_n1');
    expect(nombresCols).toContain('dsc_categoria_n1');
    expect(nombresCols).toContain('cod_categoria_n2');
    expect(nombresCols).toContain('dsc_categoria_n2');
    expect(nombresCols).toContain('cod_categoria_n3');
    expect(nombresCols).toContain('dsc_categoria_n3');
  });

  it('debe tener todas las restricciones CHECK declaradas en el modelo', async () => {
    const checks = await testClient.$queryRaw<Array<{ conname: string }>>`
      SELECT conname
      FROM pg_constraint
      WHERE contype = 'c'
    `;
    const nombresChecks = checks.map((c) => c.conname);

    expect(nombresChecks).toContain('chk_nivel');
    expect(nombresChecks).toContain('chk_jerarquia');
    expect(nombresChecks).toContain('chk_email_formato');
    expect(nombresChecks).toContain('chk_nombre');
    expect(nombresChecks).toContain('chk_apellidos');
    expect(nombresChecks).toContain('chk_importe_positivo');
    expect(nombresChecks).toContain('chk_descripcion');
  });

  it('debe tener todos los índices únicos y de ordenación requeridos', async () => {
    const idxs = await testClient.$queryRaw<Array<{ indexname: string }>>`
      SELECT indexname
      FROM pg_indexes
      WHERE schemaname = 'public'
    `;
    const nombresIdx = idxs.map((i) => i.indexname);

    expect(nombresIdx).toContain('uq_categoria_hermanas');
    expect(nombresIdx).toContain('uq_usuario_email');
    expect(nombresIdx).toContain('uq_refresh_hash');
    expect(nombresIdx).toContain('idx_gasto_usuario_orden');
    expect(nombresIdx).toContain('idx_gasto_busqueda');
  });

  it('debe tener la función f_unaccent inmutable y los disparadores de auditoría', async () => {
    const fn = await testClient.$queryRaw<Array<{ provolatile: string }>>`
      SELECT provolatile
      FROM pg_proc
      WHERE proname = 'f_unaccent'
    `;
    expect(fn).toHaveLength(1);
    expect(fn[0]?.provolatile).toBe('i'); // 'i' = IMMUTABLE

    const triggers = await testClient.$queryRaw<Array<{ tgname: string }>>`
      SELECT tgname
      FROM pg_trigger
      WHERE tgname IN ('trg_gasto_auditoria', 'trg_usuario_auditoria')
    `;
    const nombresTriggers = triggers.map((t) => t.tgname);
    expect(nombresTriggers).toContain('trg_gasto_auditoria');
    expect(nombresTriggers).toContain('trg_usuario_auditoria');
  });

  it('debe tener acciones referenciales NO ACTION en todas las claves foráneas hacia catálogos', async () => {
    const fkeys = await testClient.$queryRaw<Array<{ conname: string; confdeltype: string; confupdtype: string }>>`
      SELECT conname, confdeltype, confupdtype
      FROM pg_constraint
      WHERE conname IN (
        'd_categoria_cod_padre_fkey',
        'f_usuario_cod_sexo_fkey',
        'f_usuario_cod_pais_fkey',
        'f_usuario_cod_moneda_fkey',
        'f_gasto_cod_moneda_fkey',
        'f_gasto_cod_categoria_fkey'
      )
    `;

    expect(fkeys).toHaveLength(6);
    for (const fk of fkeys) {
      expect(fk.confdeltype).toBe('a'); // 'a' = NO ACTION
      expect(fk.confupdtype).toBe('a'); // 'a' = NO ACTION
    }
  });

  it('debe tener cargados los catálogos con los volúmenes esperados', async () => {
    const numSexos = await testClient.sexo.count();
    const numMonedas = await testClient.moneda.count();
    const numPaises = await testClient.pais.count();
    const numCategorias = await testClient.categoria.count();

    expect(numSexos).toBe(3);
    expect(numMonedas).toBe(23);
    expect(numPaises).toBe(249);
    expect(numCategorias).toBe(147);
  });

  it('debe cumplir la coherencia jerárquica de los 147 nodos de categorías', async () => {
    const nivelesIncoherentes = await testClient.$queryRaw<Array<{ count: bigint }>>`
      SELECT count(*) as count FROM d_categoria WHERE
        nivel <> CASE WHEN cod_categoria % 10000 = 0 THEN 1
                      WHEN cod_categoria %   100 = 0 THEN 2 ELSE 3 END
    `;
    expect(Number(nivelesIncoherentes[0]?.count)).toBe(0);

    const padresIncoherentes = await testClient.$queryRaw<Array<{ count: bigint }>>`
      SELECT count(*) as count FROM d_categoria WHERE cod_padre IS DISTINCT FROM
        CASE WHEN cod_categoria % 10000 = 0 THEN NULL
             WHEN cod_categoria %   100 = 0 THEN cod_categoria - (cod_categoria % 10000)
             ELSE cod_categoria - (cod_categoria % 100) END
    `;
    expect(Number(padresIncoherentes[0]?.count)).toBe(0);
  });
});
