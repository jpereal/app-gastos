import { describe, expect, it } from 'vitest';
import writeXlsxFile from 'write-excel-file/node';
import {
  celdaFecha,
  celdaImporte,
  celdaTexto,
  fechaASerieExcel,
} from './escritor-celdas';
import { leerXlsx } from '../../test/utilidades/leer-xlsx';

describe('escritor-celdas (T313)', () => {
  describe('fechaASerieExcel sin Date', () => {
    it.each([
      ['1900-03-01', 61],
      ['1970-01-01', 25569],
      ['2000-01-01', 36526],
      ['2000-02-29', 36585],
      ['2000-03-01', 36586],
      ['2023-02-28', 44985],
      ['2023-03-01', 44986],
      ['2024-02-29', 45351],
      ['2024-03-01', 45352],
      ['2025-01-31', 45688],
      ['2025-02-01', 45689],
      ['2025-12-31', 46022],
      ['2026-01-01', 46023],
      ['2026-12-06', 46362],
    ])('convierte %s al número de serie %i', (fecha, esperado) => {
      expect(fechaASerieExcel(fecha)).toBe(esperado);
    });

    it('rechaza fechas fuera de calendario como 2025-02-29', () => {
      expect(() => fechaASerieExcel('2025-02-29')).toThrow();
      expect(() => fechaASerieExcel('2026-13-01')).toThrow();
      expect(() => fechaASerieExcel('2026-04-31')).toThrow();
    });

    it('rechaza fechas anteriores a 1900-03-01', () => {
      expect(() => fechaASerieExcel('1900-02-28')).toThrow();
      expect(() => fechaASerieExcel('1900-01-01')).toThrow();
      expect(() => fechaASerieExcel('1899-12-31')).toThrow();
    });
  });

  describe('formatos y tipos de celda', () => {
    it('asigna type Number y formato #,##0.00 en celdaImporte', () => {
      expect(celdaImporte('1234.50')).toEqual({
        type: Number,
        value: 1234.5,
        format: '#,##0.00',
      });
    });

    it('asigna type Number y formato dd/mm/yyyy en celdaFecha', () => {
      expect(celdaFecha('2024-02-29')).toEqual({
        type: Number,
        value: 45351,
        format: 'dd/mm/yyyy',
      });
    });

    it('asigna type String sin fórmula en celdaTexto', () => {
      expect(celdaTexto('=SUMA(A1:A10)')).toEqual({
        type: String,
        value: '=SUMA(A1:A10)',
      });
    });
  });

  describe('escritura y lectura real de .xlsx con leer-xlsx', () => {
    it('conserva exactamente un importe de 15 cifras significativas y uno negativo', async () => {
      const importe15Cifras = '1234567890123.45';
      const importeNegativo = '-9876543210987.65';

      const buffer = await writeXlsxFile(
        [
          [
            celdaImporte(importe15Cifras),
            celdaImporte(importeNegativo),
            celdaFecha('2024-02-29'),
          ],
        ],
        { sheet: 'Prueba' },
      ).toBuffer();

      const hoja = leerXlsx(buffer);
      expect(hoja.nombreHoja).toBe('Prueba');
      expect(hoja.filas).toHaveLength(1);
      expect(hoja.filas[0][0].valor).toBe(importe15Cifras);
      expect(hoja.filas[0][0].esTexto).toBe(false);
      expect(hoja.filas[0][1].valor).toBe(importeNegativo);
      expect(hoja.filas[0][1].esTexto).toBe(false);
      expect(hoja.filas[0][2].valor).toBe('45351');
      expect(hoja.filas[0][2].esTexto).toBe(false);
    });

    it('escribe un texto que empieza por = como texto y nunca como fórmula', async () => {
      const textoConIgual = '=SUMA(A1:A10)';

      const buffer = await writeXlsxFile(
        [[celdaTexto(textoConIgual), celdaTexto('Normal & <seguro>')]],
        { sheet: 'Textos' },
      ).toBuffer();

      const hoja = leerXlsx(buffer);
      expect(hoja.filas).toHaveLength(1);
      expect(hoja.filas[0][0].esTexto).toBe(true);
      expect(hoja.filas[0][0].tieneFormula).toBe(false);
      expect(hoja.filas[0][0].valor).toBe(textoConIgual);
      expect(hoja.filas[0][1].esTexto).toBe(true);
      expect(hoja.filas[0][1].valor).toBe('Normal & <seguro>');
    });
  });
});
