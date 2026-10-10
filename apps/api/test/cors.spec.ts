import { describe, it, expect } from 'vitest';
import { configurarCors } from '../src/config/cors';

describe('Configuración de CORS (T041, D-10)', () => {
  it('configura el origen exacto y credentials: true', () => {
    const cors = configurarCors('http://localhost:4200');

    expect(cors.origin).toBe('http://localhost:4200');
    expect(cors.credentials).toBe(true);
  });

  it('rechaza el comodín (*) lanzando un error explicativo', () => {
    expect(() => configurarCors('*')).toThrow(
      'CORS_ORIGIN no puede contener comodín (*) cuando se utilizan credenciales (D-10)',
    );
  });

  it('rechaza un origen vacío', () => {
    expect(() => configurarCors('')).toThrow();
  });
});
