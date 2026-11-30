import type { Importe } from './index';
import type { TipoMovimiento, CategoriaResuelta } from './movimiento';

/**
 * Periodicidad de un recurrente (openapi.yaml, RN-028).
 */
export type Periodicidad = 'mensual' | 'semanal';

/**
 * Motivo por el que un recurrente está pausado (openapi.yaml, RF-210, RF-213).
 */
export type MotivoPausa = 'persona' | 'categoria_desactivada';

/**
 * Entidad de recurrente devuelta por la API (openapi.yaml, RF-209 a RF-217).
 * No expone el identificador interno ni generado_hasta (D-21).
 */
export interface Recurrente {
  codPublico: string;
  tipoMovimiento: TipoMovimiento;
  dscRecurrente: string;
  valueRecurrente: Importe;
  codCategoria: number;
  categoria: CategoriaResuelta;
  periodicidad: Periodicidad;
  fechaInicio: string;
  fechaFin: string | null;
  enPausa: boolean;
  motivoPausa: MotivoPausa | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Datos requeridos para dar de alta un recurrente desde «Mis recurrentes» (openapi.yaml, RF-211).
 */
export interface RecurrenteEntrada {
  tipoMovimiento: TipoMovimiento;
  dscRecurrente: string;
  valueRecurrente: Importe;
  codCategoria: number;
  periodicidad: Periodicidad;
  fechaInicio: string;
  fechaFin?: string | null;
}

/**
 * Datos para actualización parcial de un recurrente existente (openapi.yaml, RF-212).
 * El tipo de movimiento no se puede modificar.
 */
export interface RecurrenteActualizacion {
  dscRecurrente?: string;
  valueRecurrente?: Importe;
  codCategoria?: number;
  periodicidad?: Periodicidad;
  fechaInicio?: string;
  fechaFin?: string | null;
  enPausa?: boolean;
}
