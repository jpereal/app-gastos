import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HttpStatus } from '@nestjs/common';
import type { CategoriaPropiaEntrada } from '@gastos/shared';

import { CategoriasReglas } from './categorias.reglas';
import type { CategoriasTransaccional } from './categorias.repository';
import { ErrorAplicacionException } from '../common/error.filter';

describe('T156 · Reglas de una rama (RN-004, RN-016, RN-017, RF-156, RF-176)', () => {
  let txRepoMock: {
    buscarMadre: ReturnType<typeof vi.fn>;
    listarNombresHermanas: ReturnType<typeof vi.fn>;
    normalizarNombres: ReturnType<typeof vi.fn>;
    existeIcono: ReturnType<typeof vi.fn>;
    contarPorTipo: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    txRepoMock = {
      buscarMadre: vi.fn(),
      listarNombresHermanas: vi.fn(),
      normalizarNombres: vi.fn().mockImplementation(async (nombres: string[]) =>
        nombres.map((nombre) => nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()),
      ),
      existeIcono: vi.fn().mockResolvedValue(true),
      contarPorTipo: vi.fn(),
    };
  });

  describe('1. Regla de nombres repetidos entre hermanas (RN-016)', () => {
    it('rechaza si el nombre coincide exactamente con una hermana existente', async () => {
      txRepoMock.listarNombresHermanas.mockResolvedValue(['Vivienda', 'Transporte']);

      await expect(
        CategoriasReglas.validarNombreHermana(
          txRepoMock as unknown as CategoriasTransaccional,
          null,
          'gasto',
          'Vivienda',
        ),
      ).rejects.toThrowError(ErrorAplicacionException);
    });

    it('rechaza si el nombre coincide variando mayúsculas o acentos (RN-016)', async () => {
      txRepoMock.listarNombresHermanas.mockResolvedValue(['Perfumería']);

      await expect(
        CategoriasReglas.validarNombreHermana(
          txRepoMock as unknown as CategoriasTransaccional,
          10,
          'gasto',
          'perfumeria',
        ),
      ).rejects.toMatchObject({
        status: HttpStatus.CONFLICT,
        response: {
          codigo: 'NOMBRE_REPETIDO',
          mensaje: 'Ya existe una categoría «perfumeria» en ese mismo lugar',
        },
      });
    });

    it('compara con la normalización de PostgreSQL, incluidos caracteres transliterados', async () => {
      txRepoMock.listarNombresHermanas.mockResolvedValue(['Lodz']);
      txRepoMock.normalizarNombres.mockResolvedValue(['lodz', 'lodz']);

      await expect(
        CategoriasReglas.validarNombreHermana(
          txRepoMock as unknown as CategoriasTransaccional,
          null,
          'gasto',
          'Łodz',
        ),
      ).rejects.toMatchObject({ response: { codigo: 'NOMBRE_REPETIDO' } });
      expect(txRepoMock.normalizarNombres).toHaveBeenCalledWith(['Łodz', 'Lodz']);
    });

    it('permite el nombre si coincide con una de otra rama (distinta madre)', async () => {
      // En la rama codPadre = 20 no hay ninguna hermana con ese nombre
      txRepoMock.listarNombresHermanas.mockResolvedValue(['Ocio']);

      await expect(
        CategoriasReglas.validarNombreHermana(
          txRepoMock as unknown as CategoriasTransaccional,
          20,
          'gasto',
          'Otros',
        ),
      ).resolves.toBeUndefined();
    });

    it('rechaza si dos subcategorías hermanas en la misma petición tienen el mismo nombre', async () => {
      txRepoMock.normalizarNombres.mockResolvedValue(['comida', 'comida']);

      await expect(
        CategoriasReglas.validarNombresHermanasLocales(
          txRepoMock as unknown as CategoriasTransaccional,
          [
          { dscCategoria: 'Comida' },
          { dscCategoria: 'comida' },
          ],
        ),
      ).rejects.toMatchObject({
        status: HttpStatus.CONFLICT,
        response: {
          codigo: 'NOMBRE_REPETIDO',
          mensaje: 'Ya existe una categoría «comida» en ese mismo lugar (posición 2)',
        },
      });
    });

    it('incluye la posición del nodo duplicado en las ramas anidadas', async () => {
      await expect(
        CategoriasReglas.validarNombresHermanasLocales(
          txRepoMock as unknown as CategoriasTransaccional,
          [
            {
              dscCategoria: 'Cine',
              subcategorias: [
                { dscCategoria: 'Arte' },
                { dscCategoria: 'cine' },
                { dscCategoria: 'CINE' },
              ],
            },
          ],
        ),
      ).rejects.toMatchObject({
        status: HttpStatus.CONFLICT,
        response: {
          codigo: 'NOMBRE_REPETIDO',
          mensaje: 'Ya existe una categoría «CINE» en ese mismo lugar (posición 1.3)',
        },
      });
    });
  });

  describe('2. Límite de 100 categorías por tipo contando desactivadas (RN-017, RF-159)', () => {
    it('permite si el recuento actual más las nuevas es menor o igual a 100', async () => {
      txRepoMock.contarPorTipo.mockResolvedValue(98);

      await expect(
        CategoriasReglas.validarLimite(
          txRepoMock as unknown as CategoriasTransaccional,
          'gasto',
          2,
        ),
      ).resolves.toBeUndefined();
    });

    it('rechaza si el recuento actual más las nuevas supera 100', async () => {
      txRepoMock.contarPorTipo.mockResolvedValue(99);

      await expect(
        CategoriasReglas.validarLimite(
          txRepoMock as unknown as CategoriasTransaccional,
          'gasto',
          2,
        ),
      ).rejects.toMatchObject({
        status: HttpStatus.CONFLICT,
        response: {
          codigo: 'LIMITE_CATEGORIAS',
          mensaje: 'Has alcanzado el máximo de 100 categorías propias de gasto',
        },
      });
    });

    it('cuenta las desactivadas porque txRepo.contarPorTipo incluye todas las de la persona', async () => {
      // Simula que 60 son activas y 40 desactivadas (total 100)
      txRepoMock.contarPorTipo.mockResolvedValue(100);

      await expect(
        CategoriasReglas.validarLimite(
          txRepoMock as unknown as CategoriasTransaccional,
          'ingreso',
          1,
        ),
      ).rejects.toMatchObject({
        status: HttpStatus.CONFLICT,
        response: {
          codigo: 'LIMITE_CATEGORIAS',
          mensaje: 'Has alcanzado el máximo de 100 categorías propias de ingreso',
        },
      });
    });

    it('los límites de gasto e ingreso son independientes', async () => {
      txRepoMock.contarPorTipo.mockImplementation(async (tipo) => (tipo === 'gasto' ? 100 : 10));

      // Intentar crear de ingreso cuando hay 100 de gasto se permite
      await expect(
        CategoriasReglas.validarLimite(
          txRepoMock as unknown as CategoriasTransaccional,
          'ingreso',
          1,
        ),
      ).resolves.toBeUndefined();
    });
  });

  describe('3. Profundidad máxima de tres niveles (RN-004, RF-156, RF-157)', () => {
    it('sin madre (nivel 1), permite hasta 2 niveles de subcategorías (nivel 1 + 2 = 3)', () => {
      expect(() => {
        CategoriasReglas.validarProfundidad(1, [
          {
            dscCategoria: 'Nivel 2',
            subcategorias: [{ dscCategoria: 'Nivel 3' }],
          },
        ]);
      }).not.toThrow();
    });

    it('indica la subcategoría que intenta crear un cuarto nivel', () => {
      let error: unknown;
      try {
        CategoriasReglas.validarProfundidad(1, [
          {
            dscCategoria: 'Nivel 2',
            subcategorias: [
              {
                dscCategoria: 'Nivel 3',
                subcategorias: [
                  { dscCategoria: 'Nivel 4', subcategorias: [{ dscCategoria: 'Nivel 5' }] },
                ],
              },
            ],
          },
        ]);
      } catch (capturado) {
        error = capturado;
      }
      expect(error).toBeInstanceOf(ErrorAplicacionException);
      expect((error as ErrorAplicacionException).getResponse()).toEqual({
        codigo: 'CATEGORIA_NO_VALIDA',
        mensaje: 'La subcategoría «Nivel 4» (posición 1.1.1) no puede superar el nivel 3',
      });
    });

    it('con madre de nivel 2 (la raíz queda en nivel 3), rechaza cualquier subcategoría', () => {
      expect(() => {
        CategoriasReglas.validarProfundidad(3, [
          { dscCategoria: 'Subcategoría ilegal en nivel 4' },
        ]);
      }).toThrowError(ErrorAplicacionException);
    });

    it('con madre de nivel 3, rechaza porque la raíz quedaría en nivel 4', async () => {
      txRepoMock.buscarMadre.mockResolvedValue({
        codCategoria: 300,
        nivel: 3,
        activo: true,
      });

      await expect(
        CategoriasReglas.validarMadre(
          txRepoMock as unknown as CategoriasTransaccional,
          300,
          'gasto',
        ),
      ).rejects.toMatchObject({
        status: HttpStatus.BAD_REQUEST,
        response: {
          codigo: 'CATEGORIA_NO_VALIDA',
          mensaje: 'La rama no puede superar el nivel 3',
        },
      });
    });
  });

  describe('4. Madre activa, del mismo tipo, del sistema o propia (RF-156)', () => {
    it('sin madre (codPadre null/undefined) devuelve nivelRaiz 1 y codPadre null', async () => {
      const res = await CategoriasReglas.validarMadre(
        txRepoMock as unknown as CategoriasTransaccional,
        null,
        'gasto',
      );
      expect(res).toEqual({ codPadre: null, nivelRaiz: 1 });
    });

    it('con madre activa del mismo tipo (sistema o propia) calcula nivelRaiz correctamente', async () => {
      txRepoMock.buscarMadre.mockResolvedValue({
        codCategoria: 10,
        nivel: 1,
        activo: true,
      });

      const res = await CategoriasReglas.validarMadre(
        txRepoMock as unknown as CategoriasTransaccional,
        10,
        'gasto',
      );
      expect(res).toEqual({ codPadre: 10, nivelRaiz: 2 });
    });

    it('con madre desactivada responde 409 CATEGORIA_DESACTIVADA', async () => {
      txRepoMock.buscarMadre.mockResolvedValue({
        codCategoria: 10000001,
        nivel: 1,
        activo: false,
      });

      await expect(
        CategoriasReglas.validarMadre(
          txRepoMock as unknown as CategoriasTransaccional,
          10000001,
          'gasto',
        ),
      ).rejects.toMatchObject({
        status: HttpStatus.CONFLICT,
        response: {
          codigo: 'CATEGORIA_DESACTIVADA',
          mensaje: 'La categoría madre está desactivada',
        },
      });
    });
  });

  describe('5. Una madre ajena se trata como inexistente (RF-176, Principio I)', () => {
    it('si la madre no existe devuelve 400 CATEGORIA_NO_VALIDA', async () => {
      txRepoMock.buscarMadre.mockResolvedValue(null);

      await expect(
        CategoriasReglas.validarMadre(
          txRepoMock as unknown as CategoriasTransaccional,
          999999,
          'gasto',
        ),
      ).rejects.toMatchObject({
        status: HttpStatus.BAD_REQUEST,
        response: {
          codigo: 'CATEGORIA_NO_VALIDA',
          mensaje: 'La categoría elegida no es válida',
        },
      });
    });

    it('si la madre pertenece a otro usuario, txRepo.buscarMadre devuelve null y responde 400 CATEGORIA_NO_VALIDA sin revelar existencia', async () => {
      txRepoMock.buscarMadre.mockResolvedValue(null);

      await expect(
        CategoriasReglas.validarMadre(
          txRepoMock as unknown as CategoriasTransaccional,
          10000005,
          'gasto',
        ),
      ).rejects.toMatchObject({
        status: HttpStatus.BAD_REQUEST,
        response: {
          codigo: 'CATEGORIA_NO_VALIDA',
          mensaje: 'La categoría elegida no es válida',
        },
      });
    });
  });

  describe('6. Validación completa de la rama (RF-158)', () => {
    it('valida una rama completa válida y devuelve codPadre y nivelRaiz', async () => {
      txRepoMock.contarPorTipo.mockResolvedValue(10);
      txRepoMock.listarNombresHermanas.mockResolvedValue([]);

      const entrada: CategoriaPropiaEntrada = {
        tipoMovimiento: 'gasto',
        dscCategoria: 'Deportes',
        codIcono: 41,
        subcategorias: [
          {
            dscCategoria: 'Gimnasio',
            subcategorias: [{ dscCategoria: 'Pesas' }],
          },
        ],
      };

      const resultado = await CategoriasReglas.validarRama(
        txRepoMock as unknown as CategoriasTransaccional,
        entrada,
      );

      expect(resultado).toEqual({ codPadre: null, nivelRaiz: 1 });
    });

    it('exige codIcono en nivel 1', async () => {
      txRepoMock.contarPorTipo.mockResolvedValue(10);
      txRepoMock.listarNombresHermanas.mockResolvedValue([]);

      const entrada: CategoriaPropiaEntrada = {
        tipoMovimiento: 'gasto',
        dscCategoria: 'Sin Icono',
        codIcono: null,
      };

      await expect(
        CategoriasReglas.validarRama(
          txRepoMock as unknown as CategoriasTransaccional,
          entrada,
        ),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_NO_VALIDA',
          mensaje: 'El icono es obligatorio para categorías de nivel 1',
        },
      });
    });

    it('rechaza codIcono si no queda en nivel 1', async () => {
      txRepoMock.buscarMadre.mockResolvedValue({
        codCategoria: 1,
        nivel: 1,
        activo: true,
      });
      txRepoMock.contarPorTipo.mockResolvedValue(10);
      txRepoMock.listarNombresHermanas.mockResolvedValue([]);

      const entrada: CategoriaPropiaEntrada = {
        tipoMovimiento: 'gasto',
        dscCategoria: 'Sub con icono',
        codPadre: 1,
        codIcono: 5,
      };

      await expect(
        CategoriasReglas.validarRama(
          txRepoMock as unknown as CategoriasTransaccional,
          entrada,
        ),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_NO_VALIDA',
          mensaje: 'Solo las categorías de nivel 1 pueden tener icono',
        },
      });
    });
  });
});
