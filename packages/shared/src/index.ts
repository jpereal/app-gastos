/**
 * Paquete compartido (@gastos/shared)
 * Contrato de tipos y constantes comunes entre API y Web.
 * Sin dependencias de runtime (Principio V).
 */

export const VERSION_COMPARTIDA = '0.0.1';

/**
 * Importe monetario exacto según contrato OpenAPI.
 * Siempre representado como cadena decimal con dos decimales (Principio III).
 */
export type Importe = string;

export * from './usuario';
export * from './api';
export * from './catalogo';
export * from './movimiento';
export * from './icono';
export * from './categoria';
export * from './recurrente';
export * from './analisis';
