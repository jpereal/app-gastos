import { Injectable } from '@nestjs/common';

import type { ListaMovimientos, TipoMovimiento } from '@gastos/shared';

import { PrismaService } from '../prisma/prisma.service';
import { type FilaMovimientoDb, mapearFilaAMovimiento } from './movimiento-db.mapeador';

export interface ParametrosListaMovimientos {
  limite?: number;
  desplazamiento?: number;
  tipo?: TipoMovimiento | null;
  busqueda?: string | null;
  categoriaN1?: number | null;
  categoriaN2?: number | null;
  categoriaN3?: number | null;
  desde?: string | null;
  hasta?: string | null;
}

/**
 * Repositorio de consulta paginada de lista de movimientos (RF-050 a RF-053).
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
    params: ParametrosListaMovimientos = {},
  ): Promise<ListaMovimientos> {
    const limite = params.limite ?? 20;
    const desplazamiento = params.desplazamiento ?? 0;
    const tipo = params.tipo ?? null;
    const busqueda =
      params.busqueda && params.busqueda.trim().length > 0
        ? params.busqueda.trim().replace(/[%_\\]/g, '\\$&')
        : null;
    const categoriaN1 = params.categoriaN1 ?? null;
    const categoriaN2 = params.categoriaN2 ?? null;
    const categoriaN3 = params.categoriaN3 ?? null;
    const desde = params.desde ?? null;
    const hasta = params.hasta ?? null;

    const filas = await this.prisma.$queryRaw<FilaMovimientoDb[]>`
      SELECT
        m.id_movimiento,
        m.cod_publico,
        m.id_user,
        m.tipo_movimiento,
        m.dsc_movimiento,
        m.value_movimiento,
        m.cod_moneda,
        to_char(m.fecha_movimiento, 'YYYY-MM-DD') AS fecha_movimiento,
        m.cod_categoria,
        m.created_at,
        m.updated_at,
        v.cod_categoria_n1,
        v.dsc_categoria_n1,
        v.cod_categoria_n2,
        v.dsc_categoria_n2,
        v.cod_categoria_n3,
        v.dsc_categoria_n3,
        v.cod_icono_n1,
        v.activo
      FROM f_movimiento m
      JOIN v_categoria_plana v ON v.cod_categoria = m.cod_categoria
      WHERE m.id_user = ${idUser}::uuid
        AND (${tipo}::text IS NULL OR m.tipo_movimiento = ${tipo})
        AND (${categoriaN1}::int IS NULL OR v.cod_categoria_n1 = ${categoriaN1})
        AND (${categoriaN2}::int IS NULL OR v.cod_categoria_n2 = ${categoriaN2})
        AND (${categoriaN3}::int IS NULL OR v.cod_categoria_n3 = ${categoriaN3})
        AND (${desde}::date IS NULL OR m.fecha_movimiento >= ${desde}::date)
        AND (${hasta}::date IS NULL OR m.fecha_movimiento <= ${hasta}::date)
        AND (${busqueda}::text IS NULL OR (
          f_unaccent(lower(m.dsc_movimiento)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%'
          OR f_unaccent(lower(v.dsc_categoria_n1)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%'
          OR (v.dsc_categoria_n2 IS NOT NULL AND f_unaccent(lower(v.dsc_categoria_n2)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%')
          OR (v.dsc_categoria_n3 IS NOT NULL AND f_unaccent(lower(v.dsc_categoria_n3)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%')
        ))
      ORDER BY m.fecha_movimiento DESC, m.created_at DESC, m.id_movimiento DESC
      LIMIT ${limite} OFFSET ${desplazamiento}
    `;

    const totalFilas = await this.prisma.$queryRaw<Array<{ total: bigint }>>`
      SELECT COUNT(*)::bigint AS total
      FROM f_movimiento m
      JOIN v_categoria_plana v ON v.cod_categoria = m.cod_categoria
      WHERE m.id_user = ${idUser}::uuid
        AND (${tipo}::text IS NULL OR m.tipo_movimiento = ${tipo})
        AND (${categoriaN1}::int IS NULL OR v.cod_categoria_n1 = ${categoriaN1})
        AND (${categoriaN2}::int IS NULL OR v.cod_categoria_n2 = ${categoriaN2})
        AND (${categoriaN3}::int IS NULL OR v.cod_categoria_n3 = ${categoriaN3})
        AND (${desde}::date IS NULL OR m.fecha_movimiento >= ${desde}::date)
        AND (${hasta}::date IS NULL OR m.fecha_movimiento <= ${hasta}::date)
        AND (${busqueda}::text IS NULL OR (
          f_unaccent(lower(m.dsc_movimiento)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%'
          OR f_unaccent(lower(v.dsc_categoria_n1)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%'
          OR (v.dsc_categoria_n2 IS NOT NULL AND f_unaccent(lower(v.dsc_categoria_n2)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%')
          OR (v.dsc_categoria_n3 IS NOT NULL AND f_unaccent(lower(v.dsc_categoria_n3)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%')
        ))
    `;

    const total = Number(totalFilas[0]?.total ?? 0);
    const datos = filas.map((f) => mapearFilaAMovimiento(f));

    return {
      datos,
      siguienteCursor: null,
      total,
      limite,
      desplazamiento,
    };
  }
}
