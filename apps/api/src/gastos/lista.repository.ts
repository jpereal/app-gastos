import { Injectable } from '@nestjs/common';

import type { ListaGastos } from '@gastos/shared';

import { PrismaService } from '../prisma/prisma.service';
import { type FilaGastoDb, mapearFilaAGasto } from './gasto-db.mapeador';

export interface ParametrosListaGastos {
  limite?: number;
  desplazamiento?: number;
  busqueda?: string | null;
  categoriaN1?: number | null;
  categoriaN2?: number | null;
  categoriaN3?: number | null;
  desde?: string | null;
  hasta?: string | null;
}

/**
 * Repositorio de consulta paginada de lista de gastos (RF-050 a RF-053, plan.md §7.2, §7.3).
 * Une contra v_categoria_plana, aplica ordenación determinista por tres criterios
 * y devuelve el total acumulado además del bloque paginado.
 */
@Injectable()
export class ListaRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Consulta paginada con filtros y búsqueda textual insensible a mayúsculas y acentos.
   * Filtra siempre por el sujeto del token (idUser).
   */
  async listar(
    idUser: string,
    params: ParametrosListaGastos = {},
  ): Promise<ListaGastos> {
    const limite = params.limite ?? 20;
    const desplazamiento = params.desplazamiento ?? 0;
    const busqueda =
      params.busqueda && params.busqueda.trim().length > 0
        ? params.busqueda.trim().replace(/[%_\\]/g, '\\$&')
        : null;
    const categoriaN1 = params.categoriaN1 ?? null;
    const categoriaN2 = params.categoriaN2 ?? null;
    const categoriaN3 = params.categoriaN3 ?? null;
    const desde = params.desde ?? null;
    const hasta = params.hasta ?? null;

    const filas = await this.prisma.$queryRaw<FilaGastoDb[]>`
      SELECT
        g.id_gasto,
        g.id_user,
        g.dsc_gasto,
        g.value_gasto,
        g.cod_moneda,
        to_char(g.fecha_gasto, 'YYYY-MM-DD') AS fecha_gasto,
        g.cod_categoria,
        g.created_at,
        g.updated_at,
        v.cod_categoria_n1,
        v.dsc_categoria_n1,
        v.cod_categoria_n2,
        v.dsc_categoria_n2,
        v.cod_categoria_n3,
        v.dsc_categoria_n3
      FROM f_gasto g
      JOIN v_categoria_plana v ON v.cod_categoria = g.cod_categoria
      WHERE g.id_user = ${idUser}::uuid
        AND (${categoriaN1}::int IS NULL OR v.cod_categoria_n1 = ${categoriaN1})
        AND (${categoriaN2}::int IS NULL OR v.cod_categoria_n2 = ${categoriaN2})
        AND (${categoriaN3}::int IS NULL OR v.cod_categoria_n3 = ${categoriaN3})
        AND (${desde}::date IS NULL OR g.fecha_gasto >= ${desde}::date)
        AND (${hasta}::date IS NULL OR g.fecha_gasto <= ${hasta}::date)
        AND (${busqueda}::text IS NULL OR (
          f_unaccent(lower(g.dsc_gasto)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%'
          OR f_unaccent(lower(v.dsc_categoria_n1)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%'
          OR (v.dsc_categoria_n2 IS NOT NULL AND f_unaccent(lower(v.dsc_categoria_n2)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%')
          OR (v.dsc_categoria_n3 IS NOT NULL AND f_unaccent(lower(v.dsc_categoria_n3)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%')
        ))
      ORDER BY g.fecha_gasto DESC, g.created_at DESC, g.id_gasto DESC
      LIMIT ${limite} OFFSET ${desplazamiento}
    `;

    const totalFilas = await this.prisma.$queryRaw<Array<{ total: bigint }>>`
      SELECT COUNT(*)::bigint AS total
      FROM f_gasto g
      JOIN v_categoria_plana v ON v.cod_categoria = g.cod_categoria
      WHERE g.id_user = ${idUser}::uuid
        AND (${categoriaN1}::int IS NULL OR v.cod_categoria_n1 = ${categoriaN1})
        AND (${categoriaN2}::int IS NULL OR v.cod_categoria_n2 = ${categoriaN2})
        AND (${categoriaN3}::int IS NULL OR v.cod_categoria_n3 = ${categoriaN3})
        AND (${desde}::date IS NULL OR g.fecha_gasto >= ${desde}::date)
        AND (${hasta}::date IS NULL OR g.fecha_gasto <= ${hasta}::date)
        AND (${busqueda}::text IS NULL OR (
          f_unaccent(lower(g.dsc_gasto)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%'
          OR f_unaccent(lower(v.dsc_categoria_n1)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%'
          OR (v.dsc_categoria_n2 IS NOT NULL AND f_unaccent(lower(v.dsc_categoria_n2)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%')
          OR (v.dsc_categoria_n3 IS NOT NULL AND f_unaccent(lower(v.dsc_categoria_n3)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%')
        ))
    `;

    const total = Number(totalFilas[0]?.total ?? 0);
    const datos = filas.map((f) => mapearFilaAGasto(f));

    return {
      datos,
      total,
      limite,
      desplazamiento,
    };
  }
}
