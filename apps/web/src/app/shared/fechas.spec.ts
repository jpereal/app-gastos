import { describe, expect, it } from 'vitest';

import {
  fechaLocalAIso,
  formatearCabeceraDia,
  isoAFechaLocal,
  obtenerAnio,
  obtenerFechaHoy,
  obtenerNombreMes,
} from './fechas';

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

  it('falla sin inventar año ni mes por defecto cuando la fecha es inválida (M-22)', () => {
    expect(() => obtenerAnio('')).toThrow();
    expect(() => obtenerAnio('invalida')).toThrow();
    expect(() => obtenerNombreMes('')).toThrow();
    expect(() => obtenerNombreMes('2026-13-01')).toThrow();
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

  describe('isoAFechaLocal y fechaLocalAIso (T239, D-40)', () => {
    it('convierte entre ISO y Date local sin desfase UTC en límites de mes', () => {
      // Fin de febrero en año no bisiesto (2026)
      const feb28 = isoAFechaLocal('2026-02-28');
      expect(feb28).not.toBeNull();
      expect(feb28!.getFullYear()).toBe(2026);
      expect(feb28!.getMonth()).toBe(1);
      expect(feb28!.getDate()).toBe(28);
      expect(fechaLocalAIso(feb28)).toBe('2026-02-28');

      // Fin de febrero en año bisiesto (2024)
      const feb29 = isoAFechaLocal('2024-02-29');
      expect(feb29).not.toBeNull();
      expect(feb29!.getFullYear()).toBe(2024);
      expect(feb29!.getMonth()).toBe(1);
      expect(feb29!.getDate()).toBe(29);
      expect(fechaLocalAIso(feb29)).toBe('2024-02-29');

      // Mes de 30 días (abril)
      const abr30 = isoAFechaLocal('2026-04-30');
      expect(abr30).not.toBeNull();
      expect(abr30!.getDate()).toBe(30);
      expect(fechaLocalAIso(abr30)).toBe('2026-04-30');

      // Mes de 31 días (enero, marzo, mayo, julio, agosto, octubre)
      const oct31 = isoAFechaLocal('2026-10-31');
      expect(oct31).not.toBeNull();
      expect(oct31!.getDate()).toBe(31);
      expect(fechaLocalAIso(oct31)).toBe('2026-10-31');
    });

    it('convierte entre ISO y Date local en límites de año (31 dic <-> 1 ene)', () => {
      const nochevieja = isoAFechaLocal('2026-12-31');
      expect(nochevieja).not.toBeNull();
      expect(nochevieja!.getFullYear()).toBe(2026);
      expect(nochevieja!.getMonth()).toBe(11);
      expect(nochevieja!.getDate()).toBe(31);
      expect(fechaLocalAIso(nochevieja)).toBe('2026-12-31');

      const anioNuevo = isoAFechaLocal('2027-01-01');
      expect(anioNuevo).not.toBeNull();
      expect(anioNuevo!.getFullYear()).toBe(2027);
      expect(anioNuevo!.getMonth()).toBe(0);
      expect(anioNuevo!.getDate()).toBe(1);
      expect(fechaLocalAIso(anioNuevo)).toBe('2027-01-01');
    });

    it('devuelve null o cadena vacía con entradas inválidas o nulas', () => {
      expect(isoAFechaLocal(null)).toBeNull();
      expect(isoAFechaLocal('')).toBeNull();
      expect(isoAFechaLocal('invalida')).toBeNull();
      expect(isoAFechaLocal('2026-02-30')).toBeNull(); // día no existente en febrero
      expect(fechaLocalAIso(null)).toBe('');
      expect(fechaLocalAIso(new Date(NaN))).toBe('');
    });
  });
});
