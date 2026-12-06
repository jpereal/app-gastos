import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import type { ListaMovimientos, TipoMovimiento } from '@gastos/shared';

import { PrismaService } from '../prisma/prisma.service';
import { type FilaMovimientoDb, mapearFilaAMovimiento } from './movimiento-db.mapeador';
import { codificarCursor, decodificarCursor } from './cursor';
import type { FilaExportacionMovimiento } from '../exportacion/exportacion.service';

export interface FiltrosMovimientosSql {
  tipo?: TipoMovimiento | null;
  busqueda?: string | null;
  categoriaN1?: number | null;
  categoriaN2?: number | null;
  categoriaN3?: number | null;
  desde?: string | null;
  hasta?: string | null;
}

export interface ParametrosListaMovimientos extends FiltrosMovimientosSql {
  limite?: number;
  cursor?: string | null;
}

export function normalizarBusquedaMovimientos(busqueda?: string | null): string | null {
  return busqueda && busqueda.trim().length > 0
    ? busqueda.trim().replace(/[%_\\]/g, '\\$&')
    : null;
}

export function construirWhereMovimientos(
  idUser: string,
  filtros: FiltrosMovimientosSql,
): Prisma.Sql {
  const tipo = filtros.tipo ?? null;
  const busqueda = normalizarBusquedaMovimientos(filtros.busqueda);
  const categoriaN1 = filtros.categoriaN1 ?? null;
  const categoriaN2 = filtros.categoriaN2 ?? null;
  const categoriaN3 = filtros.categoriaN3 ?? null;
  const desde = filtros.desde ?? null;
  const hasta = filtros.hasta ?? null;

  return Prisma.sql`
    m.id_user = ${idUser}::uuid
    AND (v.id_user IS NULL OR v.id_user = ${idUser}::uuid)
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
}

export const ORDEN_LISTA_MOVIMIENTOS = Prisma.sql`m.fecha_movimiento DESC, m.created_at DESC, m.cod_publico DESC`;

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

    let cursorFecha: string | null = null;
    let cursorCreatedAt: string | null = null;
    let cursorCodPublico: string | null = null;

    if (params.cursor && params.cursor.trim().length > 0) {
      const dec = decodificarCursor(params.cursor.trim());
      cursorFecha = dec.f;
      cursorCreatedAt = dec.c;
      cursorCodPublico = dec.p;
    }

    const where = construirWhereMovimientos(idUser, params);

    const consulta = Prisma.sql`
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
      WHERE ${where}
        AND (${cursorFecha}::date IS NULL OR (m.fecha_movimiento, m.created_at, m.cod_publico) < (${cursorFecha}::date, ${cursorCreatedAt}::timestamptz, ${cursorCodPublico}::uuid))
      ORDER BY ${ORDEN_LISTA_MOVIMIENTOS}
      LIMIT ${limiteMasUno}
    `;

    const filas = await this.prisma.$queryRaw<FilaMovimientoDb[]>(consulta);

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

  /**
   * Consulta todos los movimientos que cumplen la búsqueda y filtros para exportar a Excel,
   * reutilizando exactamente los mismos fragmentos SQL que `listar`, sin cursor ni límite (D-50, RF-227).
   */
  async listarParaExportacion(
    idUser: string,
    filtros: FiltrosMovimientosSql,
  ): Promise<FilaExportacionMovimiento[]> {
    interface FilaExportacionDb {
      fecha_movimiento: string;
      tipo_movimiento: TipoMovimiento;
      dsc_movimiento: string;
      dsc_categoria_n1: string;
      dsc_categoria_n2: string | null;
      dsc_categoria_n3: string | null;
      importe_con_signo: string;
      cod_moneda: string;
    }

    const where = construirWhereMovimientos(idUser, filtros);

    const consulta = Prisma.sql`
      SELECT
        to_char(m.fecha_movimiento, 'YYYY-MM-DD') AS fecha_movimiento,
        m.tipo_movimiento,
        m.dsc_movimiento,
        v.dsc_categoria_n1,
        v.dsc_categoria_n2,
        v.dsc_categoria_n3,
        CASE
          WHEN m.tipo_movimiento = 'gasto' THEN to_char(-m.value_movimiento, 'FM999999999990.00')
          ELSE to_char(m.value_movimiento, 'FM999999999990.00')
        END AS importe_con_signo,
        m.cod_moneda
      FROM f_movimiento m
      JOIN v_categoria_plana v ON v.cod_categoria = m.cod_categoria
      WHERE ${where}
      ORDER BY ${ORDEN_LISTA_MOVIMIENTOS}
    `;

    const filas = await this.prisma.$queryRaw<FilaExportacionDb[]>(consulta);

    return filas.map((f) => ({
      fechaMovimiento: f.fecha_movimiento,
      tipoMovimiento: f.tipo_movimiento,
      dscMovimiento: f.dsc_movimiento,
      dscCategoriaN1: f.dsc_categoria_n1,
      dscCategoriaN2: f.dsc_categoria_n2,
      dscCategoriaN3: f.dsc_categoria_n3,
      importeConSigno: f.importe_con_signo,
      codMoneda: f.cod_moneda,
    }));
  }
}
