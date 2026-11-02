import { describe, expect, it } from 'vitest';
import { CODIGOS_ICONO } from '@gastos/shared';

import {
  ICONO_POR_DEFECTO,
  ICONOS,
  ICONOS_CATEGORIA,
  ICONOS_DEL_SISTEMA,
  ICONOS_GENERICOS,
  obtenerIcono,
  obtenerIconoCategoria,
} from './iconos';

describe('iconos (T136, RF-051, RN-018, DESIGN.md §10, plan.md §10.8)', () => {
  it('las claves de la constante ICONOS coinciden exactamente con CODIGOS_ICONO de icono.ts (34 iconos)', () => {
    const clavesNumericas = Object.keys(ICONOS)
      .map(Number)
      .sort((a, b) => a - b);

    expect(clavesNumericas).toHaveLength(34);
    expect(clavesNumericas).toEqual([...CODIGOS_ICONO]);
  });

  it('cada uno de los 34 iconos contiene SVG de contorno válido y nombre descriptivo', () => {
    for (const cod of CODIGOS_ICONO) {
      const icono = ICONOS[cod];
      expect(icono).toBeDefined();
      expect(icono.nombre).toBeTruthy();
      expect(icono.paths).toMatch(/<(path|circle|line|polyline|polygon|rect)/);
    }
  });

  it('la anilla del llavero (código 24) tiene trazo de 1.1 px como excepción al trazo uniforme (DESIGN.md §10)', () => {
    const iconoLlavero = ICONOS[24];
    expect(iconoLlavero).toBeDefined();
    expect(iconoLlavero.paths).toContain('stroke-width="1.1"');
  });

  it('la etiqueta de Ventas (código 28) no contiene ningún símbolo de moneda (€, $, etc.) (DESIGN.md §10)', () => {
    const iconoVentas = ICONOS[28];
    expect(iconoVentas).toBeDefined();
    expect(iconoVentas.paths).not.toMatch(/[€$£¥]/);
    expect(iconoVentas.nombre).not.toMatch(/[€$£¥]/);
  });

  it('devuelve el icono por defecto cuando el código no existe, es nulo o indefinido (RF-051)', () => {
    expect(obtenerIcono(null)).toBe(ICONO_POR_DEFECTO);
    expect(obtenerIcono(undefined)).toBe(ICONO_POR_DEFECTO);
    expect(obtenerIcono(999999)).toBe(ICONO_POR_DEFECTO);
    expect(ICONO_POR_DEFECTO.nombre).toBe('Recibo');
  });

  it('los alias de retrocompatibilidad funcionan idénticamente', () => {
    expect(ICONOS_CATEGORIA).toBe(ICONOS);
    expect(obtenerIconoCategoria).toBe(obtenerIcono);
  });

  it('ICONOS_DEL_SISTEMA contiene exactamente los 22 iconos del sistema y ICONOS_GENERICOS los 12 genéricos (DESIGN.md §10, §12.11)', () => {
    expect(ICONOS_DEL_SISTEMA).toHaveLength(22);
    expect(ICONOS_GENERICOS).toHaveLength(12);
    expect(ICONOS_DEL_SISTEMA.length + ICONOS_GENERICOS.length).toBe(34);
    // Cada elemento tiene codIcono, nombre y paths
    for (const item of [...ICONOS_DEL_SISTEMA, ...ICONOS_GENERICOS]) {
      expect(item.codIcono).toBeGreaterThan(0);
      expect(item.nombre).toBeTruthy();
      expect(item.paths).toContain('<');
    }
  });

  it('no utiliza emojis como iconos', () => {
    const todosLosIconos = [
      ICONO_POR_DEFECTO,
      ...Object.values(ICONOS),
    ];

    for (const icono of todosLosIconos) {
      expect(icono.paths).toMatch(/<(path|circle|line|polyline|polygon|rect)/);
      expect(icono.paths).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
    }
  });
});
