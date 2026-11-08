import { describe, expect, it } from 'vitest';
import { DENOMINACIONES_NIVELES, nombreNivel } from './niveles';

describe('niveles (RN-023, RF-182, D-36)', () => {
  it('define Grupo para el nivel 1', () => {
    expect(DENOMINACIONES_NIVELES[1].nombre).toBe('Grupo');
    expect(DENOMINACIONES_NIVELES[1].plural).toBe('Grupos');
    expect(nombreNivel(1)).toBe('Grupo');
  });

  it('define Categoría para el nivel 2', () => {
    expect(DENOMINACIONES_NIVELES[2].nombre).toBe('Categoría');
    expect(DENOMINACIONES_NIVELES[2].plural).toBe('Categorías');
    expect(nombreNivel(2)).toBe('Categoría');
  });

  it('define Subcategoría para el nivel 3', () => {
    expect(DENOMINACIONES_NIVELES[3].nombre).toBe('Subcategoría');
    expect(DENOMINACIONES_NIVELES[3].plural).toBe('Subcategorías');
    expect(nombreNivel(3)).toBe('Subcategoría');
  });
});
