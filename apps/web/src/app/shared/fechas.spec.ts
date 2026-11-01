import { describe, expect, it } from 'vitest';

import { formatearCabeceraDia, obtenerAnio, obtenerFechaHoy, obtenerNombreMes } from './fechas';

describe('fechas (EM-033, DESIGN.md §12.5)', () => {
  it('obtiene la fecha local en formato ISO YYYY-MM-DD sin depender de la zona horaria', () => {
    expect(obtenerFechaHoy(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(obtenerFechaHoy(new Date(2026, 11, 31, 0, 0))).toBe('2026-12-31');
  });

  it('obtiene el nombre del mes capitalizado en castellano a partir de fecha ISO', () => {
    expect(obtenerNombreMes('2026-10-24')).toBe('Octubre');
    expect(obtenerNombreMes('2026-01-15')).toBe('Enero');
    expect(obtenerNombreMes('2026-12-01')).toBe('Diciembre');
  });

  it('obtiene el año como cadena a partir de fecha ISO', () => {
    expect(obtenerAnio('2026-10-24')).toBe('2026');
    expect(obtenerAnio('2027-03-01')).toBe('2027');
  });

  describe('formatearCabeceraDia (T150, RF-068, D-28)', () => {
    it('formatea 2026-10-24 como "24 oct 2026" (criterio T150)', () => {
      expect(formatearCabeceraDia('2026-10-24')).toBe('24 oct 2026');
    });

    it('formatea días de un solo dígito sin cero inicial', () => {
      expect(formatearCabeceraDia('2026-05-03')).toBe('3 may 2026');
      expect(formatearCabeceraDia('2026-01-01')).toBe('1 ene 2026');
    });

    it('utiliza la tabla propia de meses abreviados según D-28 para todos los meses', () => {
      const mesesEsperados = [
        ['2026-01-15', '15 ene 2026'],
        ['2026-02-15', '15 feb 2026'],
        ['2026-03-15', '15 mar 2026'],
        ['2026-04-15', '15 abr 2026'],
        ['2026-05-15', '15 may 2026'],
        ['2026-06-15', '15 jun 2026'],
        ['2026-07-15', '15 jul 2026'],
        ['2026-08-15', '15 ago 2026'],
        ['2026-09-15', '15 sep 2026'],
        ['2026-10-15', '15 oct 2026'],
        ['2026-11-15', '15 nov 2026'],
        ['2026-12-15', '15 dic 2026'],
      ];

      for (const [entrada, salidaEsperada] of mesesEsperados) {
        expect(formatearCabeceraDia(entrada)).toBe(salidaEsperada);
      }
    });

    it('opera sobre la cadena sin desfase horario ni instanciación de Date', () => {
      // Incluso en extremos de mes y año se preserva exactamente la fecha
      expect(formatearCabeceraDia('2026-12-31')).toBe('31 dic 2026');
      expect(formatearCabeceraDia('2027-01-01')).toBe('1 ene 2027');
    });
  });
});
