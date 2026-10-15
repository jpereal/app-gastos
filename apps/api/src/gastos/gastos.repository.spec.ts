import { describe, expect, it, vi, beforeEach } from 'vitest';
import { Prisma } from '@prisma/client';

import { GastosRepository } from './gastos.repository';
import type { PrismaService } from '../prisma/prisma.service';

describe('GastosRepository', () => {
  let repository: GastosRepository;
  let prismaMock: {
    gasto: {
      create: ReturnType<typeof vi.fn>;
    };
    $queryRaw: ReturnType<typeof vi.fn>;
  };

  const idUsuarioValido = '11111111-1111-1111-1111-111111111111';

  beforeEach(() => {
    prismaMock = {
      gasto: {
        create: vi.fn(),
      },
      $queryRaw: vi.fn(),
    };
    repository = new GastosRepository(prismaMock as unknown as PrismaService);
  });

  it('crear inserta el gasto con idUser y recupera la entidad completa con categoria', async () => {
    prismaMock.gasto.create.mockResolvedValue({
      idGasto: 10n,
      idUser: idUsuarioValido,
      dscGasto: 'Compra semanal',
      valueGasto: new Prisma.Decimal('45.50'),
      codMoneda: 'EUR',
      codCategoria: 101,
      fechaGasto: new Date('2026-10-15T00:00:00.000Z'),
      createdAt: new Date('2026-10-15T12:00:00.000Z'),
      updatedAt: new Date('2026-10-15T12:00:00.000Z'),
    });

    const filaRaw = {
      id_gasto: 10n,
      id_user: idUsuarioValido,
      dsc_gasto: 'Compra semanal',
      value_gasto: new Prisma.Decimal('45.50'),
      cod_moneda: 'EUR',
      fecha_gasto: '2026-10-15',
      cod_categoria: 101,
      created_at: new Date('2026-10-15T12:00:00.000Z'),
      updated_at: new Date('2026-10-15T12:00:00.000Z'),
      cod_categoria_n1: 1,
      dsc_categoria_n1: 'Alimentación',
      cod_categoria_n2: 10,
      dsc_categoria_n2: 'Supermercado',
      cod_categoria_n3: 101,
      dsc_categoria_n3: 'Fruta y verdura',
    };

    prismaMock.$queryRaw.mockResolvedValue([filaRaw]);

    const resultado = await repository.crear(idUsuarioValido, {
      dscGasto: 'Compra semanal',
      valueGasto: '45.50',
      codMoneda: 'EUR',
      fechaGasto: '2026-10-15',
      codCategoria: 101,
    });

    expect(prismaMock.gasto.create).toHaveBeenCalledWith({
      data: {
        idUser: idUsuarioValido,
        dscGasto: 'Compra semanal',
        valueGasto: new Prisma.Decimal('45.50'),
        codMoneda: 'EUR',
        codCategoria: 101,
        fechaGasto: new Date('2026-10-15T00:00:00.000Z'),
      },
    });

    expect(resultado).toEqual({
      idGasto: 10,
      dscGasto: 'Compra semanal',
      valueGasto: '45.50',
      codMoneda: 'EUR',
      fechaGasto: '2026-10-15',
      codCategoria: 101,
      categoria: {
        codN1: 1,
        dscN1: 'Alimentación',
        codN2: 10,
        dscN2: 'Supermercado',
        codN3: 101,
        dscN3: 'Fruta y verdura',
      },
      createdAt: '2026-10-15T12:00:00.000Z',
      updatedAt: '2026-10-15T12:00:00.000Z',
    });
  });

  it('crear rechaza importe cero o negativo (RF-074, RN-009)', async () => {
    await expect(
      repository.crear(idUsuarioValido, {
        dscGasto: 'Cero',
        valueGasto: '0.00',
        codMoneda: 'EUR',
        fechaGasto: '2026-10-15',
        codCategoria: 101,
      }),
    ).rejects.toThrow();

    await expect(
      repository.crear(idUsuarioValido, {
        dscGasto: 'Negativo',
        valueGasto: '-5.00',
        codMoneda: 'EUR',
        fechaGasto: '2026-10-15',
        codCategoria: 101,
      }),
    ).rejects.toThrow();
  });

  it('crear redondea importe con mas de dos decimales segun RN-012 (2.345 -> 2.35)', async () => {
    prismaMock.gasto.create.mockResolvedValue({
      idGasto: 15n,
      idUser: idUsuarioValido,
      dscGasto: 'Gasolina',
      valueGasto: new Prisma.Decimal('2.35'),
      codMoneda: 'EUR',
      codCategoria: 20,
      fechaGasto: new Date('2026-10-15T00:00:00.000Z'),
      createdAt: new Date('2026-10-15T12:00:00.000Z'),
      updatedAt: new Date('2026-10-15T12:00:00.000Z'),
    });

    prismaMock.$queryRaw.mockResolvedValue([
      {
        id_gasto: 15n,
        id_user: idUsuarioValido,
        dsc_gasto: 'Gasolina',
        value_gasto: new Prisma.Decimal('2.35'),
        cod_moneda: 'EUR',
        fecha_gasto: '2026-10-15',
        cod_categoria: 20,
        created_at: new Date('2026-10-15T12:00:00.000Z'),
        updated_at: new Date('2026-10-15T12:00:00.000Z'),
        cod_categoria_n1: 2,
        dsc_categoria_n1: 'Transporte',
        cod_categoria_n2: 20,
        dsc_categoria_n2: 'Combustible',
        cod_categoria_n3: null,
        dsc_categoria_n3: null,
      },
    ]);

    await repository.crear(idUsuarioValido, {
      dscGasto: 'Gasolina',
      valueGasto: '2.345',
      codMoneda: 'EUR',
      fechaGasto: '2026-10-15',
      codCategoria: 20,
    });

    expect(prismaMock.gasto.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        valueGasto: new Prisma.Decimal('2.35'),
      }),
    });
  });

  it('buscarPorId filtra obligatoriamente por idUser y devuelve null si no existe o es de otro usuario', async () => {
    prismaMock.$queryRaw.mockResolvedValue([]);

    const resultado = await repository.buscarPorId(idUsuarioValido, 999);

    expect(resultado).toBeNull();
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
  });

  it('buscarPorId mapea correctamente nombres snake_case a camelCase y formatea importes sin float', async () => {
    const filaRaw = {
      id_gasto: 42n,
      id_user: idUsuarioValido,
      dsc_gasto: 'Menú del día',
      value_gasto: new Prisma.Decimal('12.00'),
      cod_moneda: 'EUR',
      fecha_gasto: new Date('2026-10-14T00:00:00.000Z'),
      cod_categoria: 5,
      created_at: new Date('2026-10-14T14:30:00.000Z'),
      updated_at: new Date('2026-10-14T14:30:00.000Z'),
      cod_categoria_n1: 5,
      dsc_categoria_n1: 'Restauración',
      cod_categoria_n2: null,
      dsc_categoria_n2: null,
      cod_categoria_n3: null,
      dsc_categoria_n3: null,
    };

    prismaMock.$queryRaw.mockResolvedValue([filaRaw]);

    const resultado = await repository.buscarPorId(idUsuarioValido, 42);

    expect(resultado).toEqual({
      idGasto: 42,
      dscGasto: 'Menú del día',
      valueGasto: '12.00',
      codMoneda: 'EUR',
      fechaGasto: '2026-10-14',
      codCategoria: 5,
      categoria: {
        codN1: 5,
        dscN1: 'Restauración',
        codN2: null,
        dscN2: null,
        codN3: null,
        dscN3: null,
      },
      createdAt: '2026-10-14T14:30:00.000Z',
      updatedAt: '2026-10-14T14:30:00.000Z',
    });
  });
});
