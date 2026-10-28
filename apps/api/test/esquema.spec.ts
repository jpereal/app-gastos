import { execSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { ListaRepository } from '../src/gastos/lista.repository';
import { PrismaService } from '../src/prisma/prisma.service';
import { OPCIONES_SEXO } from '@gastos/shared';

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

  it('d_sexo coincide con OPCIONES_SEXO de @gastos/shared (EM-017)', async () => {
    const filas = await testClient.sexo.findMany({ orderBy: { codSexo: 'asc' } });
    expect(filas.map((f) => ({ codigo: f.codSexo, descripcion: f.dscSexo }))).toEqual([
      ...OPCIONES_SEXO,
    ]);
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

  describe('Comportamiento de las normas de la base de datos (EM-023)', () => {
    let idUser: string;
    let idGastoCafe: bigint;

    beforeAll(async () => {
      const usuarios = await testClient.$queryRaw<Array<{ id_user: string }>>`
        INSERT INTO f_usuario (email, pass_hash, nombre, cod_pais, cod_moneda)
        VALUES ('ana@x.com', 'x', 'Ana', 'ES', 'EUR')
        RETURNING id_user
      `;
      idUser = usuarios[0].id_user;

      const gastos = await testClient.$queryRaw<Array<{ id_gasto: bigint }>>`
        INSERT INTO f_gasto (id_user, dsc_gasto, value_gasto, cod_moneda, cod_categoria, fecha_gasto)
        VALUES (${idUser}::uuid, 'Café con leche', 2.50, 'EUR', 10101, '2026-10-15')
        RETURNING id_gasto
      `;
      idGastoCafe = gastos[0].id_gasto;

      await testClient.$executeRaw`
        INSERT INTO f_gasto (id_user, dsc_gasto, value_gasto, cod_moneda, cod_categoria, fecha_gasto)
        VALUES (${idUser}::uuid, 'Té verde', 2.00, 'EUR', 10101, '2026-10-15')
      `;

      await testClient.$executeRaw`
        INSERT INTO f_gasto (id_user, dsc_gasto, value_gasto, cod_moneda, cod_categoria, fecha_gasto)
        VALUES (${idUser}::uuid, 'Compra semanal', 45.00, 'EUR', 20100, '2026-10-15')
      `;
    });

    it('T023: rechaza INSERT de gasto con importe cero o negativo por chk_importe_positivo', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO f_gasto (id_user, dsc_gasto, value_gasto, cod_moneda, cod_categoria, fecha_gasto)
          VALUES (${idUser}::uuid, 'Gasto cero', 0, 'EUR', 10101, '2026-10-15')
        `,
      ).rejects.toThrow(/chk_importe_positivo/);

      await expect(
        testClient.$executeRaw`
          INSERT INTO f_gasto (id_user, dsc_gasto, value_gasto, cod_moneda, cod_categoria, fecha_gasto)
          VALUES (${idUser}::uuid, 'Gasto negativo', -1, 'EUR', 10101, '2026-10-15')
        `,
      ).rejects.toThrow(/chk_importe_positivo/);
    });

    it('T022: rechaza INSERT de usuario con email duplicado insensible a mayúsculas por uq_usuario_email', async () => {
      const promesa = testClient.$executeRaw`
        INSERT INTO f_usuario (email, pass_hash, nombre, cod_pais, cod_moneda)
        VALUES ('Ana@x.com', 'x', 'Ana', 'ES', 'EUR')
      `;
      let codigoPg: string | undefined;
      try {
        await promesa;
      } catch (e) {
        codigoPg = (e as { meta?: { code?: string }; code?: string }).meta?.code ?? (e as { code?: string }).code;
      }
      expect(codigoPg).toBe('23505');
    });

    it('T026: trg_gasto_auditoria restaura created_at y avanza updated_at en un UPDATE de gasto', async () => {
      const [antes] = await testClient.$queryRaw<Array<{ created_at: Date; updated_at: Date }>>`
        SELECT created_at, updated_at FROM f_gasto WHERE id_gasto = ${idGastoCafe}
      `;
      await new Promise((r) => setTimeout(r, 50));
      await testClient.$executeRaw`
        UPDATE f_gasto
        SET dsc_gasto = 'Café solo', created_at = '2000-01-01'::timestamptz
        WHERE id_gasto = ${idGastoCafe}
      `;
      const [despues] = await testClient.$queryRaw<Array<{ created_at: Date; updated_at: Date; dsc_gasto: string }>>`
        SELECT created_at, updated_at, dsc_gasto FROM f_gasto WHERE id_gasto = ${idGastoCafe}
      `;
      expect(despues.dsc_gasto).toBe('Café solo');
      expect(despues.created_at.getTime()).toBe(antes.created_at.getTime());
      expect(despues.updated_at.getTime()).toBeGreaterThan(antes.updated_at.getTime());
    });

    it('T026 (perfil): trg_usuario_auditoria restaura fecha_registro y avanza updated_at en un UPDATE de usuario', async () => {
      const [antes] = await testClient.$queryRaw<Array<{ fecha_registro: Date; updated_at: Date }>>`
        SELECT fecha_registro, updated_at FROM f_usuario WHERE id_user = ${idUser}::uuid
      `;
      await new Promise((r) => setTimeout(r, 50));
      await testClient.$executeRaw`
        UPDATE f_usuario
        SET nombre = 'Ana M', fecha_registro = '2000-01-01'::timestamptz
        WHERE id_user = ${idUser}::uuid
      `;
      const [despues] = await testClient.$queryRaw<Array<{ nombre: string; fecha_registro: Date; updated_at: Date }>>`
        SELECT nombre, fecha_registro, updated_at FROM f_usuario WHERE id_user = ${idUser}::uuid
      `;
      expect(despues.nombre).toBe('Ana M');
      expect(despues.fecha_registro.getTime()).toBe(antes.fecha_registro.getTime());
      expect(despues.updated_at.getTime()).toBeGreaterThan(antes.updated_at.getTime());
    });

    it('T021: rechaza INSERT en d_categoria de nivel 2 con cod_padre = NULL por chk_jerarquia', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
          VALUES (99100, NULL, 2, 'Huérfano N2', 1, true)
        `,
      ).rejects.toThrow(/chk_jerarquia/);
    });

    it('T021: rechaza INSERT en d_categoria de nivel 2 con cod_padre inexistente por d_categoria_cod_padre_fkey', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
          VALUES (99100, 99999, 2, 'Padre Inexistente', 1, true)
        `,
      ).rejects.toThrow(/d_categoria_cod_padre_fkey/);
    });

    it('EM-020: renumerar un código de categoría en uso falla por f_gasto_cod_categoria_fkey', async () => {
      await expect(
        testClient.$executeRaw`
          UPDATE d_categoria SET cod_categoria = 99999 WHERE cod_categoria = 10101
        `,
      ).rejects.toThrow(/f_gasto_cod_categoria_fkey/);
    });

    it('T086: búsqueda textual con "cafe" encuentra "Café..." y no "Té verde"', async () => {
      const repo = new ListaRepository(testClient as unknown as PrismaService);
      const res = await repo.listar(idUser, { busqueda: 'cafe' });
      expect(res.total).toBe(1);
      expect(res.datos[0].dscGasto).toContain('Café');
    });

    it('T086: búsqueda textual con "CAFÉ" encuentra el mismo gasto insensible a mayúsculas y acentos', async () => {
      const repo = new ListaRepository(testClient as unknown as PrismaService);
      const res = await repo.listar(idUser, { busqueda: 'CAFÉ' });
      expect(res.total).toBe(1);
      expect(res.datos[0].dscGasto).toContain('Café');
    });

    it('T086: búsqueda textual con "alimentacion" sin tilde encuentra gasto por categoría nivel 1', async () => {
      const repo = new ListaRepository(testClient as unknown as PrismaService);
      const res = await repo.listar(idUser, { busqueda: 'alimentacion' });
      expect(res.total).toBe(1);
      expect(res.datos[0].dscGasto).toBe('Compra semanal');
    });
  });
});
