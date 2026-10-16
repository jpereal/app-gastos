import { Prisma } from '@prisma/client';
import type { Gasto } from '@gastos/shared';

/**
 * Fila cruda devuelta por consultas SQL nativas sobre f_gasto unida con v_categoria_plana.
 * (CONVENTIONS.md §2, Nota de revisión F3).
 */
export interface FilaGastoDb {
  id_gasto: bigint | number;
  id_user: string;
  dsc_gasto: string;
  value_gasto: Prisma.Decimal | string;
  cod_moneda: string;
  fecha_gasto: string;
  cod_categoria: number;
  created_at: Date;
  updated_at: Date;
  cod_categoria_n1: number;
  dsc_categoria_n1: string;
  cod_categoria_n2: number | null;
  dsc_categoria_n2: string | null;
  cod_categoria_n3: number | null;
  dsc_categoria_n3: string | null;
}

/**
 * Mapea una fila cruda de base de datos a la entidad Gasto de packages/shared.
 * Convierte snake_case a camelCase y formatea importes como string decimal exacto (Principio III, Nota de revisión F3).
 */
export function mapearFilaAGasto(fila: FilaGastoDb): Gasto {
  const valueGasto =
    typeof fila.value_gasto === 'object' && fila.value_gasto !== null && 'toFixed' in fila.value_gasto
      ? (fila.value_gasto as Prisma.Decimal).toFixed(2)
      : String(fila.value_gasto);

  const fechaGasto = String(fila.fecha_gasto);

  return {
    idGasto: Number(fila.id_gasto),
    dscGasto: fila.dsc_gasto,
    valueGasto,
    codMoneda: fila.cod_moneda,
    fechaGasto,
    codCategoria: fila.cod_categoria,
    categoria: {
      codN1: fila.cod_categoria_n1,
      dscN1: fila.dsc_categoria_n1,
      codN2: fila.cod_categoria_n2,
      dscN2: fila.dsc_categoria_n2,
      codN3: fila.cod_categoria_n3,
      dscN3: fila.dsc_categoria_n3,
    },
    createdAt: fila.created_at instanceof Date ? fila.created_at.toISOString() : String(fila.created_at),
    updatedAt: fila.updated_at instanceof Date ? fila.updated_at.toISOString() : String(fila.updated_at),
  };
}
