import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Agrupacion, GrupoReparto, PeriodoBalance, RestoGrupos, TipoMovimiento } from '@gastos/shared';
import { PrismaService } from '../prisma/prisma.service';
import { formatearImporte } from '../common/importes';

interface FilaBalanceDb {
  periodo: string;
  inicio: string;
  ingresos: Prisma.Decimal | string | null;
  gastos: Prisma.Decimal | string | null;
}

/**
 * Repositorio de consultas analíticas de la V5 (D-46).
 * SQL parametrizado con $queryRaw, filtrando siempre por id_user (Principio I).
 */
@Injectable()
export class AnalisisRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Obtiene el balance por periodo en una ventana (RF-201, D-46).
   * generate_series devuelve todos los periodos, incluidos los vacíos a cero.
   */
  async obtenerBalance(
    idUser: string,
    desde: string,
    hasta: string,
    agrupar: Agrupacion,
  ): Promise<PeriodoBalance[]> {
    let filas: FilaBalanceDb[] = [];

    switch (agrupar) {
      case 'trimestre':
        filas = await this.prisma.$queryRaw<FilaBalanceDb[]>`
          WITH series AS (
            SELECT 
              s AS fecha_inicio_periodo,
              GREATEST(s::date, ${desde}::date)::text AS inicio,
              to_char(s, 'YYYY-"T"Q') AS periodo
            FROM generate_series(date_trunc('quarter', ${desde}::date), ${hasta}::date, '3 months'::interval) s
          ),
          agrupados AS (
            SELECT
              date_trunc('quarter', m.fecha_movimiento) AS fecha_inicio_periodo,
              COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'ingreso'), 0::numeric) AS ingresos,
              COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'gasto'), 0::numeric) AS gastos
            FROM f_movimiento m
            WHERE m.id_user = ${idUser}::uuid
              AND m.fecha_movimiento >= ${desde}::date
              AND m.fecha_movimiento <= ${hasta}::date
            GROUP BY date_trunc('quarter', m.fecha_movimiento)
          )
          SELECT
            s.periodo,
            s.inicio,
            to_char(COALESCE(a.ingresos, 0::numeric), 'FM999999999990.00') AS ingresos,
            to_char(COALESCE(a.gastos, 0::numeric), 'FM999999999990.00') AS gastos
          FROM series s
          LEFT JOIN agrupados a ON s.fecha_inicio_periodo = a.fecha_inicio_periodo
          ORDER BY s.fecha_inicio_periodo ASC
        `;
        break;

      case 'mes':
        filas = await this.prisma.$queryRaw<FilaBalanceDb[]>`
          WITH series AS (
            SELECT 
              s AS fecha_inicio_periodo,
              GREATEST(s::date, ${desde}::date)::text AS inicio,
              to_char(s, 'YYYY-MM') AS periodo
            FROM generate_series(date_trunc('month', ${desde}::date), ${hasta}::date, '1 month'::interval) s
          ),
          agrupados AS (
            SELECT
              date_trunc('month', m.fecha_movimiento) AS fecha_inicio_periodo,
              COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'ingreso'), 0::numeric) AS ingresos,
              COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'gasto'), 0::numeric) AS gastos
            FROM f_movimiento m
            WHERE m.id_user = ${idUser}::uuid
              AND m.fecha_movimiento >= ${desde}::date
              AND m.fecha_movimiento <= ${hasta}::date
            GROUP BY date_trunc('month', m.fecha_movimiento)
          )
          SELECT
            s.periodo,
            s.inicio,
            to_char(COALESCE(a.ingresos, 0::numeric), 'FM999999999990.00') AS ingresos,
            to_char(COALESCE(a.gastos, 0::numeric), 'FM999999999990.00') AS gastos
          FROM series s
          LEFT JOIN agrupados a ON s.fecha_inicio_periodo = a.fecha_inicio_periodo
          ORDER BY s.fecha_inicio_periodo ASC
        `;
        break;

      case 'dia':
        filas = await this.prisma.$queryRaw<FilaBalanceDb[]>`
          WITH series AS (
            SELECT 
              s AS fecha_inicio_periodo,
              to_char(s, 'YYYY-MM-DD') AS inicio,
              to_char(s, 'YYYY-MM-DD') AS periodo
            FROM generate_series(${desde}::date, ${hasta}::date, '1 day'::interval) s
          ),
          agrupados AS (
            SELECT
              m.fecha_movimiento::timestamp AS fecha_inicio_periodo,
              COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'ingreso'), 0::numeric) AS ingresos,
              COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'gasto'), 0::numeric) AS gastos
            FROM f_movimiento m
            WHERE m.id_user = ${idUser}::uuid
              AND m.fecha_movimiento >= ${desde}::date
              AND m.fecha_movimiento <= ${hasta}::date
            GROUP BY m.fecha_movimiento
          )
          SELECT
            s.periodo,
            s.inicio,
            to_char(COALESCE(a.ingresos, 0::numeric), 'FM999999999990.00') AS ingresos,
            to_char(COALESCE(a.gastos, 0::numeric), 'FM999999999990.00') AS gastos
          FROM series s
          LEFT JOIN agrupados a ON s.fecha_inicio_periodo = a.fecha_inicio_periodo
          ORDER BY s.fecha_inicio_periodo ASC
        `;
        break;
    }

    return filas.map((f) => ({
      periodo: f.periodo,
      inicio: f.inicio,
      ingresos: formatearImporte(f.ingresos),
      gastos: formatearImporte(f.gastos),
    }));
  }

  /**
   * Obtiene el reparto por grupo de un tipo de movimiento en una ventana (RF-192, RF-202, RF-203, RN-027, D-46).
   * Agrupa por nivel 1 de v_categoria_plana y suma el Resto en SQL si hay más de `principales`.
   */
  async obtenerReparto(
    idUser: string,
    tipo: TipoMovimiento,
    desde: string,
    hasta: string,
    principales: number,
  ): Promise<{
    total: string;
    grupos: GrupoReparto[];
    resto: RestoGrupos | null;
  }> {
    interface FilaGrupoDb {
      cod_categoria: number;
      dsc_categoria: string;
      propia: boolean;
      orden: number;
      fila: bigint | number;
      importe: string;
      porcentaje: string;
      total: string;
      resto_importe: string;
      resto_porcentaje: string;
      resto_num_grupos: bigint | number;
    }

    const filas = await this.prisma.$queryRaw<FilaGrupoDb[]>`
      WITH grupos_con_suma AS (
        SELECT
          v.cod_categoria_n1 AS cod_categoria,
          g.dsc_categoria AS dsc_categoria,
          (g.id_user IS NOT NULL) AS propia,
          g.orden AS orden,
          SUM(m.value_movimiento) AS importe
        FROM f_movimiento m
        JOIN v_categoria_plana v ON m.cod_categoria = v.cod_categoria 
                                AND (v.id_user IS NULL OR v.id_user = ${idUser}::uuid)
                                AND v.tipo_movimiento = ${tipo}
        JOIN d_categoria g ON g.cod_categoria = v.cod_categoria_n1 
                          AND g.tipo_movimiento = ${tipo}
        WHERE m.id_user = ${idUser}::uuid
          AND m.tipo_movimiento = ${tipo}
          AND m.fecha_movimiento >= ${desde}::date
          AND m.fecha_movimiento <= ${hasta}::date
        GROUP BY v.cod_categoria_n1, g.dsc_categoria, g.id_user, g.orden
      ),
      grupos_con_orden AS (
        SELECT
          cod_categoria,
          dsc_categoria,
          propia,
          orden,
          importe,
          ROW_NUMBER() OVER (ORDER BY importe DESC, orden ASC, dsc_categoria ASC) AS fila,
          SUM(importe) OVER () AS total
        FROM grupos_con_suma
      )
      SELECT
        cod_categoria,
        dsc_categoria,
        propia,
        orden,
        fila,
        to_char(importe, 'FM999999999990.00') AS importe,
        to_char(ROUND(100.0 * importe / total, 2), 'FM999999999990.00') AS porcentaje,
        to_char(total, 'FM999999999990.00') AS total,
        to_char(SUM(CASE WHEN fila > ${principales} THEN importe ELSE 0::numeric END) OVER (), 'FM999999999990.00') AS resto_importe,
        to_char(ROUND(100.0 * (SUM(CASE WHEN fila > ${principales} THEN importe ELSE 0::numeric END) OVER ()) / total, 2), 'FM999999999990.00') AS resto_porcentaje,
        COUNT(CASE WHEN fila > ${principales} THEN 1 END) OVER () AS resto_num_grupos
      FROM grupos_con_orden
      ORDER BY fila ASC
    `;

    if (!filas || filas.length === 0) {
      return {
        total: '0.00',
        grupos: [],
        resto: null,
      };
    }

    const total = formatearImporte(filas[0].total);
    const grupos: GrupoReparto[] = filas.map((f) => ({
      codCategoria: f.cod_categoria,
      dscCategoria: f.dsc_categoria,
      propia: f.propia,
      orden: f.orden,
      importe: formatearImporte(f.importe),
      porcentaje: formatearImporte(f.porcentaje),
    }));

    let resto: RestoGrupos | null = null;
    const numResto = Number(filas[0].resto_num_grupos);
    if (numResto > 0) {
      resto = {
        importe: formatearImporte(filas[0].resto_importe),
        porcentaje: formatearImporte(filas[0].resto_porcentaje),
        numeroGrupos: numResto,
      };
    }

    return {
      total,
      grupos,
      resto,
    };
  }

  /**
   * Obtiene las filas planas del desglose por Grupo, Categoría y Subcategoría usando GROUPING SETS
   * sobre v_categoria_plana (D-51, RF-223, RF-224, RN-032).
   * Importes, porcentajes, lo directo y el orden salen de SQL.
   */
  async obtenerDesglose(
    idUser: string,
    tipo: TipoMovimiento,
    desde: string,
    hasta: string,
  ): Promise<{
    total: string;
    filas: Array<{
      codCategoria: number;
      codCategoriaN1: number;
      codCategoriaN2: number | null;
      dscCategoria: string;
      nivel: 1 | 2 | 3;
      propia: boolean;
      importe: string;
      porcentaje: string;
      directoImporte: string | null;
      directoPorcentaje: string | null;
    }>;
  }> {
    interface FilaDesgloseDb {
      cod_categoria: number;
      cod_categoria_n1: number;
      cod_categoria_n2: number | null;
      dsc_categoria: string;
      nivel: number;
      propia: boolean;
      importe: string;
      porcentaje: string;
      directo_importe: string | null;
      directo_porcentaje: string | null;
      total: string;
    }

    const filas = await this.prisma.$queryRaw<FilaDesgloseDb[]>`
      WITH agrupado AS (
        SELECT
          v.cod_categoria_n1,
          v.cod_categoria_n2,
          CASE
            WHEN GROUPING(v.cod_categoria_n2) = 1 AND GROUPING(v.cod_categoria_n3) = 1 THEN v.cod_categoria_n1
            WHEN GROUPING(v.cod_categoria_n3) = 1 THEN v.cod_categoria_n2
            ELSE v.cod_categoria_n3
          END AS cod_categoria,
          CASE
            WHEN GROUPING(v.cod_categoria_n2) = 1 AND GROUPING(v.cod_categoria_n3) = 1 THEN 1
            WHEN GROUPING(v.cod_categoria_n3) = 1 THEN 2
            ELSE 3
          END AS nivel,
          SUM(m.value_movimiento) AS importe,
          CASE
            WHEN GROUPING(v.cod_categoria_n2) = 1 AND GROUPING(v.cod_categoria_n3) = 1
              THEN SUM(m.value_movimiento) FILTER (WHERE v.nivel = 1)
            WHEN GROUPING(v.cod_categoria_n3) = 1
              THEN SUM(m.value_movimiento) FILTER (WHERE v.nivel = 2)
            ELSE NULL::numeric
          END AS directo_importe
        FROM f_movimiento m
        JOIN v_categoria_plana v ON m.cod_categoria = v.cod_categoria
                                AND (v.id_user IS NULL OR v.id_user = ${idUser}::uuid)
                                AND v.tipo_movimiento = ${tipo}
        WHERE m.id_user = ${idUser}::uuid
          AND m.tipo_movimiento = ${tipo}
          AND m.fecha_movimiento >= ${desde}::date
          AND m.fecha_movimiento <= ${hasta}::date
        GROUP BY GROUPING SETS (
          (v.cod_categoria_n1),
          (v.cod_categoria_n1, v.cod_categoria_n2),
          (v.cod_categoria_n1, v.cod_categoria_n2, v.cod_categoria_n3)
        )
        HAVING
          (GROUPING(v.cod_categoria_n2) = 1 AND GROUPING(v.cod_categoria_n3) = 1)
          OR (GROUPING(v.cod_categoria_n2) = 0 AND GROUPING(v.cod_categoria_n3) = 1 AND v.cod_categoria_n2 IS NOT NULL)
          OR (GROUPING(v.cod_categoria_n3) = 0 AND v.cod_categoria_n3 IS NOT NULL)
      ),
      con_total_y_orden AS (
        SELECT
          a.cod_categoria,
          a.cod_categoria_n1,
          CASE WHEN a.nivel = 1 THEN NULL ELSE a.cod_categoria_n2 END AS cod_categoria_n2,
          c.dsc_categoria,
          a.nivel,
          (c.id_user IS NOT NULL) AS propia,
          a.importe,
          a.directo_importe,
          SUM(a.importe) FILTER (WHERE a.nivel = 1) OVER () AS total,
          ROW_NUMBER() OVER (
            PARTITION BY a.nivel
            ORDER BY a.importe DESC, c.orden ASC, c.dsc_categoria ASC
          ) AS fila
        FROM agrupado a
        JOIN d_categoria c ON c.cod_categoria = a.cod_categoria
                          AND (c.id_user IS NULL OR c.id_user = ${idUser}::uuid)
                          AND c.tipo_movimiento = ${tipo}
      )
      SELECT
        cod_categoria,
        cod_categoria_n1,
        cod_categoria_n2,
        dsc_categoria,
        nivel,
        propia,
        to_char(importe, 'FM999999999990.00') AS importe,
        to_char(ROUND(100.0 * importe / NULLIF(total, 0), 2), 'FM999999999990.00') AS porcentaje,
        CASE
          WHEN directo_importe IS NOT NULL AND directo_importe > 0
            THEN to_char(directo_importe, 'FM999999999990.00')
          ELSE NULL
        END AS directo_importe,
        CASE
          WHEN directo_importe IS NOT NULL AND directo_importe > 0
            THEN to_char(ROUND(100.0 * directo_importe / NULLIF(total, 0), 2), 'FM999999999990.00')
          ELSE NULL
        END AS directo_porcentaje,
        to_char(total, 'FM999999999990.00') AS total
      FROM con_total_y_orden
      ORDER BY nivel ASC, fila ASC
    `;

    if (!filas || filas.length === 0) {
      return {
        total: '0.00',
        filas: [],
      };
    }

    return {
      total: formatearImporte(filas[0].total),
      filas: filas.map((f) => ({
        codCategoria: f.cod_categoria,
        codCategoriaN1: f.cod_categoria_n1,
        codCategoriaN2: f.cod_categoria_n2,
        dscCategoria: f.dsc_categoria,
        nivel: f.nivel as 1 | 2 | 3,
        propia: f.propia,
        importe: formatearImporte(f.importe),
        porcentaje: formatearImporte(f.porcentaje),
        directoImporte: f.directo_importe !== null ? formatearImporte(f.directo_importe) : null,
        directoPorcentaje:
          f.directo_porcentaje !== null ? formatearImporte(f.directo_porcentaje) : null,
      })),
    };
  }
}
