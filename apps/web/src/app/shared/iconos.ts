import type { Categoria } from '@gastos/shared';

/**
 * Constantes y mapas de iconografía de categorías indexadas por código de icono (codIcono)
 * según DESIGN.md §10, data-model.md §4.2, RF-051, RN-018.
 * SVG de estilo contorno (1.75px stroke, 24x24 viewBox, sin relleno).
 * Prohibido el uso de emojis (DESIGN.md §2).
 */

export interface IconoCategoria {
  nombre: string;
  paths: string;
}

/**
 * Icono por defecto (Recibo) para categorías no mapeadas, nulas o códigos desconocidos (DESIGN.md §10).
 * Garantiza que un código desconocido nunca rompa la lista.
 */
export const ICONO_POR_DEFECTO: IconoCategoria = {
  nombre: 'Recibo',
  paths:
    '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/>',
};

/**
 * Mapa de iconos indexado por codIcono (d_icono) de la base de datos (T130, DESIGN.md §10).
 * En T130 se mantienen los SVGs de la V1 mapeados a sus nuevos códigos de icono.
 */
export const ICONOS: Readonly<Record<number, IconoCategoria>> = {
  // 1: Hogar (Casa)
  1: {
    nombre: 'Casa',
    paths:
      '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  },
  // 2: Alimentación (Cesta de la compra)
  2: {
    nombre: 'Cesta de la compra',
    paths:
      '<path d="m5 11 4-7"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.6-7.4"/><path d="m9 11 1 6"/><path d="m14 17 1-6"/>',
  },
  // 3: Ocio y cultura (Entrada en V1, cambia a Máscaras en V2 T136)
  3: {
    nombre: 'Entrada',
    paths:
      '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
  },
  // 4: Compras y servicios digitales (Paquete en V1, cambia a Bolsa en V2 T136)
  4: {
    nombre: 'Paquete',
    paths:
      '<path d="m16.5 9.4-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
  },
  // 5: Finanzas y seguros (Edificio con columnas en V1, cambia a Calculadora en V2 T136)
  5: {
    nombre: 'Edificio con columnas',
    paths:
      '<line x1="3" y1="21" x2="21" y2="21"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m12 3 9 7H3z"/><line x1="5" y1="10" x2="5" y2="21"/><line x1="9" y1="10" x2="9" y2="21"/><line x1="15" y1="10" x2="15" y2="21"/><line x1="19" y1="10" x2="19" y2="21"/>',
  },
  // 6: Transporte (Autobús)
  6: {
    nombre: 'Autobús',
    paths:
      '<path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>',
  },
  // 7: Cuidado personal (Tijeras en V1, cambia a Cabeza de perfil en V2 T136)
  7: {
    nombre: 'Tijeras',
    paths:
      '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/>',
  },
  // 8: Salud (Corazón con pulso)
  8: {
    nombre: 'Corazón con pulso',
    paths:
      '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
  },
  // 9: Educación y desarrollo (Birrete)
  9: {
    nombre: 'Birrete',
    paths:
      '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  },
  // 11: Viajes y vacaciones (Avión)
  11: {
    nombre: 'Avión',
    paths:
      '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  },
  // 14: Otros gastos / Otros ingresos (Círculo discontinuo)
  14: {
    nombre: 'Círculo discontinuo',
    paths: '<circle cx="12" cy="12" r="10" stroke-dasharray="4 4"/>',
  },
};

/**
 * Alias para compatibilidad con código existente.
 */
export const ICONOS_CATEGORIA = ICONOS;

/**
 * Obtiene el icono asignado a un código de icono (codIcono).
 * Si el código no está definido o no coincide con la constante, retorna ICONO_POR_DEFECTO (Recibo).
 * (RF-051, RN-018, D-23)
 */
export function obtenerIcono(codIcono?: number | null): IconoCategoria {
  if (codIcono === null || codIcono === undefined) {
    return ICONO_POR_DEFECTO;
  }
  return ICONOS[codIcono] ?? ICONO_POR_DEFECTO;
}

/**
 * Alias para compatibilidad con componentes que usan el nombre anterior.
 */
export const obtenerIconoCategoria = obtenerIcono;

/**
 * Resuelve y ordena las categorías hijas de un nivel dado enteramente en memoria (RF-063, RF-072).
 */
export function filtrarCategoriasPorPadre(
  categorias: readonly Categoria[],
  nivel: number,
  codPadre: number | null,
  tipoMovimiento: 'gasto' | 'ingreso' = 'gasto',
): readonly Categoria[] {
  return categorias
    .filter(
      (c) =>
        c.nivel === nivel &&
        c.codPadre === codPadre &&
        (!c.tipoMovimiento || c.tipoMovimiento === tipoMovimiento),
    )
    .slice()
    .sort((a, b) => a.orden - b.orden);
}
