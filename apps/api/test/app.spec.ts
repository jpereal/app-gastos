import { describe, it, expect } from 'vitest';
import { VERSION_COMPARTIDA } from '@gastos/shared';

describe('API (prueba trivial)', () => {
  it('debe cargar la versión del paquete compartido', () => {
    expect(VERSION_COMPARTIDA).toBeDefined();
    expect(typeof VERSION_COMPARTIDA).toBe('string');
  });
});
