import { describe, expect, it } from 'vitest';

import {
  ICONO_POR_DEFECTO,
  ICONOS_CATEGORIA,
  obtenerIconoCategoria,
} from './iconos';

describe('categoria-iconos (RF-051, RN-018, DESIGN.md §10)', () => {
  it('contiene el mapeo para los 11 códigos de nivel 1 indexados por codIcono', () => {
    const codigosEsperados = [
      1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 14,
    ];

    for (const cod of codigosEsperados) {
      expect(ICONOS_CATEGORIA[cod]).toBeDefined();
      expect(ICONOS_CATEGORIA[cod].paths).toContain('<');
      expect(ICONOS_CATEGORIA[cod].nombre).toBeTruthy();
    }
  });

  it('devuelve el icono por defecto cuando el código no existe o es nulo (RF-051)', () => {
    expect(obtenerIconoCategoria(null)).toBe(ICONO_POR_DEFECTO);
    expect(obtenerIconoCategoria(undefined)).toBe(ICONO_POR_DEFECTO);
    expect(obtenerIconoCategoria(999999)).toBe(ICONO_POR_DEFECTO);
    expect(ICONO_POR_DEFECTO.nombre).toBe('Recibo');
  });

  it('no utiliza emojis como iconos', () => {
    const todosLosIconos = [
      ICONO_POR_DEFECTO,
      ...Object.values(ICONOS_CATEGORIA),
    ];

    for (const icono of todosLosIconos) {
      // Comprueba que paths contiene elementos SVG y no emojis
      expect(icono.paths).toMatch(/<(path|circle|line|polyline)/);
    }
  });

  it('describe el glifo visual de cada icono segun DESIGN.md §10', () => {
    expect(ICONOS_CATEGORIA[1].nombre).toBe('Casa');
    expect(ICONOS_CATEGORIA[2].nombre).toBe('Cesta de la compra');
    expect(ICONOS_CATEGORIA[3].nombre).toBe('Entrada');
    expect(ICONOS_CATEGORIA[4].nombre).toBe('Paquete');
    expect(ICONOS_CATEGORIA[5].nombre).toBe('Edificio con columnas');
    expect(ICONOS_CATEGORIA[6].nombre).toBe('Autobús');
    expect(ICONOS_CATEGORIA[7].nombre).toBe('Tijeras');
    expect(ICONOS_CATEGORIA[8].nombre).toBe('Corazón con pulso');
    expect(ICONOS_CATEGORIA[9].nombre).toBe('Birrete');
    expect(ICONOS_CATEGORIA[11].nombre).toBe('Avión');
    expect(ICONOS_CATEGORIA[14].nombre).toBe('Círculo discontinuo');
    expect(ICONO_POR_DEFECTO.nombre).toBe('Recibo');
  });
});
