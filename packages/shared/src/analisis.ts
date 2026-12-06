import type { TipoMovimiento, Total } from './movimiento';

/**
 * Porcentaje calculado en el servidor con dos decimales como cadena (openapi.yaml).
 */
export type Porcentaje = string;

/**
 * Temporalidad o modo de agrupación para la consulta de balance (openapi.yaml).
 */
export type Agrupacion = 'trimestre' | 'mes' | 'dia';

/**
 * Detalle de un periodo en la consulta de balance (openapi.yaml, RF-201).
 */
export interface PeriodoBalance {
  periodo: string;
  inicio: string;
  ingresos: Total;
  gastos: Total;
}

/**
 * Respuesta de `GET /analisis/balance` (openapi.yaml, RF-201).
 */
export interface BalancePorPeriodo {
  codMoneda: string;
  agrupar: Agrupacion;
  periodos: PeriodoBalance[];
}

/**
 * Datos de un grupo dentro del reparto (openapi.yaml, RF-202, RF-203).
 */
export interface GrupoReparto {
  codCategoria: number;
  dscCategoria: string;
  propia: boolean;
  orden: number;
  importe: Total;
  porcentaje: Porcentaje;
}

/**
 * Agrupación de los grupos que van después de los principales (openapi.yaml, RF-202).
 */
export interface RestoGrupos {
  importe: Total;
  porcentaje: Porcentaje;
  numeroGrupos: number;
}

/**
 * Respuesta de `GET /analisis/grupos` (openapi.yaml, RF-202).
 */
export interface RepartoPorGrupo {
  codMoneda: string;
  tipoMovimiento: TipoMovimiento;
  total: Total;
  grupos: GrupoReparto[];
  resto: RestoGrupos | null;
}

/**
 * Una categoría del tablón de detalle, de cualquier nivel (openapi.yaml, RN-032).
 * Los `hijos` y `directo` suman su `importe`.
 */
export interface LineaDesglose {
  codCategoria: number;
  dscCategoria: string;
  nivel: 1 | 2 | 3;
  propia: boolean;
  importe: Total;
  porcentaje: Porcentaje;
  directo: {
    importe: Total;
    porcentaje: Porcentaje;
  } | null;
  hijos: LineaDesglose[];
}

/**
 * Respuesta de `GET /analisis/desglose` (openapi.yaml, RF-223, RF-224).
 */
export interface DesglosePorCategoria {
  codMoneda: string;
  tipoMovimiento: TipoMovimiento;
  total: Total;
  grupos: LineaDesglose[];
}
