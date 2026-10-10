/**
 * Tipos de catálogos según el contrato OpenAPI (v1.1.0).
 * Fuente de verdad compartida entre API y Web (Principio V, RF-017).
 */

export interface Pais {
  codPais: string;
  dscPais: string;
}

export interface Moneda {
  codMoneda: string;
  dscMoneda: string;
  simbolo: string;
}

export interface Categoria {
  codCategoria: number;
  codPadre: number | null;
  nivel: number;
  dscCategoria: string;
  orden: number;
}
