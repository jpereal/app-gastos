import { Injectable } from '@nestjs/common';

import type { ListaMovimientos, TipoMovimiento } from '@gastos/shared';

import { PrismaService } from '../prisma/prisma.service';
import { type FilaMovimientoDb, mapearFilaAMovimiento } from './movimiento-db.mapeador';
import { codificarCursor, decodificarCursor } from './cursor';

export interface ParametrosListaMovimientos {
  limite?: number;
  cursor?: string | null;
  tipo?: TipoMovimiento | null;
  busqueda?: string | null;
  categoriaN1?: number | null;
  categoriaN2?: number | null;
  categoriaN3?: number | null;
  desde?: string | null;
  hasta?: string | null;
}

/**
 * Repositorio de consulta paginada de lista de movimientos por cursor (RF-050 a RF-054, RF-062 a RF-065, RF-067, RF-172, RF-175, RF-176, RN-013, D-20, T146, T163).
 * Une contra v_categoria_plana filtrando por la persona autenticada (Principio I, RF-176),
 * permite búsqueda insensible a mayúsculas y acentos sobre la descripción y sobre los nombres
 * de la categoría y todas sus ascendientes (activas o desactivadas, RF-054, RF-065),
 * aplica filtros por niveles de la vista incluyendo descendientes (RF-062, RN-013),
 * y ordena de forma determinista por los tres criterios con paginación por cursor.
 */
@Injectable()
export class ListaRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Consulta paginada con filtros y búsqueda textual insensible a mayúsculas y acentos.
   * Filtra siempre por el sujeto del token (idUser).
   * Pide limite + 1 filas para saber si hay más datos y generar el siguienteCursor sin desplazamiento ni total.
   */
  async listar(
    idUser: string,
    params: ParametrosListaMovimientos = {},
  ): Promise<ListaMovimientos> {
    const limite = params.limite ?? 20;
    const limiteMasUno = limite + 1;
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

    let cursorFecha: string | null = null;
    let cursorCreatedAt: string | null = null;
    let cursorCodPublico: string | null = null;

    if (params.cursor && params.cursor.trim().length > 0) {
      const dec = decodificarCursor(params.cursor.trim());
      cursorFecha = dec.f;
      cursorCreatedAt = dec.c;
      cursorCodPublico = dec.p;
    }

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
        to_char(m.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS created_at,
        to_char(m.updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS updated_at,
        v.cod_categoria_n1,
        v.dsc_categoria_n1,
        v.cod_categoria_n2,
        v.dsc_categoria_n2,
        v.cod_categoria_n3,
        v.dsc_categoria_n3,
        v.cod_icono_n1,
        v.activo,
        (m.id_recurrente IS NOT NULL) AS generado_por_recurrente
      FROM f_movimiento m
      JOIN v_categoria_plana v ON v.cod_categoria = m.cod_categoria
      WHERE m.id_user = ${idUser}::uuid
        AND (v.id_user IS NULL OR v.id_user = ${idUser}::uuid)
        AND (${tipo}::text IS NULL OR m.tipo_movimiento = ${tipo})
        AND (${categoriaN1}::int IS NULL OR v.cod_categoria_n1 = ${categoriaN1})
        AND (${categoriaN2}::int IS NULL OR v.cod_categoria_n2 = ${categoriaN2})
        AND (${categoriaN3}::int IS NULL OR v.cod_categoria_n3 = ${categoriaN3})
        AND (${desde}::date IS NULL OR m.fecha_movimiento >= ${desde}::date)
        AND (${hasta}::date IS NULL OR m.fecha_movimiento <= ${hasta}::date)
        AND (${cursorFecha}::date IS NULL OR (m.fecha_movimiento, m.created_at, m.cod_publico) < (${cursorFecha}::date, ${cursorCreatedAt}::timestamptz, ${cursorCodPublico}::uuid))
        AND (${busqueda}::text IS NULL OR (
          f_unaccent(lower(m.dsc_movimiento)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%'
          OR f_unaccent(lower(v.dsc_categoria_n1)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%'
          OR (v.dsc_categoria_n2 IS NOT NULL AND f_unaccent(lower(v.dsc_categoria_n2)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%')
          OR (v.dsc_categoria_n3 IS NOT NULL AND f_unaccent(lower(v.dsc_categoria_n3)) LIKE '%' || f_unaccent(lower(${busqueda})) || '%')
        ))
      ORDER BY m.fecha_movimiento DESC, m.created_at DESC, m.cod_publico DESC
      LIMIT ${limiteMasUno}
    `;

    const haySiguiente = filas.length > limite;
    const datosFilas = haySiguiente ? filas.slice(0, limite) : filas;
    const datos = datosFilas.map((f) => mapearFilaAMovimiento(f));

    let siguienteCursor: string | null = null;
    if (haySiguiente && datosFilas.length > 0) {
      const ultimo = datosFilas[datosFilas.length - 1];
      siguienteCursor = codificarCursor({
        f:
          typeof ultimo.fecha_movimiento === 'string'
            ? ultimo.fecha_movimiento
            : ultimo.fecha_movimiento.toISOString().slice(0, 10),
        c:
          typeof ultimo.created_at === 'string'
            ? ultimo.created_at
            : ultimo.created_at.toISOString(),
        p: String(ultimo.cod_publico),
      });
    }

    return {
      datos,
      siguienteCursor,
    };
  }
}
