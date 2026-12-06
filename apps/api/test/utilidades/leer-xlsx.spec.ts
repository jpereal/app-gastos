import { describe, it, expect } from 'vitest';
import writeExcelFile, { type CellObject, type SheetData } from 'write-excel-file/node';
import { leerXlsx } from './leer-xlsx';
import { celdaImporte, celdaTexto } from '../../src/exportacion/escritor-celdas';

describe('leer-xlsx (M-01)', () => {
  it('reconoce celdas vacías autocerradas y omitidas colocándolas por su columna r', async () => {
    const datos: SheetData = [
      [
        celdaTexto('Grupo'),
        celdaTexto('Categoría'),
        celdaTexto('Subcategoría'),
        celdaTexto('Importe'),
      ],
      [
        celdaTexto('Hogar'),
        { type: String, value: undefined, backgroundColor: '#eeeeee' }, // celda vacía con estilo -> <c ... />
        null as unknown as CellObject, // celda omitida en el XML
        celdaImporte('42.50'),
      ],
    ];

    const buffer = await writeExcelFile(datos, { sheet: 'Prueba' }).toBuffer();

    const hoja = leerXlsx(buffer);
    expect(hoja.nombreHoja).toBe('Prueba');
    expect(hoja.filas).toHaveLength(2);

    const filaDatos = hoja.filas[1];
    expect(filaDatos).toHaveLength(4);
    expect(filaDatos[0].ref).toBe('A2');
    expect(filaDatos[0].valor).toBe('Hogar');
    expect(filaDatos[1].ref).toBe('B2');
    expect(filaDatos[1].valor).toBe('');
    expect(filaDatos[2].ref).toBe('C2');
    expect(filaDatos[2].valor).toBe('');
    expect(filaDatos[3].ref).toBe('D2');
    expect(filaDatos[3].valor).toBe('42.5');
  });
});
