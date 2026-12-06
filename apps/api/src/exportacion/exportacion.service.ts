import { Injectable, StreamableFile } from '@nestjs/common';
import type { Response } from 'express';
import writeXlsxFile, { type CellObject, type SheetData } from 'write-excel-file/node';
import type { TipoMovimiento } from '@gastos/shared';
import { celdaFecha, celdaImporte, celdaTexto } from './escritor-celdas';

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
}
