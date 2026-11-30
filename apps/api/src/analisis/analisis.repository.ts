import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Agrupacion, PeriodoBalance } from '@gastos/shared';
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
}
