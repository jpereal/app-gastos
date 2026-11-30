import type { TipoMovimiento } from './movimiento';

/**
 * Categorías según el contrato OpenAPI (v1.1.0).
 * Fuente de verdad compartida entre API y Web (Principio V).
 */

export interface Categoria {
  codCategoria: number;
  codPadre: number | null;
  tipoMovimiento: TipoMovimiento;
  nivel: number;
  dscCategoria: string;
  orden: number;
  codIcono: number | null;
}

export interface CategoriaPropia extends Categoria {
  activo: boolean;
  tieneMovimientosEnRama: boolean;
  tieneRecurrentesEnRama?: boolean;
}

export interface SubcategoriaEntrada {
  dscCategoria: string;
  subcategorias?: SubcategoriaEntrada[];
}

export interface CategoriaPropiaEntrada {
  tipoMovimiento: TipoMovimiento;
  dscCategoria: string;
  codPadre?: number | null;
  codIcono?: number | null;
  subcategorias?: SubcategoriaEntrada[];
}

export interface CategoriaPropiaActualizacion {
  dscCategoria?: string;
  codPadre?: number | null;
  codIcono?: number | null;
  activo?: true;
}

export interface CategoriaPropiaEliminacion {
  recategorizarEn?: number | null;
}

export interface ResultadoEliminacionCategoria {
  resultado: 'borrada' | 'desactivada';
  movimientosRecategorizados: number;
  recurrentesRecategorizados?: number;
  recurrentesPausados?: number;
}
