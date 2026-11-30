import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { TipoMovimiento, CategoriaPropia } from '@gastos/shared';

import { PrismaService } from '../prisma/prisma.service';

interface FilaCategoriaPropiaDb {
  cod_categoria: number;
  cod_padre: number | null;
  tipo_movimiento: string;
  nivel: number;
  dsc_categoria: string;
  orden: number;
  cod_icono: number | null;
  activo: boolean;
  tiene_movimientos_en_rama: boolean;
  tiene_recurrentes_en_rama: boolean;
}

/**
 * Operaciones transaccionales sobre categorías propias vinculadas a un usuario y bloqueadas por persona (D-26).
 * Se obtiene únicamente a través de CategoriasRepository.ejecutarConBloqueo.
 * Todas las operaciones filtran estrictamente por la persona bloqueada (Principio I).
 */
export class CategoriasTransaccional {
  constructor(
    private readonly tx: Prisma.TransactionClient,
    public readonly idUser: string,
  ) {}

  /**
   * Cuenta las categorías propias de la persona por tipo, incluyendo activas y desactivadas (RN-017).
   */
  async contarPorTipo(tipoMovimiento: TipoMovimiento): Promise<number> {
    return this.tx.categoria.count({
      where: {
        idUser: this.idUser,
        tipoMovimiento,
      },
    });
  }

  /**
   * Busca una categoría candidata a madre (del sistema o propia del usuario bloqueado) del mismo tipo.
   * Una categoría ajena responde null y se trata como inexistente (Principio I).
   */
  async buscarMadre(codPadre: number, tipoMovimiento: TipoMovimiento) {
    return this.tx.categoria.findFirst({
      where: {
        codCategoria: codPadre,
        tipoMovimiento,
        OR: [{ idUser: null }, { idUser: this.idUser }],
      },
    });
  }

  /**
   * Obtiene las hermanas (del sistema o propias activas de la persona) bajo la misma madre.
   * Sirve para comprobar la regla de nombres de hermanas (RN-016).
   * Permite excluir una categoría concreta al renombrar o reactivar.
   */
  async listarNombresHermanas(
    codPadre: number | null,
    tipoMovimiento: TipoMovimiento,
    codCategoriaExcluir?: number,
  ): Promise<string[]> {
    const filas = await this.tx.categoria.findMany({
      where: {
        codPadre,
        tipoMovimiento,
        ...(codCategoriaExcluir !== undefined ? { codCategoria: { not: codCategoriaExcluir } } : {}),
        OR: [
          { idUser: null, activo: true },
          { idUser: this.idUser, activo: true },
        ],
      },
      select: { dscCategoria: true },
    });

    return filas.map((f) => f.dscCategoria);
  }

  async normalizarNombres(nombres: string[]): Promise<string[]> {
    if (nombres.length === 0) return [];

    const valores = Prisma.join(
      nombres.map((nombre, pos) => Prisma.sql`(${pos}, ${nombre})`),
    );
    const filas = await this.tx.$queryRaw<{ nombre_normalizado: string }[]>(Prisma.sql`
      SELECT f_unaccent(lower(nombres.valor)) AS nombre_normalizado
      FROM (VALUES ${valores}) AS nombres(pos, valor)
      ORDER BY nombres.pos
    `);

    return filas.map((fila) => fila.nombre_normalizado);
  }

  async existeIcono(codIcono: number): Promise<boolean> {
    const icono = await this.tx.icono.findUnique({
      where: { codIcono },
      select: { codIcono: true },
    });
    return icono !== null;
  }

  /**
   * Inserta una categoría propia para el usuario bloqueado.
   */
  async crearCategoria(datos: {
    tipoMovimiento: TipoMovimiento;
    dscCategoria: string;
    codPadre: number | null;
    nivel: number;
    orden: number;
    codIcono: number | null;
  }) {
    return this.tx.categoria.create({
      data: {
        idUser: this.idUser,
        tipoMovimiento: datos.tipoMovimiento,
        dscCategoria: datos.dscCategoria,
        codPadre: datos.codPadre,
        nivel: datos.nivel,
        orden: datos.orden,
        codIcono: datos.codIcono,
        activo: true,
      },
    });
  }

  /**
   * Busca una categoría propia de la persona por su código.
   */
  async buscarPropia(codCategoria: number) {
    return this.tx.categoria.findFirst({
      where: {
        codCategoria,
        idUser: this.idUser,
      },
    });
  }

  /**
   * Actualiza una categoría propia de la persona asegurando que pertenezca al usuario (Principio I).
   */
  async actualizarCategoria(
    codCategoria: number,
    datos: Prisma.CategoriaUncheckedUpdateManyInput,
  ) {
    return this.tx.categoria.updateMany({
      where: {
        codCategoria,
        idUser: this.idUser,
      },
      data: datos,
    });
  }

  /**
   * Elimina una categoría propia de la persona asegurando que pertenezca al usuario (Principio I).
   */
  async eliminarCategoria(codCategoria: number) {
    return this.tx.categoria.deleteMany({
      where: {
        codCategoria,
        idUser: this.idUser,
      },
    });
  }

  /**
   * Obtiene la rama de una categoría propia (raíz, hijas y nietas), calculando
   * tieneMovimientosEnRama con EXISTS contra f_movimiento y v_categoria_plana (plan.md §4.4).
   * Filtra estrictamente por la persona bloqueada (Principio I).
   */
  async obtenerRama(codCategoria: number): Promise<CategoriaPropia[]> {
    const filas = await this.tx.$queryRaw<FilaCategoriaPropiaDb[]>`
      SELECT
        c.cod_categoria,
        c.cod_padre,
        c.tipo_movimiento,
        c.nivel,
        c.dsc_categoria,
        c.orden,
        c.cod_icono,
        c.activo,
        EXISTS (
          SELECT 1
          FROM f_movimiento m
          JOIN v_categoria_plana v ON v.cod_categoria = m.cod_categoria
          WHERE m.id_user = ${this.idUser}::uuid
            AND (
              (c.nivel = 1 AND v.cod_categoria_n1 = c.cod_categoria)
              OR (c.nivel = 2 AND v.cod_categoria_n2 = c.cod_categoria)
              OR (c.nivel = 3 AND v.cod_categoria_n3 = c.cod_categoria)
            )
        ) AS tiene_movimientos_en_rama,
        EXISTS (
          SELECT 1
          FROM f_recurrente r
          JOIN v_categoria_plana v ON v.cod_categoria = r.cod_categoria
          WHERE r.id_user = ${this.idUser}::uuid
            AND r.estado IN ('activo', 'pausado')
            AND (
              (c.nivel = 1 AND v.cod_categoria_n1 = c.cod_categoria)
              OR (c.nivel = 2 AND v.cod_categoria_n2 = c.cod_categoria)
              OR (c.nivel = 3 AND v.cod_categoria_n3 = c.cod_categoria)
            )
        ) AS tiene_recurrentes_en_rama
      FROM d_categoria c
      WHERE c.id_user = ${this.idUser}::uuid
        AND (
          c.cod_categoria = ${codCategoria}
          OR c.cod_padre = ${codCategoria}
          OR c.cod_padre IN (
            SELECT h.cod_categoria
            FROM d_categoria h
            WHERE h.cod_padre = ${codCategoria}
              AND h.id_user = ${this.idUser}::uuid
          )
        )
      ORDER BY c.nivel ASC, c.orden ASC, c.cod_categoria ASC
    `;

    return filas.map((f) => ({
      codCategoria: f.cod_categoria,
      codPadre: f.cod_padre,
      tipoMovimiento: f.tipo_movimiento as TipoMovimiento,
      nivel: f.nivel,
      dscCategoria: f.dsc_categoria,
      orden: f.orden,
      codIcono: f.cod_icono,
      activo: Boolean(f.activo),
      tieneMovimientosEnRama: Boolean(f.tiene_movimientos_en_rama),
      tieneRecurrentesEnRama: Boolean(f.tiene_recurrentes_en_rama),
    }));
  }

  /**
   * Cuenta los movimientos asociados a cualquiera de las categorías de la rama para el usuario bloqueado.
   */
  async contarMovimientosEnRama(codigos: number[]): Promise<number> {
    if (codigos.length === 0) return 0;
    return this.tx.movimiento.count({
      where: {
        idUser: this.idUser,
        codCategoria: { in: codigos },
      },
    });
  }

  /**
   * Recategoriza todos los movimientos de las categorías de origen hacia una nueva categoría destino (RF-167, RF-168).
   */
  async recategorizarMovimientos(
    codigosOrigen: number[],
    codDestino: number,
  ): Promise<number> {
    if (codigosOrigen.length === 0) return 0;
    const res = await this.tx.movimiento.updateMany({
      where: {
        idUser: this.idUser,
        codCategoria: { in: codigosOrigen },
      },
      data: {
        codCategoria: codDestino,
      },
    });
    return res.count;
  }

  /**
   * Desactiva todas las categorías de una rama (RF-168).
   */
  async desactivarRama(codigos: number[]): Promise<void> {
    if (codigos.length === 0) return;
    await this.tx.categoria.updateMany({
      where: {
        idUser: this.idUser,
        codCategoria: { in: codigos },
      },
      data: {
        activo: false,
      },
    });
  }

  /**
   * Elimina las categorías de una rama, en el orden especificado (de nietas a raíz) (RF-166, RF-168).
   */
  async eliminarRama(codigosOrdenados: number[]): Promise<void> {
    for (const cod of codigosOrdenados) {
      await this.tx.categoria.deleteMany({
        where: {
          idUser: this.idUser,
          codCategoria: cod,
        },
      });
    }
  }

  /**
   * Cuenta los recurrentes vivos (activos o pausados) asociados a cualquiera de las categorías de la rama (RF-166, RF-216).
   */
  async contarRecurrentesVivosEnRama(codigos: number[]): Promise<number> {
    if (codigos.length === 0) return 0;
    return this.tx.recurrente.count({
      where: {
        idUser: this.idUser,
        codCategoria: { in: codigos },
        estado: { in: ['activo', 'pausado'] },
      },
    });
  }

  /**
   * Pasa los recurrentes terminados o eliminados de la rama a «Otros gastos» u «Otros ingresos» (RF-166, DP-107).
   */
  async recategorizarRecurrentesTerminadosYEliminados(
    codigos: number[],
    codOtrosGastos = 110000,
    codOtrosIngresos = 580000,
  ): Promise<void> {
    if (codigos.length === 0) return;
    await this.tx.$executeRaw`
      UPDATE f_recurrente
      SET
        cod_categoria = CASE
          WHEN tipo_movimiento = 'gasto' THEN ${codOtrosGastos}
          ELSE ${codOtrosIngresos}
        END,
        updated_at = now()
      WHERE id_user = ${this.idUser}::uuid
        AND cod_categoria = ANY(${codigos})
        AND estado IN ('terminado', 'eliminado')
    `;
  }

  /**
   * Mueve todos los recurrentes (activos, pausados, terminados y eliminados) de la rama a la categoría destino (RF-167, RF-168).
   * Devuelve cuántos de ellos estaban en estado activo o pausado (openapi.yaml recurrentesRecategorizados).
   */
  async recategorizarTodosLosRecurrentes(
    codigosOrigen: number[],
    codDestino: number,
  ): Promise<number> {
    if (codigosOrigen.length === 0) return 0;

    const vivosAfectados = await this.tx.recurrente.count({
      where: {
        idUser: this.idUser,
        codCategoria: { in: codigosOrigen },
        estado: { in: ['activo', 'pausado'] },
      },
    });

    await this.tx.recurrente.updateMany({
      where: {
        idUser: this.idUser,
        codCategoria: { in: codigosOrigen },
      },
      data: {
        codCategoria: codDestino,
      },
    });

    return vivosAfectados;
  }

  /**
   * Pasa a pausado con motivo categoria_desactivada todos los recurrentes vivos de la rama (RF-168, RF-210, RF-213).
   * Devuelve cuántos recurrentes quedaron pausados.
   */
  async pausarRecurrentesDeRama(codigos: number[]): Promise<number> {
    if (codigos.length === 0) return 0;

    const res = await this.tx.$executeRaw`
      UPDATE f_recurrente
      SET
        estado = 'pausado',
        motivo_pausa = 'categoria_desactivada',
        updated_at = now()
      WHERE id_user = ${this.idUser}::uuid
        AND cod_categoria = ANY(${codigos})
        AND estado IN ('activo', 'pausado')
    `;

    return Number(res);
  }
}

/**
 * Repositorio de categorías propias (Fase 11, plan.md §4.4, D-22, D-26).
 * Única capa que importa Prisma para el módulo de categorías.
 */
@Injectable()
export class CategoriasRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Toda escritura sobre categorías propias corre en una transacción interactiva
   * que empieza bloqueando la fila de la persona:
   *   SELECT 1 FROM f_usuario WHERE id_user = $1 FOR NO KEY UPDATE (D-26).
   *
   * Las reglas de negocio (límite de 100, unicidad de nombres, niveles, madre activa)
   * se comprueban DESPUÉS del bloqueo dentro de la transacción.
   */
  async ejecutarConBloqueo<T>(
    idUser: string,
    operacion: (txRepo: CategoriasTransaccional) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT 1 FROM f_usuario WHERE id_user = ${idUser}::uuid FOR NO KEY UPDATE`;
      const txRepo = new CategoriasTransaccional(tx, idUser);
      return operacion(txRepo);
    });
  }

  /**
   * Lista las categorías propias de la persona (activas y desactivadas), calculando
   * tieneMovimientosEnRama con un EXISTS contra f_movimiento unido a v_categoria_plana (RF-150, RF-151, RF-172, D-26).
   * Filtra estrictamente por idUser (Principio I).
   */
  async listarPropias(idUser: string): Promise<CategoriaPropia[]> {
    const filas = await this.prisma.$queryRaw<FilaCategoriaPropiaDb[]>`
      SELECT
        c.cod_categoria,
        c.cod_padre,
        c.tipo_movimiento,
        c.nivel,
        c.dsc_categoria,
        c.orden,
        c.cod_icono,
        c.activo,
        EXISTS (
          SELECT 1
          FROM f_movimiento m
          JOIN v_categoria_plana v ON v.cod_categoria = m.cod_categoria
          WHERE m.id_user = ${idUser}::uuid
            AND (
              (c.nivel = 1 AND v.cod_categoria_n1 = c.cod_categoria)
              OR (c.nivel = 2 AND v.cod_categoria_n2 = c.cod_categoria)
              OR (c.nivel = 3 AND v.cod_categoria_n3 = c.cod_categoria)
            )
        ) AS tiene_movimientos_en_rama,
        EXISTS (
          SELECT 1
          FROM f_recurrente r
          JOIN v_categoria_plana v ON v.cod_categoria = r.cod_categoria
          WHERE r.id_user = ${idUser}::uuid
            AND r.estado IN ('activo', 'pausado')
            AND (
              (c.nivel = 1 AND v.cod_categoria_n1 = c.cod_categoria)
              OR (c.nivel = 2 AND v.cod_categoria_n2 = c.cod_categoria)
              OR (c.nivel = 3 AND v.cod_categoria_n3 = c.cod_categoria)
            )
        ) AS tiene_recurrentes_en_rama
      FROM d_categoria c
      WHERE c.id_user = ${idUser}::uuid
      ORDER BY c.tipo_movimiento ASC, c.nivel ASC, c.orden ASC, c.cod_categoria ASC
    `;

    return filas.map((f) => ({
      codCategoria: f.cod_categoria,
      codPadre: f.cod_padre,
      tipoMovimiento: f.tipo_movimiento as TipoMovimiento,
      nivel: f.nivel,
      dscCategoria: f.dsc_categoria,
      orden: f.orden,
      codIcono: f.cod_icono,
      activo: Boolean(f.activo),
      tieneMovimientosEnRama: Boolean(f.tiene_movimientos_en_rama),
      tieneRecurrentesEnRama: Boolean(f.tiene_recurrentes_en_rama),
    }));
  }
}
