import type { TipoMovimiento } from '@gastos/shared';

/**
 * Tokens de color para grupos según DESIGN.md §3.3 y RF-203.
 * Excepción expresa a la paleta general, restringida a «Análisis por grupo».
 */
export type TokenColorGrupo =
  | 'grupo-1'
  | 'grupo-2'
  | 'grupo-3'
  | 'grupo-4'
  | 'grupo-5'
  | 'grupo-6'
  | 'grupo-7'
  | 'grupo-8'
  | 'grupo-9'
  | 'grupo-10'
  | 'grupo-11'
  | 'grupo-12'
  | 'grupo-13'
  | 'grupo-14'
  | 'grupo-resto';

/**
 * Lista ordenada de los 14 tokens de grupos disponibles para asignación.
 */
export const TOKENS_GRUPO: ReadonlyArray<TokenColorGrupo> = [
  'grupo-1',
  'grupo-2',
  'grupo-3',
  'grupo-4',
  'grupo-5',
  'grupo-6',
  'grupo-7',
  'grupo-8',
  'grupo-9',
  'grupo-10',
  'grupo-11',
  'grupo-12',
  'grupo-13',
  'grupo-14',
] as const;

/**
 * Valores hexadecimales de los tokens de grupo según DESIGN.md §3.3.
 */
export const VALORES_TOKENS_GRUPO: Readonly<Record<TokenColorGrupo, string>> = {
  'grupo-1': '#008C9E',
  'grupo-2': '#D9733F',
  'grupo-3': '#70318A',
  'grupo-4': '#AC8FF8',
  'grupo-5': '#865901',
  'grupo-6': '#6566C9',
  'grupo-7': '#65B282',
  'grupo-8': '#3EAFC7',
  'grupo-9': '#668CCC',
  'grupo-10': '#B3A90F',
  'grupo-11': '#0E5CAF',
  'grupo-12': '#87528A',
  'grupo-13': '#0FA05C',
  'grupo-14': '#C265B0',
  'grupo-resto': '#9AA5A8',
} as const;

/**
 * Mapeo fijo por orden del catálogo para los 14 grupos de gasto del sistema (DESIGN.md §3.3).
 */
export const GRUPOS_SISTEMA_GASTO: Readonly<Record<number, TokenColorGrupo>> = {
  10000: 'grupo-1', // Hogar
  20000: 'grupo-2', // Alimentación
  30000: 'grupo-3', // Ocio y cultura
  40000: 'grupo-4', // Compras y servicios digitales
  50000: 'grupo-5', // Finanzas y seguros
  60000: 'grupo-6', // Transporte
  70000: 'grupo-7', // Cuidado personal
  80000: 'grupo-8', // Salud
  90000: 'grupo-9', // Educación y desarrollo
  100000: 'grupo-10', // Hijos y familia
  110000: 'grupo-11', // Viajes y vacaciones
  120000: 'grupo-12', // Mascotas
  130000: 'grupo-13', // Donaciones y solidaridad
  140000: 'grupo-14', // Otros gastos
} as const;

/**
 * Mapeo fijo por orden del catálogo para los 9 grupos de ingreso del sistema (DESIGN.md §3.3).
 * Reutilizan los primeros 9 tokens de grupo.
 */
export const GRUPOS_SISTEMA_INGRESO: Readonly<Record<number, TokenColorGrupo>> = {
  500000: 'grupo-1', // Trabajo
  510000: 'grupo-2', // Actividad profesional
  520000: 'grupo-3', // Inversiones y ahorro
  530000: 'grupo-4', // Inmuebles
  540000: 'grupo-5', // Prestaciones y ayudas
  550000: 'grupo-6', // Devoluciones y reembolsos
  560000: 'grupo-7', // Familia, regalos y herencias
  570000: 'grupo-8', // Ventas
  580000: 'grupo-9', // Otros ingresos
} as const;

/**
 * Mapeo auxiliar por nombre para resiliencia en pruebas o datos incompletos.
 */
const NOMBRES_SISTEMA_GASTO: Readonly<Record<string, TokenColorGrupo>> = {
  hogar: 'grupo-1',
  alimentacion: 'grupo-2',
  'alimentación': 'grupo-2',
  'ocio y cultura': 'grupo-3',
  'compras y servicios digitales': 'grupo-4',
  'finanzas y seguros': 'grupo-5',
  transporte: 'grupo-6',
  'cuidado personal': 'grupo-7',
  salud: 'grupo-8',
  'educación y desarrollo': 'grupo-9',
  'educacion y desarrollo': 'grupo-9',
  'hijos y familia': 'grupo-10',
  'viajes y vacaciones': 'grupo-11',
  mascotas: 'grupo-12',
  'donaciones y solidaridad': 'grupo-13',
  'otros gastos': 'grupo-14',
};

const NOMBRES_SISTEMA_INGRESO: Readonly<Record<string, TokenColorGrupo>> = {
  trabajo: 'grupo-1',
  'actividad profesional': 'grupo-2',
  'inversiones y ahorro': 'grupo-3',
  inmuebles: 'grupo-4',
  'prestaciones y ayudas': 'grupo-5',
  'devoluciones y reembolsos': 'grupo-6',
  'familia, regalos y herencias': 'grupo-7',
  ventas: 'grupo-8',
  'otros ingresos': 'grupo-9',
};

/**
 * Datos mínimos de un grupo para la asignación de su color.
 */
export interface GrupoParaColor {
  codCategoria: number;
  dscCategoria?: string;
  propia?: boolean;
  orden?: number;
}

/**
 * Asigna el token de color a cada grupo visible en el gráfico según DESIGN.md §3.3 y RF-203.
 *
 * Reglas:
 * 1. Grupos del sistema: asignación fija por orden del catálogo (gasto: 1 a 14; ingreso: primeros 9).
 * 2. Grupos propios: no tienen token fijo. Cada uno toma el primer token de `grupo-1` a `grupo-14`
 *    que no use otro grupo visible en ese gráfico, recorriéndolos en el orden del catálogo (RF-203).
 *
 * @param gruposVisibles Lista de grupos visibles en el gráfico.
 * @param tipo Tipo de movimiento ('gasto' o 'ingreso', por defecto 'gasto').
 * @returns Map asociando el identificador codCategoria al token correspondiente.
 */
export function asignarColoresGrupos(
  gruposVisibles: GrupoParaColor[],
  tipo: TipoMovimiento = 'gasto',
): Map<number, TokenColorGrupo> {
  const mapaResultado = new Map<number, TokenColorGrupo>();
  const tokensOcupados = new Set<TokenColorGrupo>();

  const esIngreso = tipo === 'ingreso';
  const mapaSistema = esIngreso ? GRUPOS_SISTEMA_INGRESO : GRUPOS_SISTEMA_GASTO;
  const mapaNombres = esIngreso ? NOMBRES_SISTEMA_INGRESO : NOMBRES_SISTEMA_GASTO;

  const gruposPropiosVisibles: GrupoParaColor[] = [];

  // Paso 1: Asignar token fijo a los grupos del sistema visibles
  for (const grupo of gruposVisibles) {
    let tokenFijo: TokenColorGrupo | undefined;

    if (!grupo.propia) {
      tokenFijo = mapaSistema[grupo.codCategoria];
      if (!tokenFijo && grupo.dscCategoria) {
        tokenFijo = mapaNombres[grupo.dscCategoria.trim().toLowerCase()];
      }
    }

    if (tokenFijo) {
      mapaResultado.set(grupo.codCategoria, tokenFijo);
      tokensOcupados.add(tokenFijo);
    } else {
      gruposPropiosVisibles.push(grupo);
    }
  }

  // Paso 2: Ordenar grupos propios por orden del catálogo (orden ASC, y luego por código o aparición)
  gruposPropiosVisibles.sort((a, b) => {
    const ordenA = a.orden ?? 999;
    const ordenB = b.orden ?? 999;
    if (ordenA !== ordenB) {
      return ordenA - ordenB;
    }
    return a.codCategoria - b.codCategoria;
  });

  // Paso 3: Asignar a cada grupo propio el primer token libre de grupo-1 a grupo-14
  for (const grupoPropio of gruposPropiosVisibles) {
    const primerLibre = TOKENS_GRUPO.find((t) => !tokensOcupados.has(t));
    const tokenAsignado: TokenColorGrupo = primerLibre ?? 'grupo-resto';

    mapaResultado.set(grupoPropio.codCategoria, tokenAsignado);
    tokensOcupados.add(tokenAsignado);
  }

  return mapaResultado;
}

/**
 * Devuelve el token asignado a un grupo específico en el contexto de un gráfico.
 */
export function obtenerTokenGrupo(
  grupo: GrupoParaColor,
  gruposVisibles: GrupoParaColor[],
  tipo: TipoMovimiento = 'gasto',
): TokenColorGrupo {
  const mapa = asignarColoresGrupos(gruposVisibles, tipo);
  return mapa.get(grupo.codCategoria) ?? 'grupo-resto';
}

/**
 * Resuelve el valor hexadecimal correspondiente a un token de color de grupo.
 */
export function resolverColorHexGrupo(token: TokenColorGrupo): string {
  return VALORES_TOKENS_GRUPO[token] ?? VALORES_TOKENS_GRUPO['grupo-resto'];
}
