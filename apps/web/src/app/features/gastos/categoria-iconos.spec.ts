import { describe, expect, it } from 'vitest';

import {
  ICONO_POR_DEFECTO,
  ICONOS_CATEGORIA,
  obtenerIconoCategoria,
} from './categoria-iconos';

describe('categoria-iconos (RF-051, DESIGN.md §10)', () => {
  it('contiene el mapeo para los 11 códigos de nivel 1', () => {
    const codigosEsperados = [
      10000, 20000, 30000, 40000, 50000, 60000, 70000, 80000, 90000, 100000,
      110000,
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
    expect(ICONOS_CATEGORIA[10000].nombre).toBe('Casa');
    expect(ICONOS_CATEGORIA[20000].nombre).toBe('Cesta de la compra');
    expect(ICONOS_CATEGORIA[30000].nombre).toBe('Autobús');
    expect(ICONOS_CATEGORIA[40000].nombre).toBe('Tijeras');
    expect(ICONOS_CATEGORIA[50000].nombre).toBe('Corazón con pulso');
    expect(ICONOS_CATEGORIA[60000].nombre).toBe('Entrada');
    expect(ICONOS_CATEGORIA[70000].nombre).toBe('Avión');
    expect(ICONOS_CATEGORIA[80000].nombre).toBe('Paquete');
    expect(ICONOS_CATEGORIA[90000].nombre).toBe('Birrete');
    expect(ICONOS_CATEGORIA[100000].nombre).toBe('Edificio con columnas');
    expect(ICONOS_CATEGORIA[110000].nombre).toBe('Círculo discontinuo');
    expect(ICONO_POR_DEFECTO.nombre).toBe('Recibo');
  });
});
