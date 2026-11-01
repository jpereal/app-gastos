import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import type { ModoAgrupacion, PeriodoResumen } from '@gastos/shared';

import { PrismaService } from '../prisma/prisma.service';

interface FilaResumenDb {
  periodo: string;
  total: Prisma.Decimal | string;
}

/**
 * Repositorio de consultas analíticas y acumulados de movimientos (RF-030, RN-003, CONVENTIONS.md §3).
 * Todas las consultas son estrictamente parametrizadas y filtran por el sujeto de sesión (idUser).
 */
@Injectable()
export class ResumenRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Obtiene la suma de movimientos por periodo (mes, año o total) en un rango de fechas (RF-030, RN-003).
   * Devuelve una lista vacía si no existen movimientos en el periodo, nunca un error ni valores nulos.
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
            SUM(m.value_movimiento) AS total
          FROM f_movimiento m
          WHERE m.id_user = ${idUser}::uuid
            AND m.tipo_movimiento = 'gasto'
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
            SUM(m.value_movimiento) AS total
          FROM f_movimiento m
          WHERE m.id_user = ${idUser}::uuid
            AND m.tipo_movimiento = 'gasto'
            AND m.fecha_movimiento >= ${desde}::date
            AND m.fecha_movimiento <= ${hasta}::date
          HAVING COUNT(m.id_movimiento) > 0
        `;
        break;

      case 'mes':
      default:
        filas = await this.prisma.$queryRaw<FilaResumenDb[]>`
          SELECT
            to_char(m.fecha_movimiento, 'YYYY-MM') AS periodo,
            SUM(m.value_movimiento) AS total
          FROM f_movimiento m
          WHERE m.id_user = ${idUser}::uuid
            AND m.tipo_movimiento = 'gasto'
            AND m.fecha_movimiento >= ${desde}::date
            AND m.fecha_movimiento <= ${hasta}::date
          GROUP BY to_char(m.fecha_movimiento, 'YYYY-MM')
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
