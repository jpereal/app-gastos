import { Prisma } from '@prisma/client';
import type { Movimiento, TipoMovimiento } from '@gastos/shared';

/**
 * Fila cruda devuelta por consultas SQL nativas sobre f_movimiento unida con v_categoria_plana.
 * (CONVENTIONS.md §2).
 */
export interface FilaMovimientoDb {
  id_movimiento?: bigint | number;
  cod_publico: string;
  id_user: string;
  tipo_movimiento: TipoMovimiento;
  dsc_movimiento: string;
  value_movimiento: Prisma.Decimal | string;
  cod_moneda: string;
  fecha_movimiento: string | Date;
  cod_categoria: number;
  created_at: Date | string;
  updated_at: Date | string;
  cod_categoria_n1: number;
  dsc_categoria_n1: string;
  cod_categoria_n2: number | null;
  dsc_categoria_n2: string | null;
  cod_categoria_n3: number | null;
  dsc_categoria_n3: string | null;
  cod_icono_n1: number;
  activo?: boolean;
  id_recurrente?: bigint | number | null;
  generado_por_recurrente?: boolean;
}

/**
 * Mapea una fila cruda de base de datos a la entidad Movimiento de packages/shared.
 * Convierte snake_case a camelCase y formatea importes como string decimal exacto (Principio III).
 * No expone el identificador interno (RF-136, D-21).
 */
export function mapearFilaAMovimiento(fila: FilaMovimientoDb): Movimiento {
  const valueMovimiento =
    typeof fila.value_movimiento === 'object' && fila.value_movimiento !== null && 'toFixed' in fila.value_movimiento
      ? (fila.value_movimiento as Prisma.Decimal).toFixed(2)
      : String(fila.value_movimiento);

  const fechaMovimiento =
    fila.fecha_movimiento instanceof Date
      ? fila.fecha_movimiento.toISOString().slice(0, 10)
      : String(fila.fecha_movimiento).slice(0, 10);

  return {
    codPublico: String(fila.cod_publico),
    tipoMovimiento: fila.tipo_movimiento,
    dscMovimiento: fila.dsc_movimiento,
    valueMovimiento,
    codMoneda: fila.cod_moneda,
    fechaMovimiento,
    codCategoria: fila.cod_categoria,
    categoria: {
      codN1: fila.cod_categoria_n1,
      dscN1: fila.dsc_categoria_n1,
      codN2: fila.cod_categoria_n2,
      dscN2: fila.dsc_categoria_n2,
      codN3: fila.cod_categoria_n3,
      dscN3: fila.dsc_categoria_n3,
      codIcono: fila.cod_icono_n1 ?? 1,
      activa: fila.activo ?? true,
    },
    generadoPorRecurrente:
      fila.generado_por_recurrente !== undefined
        ? Boolean(fila.generado_por_recurrente)
        : fila.id_recurrente !== null && fila.id_recurrente !== undefined,
    createdAt: fila.created_at instanceof Date ? fila.created_at.toISOString() : String(fila.created_at),
    updatedAt: fila.updated_at instanceof Date ? fila.updated_at.toISOString() : String(fila.updated_at),
  };
}
