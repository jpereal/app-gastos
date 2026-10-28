import { describe, expect, it } from 'vitest';

import { obtenerFechaHoy } from './fechas';

describe('fechas (EM-033)', () => {
  it('obtiene la fecha local en formato ISO YYYY-MM-DD sin depender de la zona horaria', () => {
    expect(obtenerFechaHoy(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(obtenerFechaHoy(new Date(2026, 11, 31, 0, 0))).toBe('2026-12-31');
  });
});
