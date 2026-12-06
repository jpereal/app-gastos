import { inflateRawSync } from 'node:zlib';

export interface CeldaLeida {
  ref: string;
  tipoRaw: string | undefined;
  esTexto: boolean;
  tieneFormula: boolean;
  valor: string;
}

export interface HojaLeida {
  nombreHoja: string | undefined;
  filas: CeldaLeida[][];
}

function decodificarXml(texto: string): string {
  return texto
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');
}

function extraerEntradasZip(buffer: Buffer): Map<string, Buffer> {
  // Buscar End of Central Directory (PK\x05\x06) desde el final del buffer
  let eocdOffset = -1;
  const minOffset = Math.max(0, buffer.length - 65557);
  for (let i = buffer.length - 22; i >= minOffset; i -= 1) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('El buffer no es un archivo ZIP válido (sin EOCD)');
  }

  const totalEntradas = buffer.readUInt16LE(eocdOffset + 10);
  const cdOffset = buffer.readUInt32LE(eocdOffset + 16);

  const entradas = new Map<string, Buffer>();
  let pos = cdOffset;

  for (let i = 0; i < totalEntradas; i += 1) {
    if (buffer.readUInt32LE(pos) !== 0x02014b50) {
      throw new Error('Cabecera de directorio central inválida en ZIP');
    }
    const metodoCompresion = buffer.readUInt16LE(pos + 10);
    const tamComprimido = buffer.readUInt32LE(pos + 20);
    const lenNombre = buffer.readUInt16LE(pos + 28);
    const lenExtra = buffer.readUInt16LE(pos + 30);
    const lenComentario = buffer.readUInt16LE(pos + 32);
    const localHeaderOffset = buffer.readUInt32LE(pos + 42);

    const nombre = buffer.toString('utf8', pos + 46, pos + 46 + lenNombre);
    pos += 46 + lenNombre + lenExtra + lenComentario;

    if (buffer.readUInt32LE(localHeaderOffset) !== 0x04034b50) {
      throw new Error(`Cabecera local inválida para ${nombre}`);
    }
    const localLenNombre = buffer.readUInt16LE(localHeaderOffset + 26);
    const localLenExtra = buffer.readUInt16LE(localHeaderOffset + 28);
    const inicioDatos = localHeaderOffset + 30 + localLenNombre + localLenExtra;
    const datosComprimidos = buffer.subarray(
      inicioDatos,
      inicioDatos + tamComprimido,
    );

    if (metodoCompresion === 0) {
      entradas.set(nombre, Buffer.from(datosComprimidos));
    } else if (metodoCompresion === 8) {
      entradas.set(nombre, inflateRawSync(datosComprimidos));
    } else {
      throw new Error(
        `Método de compresión ZIP no soportado (${metodoCompresion}) en ${nombre}`,
      );
    }
  }

  return entradas;
}

function leerSharedStrings(xml: string): string[] {
  const cadenas: string[] = [];
  const regexSi = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
  let matchSi: RegExpExecArray | null;
  while ((matchSi = regexSi.exec(xml)) !== null) {
    const partes: string[] = [];
    const regexT = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g;
    let matchT: RegExpExecArray | null;
    while ((matchT = regexT.exec(matchSi[1])) !== null) {
      partes.push(decodificarXml(matchT[1]));
    }
    cadenas.push(partes.join(''));
  }
  return cadenas;
}

function extraerAtributo(atributos: string, nombre: string): string | undefined {
  const coincidencia = new RegExp(`\\b${nombre}="([^"]*)"`).exec(atributos);
  return coincidencia ? coincidencia[1] : undefined;
}

function indiceColumnaDesdeRef(ref: string): number {
  const match = /^([A-Z]+)\d+$/i.exec(ref);
  if (!match) return -1;
  const letras = match[1].toUpperCase();
  let indice = 0;
  for (let i = 0; i < letras.length; i += 1) {
    indice = indice * 26 + (letras.charCodeAt(i) - 64);
  }
  return indice - 1;
}

function indiceAColumna(indice: number): string {
  let n = indice + 1;
  let res = '';
  while (n > 0) {
    const resto = (n - 1) % 26;
    res = String.fromCharCode(65 + resto) + res;
    n = Math.floor((n - 1) / 26);
  }
  return res;
}

/**
 * Lee un fichero `.xlsx` en memoria usando `node:zlib` sin dependencias externas (`plan.md` §7).
 */
export function leerXlsx(buffer: Buffer): HojaLeida {
  const entradas = extraerEntradasZip(buffer);

  const sheetBuffer = entradas.get('xl/worksheets/sheet1.xml');
  if (!sheetBuffer) {
    throw new Error('No se encontró xl/worksheets/sheet1.xml en el .xlsx');
  }

  const sharedStringsBuffer = entradas.get('xl/sharedStrings.xml');
  const sharedStrings = sharedStringsBuffer
    ? leerSharedStrings(sharedStringsBuffer.toString('utf8'))
    : [];

  let nombreHoja: string | undefined;
  const workbookBuffer = entradas.get('xl/workbook.xml');
  if (workbookBuffer) {
    const workbookXml = workbookBuffer.toString('utf8');
    const matchSheet = /<sheet\b([^>]*)\/?>/.exec(workbookXml);
    if (matchSheet) {
      const nombreRaw = extraerAtributo(matchSheet[1], 'name');
      nombreHoja = nombreRaw ? decodificarXml(nombreRaw) : undefined;
    }
  }

  const sheetXml = sheetBuffer.toString('utf8');
  const filas: CeldaLeida[][] = [];
  const regexFila = /<row\b([^>]*)>([\s\S]*?)<\/row>/g;
  let matchFila: RegExpExecArray | null;

  while ((matchFila = regexFila.exec(sheetXml)) !== null) {
    const rowAttrs = matchFila[1];
    const rowCuerpo = matchFila[2];
    const celdasPorCol = new Map<number, CeldaLeida>();
    let maxCol = -1;
    let colFallback = 0;

    const regexCelda = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
    let matchCelda: RegExpExecArray | null;

    while ((matchCelda = regexCelda.exec(rowCuerpo)) !== null) {
      const attrs = matchCelda[1];
      const cuerpo = matchCelda[2] ?? '';
      const ref = extraerAtributo(attrs, 'r') ?? '';
      const tipoRaw = extraerAtributo(attrs, 't');
      const tieneFormula = /<f\b[^>]*>/.test(cuerpo);

      let valor = '';
      if (tipoRaw === 'inlineStr') {
        const partes: string[] = [];
        const regexT = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g;
        let matchT: RegExpExecArray | null;
        while ((matchT = regexT.exec(cuerpo)) !== null) {
          partes.push(decodificarXml(matchT[1]));
        }
        valor = partes.join('');
      } else {
        const matchV = /<v\b[^>]*>([\s\S]*?)<\/v>/.exec(cuerpo);
        if (matchV) {
          const v = decodificarXml(matchV[1]);
          if (tipoRaw === 's') {
            valor = sharedStrings[parseInt(v, 10)] ?? '';
          } else {
            valor = v;
          }
        }
      }

      const esTexto =
        !tieneFormula &&
        (tipoRaw === 'inlineStr' || tipoRaw === 's' || tipoRaw === 'str');

      const col = indiceColumnaDesdeRef(ref);
      const colEfectiva = col >= 0 ? col : colFallback;
      colFallback = colEfectiva + 1;
      if (colEfectiva > maxCol) {
        maxCol = colEfectiva;
      }

      celdasPorCol.set(colEfectiva, {
        ref,
        tipoRaw,
        esTexto,
        tieneFormula,
        valor,
      });
    }

    const numFila = extraerAtributo(rowAttrs, 'r') ?? String(filas.length + 1);
    const celdas: CeldaLeida[] = [];
    for (let c = 0; c <= maxCol; c += 1) {
      const existente = celdasPorCol.get(c);
      if (existente) {
        celdas.push(existente);
      } else {
        celdas.push({
          ref: `${indiceAColumna(c)}${numFila}`,
          tipoRaw: undefined,
          esTexto: false,
          tieneFormula: false,
          valor: '',
        });
      }
    }

    filas.push(celdas);
  }

  return { nombreHoja, filas };
}
