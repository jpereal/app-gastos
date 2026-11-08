/**
 * Denominaciones de los niveles de la jerarquía de categorías en la interfaz (RN-023, RF-182, D-36).
 *
 * La denominación es exclusivamente de presentación y no altera nombres de datos,
 * modelos ni contratos del backend (RN-023).
 *
 * Nivel 1: Grupo (masculino)
 * Nivel 2: Categoría (femenino)
 * Nivel 3: Subcategoría (femenino)
 */
export type NivelJerarquia = 1 | 2 | 3;

export interface DenominacionNivel {
  readonly nivel: NivelJerarquia;
  readonly nombre: string;
  readonly plural: string;
  readonly articuloIndefinido: string;
  readonly todos: string;
}

export const DENOMINACIONES_NIVELES: Readonly<Record<NivelJerarquia, DenominacionNivel>> = {
  1: {
    nivel: 1,
    nombre: 'Grupo',
    plural: 'Grupos',
    articuloIndefinido: 'un',
    todos: 'Todos los grupos',
  },
  2: {
    nivel: 2,
    nombre: 'Categoría',
    plural: 'Categorías',
    articuloIndefinido: 'una',
    todos: 'Todas las categorías',
  },
  3: {
    nivel: 3,
    nombre: 'Subcategoría',
    plural: 'Subcategorías',
    articuloIndefinido: 'una',
    todos: 'Todas las subcategorías',
  },
} as const;

export function nombreNivel(nivel: NivelJerarquia): string {
  return DENOMINACIONES_NIVELES[nivel].nombre;
}
