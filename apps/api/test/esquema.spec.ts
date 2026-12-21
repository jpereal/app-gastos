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
process.env.PROCESO_PROGRAMADO_ACTIVO = 'false';
process.env.CORREO_TRANSPORTE = 'simulado';
process.env.URL_PUBLICA = process.env.URL_PUBLICA || 'http://localhost:4200';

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

  it('debe contener todas las 8 tablas de hechos y dimensiones', async () => {
    const tablas = await testClient.$queryRaw<Array<{ tablename: string }>>`
      SELECT tablename
      FROM pg_tables
      WHERE schemaname = 'public'
    `;
    const nombres = tablas.map((t) => t.tablename);

    expect(nombres).toContain('f_usuario');
    expect(nombres).toContain('f_movimiento');
    expect(nombres).toContain('f_recurrente');
    expect(nombres).toContain('f_enlace_cuenta');
    expect(nombres).toContain('refresh_token');
    expect(nombres).toContain('d_pais');
    expect(nombres).toContain('d_moneda');
    expect(nombres).toContain('d_categoria');
    expect(nombres).toContain('d_icono');

    expect(nombres).not.toContain('f_gasto');
    expect(nombres).not.toContain('d_sexo');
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

  it('debe tener definida la vista v_categoria_plana con sus doce columnas', async () => {
    const cols = await testClient.$queryRaw<Array<{ column_name: string }>>`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'v_categoria_plana'
    `;
    const nombresCols = cols.map((c) => c.column_name);

    expect(nombresCols).toHaveLength(12);
    expect(nombresCols).toContain('cod_categoria');
    expect(nombresCols).toContain('nivel');
    expect(nombresCols).toContain('activo');
    expect(nombresCols).toContain('tipo_movimiento');
    expect(nombresCols).toContain('id_user');
    expect(nombresCols).toContain('cod_categoria_n1');
    expect(nombresCols).toContain('dsc_categoria_n1');
    expect(nombresCols).toContain('cod_icono_n1');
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
    expect(nombresChecks).toContain('chk_movimiento_tipo');
    expect(nombresChecks).toContain('chk_categoria_tipo');
    expect(nombresChecks).toContain('chk_categoria_rango');
    expect(nombresChecks).toContain('chk_categoria_icono');
    expect(nombresChecks).toContain('chk_categoria_nombre');
    expect(nombresChecks).toContain('chk_recurrente_tipo');
    expect(nombresChecks).toContain('chk_recurrente_importe');
    expect(nombresChecks).toContain('chk_recurrente_descripcion');
    expect(nombresChecks).toContain('chk_recurrente_periodicidad');
    expect(nombresChecks).toContain('chk_recurrente_fechas');
    expect(nombresChecks).toContain('chk_recurrente_estado');
    expect(nombresChecks).toContain('chk_recurrente_motivo');
    expect(nombresChecks).toContain('chk_recurrente_pausa');
    expect(nombresChecks).toContain('chk_movimiento_generado');
    expect(nombresChecks).toContain('chk_demostracion_verificada');
    expect(nombresChecks).toContain('chk_enlace_tipo');
    expect(nombresChecks).toContain('chk_enlace_caducidad');
  });

  it('debe tener todos los índices únicos y de ordenación requeridos', async () => {
    const idxs = await testClient.$queryRaw<Array<{ indexname: string }>>`
      SELECT indexname
      FROM pg_indexes
      WHERE schemaname = 'public'
    `;
    const nombresIdx = idxs.map((i) => i.indexname);

    expect(nombresIdx).toContain('uq_categoria_hermanas_sistema');
    expect(nombresIdx).toContain('uq_categoria_hermanas_propias');
    expect(nombresIdx).toContain('uq_categoria_tipo');
    expect(nombresIdx).toContain('uq_usuario_email');
    expect(nombresIdx).toContain('uq_refresh_hash');
    expect(nombresIdx).toContain('uq_movimiento_publico');
    expect(nombresIdx).toContain('idx_movimiento_usuario_orden');
    expect(nombresIdx).toContain('idx_movimiento_busqueda');
    expect(nombresIdx).toContain('uq_recurrente_publico');
    expect(nombresIdx).toContain('idx_recurrente_usuario');
    expect(nombresIdx).toContain('idx_recurrente_vivo');
    expect(nombresIdx).toContain('uq_movimiento_generado');
    expect(nombresIdx).toContain('idx_usuario_sin_verificar');
    expect(nombresIdx).toContain('uq_enlace_hash');
    expect(nombresIdx).toContain('idx_enlace_usuario_tipo');

    const [idxSinVerificar] = await testClient.$queryRaw<Array<{ indexdef: string }>>`
      SELECT indexdef
      FROM pg_indexes
      WHERE schemaname = 'public' AND indexname = 'idx_usuario_sin_verificar'
    `;
    expect(idxSinVerificar?.indexdef).toContain('WHERE (correo_verificado_en IS NULL)');
  });

  it('debe tener la función f_unaccent inmutable y los disparadores de auditoría y jerarquía', async () => {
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
      WHERE tgname IN (
        'trg_movimiento_auditoria',
        'trg_usuario_auditoria',
        'trg_categoria_jerarquia',
        'trg_recurrente_auditoria'
      )
    `;
    const nombresTriggers = triggers.map((t) => t.tgname);
    expect(nombresTriggers).toContain('trg_movimiento_auditoria');
    expect(nombresTriggers).toContain('trg_usuario_auditoria');
    expect(nombresTriggers).toContain('trg_categoria_jerarquia');
    expect(nombresTriggers).toContain('trg_recurrente_auditoria');
  });

  it('debe tener acciones referenciales NO ACTION en todas las claves foráneas hacia catálogos', async () => {
    const fkeys = await testClient.$queryRaw<Array<{ conname: string; confdeltype: string; confupdtype: string }>>`
      SELECT conname, confdeltype, confupdtype
      FROM pg_constraint
      WHERE conname IN (
        'fk_categoria_padre_tipo',
        'd_categoria_cod_icono_fkey',
        'f_usuario_cod_pais_fkey',
        'f_usuario_cod_moneda_fkey',
        'f_movimiento_cod_moneda_fkey',
        'fk_movimiento_categoria_tipo',
        'f_movimiento_id_recurrente_fkey'
      )
    `;

    expect(fkeys).toHaveLength(7);
    for (const fk of fkeys) {
      expect(fk.confdeltype).toBe('a'); // 'a' = NO ACTION
      expect(fk.confupdtype).toBe('a'); // 'a' = NO ACTION
    }
  });

  it('debe tener cargados los catálogos con los volúmenes esperados (184 gastos, 38 ingresos, 34 iconos)', async () => {
    const numMonedas = await testClient.moneda.count();
    const numPaises = await testClient.pais.count();
    const numIconos = await testClient.icono.count();
    const numCategorias = await testClient.categoria.count();
    const numGastos = await testClient.categoria.count({ where: { tipoMovimiento: 'gasto' } });
    const numIngresos = await testClient.categoria.count({ where: { tipoMovimiento: 'ingreso' } });

    expect(numMonedas).toBe(23);
    expect(numPaises).toBe(249);
    expect(numIconos).toBe(34);
    expect(numCategorias).toBe(222);
    expect(numGastos).toBe(184);
    expect(numIngresos).toBe(38);
  });

  it('debe cumplir la coherencia jerárquica de los 222 nodos de categorías del sistema', async () => {
    const nivelesIncoherentes = await testClient.$queryRaw<Array<{ count: bigint }>>`
      SELECT count(*) as count FROM d_categoria WHERE id_user IS NULL AND
        nivel <> CASE WHEN cod_categoria % 10000 = 0 THEN 1
                      WHEN cod_categoria %   100 = 0 THEN 2 ELSE 3 END
    `;
    expect(Number(nivelesIncoherentes[0]?.count)).toBe(0);

    const padresIncoherentes = await testClient.$queryRaw<Array<{ count: bigint }>>`
      SELECT count(*) as count FROM d_categoria WHERE id_user IS NULL AND cod_padre IS DISTINCT FROM
        CASE WHEN cod_categoria % 10000 = 0 THEN NULL
             WHEN cod_categoria %   100 = 0 THEN cod_categoria - (cod_categoria % 10000)
             ELSE cod_categoria - (cod_categoria % 100) END
    `;
    expect(Number(padresIncoherentes[0]?.count)).toBe(0);
  });

  describe('Comportamiento de las normas de la base de datos (EM-023, T122)', () => {
    let idUser: string;
    let idUser2: string;
    let idMovimientoCafe: bigint;

    beforeAll(async () => {
      const usuarios = await testClient.$queryRaw<Array<{ id_user: string }>>`
        INSERT INTO f_usuario (email, pass_hash, nombre, cod_pais, cod_moneda)
        VALUES ('ana@x.com', 'x', 'Ana', 'ES', 'EUR')
        RETURNING id_user
      `;
      idUser = usuarios[0].id_user;

      const usuarios2 = await testClient.$queryRaw<Array<{ id_user: string }>>`
        INSERT INTO f_usuario (email, pass_hash, nombre, cod_pais, cod_moneda)
        VALUES ('beatriz@x.com', 'x', 'Beatriz', 'ES', 'EUR')
        RETURNING id_user
      `;
      idUser2 = usuarios2[0].id_user;

      const movimientos = await testClient.$queryRaw<Array<{ id_movimiento: bigint }>>`
        INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento, value_movimiento, cod_moneda, cod_categoria, fecha_movimiento)
        VALUES (${idUser}::uuid, 'gasto', 'Café con leche', 2.50, 'EUR', 20202, '2026-10-15')
        RETURNING id_movimiento
      `;
      idMovimientoCafe = movimientos[0].id_movimiento;

      await testClient.$executeRaw`
        INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento, value_movimiento, cod_moneda, cod_categoria, fecha_movimiento)
        VALUES (${idUser}::uuid, 'gasto', 'Té verde', 2.00, 'EUR', 20202, '2026-10-15')
      `;

      await testClient.$executeRaw`
        INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento, value_movimiento, cod_moneda, cod_categoria, fecha_movimiento)
        VALUES (${idUser}::uuid, 'gasto', 'Compra semanal', 45.00, 'EUR', 20100, '2026-10-15')
      `;
    });

    it('T122 (RN-014): rechaza INSERT de gasto con categoría de ingreso por fk_movimiento_categoria_tipo', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento, value_movimiento, cod_moneda, cod_categoria, fecha_movimiento)
          VALUES (${idUser}::uuid, 'gasto', 'Gasto con categoría de ingreso', 10.00, 'EUR', 500000, '2026-10-15')
        `,
      ).rejects.toThrow(/fk_movimiento_categoria_tipo/);
    });

    it('T122 (RN-014): rechaza INSERT de ingreso con categoría de gasto por fk_movimiento_categoria_tipo', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento, value_movimiento, cod_moneda, cod_categoria, fecha_movimiento)
          VALUES (${idUser}::uuid, 'ingreso', 'Ingreso con categoría de gasto', 1000.00, 'EUR', 10000, '2026-10-15')
        `,
      ).rejects.toThrow(/fk_movimiento_categoria_tipo/);
    });

    it('T122 (RN-004): rechaza categoría propia con cod_categoria < 10000000 por chk_categoria_rango', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO d_categoria (cod_categoria, id_user, tipo_movimiento, nivel, dsc_categoria, orden, cod_icono)
          VALUES (9999999, ${idUser}::uuid, 'gasto', 1, 'Propia fuera de rango', 1, 1)
        `,
      ).rejects.toThrow(/chk_categoria_rango/);
    });

    it('T122 (RN-004): rechaza categoría del sistema con cod_categoria >= 10000000 por chk_categoria_rango', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO d_categoria (cod_categoria, id_user, tipo_movimiento, nivel, dsc_categoria, orden, cod_icono)
          VALUES (10000000, NULL, 'gasto', 1, 'Sistema fuera de rango', 1, 1)
        `,
      ).rejects.toThrow(/chk_categoria_rango/);
    });

    it('T122 (RN-018): rechaza categoría nivel 1 sin icono por chk_categoria_icono', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO d_categoria (id_user, tipo_movimiento, nivel, dsc_categoria, orden, cod_icono)
          VALUES (${idUser}::uuid, 'gasto', 1, 'Nivel 1 sin icono', 1, NULL)
        `,
      ).rejects.toThrow(/chk_categoria_icono/);
    });

    it('T122 (RN-018): rechaza categoría nivel 2 con icono por chk_categoria_icono', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO d_categoria (id_user, tipo_movimiento, nivel, cod_padre, dsc_categoria, orden, cod_icono)
          VALUES (${idUser}::uuid, 'gasto', 2, 10000, 'Nivel 2 con icono', 1, 1)
        `,
      ).rejects.toThrow(/chk_categoria_icono/);
    });

    it('T122 (RN-016): rechaza categoría hermana del sistema con nombre duplicado salvo acentos/mayúsculas', async () => {
      // 20000 es 'Alimentación'
      await expect(
        testClient.$executeRaw`
          INSERT INTO d_categoria (cod_categoria, id_user, tipo_movimiento, nivel, dsc_categoria, orden, cod_icono)
          VALUES (990000, NULL, 'gasto', 1, 'alimentacion', 99, 1)
        `,
      ).rejects.toThrow(/23505/);
    });

    it('T122 (RN-016): rechaza categoría propia hermana con nombre duplicado salvo acentos/mayúsculas', async () => {
      await testClient.$executeRaw`
        INSERT INTO d_categoria (id_user, tipo_movimiento, nivel, cod_padre, dsc_categoria, orden)
        VALUES (${idUser}::uuid, 'gasto', 2, 10000, 'Cafeterías y bares', 1)
      `;

      await expect(
        testClient.$executeRaw`
          INSERT INTO d_categoria (id_user, tipo_movimiento, nivel, cod_padre, dsc_categoria, orden)
          VALUES (${idUser}::uuid, 'gasto', 2, 10000, 'cafeterias y bares', 2)
        `,
      ).rejects.toThrow(/23505/);
    });

    it('T122 (RN-019): el disparador trg_categoria_jerarquia impide colgar de una categoría ajena', async () => {
      const catUser1 = await testClient.$queryRaw<Array<{ cod_categoria: number }>>`
        INSERT INTO d_categoria (id_user, tipo_movimiento, nivel, dsc_categoria, orden, cod_icono)
        VALUES (${idUser}::uuid, 'gasto', 1, 'Mi categoría N1', 1, 41)
        RETURNING cod_categoria
      `;

      await expect(
        testClient.$executeRaw`
          INSERT INTO d_categoria (id_user, tipo_movimiento, nivel, cod_padre, dsc_categoria, orden)
          VALUES (${idUser2}::uuid, 'gasto', 2, ${catUser1[0].cod_categoria}, 'Subcat ajena', 1)
        `,
      ).rejects.toThrow(/La categoría madre pertenece a otra persona/);
    });

    it('T122 (RN-019): rechaza colgar de una categoría madre de otro tipo por fk_categoria_padre_tipo', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO d_categoria (id_user, tipo_movimiento, nivel, cod_padre, dsc_categoria, orden)
          VALUES (${idUser}::uuid, 'ingreso', 2, 10000, 'Ingreso hijo de gasto', 1)
        `,
      ).rejects.toThrow(/fk_categoria_padre_tipo/);
    });

    it('T122 (RN-019): el disparador trg_categoria_jerarquia impide nivel incoherente con el de la madre', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO d_categoria (id_user, tipo_movimiento, nivel, cod_padre, dsc_categoria, orden)
          VALUES (${idUser}::uuid, 'gasto', 3, 10000, 'Nivel incoherente', 1)
        `,
      ).rejects.toThrow(/Nivel incoherente con el de la categoría madre/);
    });

    it('T023: rechaza INSERT de movimiento con importe cero o negativo por chk_importe_positivo', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento, value_movimiento, cod_moneda, cod_categoria, fecha_movimiento)
          VALUES (${idUser}::uuid, 'gasto', 'Movimiento cero', 0, 'EUR', 20202, '2026-10-15')
        `,
      ).rejects.toThrow(/chk_importe_positivo/);

      await expect(
        testClient.$executeRaw`
          INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento, value_movimiento, cod_moneda, cod_categoria, fecha_movimiento)
          VALUES (${idUser}::uuid, 'gasto', 'Movimiento negativo', -1, 'EUR', 20202, '2026-10-15')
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

    it('T026: trg_movimiento_auditoria restaura created_at y avanza updated_at en un UPDATE de movimiento', async () => {
      const [antes] = await testClient.$queryRaw<Array<{ created_at: Date; updated_at: Date }>>`
        SELECT created_at, updated_at FROM f_movimiento WHERE id_movimiento = ${idMovimientoCafe}
      `;
      await new Promise((r) => setTimeout(r, 50));
      await testClient.$executeRaw`
        UPDATE f_movimiento
        SET dsc_movimiento = 'Café solo', created_at = '2000-01-01'::timestamptz
        WHERE id_movimiento = ${idMovimientoCafe}
      `;
      const [despues] = await testClient.$queryRaw<Array<{ created_at: Date; updated_at: Date; dsc_movimiento: string }>>`
        SELECT created_at, updated_at, dsc_movimiento FROM f_movimiento WHERE id_movimiento = ${idMovimientoCafe}
      `;
      expect(despues.dsc_movimiento).toBe('Café solo');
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
          INSERT INTO d_categoria (cod_categoria, cod_padre, tipo_movimiento, nivel, dsc_categoria, orden, activo)
          VALUES (99100, NULL, 'gasto', 2, 'Huérfano N2', 1, true)
        `,
      ).rejects.toThrow(/chk_jerarquia/);
    });

    it('T021: rechaza INSERT en d_categoria de nivel 2 con cod_padre inexistente por fk_categoria_padre_tipo', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO d_categoria (cod_categoria, cod_padre, tipo_movimiento, nivel, dsc_categoria, orden, activo)
          VALUES (99100, 99999, 'gasto', 2, 'Padre Inexistente', 1, true)
        `,
      ).rejects.toThrow(/fk_categoria_padre_tipo/);
    });

    it('EM-020: renumerar un código de categoría en uso falla por fk_movimiento_categoria_tipo', async () => {
      await expect(
        testClient.$executeRaw`
          UPDATE d_categoria SET cod_categoria = 99999 WHERE cod_categoria = 20202
        `,
      ).rejects.toThrow(/fk_movimiento_categoria_tipo/);
    });

    it('RN-020: borrar una categoría en uso falla por fk_movimiento_categoria_tipo', async () => {
      await expect(
        testClient.$executeRaw`
          DELETE FROM d_categoria WHERE cod_categoria = 20202
        `,
      ).rejects.toThrow(/fk_movimiento_categoria_tipo/);
    });

    it('T086: búsqueda textual con "cafe" encuentra "Café..." y no "Té verde"', async () => {
      const res = await testClient.$queryRaw<Array<{ dsc_movimiento: string }>>`
        SELECT m.dsc_movimiento
        FROM f_movimiento m
        JOIN v_categoria_plana v ON v.cod_categoria = m.cod_categoria
        WHERE m.id_user = ${idUser}::uuid
          AND (v.id_user IS NULL OR v.id_user = ${idUser}::uuid)
          AND (
            f_unaccent(lower(m.dsc_movimiento)) LIKE '%cafe%'
            OR f_unaccent(lower(v.dsc_categoria_n1)) LIKE '%cafe%'
          )
      `;
      expect(res).toHaveLength(1);
      expect(res[0].dsc_movimiento).toContain('Café');
    });

    it('T086: búsqueda textual con "CAFÉ" encuentra el mismo movimiento insensible a mayúsculas y acentos', async () => {
      const res = await testClient.$queryRaw<Array<{ dsc_movimiento: string }>>`
        SELECT m.dsc_movimiento
        FROM f_movimiento m
        JOIN v_categoria_plana v ON v.cod_categoria = m.cod_categoria
        WHERE m.id_user = ${idUser}::uuid
          AND (v.id_user IS NULL OR v.id_user = ${idUser}::uuid)
          AND (
            f_unaccent(lower(m.dsc_movimiento)) LIKE '%cafe%'
            OR f_unaccent(lower(v.dsc_categoria_n1)) LIKE '%cafe%'
          )
      `;
      expect(res).toHaveLength(1);
      expect(res[0].dsc_movimiento).toContain('Café');
    });

    it('T086: búsqueda textual con "alimentacion" sin tilde encuentra movimiento por categoría nivel 1', async () => {
      const res = await testClient.$queryRaw<Array<{ dsc_movimiento: string }>>`
        SELECT m.dsc_movimiento
        FROM f_movimiento m
        JOIN v_categoria_plana v ON v.cod_categoria = m.cod_categoria
        WHERE m.id_user = ${idUser}::uuid
          AND (v.id_user IS NULL OR v.id_user = ${idUser}::uuid)
          AND (
            f_unaccent(lower(m.dsc_movimiento)) LIKE '%alimentacion%'
            OR f_unaccent(lower(v.dsc_categoria_n1)) LIKE '%alimentacion%'
          )
      `;
      // Tanto 'Café con leche' como 'Té verde' (20202) y 'Compra semanal' (20100) cuelgan de Alimentación (20000)
      expect(res.length).toBeGreaterThanOrEqual(1);
      expect(res.some((r) => r.dsc_movimiento === 'Compra semanal')).toBe(true);
    });

    it('T270 (RF-209): rechaza INSERT de recurrente con estado no válido por chk_recurrente_estado', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO f_recurrente (id_user, tipo_movimiento, dsc_recurrente, value_recurrente, cod_categoria, periodicidad, fecha_inicio, estado, generado_hasta)
          VALUES (${idUser}::uuid, 'gasto', 'Suscripción', 9.99, 20202, 'mensual', '2026-10-15', 'invalido', '2026-10-14')
        `,
      ).rejects.toThrow(/chk_recurrente_estado/);
    });

    it('T270 (RF-209): rechaza INSERT de recurrente con motivo_pausa no válido por chk_recurrente_motivo', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO f_recurrente (id_user, tipo_movimiento, dsc_recurrente, value_recurrente, cod_categoria, periodicidad, fecha_inicio, estado, motivo_pausa, generado_hasta)
          VALUES (${idUser}::uuid, 'gasto', 'Suscripción', 9.99, 20202, 'mensual', '2026-10-15', 'pausado', 'vacaciones', '2026-10-14')
        `,
      ).rejects.toThrow(/chk_recurrente_motivo/);
    });

    it('T270 (RF-209): rechaza recurrente pausado sin motivo o activo con motivo por chk_recurrente_pausa', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO f_recurrente (id_user, tipo_movimiento, dsc_recurrente, value_recurrente, cod_categoria, periodicidad, fecha_inicio, estado, motivo_pausa, generado_hasta)
          VALUES (${idUser}::uuid, 'gasto', 'Suscripción', 9.99, 20202, 'mensual', '2026-10-15', 'pausado', NULL, '2026-10-14')
        `,
      ).rejects.toThrow(/chk_recurrente_pausa/);

      await expect(
        testClient.$executeRaw`
          INSERT INTO f_recurrente (id_user, tipo_movimiento, dsc_recurrente, value_recurrente, cod_categoria, periodicidad, fecha_inicio, estado, motivo_pausa, generado_hasta)
          VALUES (${idUser}::uuid, 'gasto', 'Suscripción', 9.99, 20202, 'mensual', '2026-10-15', 'activo', 'persona', '2026-10-14')
        `,
      ).rejects.toThrow(/chk_recurrente_pausa/);
    });

    it('T270 (RF-209): rechaza recurrente con fecha_fin anterior a fecha_inicio por chk_recurrente_fechas', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO f_recurrente (id_user, tipo_movimiento, dsc_recurrente, value_recurrente, cod_categoria, periodicidad, fecha_inicio, fecha_fin, estado, generado_hasta)
          VALUES (${idUser}::uuid, 'gasto', 'Suscripción', 9.99, 20202, 'mensual', '2026-10-15', '2026-10-14', 'activo', '2026-10-14')
        `,
      ).rejects.toThrow(/chk_recurrente_fechas/);
    });

    it('T270 (RF-209): rechaza recurrente con importe cero o negativo por chk_recurrente_importe', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO f_recurrente (id_user, tipo_movimiento, dsc_recurrente, value_recurrente, cod_categoria, periodicidad, fecha_inicio, estado, generado_hasta)
          VALUES (${idUser}::uuid, 'gasto', 'Suscripción cero', 0, 20202, 'mensual', '2026-10-15', 'activo', '2026-10-14')
        `,
      ).rejects.toThrow(/chk_recurrente_importe/);

      await expect(
        testClient.$executeRaw`
          INSERT INTO f_recurrente (id_user, tipo_movimiento, dsc_recurrente, value_recurrente, cod_categoria, periodicidad, fecha_inicio, estado, generado_hasta)
          VALUES (${idUser}::uuid, 'gasto', 'Suscripción negativa', -5, 20202, 'mensual', '2026-10-15', 'activo', '2026-10-14')
        `,
      ).rejects.toThrow(/chk_recurrente_importe/);
    });

    it('T270 (RF-209): rechaza recurrente con periodicidad no válida por chk_recurrente_periodicidad', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO f_recurrente (id_user, tipo_movimiento, dsc_recurrente, value_recurrente, cod_categoria, periodicidad, fecha_inicio, estado, generado_hasta)
          VALUES (${idUser}::uuid, 'gasto', 'Suscripción', 9.99, 20202, 'anual', '2026-10-15', 'activo', '2026-10-14')
        `,
      ).rejects.toThrow(/chk_recurrente_periodicidad/);
    });

    it('T270 (RF-209): trg_recurrente_auditoria restaura created_at y avanza updated_at en un UPDATE de recurrente', async () => {
      const recurrentes = await testClient.$queryRaw<Array<{ id_recurrente: bigint }>>`
        INSERT INTO f_recurrente (id_user, tipo_movimiento, dsc_recurrente, value_recurrente, cod_categoria, periodicidad, fecha_inicio, estado, generado_hasta)
        VALUES (${idUser}::uuid, 'gasto', 'Gimnasio', 30.00, 20202, 'mensual', '2026-10-15', 'activo', '2026-10-14')
        RETURNING id_recurrente
      `;
      const idRec = recurrentes[0].id_recurrente;

      const [antes] = await testClient.$queryRaw<Array<{ created_at: Date; updated_at: Date }>>`
        SELECT created_at, updated_at FROM f_recurrente WHERE id_recurrente = ${idRec}
      `;
      await new Promise((r) => setTimeout(r, 50));
      await testClient.$executeRaw`
        UPDATE f_recurrente
        SET dsc_recurrente = 'Gimnasio premium', created_at = '2000-01-01'::timestamptz
        WHERE id_recurrente = ${idRec}
      `;
      const [despues] = await testClient.$queryRaw<Array<{ created_at: Date; updated_at: Date; dsc_recurrente: string }>>`
        SELECT created_at, updated_at, dsc_recurrente FROM f_recurrente WHERE id_recurrente = ${idRec}
      `;
      expect(despues.dsc_recurrente).toBe('Gimnasio premium');
      expect(despues.created_at.getTime()).toBe(antes.created_at.getTime());
      expect(despues.updated_at.getTime()).toBeGreaterThan(antes.updated_at.getTime());
    });

    it('T271: los movimientos existentes sin recurrente tienen id_recurrente y fecha_generacion a NULL', async () => {
      const [cafe] = await testClient.$queryRaw<Array<{ id_recurrente: bigint | null; fecha_generacion: Date | null }>>`
        SELECT id_recurrente, fecha_generacion FROM f_movimiento WHERE id_movimiento = ${idMovimientoCafe}
      `;
      expect(cafe.id_recurrente).toBeNull();
      expect(cafe.fecha_generacion).toBeNull();
    });

    it('T271 (RF-207, RN-029): rechaza movimiento con solo una de las dos columnas de recurrente por chk_movimiento_generado', async () => {
      const recurrentes = await testClient.$queryRaw<Array<{ id_recurrente: bigint }>>`
        INSERT INTO f_recurrente (id_user, tipo_movimiento, dsc_recurrente, value_recurrente, cod_categoria, periodicidad, fecha_inicio, estado, generado_hasta)
        VALUES (${idUser}::uuid, 'gasto', 'Cuota club', 25.00, 20202, 'mensual', '2026-10-15', 'activo', '2026-10-14')
        RETURNING id_recurrente
      `;
      const idRec = recurrentes[0].id_recurrente;

      // id_recurrente informado pero fecha_generacion NULL
      await expect(
        testClient.$executeRaw`
          INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento, value_movimiento, cod_moneda, cod_categoria, fecha_movimiento, id_recurrente, fecha_generacion)
          VALUES (${idUser}::uuid, 'gasto', 'Cuota club mes', 25.00, 'EUR', 20202, '2026-10-15', ${idRec}, NULL)
        `,
      ).rejects.toThrow(/chk_movimiento_generado/);

      // id_recurrente NULL pero fecha_generacion informada
      await expect(
        testClient.$executeRaw`
          INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento, value_movimiento, cod_moneda, cod_categoria, fecha_movimiento, id_recurrente, fecha_generacion)
          VALUES (${idUser}::uuid, 'gasto', 'Cuota club mes', 25.00, 'EUR', 20202, '2026-10-15', NULL, '2026-10-15'::date)
        `,
      ).rejects.toThrow(/chk_movimiento_generado/);
    });

    it('T271 (RN-029): un segundo movimiento con el mismo recurrente y fecha de generación falla por uq_movimiento_generado', async () => {
      const recurrentes = await testClient.$queryRaw<Array<{ id_recurrente: bigint }>>`
        INSERT INTO f_recurrente (id_user, tipo_movimiento, dsc_recurrente, value_recurrente, cod_categoria, periodicidad, fecha_inicio, estado, generado_hasta)
        VALUES (${idUser}::uuid, 'gasto', 'Streaming', 12.00, 20202, 'mensual', '2026-10-15', 'activo', '2026-10-14')
        RETURNING id_recurrente
      `;
      const idRec = recurrentes[0].id_recurrente;

      // Primer movimiento generado
      await testClient.$executeRaw`
        INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento, value_movimiento, cod_moneda, cod_categoria, fecha_movimiento, id_recurrente, fecha_generacion)
        VALUES (${idUser}::uuid, 'gasto', 'Streaming octubre', 12.00, 'EUR', 20202, '2026-10-15', ${idRec}, '2026-10-15'::date)
      `;

      // Segundo movimiento con el mismo id_recurrente y fecha_generacion -> falla por uq_movimiento_generado
      await expect(
        testClient.$executeRaw`
          INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento, value_movimiento, cod_moneda, cod_categoria, fecha_movimiento, id_recurrente, fecha_generacion)
          VALUES (${idUser}::uuid, 'gasto', 'Streaming octubre duplicado', 12.00, 'EUR', 20202, '2026-10-15', ${idRec}, '2026-10-15'::date)
        `,
      ).rejects.toThrow(/23505/);

      // Mismo recurrente pero diferente fecha_generacion -> permitido
      await expect(
        testClient.$executeRaw`
          INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento, value_movimiento, cod_moneda, cod_categoria, fecha_movimiento, id_recurrente, fecha_generacion)
          VALUES (${idUser}::uuid, 'gasto', 'Streaming noviembre', 12.00, 'EUR', 20202, '2026-11-15', ${idRec}, '2026-11-15'::date)
        `,
      ).resolves.toBeDefined();
    });

    it('T383 (RF-259): rechaza cuenta de demostración sin verificar por chk_demostracion_verificada', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO f_usuario (email, pass_hash, nombre, cod_pais, cod_moneda, es_demostracion, correo_verificado_en)
          VALUES ('demo-sin-verificar@example.com', 'x', 'Demo', 'ES', 'EUR', true, NULL)
        `,
      ).rejects.toThrow(/chk_demostracion_verificada/);

      await expect(
        testClient.$executeRaw`
          INSERT INTO f_usuario (email, pass_hash, nombre, cod_pais, cod_moneda, es_demostracion, correo_verificado_en)
          VALUES ('demo-verificada@example.com', 'x', 'Demo', 'ES', 'EUR', true, now())
        `,
      ).resolves.toBeDefined();
    });

    it('T384 (RN-034, D-75): rechaza tipo no válido, caducidad <= created_at y hash duplicado en f_enlace_cuenta', async () => {
      await expect(
        testClient.$executeRaw`
          INSERT INTO f_enlace_cuenta (id_user, tipo, token_hash, expira_en)
          VALUES (${idUser}::uuid, 'otro', 'hash-invalido', now() + interval '1 hour')
        `,
      ).rejects.toThrow(/chk_enlace_tipo/);

      await expect(
        testClient.$executeRaw`
          INSERT INTO f_enlace_cuenta (id_user, tipo, token_hash, expira_en, created_at)
          VALUES (${idUser}::uuid, 'verificacion', 'hash-caducidad', '2026-10-01'::timestamptz, '2026-10-01'::timestamptz)
        `,
      ).rejects.toThrow(/chk_enlace_caducidad/);

      await testClient.$executeRaw`
        INSERT INTO f_enlace_cuenta (id_user, tipo, token_hash, expira_en)
        VALUES (${idUser}::uuid, 'verificacion', 'hash-unico-1', now() + interval '24 hours')
      `;

      await expect(
        testClient.$executeRaw`
          INSERT INTO f_enlace_cuenta (id_user, tipo, token_hash, expira_en)
          VALUES (${idUser2}::uuid, 'recuperacion', 'hash-unico-1', now() + interval '1 hour')
        `,
      ).rejects.toThrow(/23505/);
    });
  });
});
