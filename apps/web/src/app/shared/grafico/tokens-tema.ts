/**
 * Tokens de color y tipografía para ECharts leídos de las variables CSS de DESIGN.md (D-44).
 * Ningún color se escribe en TypeScript: todos proceden de las variables CSS del tema.
 */
export interface TokensGrafico {
  tinta: string;
  sobreTinta: string;
  texto2: string;
  borde: string;
  divisor: string;
  tarjeta: string;
  lienzo: string;
  fondoEscritorio: string;
  melocoton: string;
  melocotonSuave: string;
  ingreso: string;
  gasto: string;
  destructivo: string;
  destructivoSuave: string;
  velo: string;
  fontSans: string;
}

export function leerTokensGrafico(elemento?: HTMLElement): TokensGrafico {
  if (typeof window === 'undefined') {
    return {
      tinta: '',
      sobreTinta: '',
      texto2: '',
      borde: '',
      divisor: '',
      tarjeta: '',
      lienzo: '',
      fondoEscritorio: '',
      melocoton: '',
      melocotonSuave: '',
      ingreso: '',
      gasto: '',
      destructivo: '',
      destructivoSuave: '',
      velo: '',
      fontSans: '',
    };
  }

  const el = elemento ?? document.documentElement;
  const estilo = getComputedStyle(el);
  const estiloRaiz = el !== document.documentElement ? getComputedStyle(document.documentElement) : null;

  const get = (prop: string) => {
    let valor = estilo.getPropertyValue(prop).trim();
    if (!valor && estiloRaiz) {
      valor = estiloRaiz.getPropertyValue(prop).trim();
    }
    return valor;
  };

  return {
    tinta: get('--color-tinta'),
    sobreTinta: get('--color-sobre-tinta'),
    texto2: get('--color-texto-2'),
    borde: get('--color-borde'),
    divisor: get('--color-divisor'),
    tarjeta: get('--color-tarjeta'),
    lienzo: get('--color-lienzo'),
    fondoEscritorio: get('--color-fondo-escritorio'),
    melocoton: get('--color-melocoton'),
    melocotonSuave: get('--color-melocoton-suave'),
    ingreso: get('--color-ingreso'),
    gasto: get('--color-gasto'),
    destructivo: get('--color-destructivo'),
    destructivoSuave: get('--color-destructivo-suave'),
    velo: get('--color-velo'),
    fontSans: get('--font-sans'),
  };
}

export function leerVariableCss(nombre: string, elemento?: HTMLElement): string {
  if (typeof window === 'undefined') {
    return '';
  }
  const el = elemento ?? document.documentElement;
  let valor = getComputedStyle(el).getPropertyValue(nombre).trim();
  if (!valor && el !== document.documentElement) {
    valor = getComputedStyle(document.documentElement).getPropertyValue(nombre).trim();
  }
  return valor;
}

/**
 * Resuelve de forma recursiva cualquier valor que haga referencia a una variable CSS
 * (como 'var(--color-ingreso)' o 'var(--color-divisor)') usando los estilos computados del elemento.
 * De este modo, ECharts recibe el color real resuelto del tema CSS sin que ningún componente
 * deba escribir colores literales en TypeScript (D-44, línea roja de AGENTS.md).
 */
export function resolverVariablesEnObjeto<T>(obj: T, elemento?: HTMLElement): T {
  if (typeof obj === 'string') {
    const match = /^var\(\s*(--[a-zA-Z0-9_-]+)(?:\s*,\s*[^)]+)?\s*\)$/.exec(obj);
    if (match) {
      const varName = match[1];
      const val = leerVariableCss(varName, elemento);
      return (val || obj) as unknown as T;
    }
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map((item) => resolverVariablesEnObjeto(item, elemento)) as unknown as T;
  }
  if (obj !== null && typeof obj === 'object') {
    const res: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      res[k] = resolverVariablesEnObjeto(v, elemento);
    }
    return res as unknown as T;
  }
  return obj;
}
