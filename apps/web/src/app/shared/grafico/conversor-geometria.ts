import { ImportePipe } from '../importe.pipe';
import type { TokensGrafico } from './tokens-tema';

/**
 * Escapa caracteres especiales de HTML para prevenir inyecciones XSS en etiquetas formateadas (H-05).
 */
export function escaparHtml(texto: string): string {
  if (!texto) {
    return '';
  }
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Formatea un porcentaje de la API según DESIGN.md §8.6 y §11.3 (H-06).
 * Sin decimales, y «<1 %» por debajo del 1 %.
 * Si no se proporciona porcentaje de la API, devuelve cadena vacía (nunca se calcula desde número).
 */
export function formatearPorcentaje(porcentaje: string | null | undefined): string {
  if (porcentaje === null || porcentaje === undefined) {
    return '';
  }
  const limpio = String(porcentaje).replace('%', '').trim();
  if (limpio === '') {
    return '';
  }

  const partes = limpio.split('.');
  const enteros = parseInt(partes[0] || '0', 10);
  const decimales = partes[1] || '';
  const primerDecimal = decimales.length > 0 ? parseInt(decimales[0]!, 10) : 0;

  // Por debajo del 1 % (ej: '0.45', '0.01')
  if (enteros === 0) {
    if (/[1-9]/.test(decimales)) {
      return '<1\u00A0%';
    }
    return '0\u00A0%';
  }

  // Redondeo al entero más cercano
  const redondeado = primerDecimal >= 5 ? enteros + 1 : enteros;
  return `${redondeado}\u00A0%`;
}

/**
 * Resuelve el símbolo visual de una moneda por la misma vía que ImportePipe (M-16).
 */
export function resolverSimboloMoneda(
  moneda: string,
  monedasCatalogo: ReadonlyArray<{ codMoneda: string; simbolo: string }> = [],
): string {
  return ImportePipe.resolverSimbolo(moneda, monedasCatalogo);
}

/**
 * Formatea una cadena de importe de la API al formato español (1.234,56 €) sin convertir jamás a number (Principio III).
 */
export function formatearImporteCadena(
  valor: string | null | undefined,
  moneda: string = 'EUR',
  monedasCatalogo: ReadonlyArray<{ codMoneda: string; simbolo: string }> = [],
): string {
  const cifra = ImportePipe.formatearCifra(valor);
  if (!cifra) {
    return '';
  }
  return `${cifra}\u00A0${resolverSimboloMoneda(moneda, monedasCatalogo)}`;
}

/**
 * Convierte las series de datos para ECharts:
 * Solo Grafico convierte las cadenas a número, y exclusivamente para la geometría (D-44, plan.md §4.1).
 * La cadena original de la API se preserva en importeOriginal para que la etiqueta flotante
 * y los textos nunca salgan de un valor numérico.
 */
export function convertirSeriesAGeometria(seriesRaw: unknown): unknown {
  if (!seriesRaw) {
    return seriesRaw;
  }
  if (!Array.isArray(seriesRaw)) {
    return seriesRaw;
  }

  return seriesRaw.map((serie) => {
    if (!serie || typeof serie !== 'object') {
      return serie;
    }
    const serieObj = { ...(serie as Record<string, unknown>) };
    const dataRaw = serieObj['data'];
    if (!Array.isArray(dataRaw)) {
      return serieObj;
    }

    serieObj['data'] = dataRaw.map((item) => {
      // Caso 1: Cadena directa de importe (ej: '1250.00')
      if (typeof item === 'string') {
        const num = Number(item);
        return {
          value: Number.isNaN(num) ? 0 : num,
          importeOriginal: item,
        };
      }
      // Caso 2: Número directo (compatibilidad)
      if (typeof item === 'number') {
        return {
          value: item,
          importeOriginal: item.toString(),
        };
      }
      // Caso 3: Objeto con propiedad value (ej: { name: 'Hogar', value: '450.00', ... })
      if (item && typeof item === 'object') {
        const itemObj = { ...(item as Record<string, unknown>) };
        if ('value' in itemObj) {
          const val = itemObj['value'];
          if (typeof val === 'string') {
            const num = Number(val);
            itemObj['value'] = Number.isNaN(num) ? 0 : num;
            itemObj['importeOriginal'] = val;
          } else if (typeof val === 'number') {
            if (!('importeOriginal' in itemObj)) {
              itemObj['importeOriginal'] = val.toString();
            }
          }
        }
        return itemObj;
      }
      // Caso 4: Tupla array [clave, valor] (ej: ['T1 2026', '1250.00'])
      if (Array.isArray(item)) {
        const arr = [...item];
        if (arr.length >= 2) {
          const val = arr[1];
          if (typeof val === 'string') {
            const num = Number(val);
            arr[1] = Number.isNaN(num) ? 0 : num;
            (arr as unknown as { importeOriginal?: string }).importeOriginal = val;
          }
        }
        return arr;
      }
      return item;
    });

    return serieObj;
  });
}

/**
 * Construye el contenido HTML de la etiqueta flotante según DESIGN.md §8.6.
 * Todos los importes que se muestran se formatean a partir de las cadenas originales de la API.
 */
export function construirEtiquetaFlotanteHtml(
  params: unknown,
  moneda: string,
  tokens: TokensGrafico,
  monedasCatalogo: ReadonlyArray<{ codMoneda: string; simbolo: string }> = [],
): string {
  // Caso 1: Array de parámetros (gráfico de balance de barras agrupadas por periodo)
  if (Array.isArray(params)) {
    if (params.length === 0) {
      return '';
    }
    const primerParam = params[0] as Record<string, unknown>;
    const dataObj0 = primerParam['data'] as Record<string, unknown> | undefined;
    const tituloRaw = (dataObj0?.['tituloPeriodo'] ?? primerParam['axisValueLabel'] ?? primerParam['name'] ?? '') as string;
    const titulo = escaparHtml(tituloRaw);

    const filasHtml = params
      .map((p: Record<string, unknown>) => {
        const dataObj = p['data'] as Record<string, unknown> | undefined;
        const importeCadena = (dataObj?.['importeOriginal'] ?? p['value'] ?? '0') as string;
        const importeFormateado = formatearImporteCadena(
          String(importeCadena),
          moneda,
          monedasCatalogo,
        );
        const nombreSerieRaw = (p['seriesName'] ?? '') as string;
        const nombreSerie = escaparHtml(nombreSerieRaw);
        const esIngreso = nombreSerieRaw.toLowerCase().includes('ingreso');
        const flecha = esIngreso ? '↙' : '↗';
        const colorFlecha = esIngreso
          ? tokens.ingreso || 'var(--color-ingreso)'
          : tokens.gasto || 'var(--color-gasto)';

        return `
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 16px;">
            <span style="display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600; color: ${tokens.texto2 || 'var(--color-texto-2)'};">
              <span style="color: ${colorFlecha};">${flecha}</span>
              <span>${nombreSerie}</span>
            </span>
            <span style="font-size: 15px; font-weight: 600; color: ${tokens.tinta || 'var(--color-tinta)'}; font-variant-numeric: tabular-nums;">
              ${importeFormateado}
            </span>
          </div>
        `;
      })
      .join('');

    return `
      <div style="display: flex; flex-direction: column; gap: 6px; font-family: ${tokens.fontSans || 'var(--font-sans)'};">
        <div style="font-size: 12px; font-weight: 600; color: ${tokens.texto2 || 'var(--color-texto-2)'}; line-height: 16px;">
          ${titulo}
        </div>
        <div style="display: flex; flex-direction: column; gap: 4px;">
          ${filasHtml}
        </div>
      </div>
    `;
  }

  // Caso 2: Objeto individual (gráfico circular de análisis por grupo)
  if (params && typeof params === 'object') {
    const p = params as Record<string, unknown>;
    const nombreRaw = (p['name'] ?? '') as string;
    const nombre = escaparHtml(nombreRaw);
    const dataObj = p['data'] as Record<string, unknown> | undefined;
    const importeCadena = (dataObj?.['importeOriginal'] ?? p['value'] ?? '0') as string;
    const importeFormateado = formatearImporteCadena(
      String(importeCadena),
      moneda,
      monedasCatalogo,
    );
    const porcentajeRaw = dataObj?.['porcentaje'];
    const porcentajeTexto =
      typeof porcentajeRaw === 'string' ? formatearPorcentaje(porcentajeRaw) : '';
    const color = (p['color'] ?? tokens.tinta ?? 'var(--color-tinta)') as string;

    return `
      <div style="display: flex; flex-direction: column; gap: 4px; font-family: ${tokens.fontSans || 'var(--font-sans)'};">
        <div style="display: flex; align-items: center; gap: 6px;">
          <span style="display: inline-block; width: 10px; height: 10px; border-radius: 2px; background-color: ${color}; flex-shrink: 0;"></span>
          <span style="font-size: 13px; font-weight: 600; color: ${tokens.tinta || 'var(--color-tinta)'};">${nombre}</span>
        </div>
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px;">
          <span style="font-size: 15px; font-weight: 600; color: ${tokens.tinta || 'var(--color-tinta)'}; font-variant-numeric: tabular-nums;">
            ${importeFormateado}
          </span>
          ${
            porcentajeTexto
              ? `<span style="font-size: 13px; font-weight: 400; color: ${tokens.texto2 || 'var(--color-texto-2)'};">${porcentajeTexto}</span>`
              : ''
          }
        </div>
      </div>
    `;
  }

  return '';
}
