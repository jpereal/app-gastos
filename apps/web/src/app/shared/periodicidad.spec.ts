import {
  formatearAyudaPeriodicidad,
  formatearPeriodicidadLista,
} from './periodicidad';

describe('periodicidad (T299, T300, DESIGN.md §11.3)', () => {
  it('formatea periodicidad mensual y semanal en la lista', () => {
    expect(formatearPeriodicidadLista('mensual', '2026-01-05')).toBe(
      'Cada mes, el día 5',
    );
    expect(formatearPeriodicidadLista('mensual', '2026-01-31')).toBe(
      'Cada mes, el día 31',
    );
    expect(formatearPeriodicidadLista('semanal', '2026-12-02')).toBe(
      'Cada semana, los miércoles',
    );
    expect(formatearPeriodicidadLista('semanal', '2026-12-06')).toBe(
      'Cada semana, los domingos',
    );
  });

  it('formatea el texto de ayuda incluyendo días 29 a 31 y días de la semana en plural', () => {
    expect(formatearAyudaPeriodicidad('mensual', '2026-01-15')).toBe(
      'Se repetirá cada mes, el día 15.',
    );
    expect(formatearAyudaPeriodicidad('mensual', '2026-01-29')).toBe(
      'Se repetirá cada mes, el día 29 o el último del mes si no lo tiene.',
    );
    expect(formatearAyudaPeriodicidad('mensual', '2026-01-31')).toBe(
      'Se repetirá cada mes, el día 31 o el último del mes si no lo tiene.',
    );
    expect(formatearAyudaPeriodicidad('semanal', '2026-11-30')).toBe(
      'Se repetirá cada semana, los lunes.',
    );
    expect(formatearAyudaPeriodicidad('semanal', '2026-12-05')).toBe(
      'Se repetirá cada semana, los sábados.',
    );
  });
});
