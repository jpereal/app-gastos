/**
 * Catálogo de iconos (d_icono).
 * 34 códigos de icono de DESIGN.md §10 y data-model.md §4.2.
 */
export const CODIGOS_ICONO = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14,
  21, 22, 23, 24, 25, 26, 27, 28,
  41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52,
] as const;

export type CodigoIcono = (typeof CODIGOS_ICONO)[number];

export interface Icono {
  codIcono: number;
  dscIcono: string;
  orden: number;
}
