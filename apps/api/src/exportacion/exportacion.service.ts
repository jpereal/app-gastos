import { Injectable, StreamableFile } from '@nestjs/common';
import type { Response } from 'express';
import writeXlsxFile, { type CellObject, type SheetData } from 'write-excel-file/node';
import type { DesglosePorCategoria, LineaDesglose, TipoMovimiento } from '@gastos/shared';
import {
  celdaFecha,
  celdaImporte,
  celdaPorcentaje,
  celdaTexto,
} from './escritor-celdas';

export interface FilaExportacionMovimiento {
  fechaMovimiento: string;
  tipoMovimiento: TipoMovimiento;
  dscMovimiento: string;
  dscCategoriaN1: string;
  dscCategoriaN2: string | null;
  dscCategoriaN3: string | null;
  importeConSigno: string;
  codMoneda: string;
}

const ANCHOS_MOVIMIENTOS = [
  { width: 12 },
  { width: 10 },
  { width: 34 },
  { width: 22 },
  { width: 22 },
  { width: 22 },
  { width: 14 },
  { width: 10 },
];

const ANCHOS_DESGLOSE = [
  { width: 24 },
  { width: 24 },
  { width: 24 },
  { width: 14 },
  { width: 14 },
];

const TIPO_MIME_EXCEL =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/**
 * Configura las cabeceras HTTP y devuelve el StreamableFile para una descarga Excel (D-50).
 */
export function construirRespuestaExcel(
  res: Response,
  buffer: Buffer,
  nombreArchivo: string,
): StreamableFile {
  res.setHeader('Content-Type', TIPO_MIME_EXCEL);
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${nombreArchivo}"`,
  );
  res.setHeader('Cache-Control', 'private, no-store');
  return new StreamableFile(buffer);
}

/**
 * Servicio de generación de ficheros Excel en memoria (D-49, D-50, RF-228 a RF-230).
 */
@Injectable()
export class ExportacionService {
  /**
   * Genera el fichero Excel de movimientos con hoja «Movimientos» y sus 8 columnas (`DESIGN.md` §11.4).
   */
  async generarExcelMovimientos(
    filas: FilaExportacionMovimiento[],
  ): Promise<Buffer> {
    const cabecera: CellObject[] = [
      celdaTexto('Fecha'),
      celdaTexto('Tipo'),
      celdaTexto('Descripción'),
      celdaTexto('Grupo'),
      celdaTexto('Categoría'),
      celdaTexto('Subcategoría'),
      celdaTexto('Importe'),
      celdaTexto('Moneda'),
    ];

    const datos: SheetData = [
      cabecera,
      ...filas.map((f) => [
        celdaFecha(f.fechaMovimiento),
        celdaTexto(f.tipoMovimiento === 'gasto' ? 'Gasto' : 'Ingreso'),
        celdaTexto(f.dscMovimiento),
        celdaTexto(f.dscCategoriaN1),
        f.dscCategoriaN2
          ? celdaTexto(f.dscCategoriaN2)
          : (null as unknown as CellObject),
        f.dscCategoriaN3
          ? celdaTexto(f.dscCategoriaN3)
          : (null as unknown as CellObject),
        celdaImporte(f.importeConSigno),
        celdaTexto(f.codMoneda),
      ]),
    ];

    return writeXlsxFile(datos, {
      sheet: 'Movimientos',
      columns: ANCHOS_MOVIMIENTOS,
    }).toBuffer();
  }

  /**
   * Genera el fichero Excel del desglose con hoja «Detalle» y sus 5 columnas (`DESIGN.md` §11.4, RF-229).
   * Una fila por cada punto con movimientos clasificados directamente, sin subtotales ni totales.
   */
  async generarExcelDesglose(desglose: DesglosePorCategoria): Promise<Buffer> {
    const cabecera: CellObject[] = [
      celdaTexto('Grupo'),
      celdaTexto('Categoría'),
      celdaTexto('Subcategoría'),
      celdaTexto('Importe'),
      celdaTexto('Porcentaje'),
    ];

    const filas: CellObject[][] = [];
    const vacia = null as unknown as CellObject;

    const agregarFila = (
      grupo: string,
      categoria: string | null,
      subcategoria: string | null,
      importe: string,
      porcentaje: string,
    ): void => {
      filas.push([
        celdaTexto(grupo),
        categoria ? celdaTexto(categoria) : vacia,
        subcategoria ? celdaTexto(subcategoria) : vacia,
        celdaImporte(importe),
        celdaPorcentaje(porcentaje),
      ]);
    };

    const recorrerCategoria = (grupoNombre: string, cat: LineaDesglose): void => {
      if (cat.hijos.length === 0) {
        agregarFila(grupoNombre, cat.dscCategoria, null, cat.importe, cat.porcentaje);
        return;
      }
      for (const sub of cat.hijos) {
        agregarFila(grupoNombre, cat.dscCategoria, sub.dscCategoria, sub.importe, sub.porcentaje);
      }
      if (cat.directo !== null) {
        agregarFila(grupoNombre, cat.dscCategoria, null, cat.directo.importe, cat.directo.porcentaje);
      }
    };

    for (const grupo of desglose.grupos) {
      if (grupo.hijos.length === 0) {
        agregarFila(grupo.dscCategoria, null, null, grupo.importe, grupo.porcentaje);
        continue;
      }
      for (const cat of grupo.hijos) {
        recorrerCategoria(grupo.dscCategoria, cat);
      }
      if (grupo.directo !== null) {
        agregarFila(grupo.dscCategoria, null, null, grupo.directo.importe, grupo.directo.porcentaje);
      }
    }

    const datos: SheetData = [cabecera, ...filas];

    return writeXlsxFile(datos, {
      sheet: 'Detalle',
      columns: ANCHOS_DESGLOSE,
    }).toBuffer();
  }
}
