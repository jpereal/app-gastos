import { describe, expect, it } from 'vitest';

import {
  asignarColoresGrupos,
  GrupoParaColor,
  obtenerTokenGrupo,
  TOKENS_GRUPO,
} from './colores-grupo';

describe('colores-grupo (T291, RF-203, DESIGN.md §3.3)', () => {
  it('define los 14 tokens de grupo y devuelve exclusivamente nombres de tokens, sin valores en TypeScript (H-01, D-44)', () => {
    expect(TOKENS_GRUPO).toHaveLength(14);
    expect(TOKENS_GRUPO).toEqual([
      'grupo-1',
      'grupo-2',
      'grupo-3',
      'grupo-4',
      'grupo-5',
      'grupo-6',
      'grupo-7',
      'grupo-8',
      'grupo-9',
      'grupo-10',
      'grupo-11',
      'grupo-12',
      'grupo-13',
      'grupo-14',
    ]);

    // Comprobar que asignarColoresGrupos devuelve siempre tokens CSS válidos y nunca valores hex (H-01)
    const grupos: GrupoParaColor[] = [
      { codCategoria: 10000, dscCategoria: 'Hogar', propia: false, orden: 1 },
    ];
    const mapa = asignarColoresGrupos(grupos, 'gasto');
    const token = mapa.get(10000);
    expect(token).toBe('grupo-1');
    expect(token).not.toMatch(/^#/);
  });

  describe('Grupos del sistema de gastos (fijos por orden del catálogo)', () => {
    it('asigna a cada grupo del sistema su token fijo', () => {
      const gruposVisibles: GrupoParaColor[] = [
        { codCategoria: 10000, dscCategoria: 'Hogar', propia: false, orden: 1 },
        { codCategoria: 20000, dscCategoria: 'Alimentación', propia: false, orden: 2 },
        { codCategoria: 60000, dscCategoria: 'Transporte', propia: false, orden: 6 },
        { codCategoria: 80000, dscCategoria: 'Salud', propia: false, orden: 8 },
        { codCategoria: 140000, dscCategoria: 'Otros gastos', propia: false, orden: 14 },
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
        { codCategoria: 500000, dscCategoria: 'Trabajo', propia: false, orden: 1 },
        { codCategoria: 510000, dscCategoria: 'Actividad profesional', propia: false, orden: 2 },
        { codCategoria: 520000, dscCategoria: 'Inversiones y ahorro', propia: false, orden: 3 },
        { codCategoria: 570000, dscCategoria: 'Ventas', propia: false, orden: 8 },
        { codCategoria: 580000, dscCategoria: 'Otros ingresos', propia: false, orden: 9 },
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
        { codCategoria: 10000, dscCategoria: 'Hogar', propia: false, orden: 1 },
        { codCategoria: 1000001, dscCategoria: 'Mi Proyecto', propia: true, orden: 1000 },
        { codCategoria: 30000, dscCategoria: 'Ocio y cultura', propia: false, orden: 3 },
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
        { codCategoria: 10000, dscCategoria: 'Hogar', propia: false, orden: 1 },
        { codCategoria: 20000, dscCategoria: 'Alimentación', propia: false, orden: 2 },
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

    it('en empate de orden (1000) desempata los grupos propios por nombre y no por código (DP-106, DP-111, M-20)', () => {
      const grupos: GrupoParaColor[] = [
        { codCategoria: 10000, dscCategoria: 'Hogar', propia: false, orden: 1 },
        { codCategoria: 1000001, dscCategoria: 'Zafiro', propia: true, orden: 1000 },
        { codCategoria: 1000002, dscCategoria: 'Árbol', propia: true, orden: 1000 },
        { codCategoria: 1000003, dscCategoria: 'Banca', propia: true, orden: 1000 },
      ];

      const resultado = asignarColoresGrupos(grupos, 'gasto');

      expect(resultado.get(10000)).toBe('grupo-1');
      expect(resultado.get(1000002)).toBe('grupo-2'); // Árbol
      expect(resultado.get(1000003)).toBe('grupo-3'); // Banca
      expect(resultado.get(1000001)).toBe('grupo-4'); // Zafiro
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
        { codCategoria: 500000, dscCategoria: 'Trabajo', propia: false, orden: 1 },
        { codCategoria: 2000001, dscCategoria: 'Mi negocio propio', propia: true, orden: 1000 },
      ];

      const resultado = asignarColoresGrupos(grupos, 'ingreso');
      expect(resultado.get(500000)).toBe('grupo-1');
      // Primer libre es grupo-2
      expect(resultado.get(2000001)).toBe('grupo-2');
    });

    it('obtenerTokenGrupo resuelve correctamente un grupo individual en su contexto', () => {
      const grupoA: GrupoParaColor = {
        codCategoria: 10000,
        dscCategoria: 'Hogar',
        propia: false,
        orden: 1,
      };
      const grupoB: GrupoParaColor = {
        codCategoria: 999,
        dscCategoria: 'Propio',
        propia: true,
        orden: 1000,
      };
      const todos = [grupoA, grupoB];

      expect(obtenerTokenGrupo(grupoA, todos, 'gasto')).toBe('grupo-1');
      expect(obtenerTokenGrupo(grupoB, todos, 'gasto')).toBe('grupo-2');
    });

    it('un grupo propio no toma color fijo por nombre aunque comparta nombre con uno del sistema (M-20)', () => {
      const grupos = [
        { codCategoria: 10000, dscCategoria: 'Hogar', propia: false, orden: 1 },
        { codCategoria: 999001, dscCategoria: 'Hogar', propia: true, orden: 1 },
      ];
      const resultado = asignarColoresGrupos(grupos, 'gasto');
      expect(resultado.get(10000)).toBe('grupo-1');
      expect(resultado.get(999001)).toBe('grupo-2');
    });
  });
});
