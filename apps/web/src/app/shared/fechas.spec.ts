import { describe, expect, it } from 'vitest';

import { obtenerAnio, obtenerFechaHoy, obtenerNombreMes } from './fechas';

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
});
