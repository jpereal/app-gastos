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
 * Mapa de los 34 iconos de la V2 indexado por codIcono (d_icono) de la base de datos (T136, DESIGN.md §10, data-model.md §4.2).
 * Estilo contorno con trazo uniforme de 1.75px, salvo la anilla del llavero (cod 24) a 1.1px.
 * La etiqueta de Ventas (cod 28) no lleva símbolo de moneda.
 */
export const ICONOS: Readonly<Record<number, IconoCategoria>> = {
  // Gastos (14)
  1: {
    nombre: 'Casa',
    paths:
      '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  },
  2: {
    nombre: 'Cesta de la compra',
    paths:
      '<path d="m5 11 4-7"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.6-7.4"/><path d="m9 11 1 6"/><path d="m14 17 1-6"/>',
  },
  3: {
    nombre: 'Máscaras de teatro',
    paths:
      '<path d="M2 10c0-4 3-7 7-7s7 3 7 7-3 7-7 7-7-3-7-7Z"/><circle cx="6.5" cy="8.5" r="1"/><circle cx="11.5" cy="8.5" r="1"/><path d="M6 12.5c.8 1 2 1.5 3 1.5s2.2-.5 3-1.5"/><path d="M16 6.5c2.5 1 4 3 4 5.5 0 3.5-2.2 6-5 6.8"/><circle cx="17.5" cy="9.5" r=".8"/><path d="M15.5 14.5c1-.5 1.8-1.5 2-2.5"/>',
  },
  4: {
    nombre: 'Bolsa de compras',
    paths:
      '<path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  },
  5: {
    nombre: 'Calculadora',
    paths:
      '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8"/><path d="M8 11h2"/><path d="M14 11h2"/><path d="M8 15h2"/><path d="M14 15h2"/>',
  },
  6: {
    nombre: 'Autobús',
    paths:
      '<path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>',
  },
  7: {
    nombre: 'Cabeza de perfil con un corazón dentro, cuello corto',
    paths:
      '<path d="M6 21v-3a4 4 0 0 1 2-3.5C8 14 7 12 7 9.5a5.5 5.5 0 0 1 11 0c0 1.2-.4 2.3-1 3.2l1.5 1.3h-2.5v4"/><path d="M12.5 8a1.5 1.5 0 0 0-2.1 0l-.4.4-.4-.4a1.5 1.5 0 0 0-2.1 2.1l2.5 2.5 2.5-2.5a1.5 1.5 0 0 0 0-2.1Z"/>',
  },
  8: {
    nombre: 'Corazón con pulso',
    paths:
      '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
  },
  9: {
    nombre: 'Birrete',
    paths:
      '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  },
  10: {
    nombre: 'Familia: dos adultos y un niño',
    paths:
      '<circle cx="6" cy="6" r="2.5"/><path d="M2 19v-2a4 4 0 0 1 4-4h1"/><circle cx="18" cy="6" r="2.5"/><path d="M22 19v-2a4 4 0 0 0-4-4h-1"/><circle cx="12" cy="11" r="1.8"/><path d="M9.5 20v-1.5a2.5 2.5 0 0 1 5 0V20"/>',
  },
  11: {
    nombre: 'Avión',
    paths:
      '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  },
  12: {
    nombre: 'Huella',
    paths:
      '<path d="M12 11c-2.5 0-4.5 1.5-4.5 3.5 0 2 2 3.5 4.5 3.5s4.5-1.5 4.5-3.5c0-2-2-3.5-4.5-3.5Z"/><circle cx="6.5" cy="9.5" r="1.5"/><circle cx="10" cy="6.5" r="1.5"/><circle cx="14" cy="6.5" r="1.5"/><circle cx="17.5" cy="9.5" r="1.5"/>',
  },
  13: {
    nombre: 'Mano con corazón',
    paths:
      '<path d="M12 4.5a2.5 2.5 0 0 0-3.5 0l-.5.5-.5-.5a2.5 2.5 0 0 0-3.5 3.5l4 4 4-4a2.5 2.5 0 0 0 0-3.5Z"/><path d="M2 15h6l3 2h5a2 2 0 0 0 2-2v-.5a1.5 1.5 0 0 0-1.5-1.5H12"/>',
  },
  14: {
    nombre: 'Círculo discontinuo',
    paths: '<circle cx="12" cy="12" r="10" stroke-dasharray="4 4"/>',
  },

  // Ingresos (9)
  21: {
    nombre: 'Maletín',
    paths:
      '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="3" y1="13" x2="21" y2="13"/>',
  },
  22: {
    nombre: 'Portátil',
    paths:
      '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9H4V6Z"/><path d="M2 19h20l-1.5 2H3.5L2 19Z"/>',
  },
  23: {
    nombre: 'Gráfico ascendente',
    paths:
      '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  },
  24: {
    nombre: 'Llavero: anilla y dos llaves separadas que cuelgan de ella',
    paths:
      '<circle cx="12" cy="7" r="4" stroke-width="1.1"/><path d="M9 10.5v8.5l2-1v-2l1-1v-2l-1-1"/><path d="M15 10.5v8.5l-2-1v-2l-1-1v-2l1-1"/>',
  },
  25: {
    nombre: 'Mano con moneda',
    paths:
      '<circle cx="12" cy="6" r="3"/><line x1="12" y1="5" x2="12" y2="7"/><path d="M3 15h5l3 2h6a2 2 0 0 0 2-2v-.5a1.5 1.5 0 0 0-1.5-1.5H13"/>',
  },
  26: {
    nombre: 'Flecha de retorno',
    paths:
      '<path d="M3 9h11a5 5 0 0 1 5 5v1a5 5 0 0 1-5 5H6"/><polyline points="7 5 3 9 7 13"/>',
  },
  27: {
    nombre: 'Regalo',
    paths:
      '<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M12 9v12"/><path d="M3 13h18"/><path d="M12 9H8a2 2 0 1 1 2-2v2Z"/><path d="M12 9h4a2 2 0 1 0-2-2v2Z"/>',
  },
  28: {
    nombre: 'Etiqueta de precio, sin símbolo de moneda',
    paths:
      '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
  },

  // Genéricos (12)
  41: {
    nombre: 'Estrella',
    paths:
      '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  },
  42: {
    nombre: 'Bandera',
    paths:
      '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
  },
  43: {
    nombre: 'Marcador',
    paths:
      '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  },
  44: {
    nombre: 'Cartera',
    paths:
      '<rect x="2" y="6" width="20" height="13" rx="2"/><path d="M16 12a1.5 1.5 0 0 0 0 3h6v-3h-6z"/><line x1="2" y1="10" x2="22" y2="10"/>',
  },
  45: {
    nombre: 'Hucha',
    paths:
      '<path d="M19 12c0-3.5-3-6-7-6-1.5 0-3 .5-4 1.2L6 6H4v3l1.2.6C4.5 10.5 4 11.5 4 13c0 3 2 5.5 5 6v2h2v-2h2v2h2v-2c2.5-.5 4-2 4-5v-2h2v-2h-2z"/><circle cx="14" cy="10" r="1"/><line x1="10" y1="6" x2="14" y2="6"/>',
  },
  46: {
    nombre: 'Calendario',
    paths:
      '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  },
  47: {
    nombre: 'Llave inglesa',
    paths:
      '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  },
  48: {
    nombre: 'Hoja',
    paths:
      '<path d="M11 20A7 7 0 0 1 4 13C4 7 11 3 20 3c0 9-4 16-9 17Z"/><line x1="4" y1="21" x2="11" y2="14"/>',
  },
  49: {
    nombre: 'Nota musical',
    paths:
      '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  },
  50: {
    nombre: 'Balón',
    paths:
      '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 6.5 2.7M12 21a9 9 0 0 1-6.5-2.7"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3v18"/>',
  },
  51: {
    nombre: 'Taza de café',
    paths:
      '<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v7a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>',
  },
  52: {
    nombre: 'Bombilla',
    paths:
      '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-7 7c0 2.5 1.5 4.5 3 6h8c1.5-1.5 3-3.5 3-6a7 7 0 0 0-7-7Z"/>',
  },
};

/**
 * Alias para compatibilidad con código existente.
 */
export const ICONOS_CATEGORIA = ICONOS;

export interface ElementoIcono {
  codIcono: number;
  nombre: string;
  paths: string;
}

/**
 * 22 iconos de nivel 1 del sistema (14 de gastos + 8 de ingresos) según DESIGN.md §10.
 */
export const ICONOS_DEL_SISTEMA: readonly ElementoIcono[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14,
  21, 22, 23, 24, 25, 26, 27, 28,
].map((cod) => ({
  codIcono: cod,
  nombre: ICONOS[cod].nombre,
  paths: ICONOS[cod].paths,
}));

/**
 * 12 iconos genéricos para categorías propias de nivel 1 según DESIGN.md §10.
 */
export const ICONOS_GENERICOS: readonly ElementoIcono[] = [
  41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52,
].map((cod) => ({
  codIcono: cod,
  nombre: ICONOS[cod].nombre,
  paths: ICONOS[cod].paths,
}));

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
