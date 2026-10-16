import type { Importe } from './index';

/**
 * Jerarquía resuelta de una categoría en sus tres niveles (openapi.yaml).
 * Niveles no aplicables a null.
 */
export interface CategoriaResuelta {
  codN1: number;
  dscN1: string;
  codN2: number | null;
  dscN2: string | null;
  codN3: number | null;
  dscN3: string | null;
}

/**
 * Entidad de gasto devuelta por la API (openapi.yaml).
 * Los importes monetarios viajan siempre como cadena (Principio III).
 */
export interface Gasto {
  idGasto: number;
  dscGasto: string;
  valueGasto: Importe;
  codMoneda: string;
  fechaGasto: string;
  codCategoria: number;
  categoria: CategoriaResuelta;
  createdAt: string;
  updatedAt: string;
}

/**
 * Datos requeridos para registrar un nuevo gasto (openapi.yaml).
 * La moneda se asigna en el servidor según el perfil de usuario.
 */
export interface GastoEntrada {
  dscGasto: string;
  valueGasto: Importe;
  fechaGasto: string;
  codCategoria: number;
}

/**
 * Datos para actualización parcial de un gasto existente (openapi.yaml).
 */
export interface GastoActualizacion {
  dscGasto?: string;
  valueGasto?: Importe;
  fechaGasto?: string;
  codCategoria?: number;
}

/**
 * Respuesta paginada del listado de gastos (openapi.yaml).
 */
export interface ListaGastos {
  datos: Gasto[];
  total: number;
  limite: number;
  desplazamiento: number;
}

/**
 * Acumulado de un periodo concreto dentro del resumen (openapi.yaml).
 */
export interface PeriodoResumen {
  periodo: string;
  total: Importe;
}

/**
 * Respuesta de acumulados de gastos por periodo (openapi.yaml).
 */
export interface Resumen {
  codMoneda: string;
  periodos: PeriodoResumen[];
}

/**
 * Modos de agrupación permitidos en la consulta de resumen de gastos (openapi.yaml).
 */
export type ModoAgrupacion = 'mes' | 'anio' | 'total';

/**
 * Parámetros de consulta para listar gastos paginados con filtros (openapi.yaml).
 */
export interface GastosConsulta {
  limite?: number;
  desplazamiento?: number;
  busqueda?: string;
  categoria_n1?: number;
  categoria_n2?: number;
  categoria_n3?: number;
  desde?: string;
  hasta?: string;
}

/**
 * Parámetros de actualización de filtros en cliente, admitiendo null para limpiar un filtro individual.
 */
export type GastosFiltrosEntrada = {
  [K in keyof GastosConsulta]?: GastosConsulta[K] | null;
};
