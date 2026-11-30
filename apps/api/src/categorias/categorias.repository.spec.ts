import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { PrismaClient } from '@prisma/client';

import {
  CategoriasRepository,
  CategoriasTransaccional,
} from './categorias.repository';
import type { PrismaService } from '../prisma/prisma.service';

describe('T154 · CategoriasRepository y bloqueo por persona (RN-017, D-26)', () => {
  let repository: CategoriasRepository;
  let txMock: {
    $executeRaw: ReturnType<typeof vi.fn>;
    $queryRaw: ReturnType<typeof vi.fn>;
    categoria: {
      count: ReturnType<typeof vi.fn>;
      findFirst: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      updateMany: ReturnType<typeof vi.fn>;
      deleteMany: ReturnType<typeof vi.fn>;
    };
    icono: { findUnique: ReturnType<typeof vi.fn> };
  };
  let prismaMock: {
    $transaction: ReturnType<typeof vi.fn>;
    $queryRaw: ReturnType<typeof vi.fn>;
    categoria: {
      count: ReturnType<typeof vi.fn>;
      findFirst: ReturnType<typeof vi.fn>;
    };
  };

  const idUser = '11111111-1111-4111-8111-111111111111';

  beforeEach(() => {
    txMock = {
      $executeRaw: vi.fn().mockResolvedValue(1),
      $queryRaw: vi.fn(),
      categoria: {
        count: vi.fn(),
        findFirst: vi.fn(),
        findMany: vi.fn(),
        create: vi.fn(),
        updateMany: vi.fn(),
        deleteMany: vi.fn(),
      },
      icono: { findUnique: vi.fn() },
    };

    prismaMock = {
      $transaction: vi.fn().mockImplementation(async (cb) => cb(txMock)),
      $queryRaw: vi.fn(),
      categoria: {
        count: vi.fn(),
        findFirst: vi.fn(),
      },
    };

    repository = new CategoriasRepository(prismaMock as unknown as PrismaService);
  });

  describe('ejecutarConBloqueo', () => {
    it('abre una transacción y ejecuta SELECT 1 FROM f_usuario WHERE id_user = $1 FOR NO KEY UPDATE antes de las operaciones', async () => {
      let callbackEjecutado = false;
      let executeRawLlamadoAntes = false;

      await repository.ejecutarConBloqueo(idUser, async (txRepo) => {
        expect(txRepo).toBeInstanceOf(CategoriasTransaccional);
        expect(txRepo.idUser).toBe(idUser);
        executeRawLlamadoAntes = txMock.$executeRaw.mock.calls.length === 1;
        callbackEjecutado = true;
        return 'resultado';
      });

      expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
      expect(txMock.$executeRaw).toHaveBeenCalledTimes(1);
      expect(executeRawLlamadoAntes).toBe(true);
      expect(callbackEjecutado).toBe(true);

      const llamadaRaw = txMock.$executeRaw.mock.calls[0];
      const sqlTexto = llamadaRaw[0].join ? llamadaRaw[0].join('') : String(llamadaRaw[0]);
      expect(sqlTexto).toContain('SELECT 1 FROM f_usuario');
      expect(sqlTexto).toContain('FOR NO KEY UPDATE');
    });

    it('propaga errores y no captura excepciones dentro de la transacción', async () => {
      await expect(
        repository.ejecutarConBloqueo(idUser, async () => {
          throw new Error('Fallo provocado');
        }),
      ).rejects.toThrow('Fallo provocado');
    });
  });

  describe('CategoriasTransaccional (aislamiento por persona)', () => {
    let txRepo: CategoriasTransaccional;

    beforeEach(() => {
      txRepo = new CategoriasTransaccional(
        txMock as unknown as PrismaClient,
        idUser,
      );
    });

    it('contarPorTipo filtra estrictamente por idUser y tipoMovimiento', async () => {
      txMock.categoria.count.mockResolvedValue(5);

      const total = await txRepo.contarPorTipo('gasto');

      expect(total).toBe(5);
      expect(txMock.categoria.count).toHaveBeenCalledWith({
        where: {
          idUser,
          tipoMovimiento: 'gasto',
        },
      });
    });

    it('buscarMadre solo devuelve categorías del sistema o de la misma persona', async () => {
      txMock.categoria.findFirst.mockResolvedValue({ codCategoria: 10 });

      await txRepo.buscarMadre(10, 'gasto');

      expect(txMock.categoria.findFirst).toHaveBeenCalledWith({
        where: {
          codCategoria: 10,
          tipoMovimiento: 'gasto',
          OR: [{ idUser: null }, { idUser }],
        },
      });
    });

    it('listarNombresHermanas filtra hermanas activas del sistema o de la misma persona', async () => {
      txMock.categoria.findMany.mockResolvedValue([
        { dscCategoria: 'Vivienda' },
        { dscCategoria: 'Alquiler' },
      ]);

      const nombres = await txRepo.listarNombresHermanas(null, 'gasto');

      expect(nombres).toEqual(['Vivienda', 'Alquiler']);
      expect(txMock.categoria.findMany).toHaveBeenCalledWith({
        where: {
          codPadre: null,
          tipoMovimiento: 'gasto',
          OR: [
            { idUser: null, activo: true },
            { idUser, activo: true },
          ],
        },
        select: { dscCategoria: true },
      });
    });

    it('normalizarNombres conserva el orden de entrada usando f_unaccent(lower()) con parámetros', async () => {
      txMock.$queryRaw.mockResolvedValue([
        { nombre_normalizado: 'lodz' },
        { nombre_normalizado: 'sao paulo' },
        { nombre_normalizado: 'munchen' },
      ]);

      const nombresEntrada = ['Łodz', 'São Paulo', 'München'];
      const nombres = await txRepo.normalizarNombres(nombresEntrada);

      expect(nombres).toEqual(['lodz', 'sao paulo', 'munchen']);
      const [consulta] = txMock.$queryRaw.mock.calls[0];
      expect(consulta.sql).toContain('f_unaccent(lower(nombres.valor))');
      expect(consulta.sql).toContain('ORDER BY nombres.pos');
      expect(consulta.values).toEqual([
        0,
        'Łodz',
        1,
        'São Paulo',
        2,
        'München',
      ]);
    });

    it('existeIcono consulta el catálogo dentro de la transacción', async () => {
      txMock.icono.findUnique.mockResolvedValue({ codIcono: 7 });

      await expect(txRepo.existeIcono(7)).resolves.toBe(true);
      expect(txMock.icono.findUnique).toHaveBeenCalledWith({
        where: { codIcono: 7 },
        select: { codIcono: true },
      });
    });

    it('crearCategoria asocia automáticamente la categoría al usuario bloqueado', async () => {
      txMock.categoria.create.mockResolvedValue({
        codCategoria: 10000001,
        idUser,
      });

      await txRepo.crearCategoria({
        tipoMovimiento: 'gasto',
        dscCategoria: 'Nueva cat',
        codPadre: null,
        nivel: 1,
        orden: 1,
        codIcono: 1,
      });

      expect(txMock.categoria.create).toHaveBeenCalledWith({
        data: {
          idUser,
          tipoMovimiento: 'gasto',
          dscCategoria: 'Nueva cat',
          codPadre: null,
          nivel: 1,
          orden: 1,
          codIcono: 1,
          activo: true,
        },
      });
    });

    it('actualizarCategoria y eliminarCategoria filtran estrictamente por idUser', async () => {
      txMock.categoria.updateMany.mockResolvedValue({ count: 1 });
      txMock.categoria.deleteMany.mockResolvedValue({ count: 1 });

      await txRepo.actualizarCategoria(10000001, { dscCategoria: 'Modificada' });
      expect(txMock.categoria.updateMany).toHaveBeenCalledWith({
        where: { codCategoria: 10000001, idUser },
        data: { dscCategoria: 'Modificada' },
      });

      await txRepo.eliminarCategoria(10000001);
      expect(txMock.categoria.deleteMany).toHaveBeenCalledWith({
        where: { codCategoria: 10000001, idUser },
      });
    });
  });

  describe('T155 · listarPropias', () => {
    it('ejecuta consulta SQL con EXISTS y filtra por idUser mapeando a CategoriaPropia', async () => {
      prismaMock.$queryRaw.mockResolvedValue([
        {
          cod_categoria: 10000001,
          cod_padre: null,
          tipo_movimiento: 'gasto',
          nivel: 1,
          dsc_categoria: 'Mascotas',
          orden: 1,
          cod_icono: 1,
          activo: true,
          tiene_movimientos_en_rama: true,
          tiene_recurrentes_en_rama: false,
        },
        {
          cod_categoria: 10000002,
          cod_padre: 10000001,
          tipo_movimiento: 'gasto',
          nivel: 2,
          dsc_categoria: 'Veterinario',
          orden: 1,
          cod_icono: null,
          activo: false,
          tiene_movimientos_en_rama: false,
          tiene_recurrentes_en_rama: false,
        },
      ]);

      const res = await repository.listarPropias(idUser);

      expect(prismaMock.$queryRaw).toHaveBeenCalledTimes(1);
      expect(res).toEqual([
        {
          codCategoria: 10000001,
          codPadre: null,
          tipoMovimiento: 'gasto',
          nivel: 1,
          dscCategoria: 'Mascotas',
          orden: 1,
          codIcono: 1,
          activo: true,
          tieneMovimientosEnRama: true,
          tieneRecurrentesEnRama: false,
        },
        {
          codCategoria: 10000002,
          codPadre: 10000001,
          tipoMovimiento: 'gasto',
          nivel: 2,
          dscCategoria: 'Veterinario',
          orden: 1,
          codIcono: null,
          activo: false,
          tieneMovimientosEnRama: false,
          tieneRecurrentesEnRama: false,
        },
      ]);
    });
  });
});
