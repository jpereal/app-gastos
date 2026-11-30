import { describe, expect, it } from 'vitest';

import {
  asignarColoresGrupos,
  GrupoParaColor,
  obtenerTokenGrupo,
  resolverColorHexGrupo,
  VALORES_TOKENS_GRUPO,
} from './colores-grupo';

describe('colores-grupo (T291, RF-203, DESIGN.md §3.3)', () => {
  it('contiene los valores hexadecimales exactos de DESIGN.md §3.3 para todos los tokens', () => {
    expect(VALORES_TOKENS_GRUPO['grupo-1']).toBe('#008C9E');
    expect(VALORES_TOKENS_GRUPO['grupo-2']).toBe('#D9733F');
    expect(VALORES_TOKENS_GRUPO['grupo-3']).toBe('#70318A');
    expect(VALORES_TOKENS_GRUPO['grupo-4']).toBe('#AC8FF8');
    expect(VALORES_TOKENS_GRUPO['grupo-5']).toBe('#865901');
    expect(VALORES_TOKENS_GRUPO['grupo-6']).toBe('#6566C9');
    expect(VALORES_TOKENS_GRUPO['grupo-7']).toBe('#65B282');
    expect(VALORES_TOKENS_GRUPO['grupo-8']).toBe('#3EAFC7');
    expect(VALORES_TOKENS_GRUPO['grupo-9']).toBe('#668CCC');
    expect(VALORES_TOKENS_GRUPO['grupo-10']).toBe('#B3A90F');
    expect(VALORES_TOKENS_GRUPO['grupo-11']).toBe('#0E5CAF');
    expect(VALORES_TOKENS_GRUPO['grupo-12']).toBe('#87528A');
    expect(VALORES_TOKENS_GRUPO['grupo-13']).toBe('#0FA05C');
    expect(VALORES_TOKENS_GRUPO['grupo-14']).toBe('#C265B0');
    expect(VALORES_TOKENS_GRUPO['grupo-resto']).toBe('#9AA5A8');

    // Comprobar resolverColorHexGrupo
    expect(resolverColorHexGrupo('grupo-1')).toBe('#008C9E');
    expect(resolverColorHexGrupo('grupo-resto')).toBe('#9AA5A8');
  });

  describe('Grupos del sistema de gastos (fijos por orden del catálogo)', () => {
    it('asigna a cada grupo del sistema su token fijo', () => {
      const gruposVisibles: GrupoParaColor[] = [
        { codCategoria: 10000, dscCategoria: 'Hogar', propia: false },
        { codCategoria: 20000, dscCategoria: 'Alimentación', propia: false },
        { codCategoria: 60000, dscCategoria: 'Transporte', propia: false },
        { codCategoria: 80000, dscCategoria: 'Salud', propia: false },
        { codCategoria: 140000, dscCategoria: 'Otros gastos', propia: false },
      ];

      const resultado = asignarColoresGrupos(gruposVisibles, 'gasto');

      expect(resultado.get(10000)).toBe('grupo-1');
      expect(resultado.get(20000)).toBe('grupo-2');
      expect(resultado.get(60000)).toBe('grupo-6');
      expect(resultado.get(80000)).toBe('grupo-8');
      expect(resultado.get(140000)).toBe('grupo-14');
    });
  });

  describe('Grupos del sistema de ingresos (reutilizan los 9 primeros tokens)', () => {
    it('asigna a cada grupo de ingreso su token fijo entre los 9 primeros', () => {
      const gruposIngreso: GrupoParaColor[] = [
        { codCategoria: 500000, dscCategoria: 'Trabajo', propia: false },
        { codCategoria: 510000, dscCategoria: 'Actividad profesional', propia: false },
        { codCategoria: 520000, dscCategoria: 'Inversiones y ahorro', propia: false },
        { codCategoria: 570000, dscCategoria: 'Ventas', propia: false },
        { codCategoria: 580000, dscCategoria: 'Otros ingresos', propia: false },
      ];

      const resultado = asignarColoresGrupos(gruposIngreso, 'ingreso');

      expect(resultado.get(500000)).toBe('grupo-1');
      expect(resultado.get(510000)).toBe('grupo-2');
      expect(resultado.get(520000)).toBe('grupo-3');
      expect(resultado.get(570000)).toBe('grupo-8');
      expect(resultado.get(580000)).toBe('grupo-9');
    });
  });

  describe('Grupos propios y no repetición de colores (RF-203)', () => {
    it('asigna el primer token libre a un grupo propio sin repetir los ocupados', () => {
      // Hogar (1) y Ocio y cultura (3) están presentes. El grupo propio debe tomar grupo-2 (primer libre).
      const grupos: GrupoParaColor[] = [
        { codCategoria: 10000, dscCategoria: 'Hogar', propia: false },
        { codCategoria: 1000001, dscCategoria: 'Mi Proyecto', propia: true, orden: 1 },
        { codCategoria: 30000, dscCategoria: 'Ocio y cultura', propia: false },
      ];

      const resultado = asignarColoresGrupos(grupos, 'gasto');

      expect(resultado.get(10000)).toBe('grupo-1');
      expect(resultado.get(30000)).toBe('grupo-3');
      // Primer token libre de grupo-1 a grupo-14 es grupo-2
      expect(resultado.get(1000001)).toBe('grupo-2');
    });

    it('asigna colores distintos y consecutivos a varios grupos propios según el orden del catálogo', () => {
      // Hogar (1), Alimentación (2)
      // Propios con orden 1, 2, 3
      const grupos: GrupoParaColor[] = [
        { codCategoria: 10000, dscCategoria: 'Hogar', propia: false },
        { codCategoria: 20000, dscCategoria: 'Alimentación', propia: false },
        { codCategoria: 1000003, dscCategoria: 'Propio C', propia: true, orden: 3 },
        { codCategoria: 1000001, dscCategoria: 'Propio A', propia: true, orden: 1 },
        { codCategoria: 1000002, dscCategoria: 'Propio B', propia: true, orden: 2 },
      ];

      const resultado = asignarColoresGrupos(grupos, 'gasto');

      expect(resultado.get(10000)).toBe('grupo-1');
      expect(resultado.get(20000)).toBe('grupo-2');

      // Se asignan por orden del catálogo (Propio A orden 1, Propio B orden 2, Propio C orden 3):
      expect(resultado.get(1000001)).toBe('grupo-3');
      expect(resultado.get(1000002)).toBe('grupo-4');
      expect(resultado.get(1000003)).toBe('grupo-5');

      // Verificación estricta: NINGÚN color repetido en el mismo gráfico
      const tokensAsignados = Array.from(resultado.values());
      const tokensUnicos = new Set(tokensAsignados);
      expect(tokensUnicos.size).toBe(grupos.length);
    });

    it('no repite colores en un gráfico circular de 6 grupos propios sin grupos del sistema', () => {
      const grupos: GrupoParaColor[] = [
        { codCategoria: 100001, dscCategoria: 'G1', propia: true, orden: 1 },
        { codCategoria: 100002, dscCategoria: 'G2', propia: true, orden: 2 },
        { codCategoria: 100003, dscCategoria: 'G3', propia: true, orden: 3 },
        { codCategoria: 100004, dscCategoria: 'G4', propia: true, orden: 4 },
        { codCategoria: 100005, dscCategoria: 'G5', propia: true, orden: 5 },
        { codCategoria: 100006, dscCategoria: 'G6', propia: true, orden: 6 },
      ];

      const resultado = asignarColoresGrupos(grupos, 'gasto');

      const tokens = grupos.map((g) => resultado.get(g.codCategoria)!);
      expect(new Set(tokens).size).toBe(6);
      expect(tokens).toEqual([
        'grupo-1',
        'grupo-2',
        'grupo-3',
        'grupo-4',
        'grupo-5',
        'grupo-6',
      ]);
    });

    it('funciona también para grupos propios de ingresos', () => {
      const grupos: GrupoParaColor[] = [
        { codCategoria: 500000, dscCategoria: 'Trabajo', propia: false },
        { codCategoria: 2000001, dscCategoria: 'Mi negocio propio', propia: true, orden: 1 },
      ];

      const resultado = asignarColoresGrupos(grupos, 'ingreso');
      expect(resultado.get(500000)).toBe('grupo-1');
      // Primer libre es grupo-2
      expect(resultado.get(2000001)).toBe('grupo-2');
    });

    it('obtenerTokenGrupo resuelve correctamente un grupo individual en su contexto', () => {
      const grupoA: GrupoParaColor = { codCategoria: 10000, dscCategoria: 'Hogar', propia: false };
      const grupoB: GrupoParaColor = { codCategoria: 999, dscCategoria: 'Propio', propia: true };
      const todos = [grupoA, grupoB];

      expect(obtenerTokenGrupo(grupoA, todos, 'gasto')).toBe('grupo-1');
      expect(obtenerTokenGrupo(grupoB, todos, 'gasto')).toBe('grupo-2');
    });
  });
});
