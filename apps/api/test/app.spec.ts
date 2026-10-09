import { describe, it, expect } from 'vitest';
import { VERSION_COMPARTIDA } from '@gastos/shared';
import type { Importe } from '@gastos/shared';

describe('API (prueba trivial)', () => {
  it('debe cargar la versión del paquete compartido', () => {
    expect(VERSION_COMPARTIDA).toBeDefined();
    expect(typeof VERSION_COMPARTIDA).toBe('string');
  });

  it('debe importar y utilizar el tipo Importe del contrato', () => {
    const valor: Importe = '12.34';
    expect(valor).toBe('12.34');
  });
});
