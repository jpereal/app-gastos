import type { Importe } from './index';
import type { Periodicidad } from './recurrente';

/**
 * Tipo de movimiento y árbol de categorías al que pertenece (openapi.yaml, RN-014).
 */
export type TipoMovimiento = 'gasto' | 'ingreso';

/**
 * Jerarquía resuelta de una categoría en sus tres niveles (openapi.yaml, RN-018, RF-051).
 * Niveles no aplicables a null. Incluye codIcono de nivel 1 y estado activo.
 */
export interface CategoriaResuelta {
  codN1: number;
  dscN1: string;
  codN2: number | null;
  dscN2: string | null;
  codN3: number | null;
  dscN3: string | null;
  codIcono: number;
  activa: boolean;
}

/**
 * Entidad de movimiento devuelta por la API (openapi.yaml, RF-136).
 * No expone el identificador interno (D-21).
 * Los importes monetarios viajan siempre como cadena (Principio III).
 */
export interface Movimiento {
  codPublico: string;
  tipoMovimiento: TipoMovimiento;
  dscMovimiento: string;
  valueMovimiento: Importe;
  codMoneda: string;
  fechaMovimiento: string;
  codCategoria: number;
  categoria: CategoriaResuelta;
  generadoPorRecurrente: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Datos requeridos para registrar un nuevo movimiento (openapi.yaml, RF-070, RF-071).
 * La moneda se asigna en el servidor según el perfil de usuario.
 */
export interface MovimientoEntrada {
  tipoMovimiento: TipoMovimiento;
  dscMovimiento: string;
  valueMovimiento: Importe;
  fechaMovimiento: string;
  codCategoria: number;
  repetir?: RepetirEntrada;
}

/**
 * Datos para programar la repetición al crear un movimiento (openapi.yaml, RF-208).
 */
export interface RepetirEntrada {
  periodicidad: Periodicidad;
  fechaFin?: string | null;
}

/**
 * Datos para actualización parcial de un movimiento existente (openapi.yaml).
 */
export interface MovimientoActualizacion {
  tipoMovimiento?: TipoMovimiento;
  dscMovimiento?: string;
  valueMovimiento?: Importe;
  fechaMovimiento?: string;
  codCategoria?: number;
}

/**
 * Datos para duplicar un movimiento existente (openapi.yaml, RF-141).
 */
export interface DuplicadoEntrada {
  fechaMovimiento: string;
}

/**
 * Respuesta paginada por cursor del listado de movimientos (openapi.yaml, D-20).
 */
export interface ListaMovimientos {
  datos: Movimiento[];
  siguienteCursor: string | null;
}

/**
 * Tipos de importes agregados (openapi.yaml, D-24).
 */
export type Total = string;
export type Balance = string;

/**
 * Acumulado de un periodo concreto dentro del resumen (openapi.yaml, RN-015, D-24).
 * Calculado en la base de datos con aritmética decimal exacta (D-24).
 */
export interface PeriodoResumen {
  periodo: string;
  ingresos: Total;
  gastos: Total;
  balance: Balance;
}

/**
 * Respuesta de acumulados de movimientos por periodo (openapi.yaml).
 */
export interface Resumen {
  codMoneda: string;
  periodos: PeriodoResumen[];
}

/**
 * Modos de agrupación permitidos en la consulta de resumen de movimientos (openapi.yaml).
 */
export type ModoAgrupacion = 'mes' | 'anio' | 'total';

/**
 * Parámetros de consulta para listar movimientos con paginación por cursor y filtros (openapi.yaml).
 */
export interface MovimientosConsulta {
  limite?: number;
  cursor?: string;
  busqueda?: string;
  tipo?: TipoMovimiento;
  categoria_n1?: number;
  categoria_n2?: number;
  categoria_n3?: number;
  desde?: string;
  hasta?: string;
}

/**
 * Respuesta de `GET /movimientos/fecha-mas-antigua` (openapi.yaml, RF-226, RN-031).
 */
export interface FechaMasAntigua {
  fecha: string | null;
}

/**
 * Parámetros de consulta para `GET /movimientos/exportacion` (openapi.yaml, RF-226, RF-227).
 * Reutiliza los filtros de la lista sin paginación y con periodo obligatorio.
 */
export interface ExportacionMovimientosConsulta
  extends Omit<MovimientosConsulta, 'limite' | 'cursor' | 'desde' | 'hasta'> {
  desde: string;
  hasta: string;
}
