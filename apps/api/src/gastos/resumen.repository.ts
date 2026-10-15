import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import type { PeriodoResumen } from '@gastos/shared';

import { PrismaService } from '../prisma/prisma.service';

export type ModoAgrupacion = 'mes' | 'anio' | 'total';

interface FilaResumenDb {
  periodo: string;
  total: Prisma.Decimal | string | number;
}

/**
 * Repositorio de consultas analíticas y acumulados de gastos (RF-030, RN-003, CONVENTIONS.md §3).
 * Todas las consultas son estrictamente parametrizadas y filtran por el sujeto de sesión (idUser).
 */
@Injectable()
export class ResumenRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Obtiene la suma de gastos por periodo (mes, año o total) en un rango de fechas (RF-030, RN-003).
   * Devuelve una lista vacía si no existen gastos en el periodo, nunca un error ni valores nulos.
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
            to_char(g.fecha_gasto, 'YYYY') AS periodo,
            SUM(g.value_gasto) AS total
          FROM f_gasto g
          WHERE g.id_user = ${idUser}::uuid
            AND g.fecha_gasto >= ${desde}::date
            AND g.fecha_gasto <= ${hasta}::date
          GROUP BY to_char(g.fecha_gasto, 'YYYY')
          ORDER BY periodo ASC
        `;
        break;

      case 'total':
        filas = await this.prisma.$queryRaw<FilaResumenDb[]>`
          SELECT
            'total' AS periodo,
            SUM(g.value_gasto) AS total
          FROM f_gasto g
          WHERE g.id_user = ${idUser}::uuid
            AND g.fecha_gasto >= ${desde}::date
            AND g.fecha_gasto <= ${hasta}::date
          HAVING COUNT(g.id_gasto) > 0
        `;
        break;

      case 'mes':
      default:
        filas = await this.prisma.$queryRaw<FilaResumenDb[]>`
          SELECT
            to_char(g.fecha_gasto, 'YYYY-MM') AS periodo,
            SUM(g.value_gasto) AS total
          FROM f_gasto g
          WHERE g.id_user = ${idUser}::uuid
            AND g.fecha_gasto >= ${desde}::date
            AND g.fecha_gasto <= ${hasta}::date
          GROUP BY to_char(g.fecha_gasto, 'YYYY-MM')
          ORDER BY periodo ASC
        `;
        break;
    }

    if (!filas || filas.length === 0) {
      return [];
    }

    return filas.map((f) => {
      const total =
        typeof f.total === 'object' && f.total !== null && 'toFixed' in f.total
          ? (f.total as Prisma.Decimal).toFixed(2)
          : String(f.total);

      return {
        periodo: f.periodo,
        total,
      };
    });
  }
}
