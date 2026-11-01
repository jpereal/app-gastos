import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import type { ModoAgrupacion, PeriodoResumen } from '@gastos/shared';

import { PrismaService } from '../prisma/prisma.service';

interface FilaResumenDb {
  periodo: string;
  ingresos: Prisma.Decimal | string | number | null;
  gastos: Prisma.Decimal | string | number | null;
  balance: Prisma.Decimal | string | number | null;
}

/**
 * Repositorio de consultas analíticas y acumulados de movimientos (RF-030, RF-036, RF-038, RN-003, RN-015, D-24).
 * Todas las consultas son estrictamente parametrizadas y filtran por el sujeto de sesión (idUser).
 * Los totales y el balance se calculan en SQL con aritmética decimal exacta (Principio III, D-24).
 */
@Injectable()
export class ResumenRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Obtiene la suma de ingresos, gastos y balance por periodo (mes, año o total) en un rango de fechas (RF-030, RF-036, RF-038, RN-003, RN-015).
   * Con agrupar=total devuelve siempre un periodo, con '0.00' si no hay datos (RF-032).
   * Con mes o anio devuelve los periodos con movimientos en el rango; si no hay, devuelve lista vacía [].
   */
  async obtenerAcumulados(
    idUser: string,
    desde: string,
    hasta: string,
    agrupar: ModoAgrupacion = 'mes',
  ): Promise<PeriodoResumen[]> {
    let filas: FilaResumenDb[] = [];

    switch (agrupar) {
      case 'anio':
        filas = await this.prisma.$queryRaw<FilaResumenDb[]>`
          SELECT
            to_char(m.fecha_movimiento, 'YYYY') AS periodo,
            COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'ingreso'), 0) AS ingresos,
            COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'gasto'), 0) AS gastos,
            (COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'ingreso'), 0) -
             COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'gasto'), 0)) AS balance
          FROM f_movimiento m
          WHERE m.id_user = ${idUser}::uuid
            AND m.fecha_movimiento >= ${desde}::date
            AND m.fecha_movimiento <= ${hasta}::date
          GROUP BY to_char(m.fecha_movimiento, 'YYYY')
          ORDER BY periodo ASC
        `;
        break;

      case 'total':
        filas = await this.prisma.$queryRaw<FilaResumenDb[]>`
          SELECT
            'total' AS periodo,
            COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'ingreso'), 0) AS ingresos,
            COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'gasto'), 0) AS gastos,
            (COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'ingreso'), 0) -
             COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'gasto'), 0)) AS balance
          FROM f_movimiento m
          WHERE m.id_user = ${idUser}::uuid
            AND m.fecha_movimiento >= ${desde}::date
            AND m.fecha_movimiento <= ${hasta}::date
        `;
        break;

      case 'mes':
      default:
        filas = await this.prisma.$queryRaw<FilaResumenDb[]>`
          SELECT
            to_char(m.fecha_movimiento, 'YYYY-MM') AS periodo,
            COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'ingreso'), 0) AS ingresos,
            COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'gasto'), 0) AS gastos,
            (COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'ingreso'), 0) -
             COALESCE(SUM(m.value_movimiento) FILTER (WHERE m.tipo_movimiento = 'gasto'), 0)) AS balance
          FROM f_movimiento m
          WHERE m.id_user = ${idUser}::uuid
            AND m.fecha_movimiento >= ${desde}::date
            AND m.fecha_movimiento <= ${hasta}::date
          GROUP BY to_char(m.fecha_movimiento, 'YYYY-MM')
          ORDER BY periodo ASC
        `;
        break;
    }

    if (agrupar === 'total') {
      if (!filas || filas.length === 0) {
        return [
          {
            periodo: 'total',
            ingresos: '0.00',
            gastos: '0.00',
            balance: '0.00',
            total: '0.00',
          },
        ];
      }
    } else if (!filas || filas.length === 0) {
      return [];
    }

    return filas.map((f) => {
      const ingresos = this.formatearImporte(f.ingresos);
      const gastos = this.formatearImporte(f.gastos);
      const balance = this.formatearImporte(f.balance);

      return {
        periodo: f.periodo,
        ingresos,
        gastos,
        balance,
        total: gastos,
      };
    });
  }

  private formatearImporte(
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
}
