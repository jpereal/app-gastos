import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Agrupacion, GrupoReparto, PeriodoBalance, RestoGrupos, TipoMovimiento } from '@gastos/shared';
import { PrismaService } from '../prisma/prisma.service';

interface FilaBalanceDb {
  periodo: string;
  inicio: string;
  ingresos: Prisma.Decimal | string | number | null;
  gastos: Prisma.Decimal | string | number | null;
}

export function formatearImporte(
  valor: Prisma.Decimal | string | number | null | undefined,
): string {
  if (valor === null || valor === undefined) {
    return '0.00';
  }
  let res: string;
  if (typeof valor === 'object' && 'toFixed' in valor) {
    res = (valor as Prisma.Decimal).toFixed(2);
  } else if (typeof valor === 'number') {
    res = valor.toFixed(2);
  } else {
    const s = String(valor).trim();
    if (s.includes('.')) {
      const [entera, decimal] = s.split('.');
      res = `${entera}.${decimal.padEnd(2, '0').slice(0, 2)}`;
    } else {
      res = `${s}.00`;
    }
  }
  if (res === '-0.00' || res === '-0') {
    return '0.00';
  }
  return res;
}

/**
 * Repositorio de consultas analíticas de la V5 (D-46).
 * SQL parametrizado con $queryRaw, filtrando siempre por id_user (Principio I).
 */
@Injectable()
export class AnalisisRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Obtiene el balance por periodo en una ventana (RF-201, RF-206, D-46).
   * generate_series devuelve todos los periodos, incluidos los vacíos a cero.
   */
  async obtenerBalance(
    idUser: string,
    desde: string,
    hasta: string,
    agrupar: Agrupacion,
    acumulado: boolean,
  ): Promise<PeriodoBalance[]> {
    let filas: FilaBalanceDb[] = [];

    switch (agrupar) {
      case 'trimestre':
        if (acumulado) {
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
              to_char(SUM(COALESCE(a.ingresos, 0::numeric)) OVER (ORDER BY s.fecha_inicio_periodo ASC), 'FM999999999990.00') AS ingresos,
              to_char(SUM(COALESCE(a.gastos, 0::numeric)) OVER (ORDER BY s.fecha_inicio_periodo ASC), 'FM999999999990.00') AS gastos
            FROM series s
            LEFT JOIN agrupados a ON s.fecha_inicio_periodo = a.fecha_inicio_periodo
            ORDER BY s.fecha_inicio_periodo ASC
          `;
        } else {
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
        }
        break;

      case 'mes':
        if (acumulado) {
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
              to_char(SUM(COALESCE(a.ingresos, 0::numeric)) OVER (ORDER BY s.fecha_inicio_periodo ASC), 'FM999999999990.00') AS ingresos,
              to_char(SUM(COALESCE(a.gastos, 0::numeric)) OVER (ORDER BY s.fecha_inicio_periodo ASC), 'FM999999999990.00') AS gastos
            FROM series s
            LEFT JOIN agrupados a ON s.fecha_inicio_periodo = a.fecha_inicio_periodo
            ORDER BY s.fecha_inicio_periodo ASC
          `;
        } else {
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
        }
        break;

      case 'dia':
        if (acumulado) {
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
              to_char(SUM(COALESCE(a.ingresos, 0::numeric)) OVER (ORDER BY s.fecha_inicio_periodo ASC), 'FM999999999990.00') AS ingresos,
              to_char(SUM(COALESCE(a.gastos, 0::numeric)) OVER (ORDER BY s.fecha_inicio_periodo ASC), 'FM999999999990.00') AS gastos
            FROM series s
            LEFT JOIN agrupados a ON s.fecha_inicio_periodo = a.fecha_inicio_periodo
            ORDER BY s.fecha_inicio_periodo ASC
          `;
        } else {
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
        }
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
}
