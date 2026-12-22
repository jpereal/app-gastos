import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  PERFILES_DEMOSTRACION,
  type PerfilDemostracion,
} from '../prisma/demostracion/perfiles';
import {
  formatearCentimos,
  generarMovimientosDemostracion,
} from '../prisma/demostracion/generador';

interface NodoCatalogo {
  cod_categoria: number;
  nivel: number;
  children?: NodoCatalogo[];
}

function recogerCodigosCatalogo(ruta: string): Map<number, number> {
  const contenido = JSON.parse(fs.readFileSync(ruta, 'utf8')) as {
    categories: NodoCatalogo[];
  };
  const mapa = new Map<number, number>();

  const recorrer = (nodos: NodoCatalogo[]) => {
    for (const nodo of nodos) {
      mapa.set(nodo.cod_categoria, nodo.nivel);
      if (nodo.children) {
        recorrer(nodo.children);
      }
    }
  };

  recorrer(contenido.categories);
  return mapa;
}

describe('Generador de demostración (T407)', () => {
  const perfiles: PerfilDemostracion[] = [
    'estudiante',
    'asalariada',
    'familia',
    'autonomo',
  ];

  const raizRepo = path.resolve(__dirname, '../../..');
  const catalogoGastos = recogerCodigosCatalogo(
    path.join(raizRepo, 'specs/002-gastos-v2/categorias_gastos.json'),
  );
  const catalogoIngresos = recogerCodigosCatalogo(
    path.join(raizRepo, 'specs/002-gastos-v2/categorias_ingresos.json'),
  );

  it('genera exactamente los mismos datos con la misma fecha', () => {
    for (const perfil of perfiles) {
      const primera = generarMovimientosDemostracion(perfil, '2026-06-15');
      const segunda = generarMovimientosDemostracion(perfil, '2026-06-15');
      expect(primera).toEqual(segunda);
      expect(primera.length).toBeGreaterThan(0);
    }
  });

  it('tiene movimientos en todos los meses desde enero de 2026 hasta la fecha dada', () => {
    const mesesEsperados = [
      '2026-01',
      '2026-02',
      '2026-03',
      '2026-04',
      '2026-05',
      '2026-06',
    ];

    for (const perfil of perfiles) {
      const movimientos = generarMovimientosDemostracion(perfil, '2026-06-01');
      const mesesPresentes = new Set(
        movimientos.map((m) => m.fechaMovimiento.slice(0, 7)),
      );
      for (const mes of mesesEsperados) {
        expect(mesesPresentes.has(mes)).toBe(true);
      }
      expect(movimientos.some((m) => m.tipoMovimiento === 'gasto')).toBe(true);
      expect(movimientos.some((m) => m.tipoMovimiento === 'ingreso')).toBe(true);
      expect(movimientos.some((m) => m.categoria.tipo === 'propia')).toBe(true);
    }
  });

  it('no genera ningún importe cero y todos son cadenas decimales válidas', () => {
    expect(formatearCentimos(1)).toBe('0.01');
    expect(formatearCentimos(123456)).toBe('1234.56');

    for (const perfil of perfiles) {
      const movimientos = generarMovimientosDemostracion(perfil, '2026-12-22');
      for (const m of movimientos) {
        expect(m.importe).toMatch(/^\d+\.\d{2}$/);
        expect(m.importe).not.toBe('0.00');
      }
    }
  });

  it('usa solo categorías del sistema existentes en el catálogo y claves propias definidas', () => {
    for (const perfil of perfiles) {
      const def = PERFILES_DEMOSTRACION[perfil];
      const clavesPropias = new Set(def.categoriasPropias.map((c) => c.clave));

      for (const catPropia of def.categoriasPropias) {
        if (catPropia.codPadre !== null) {
          const catalogo =
            catPropia.tipoMovimiento === 'gasto'
              ? catalogoGastos
              : catalogoIngresos;
          const nivelPadre = catalogo.get(catPropia.codPadre);
          expect(nivelPadre).toBe(catPropia.nivel - 1);
          expect(catPropia.codIcono).toBeNull();
        } else {
          expect(catPropia.nivel).toBe(1);
          expect(catPropia.codIcono).not.toBeNull();
        }
      }

      for (const tipico of def.movimientosTipicos) {
        if (tipico.categoria.tipo === 'sistema') {
          const catalogo =
            tipico.tipoMovimiento === 'gasto'
              ? catalogoGastos
              : catalogoIngresos;
          expect(catalogo.has(tipico.categoria.codCategoria)).toBe(true);
        } else {
          expect(clavesPropias.has(tipico.categoria.clave)).toBe(true);
        }
      }
    }
  });
});
