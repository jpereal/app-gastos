import { describe, expect, it, vi, beforeEach } from 'vitest';
import { Prisma } from '@prisma/client';

import { GastosRepository } from './gastos.repository';
import type { PrismaService } from '../prisma/prisma.service';
import type { FilaGastoDb } from './gasto-db.mapeador';

describe('GastosRepository', () => {
  let repository: GastosRepository;
  let prismaMock: {
    gasto: {
      create: ReturnType<typeof vi.fn>;
      updateMany: ReturnType<typeof vi.fn>;
      deleteMany: ReturnType<typeof vi.fn>;
    };
    $queryRaw: ReturnType<typeof vi.fn>;
  };

  const idUsuarioValido = '11111111-1111-1111-1111-111111111111';

  beforeEach(() => {
    prismaMock = {
      gasto: {
        create: vi.fn(),
        updateMany: vi.fn(),
        deleteMany: vi.fn(),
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
      cod_categoria: 20100,
      created_at: new Date('2026-10-15T12:00:00.000Z'),
      updated_at: new Date('2026-10-15T12:00:00.000Z'),
      cod_categoria_n1: 20000,
      dsc_categoria_n1: 'Alimentación',
      cod_categoria_n2: 20100,
      dsc_categoria_n2: 'Supermercado',
      cod_categoria_n3: null,
      dsc_categoria_n3: null,
    };

    prismaMock.$queryRaw.mockResolvedValue([filaRaw]);

    const resultado = await repository.crear(idUsuarioValido, {
      dscGasto: 'Compra semanal',
      valueGasto: '45.50',
      codMoneda: 'EUR',
      fechaGasto: '2026-10-15',
      codCategoria: 20100,
    });

    expect(prismaMock.gasto.create).toHaveBeenCalledWith({
      data: {
        idUser: idUsuarioValido,
        dscGasto: 'Compra semanal',
        valueGasto: new Prisma.Decimal('45.50'),
        codMoneda: 'EUR',
        codCategoria: 20100,
        fechaGasto: new Date('2026-10-15T00:00:00.000Z'),
      },
    });

    expect(resultado).toEqual({
      idGasto: 10,
      dscGasto: 'Compra semanal',
      valueGasto: '45.50',
      codMoneda: 'EUR',
      fechaGasto: '2026-10-15',
      codCategoria: 20100,
      categoria: {
        codN1: 20000,
        dscN1: 'Alimentación',
        codN2: 20100,
        dscN2: 'Supermercado',
        codN3: null,
        dscN3: null,
      },
      createdAt: '2026-10-15T12:00:00.000Z',
      updatedAt: '2026-10-15T12:00:00.000Z',
    });
  });

  it('buscarPorId filtra obligatoriamente por idUser e idGasto (Principio I, H-08)', async () => {
    prismaMock.$queryRaw.mockResolvedValue([]);

    const resultado = await repository.buscarPorId(idUsuarioValido, 999);

    expect(resultado).toBeNull();
    expect(prismaMock.$queryRaw).toHaveBeenCalled();

    // H-08: Inspección estricta del SQL emitido a $queryRaw
    const llamada = prismaMock.$queryRaw.mock.calls[0];
    const primerArg = llamada[0];
    const sqlTexto = Array.isArray(primerArg)
      ? primerArg.join(' ')
      : ((primerArg as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArg as { text?: string })?.text ?? '');

    // Verificar cláusula de usuario en el SQL
    expect(sqlTexto).toContain('g.id_user =');
    expect(sqlTexto).toContain('g.id_gasto =');

    // Verificar que idUsuarioValido viaja en los parámetros
    const valores = Array.isArray(primerArg) ? llamada.slice(1) : ((primerArg as { values?: unknown[] })?.values ?? llamada.slice(1));
    expect(valores).toContain(idUsuarioValido);
    expect(valores).toContain(999n);
  });

  it('buscarPorId mapea correctamente nombres snake_case a camelCase y formatea importes sin float', async () => {
    const filaRaw = {
      id_gasto: 42n,
      id_user: idUsuarioValido,
      dsc_gasto: 'Menú del día',
      value_gasto: new Prisma.Decimal('12.00'),
      cod_moneda: 'EUR',
      fecha_gasto: '2026-10-14',
      cod_categoria: 20200,
      created_at: new Date('2026-10-14T14:30:00.000Z'),
      updated_at: new Date('2026-10-14T14:30:00.000Z'),
      cod_categoria_n1: 20000,
      dsc_categoria_n1: 'Alimentación',
      cod_categoria_n2: 20200,
      dsc_categoria_n2: 'Restauración',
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
      codCategoria: 20200,
      categoria: {
        codN1: 20000,
        dscN1: 'Alimentación',
        codN2: 20200,
        dscN2: 'Restauración',
        codN3: null,
        dscN3: null,
      },
      createdAt: '2026-10-14T14:30:00.000Z',
      updatedAt: '2026-10-14T14:30:00.000Z',
    });
  });

  it('actualizar actualiza con updateMany filtrando por idGasto e idUser (Principio I)', async () => {
    prismaMock.gasto.updateMany.mockResolvedValue({ count: 1 });

    const filaRaw = {
      id_gasto: 42n,
      id_user: idUsuarioValido,
      dsc_gasto: 'Menú del día actualizado',
      value_gasto: new Prisma.Decimal('14.50'),
      cod_moneda: 'EUR',
      fecha_gasto: '2026-10-14',
      cod_categoria: 20200,
      created_at: new Date('2026-10-14T14:30:00.000Z'),
      updated_at: new Date('2026-10-14T15:00:00.000Z'),
      cod_categoria_n1: 20000,
      dsc_categoria_n1: 'Alimentación',
      cod_categoria_n2: 20200,
      dsc_categoria_n2: 'Restauración',
      cod_categoria_n3: null,
      dsc_categoria_n3: null,
    };

    prismaMock.$queryRaw.mockResolvedValue([filaRaw]);

    const resultado = await repository.actualizar(idUsuarioValido, 42, {
      dscGasto: 'Menú del día actualizado',
      valueGasto: '14.50',
    });

    expect(prismaMock.gasto.updateMany).toHaveBeenCalledWith({
      where: {
        idGasto: 42n,
        idUser: idUsuarioValido,
      },
      data: {
        dscGasto: 'Menú del día actualizado',
        valueGasto: new Prisma.Decimal('14.50'),
      },
    });

    expect(resultado?.dscGasto).toBe('Menú del día actualizado');
    expect(resultado?.valueGasto).toBe('14.50');
  });

  it('actualizar modifica codCategoria y fechaGasto usando datos unchecked para claves foráneas', async () => {
    prismaMock.gasto.updateMany.mockResolvedValue({ count: 1 });

    const filaRaw: FilaGastoDb = {
      id_gasto: 42n,
      id_user: idUsuarioValido,
      dsc_gasto: 'Menú del día',
      value_gasto: new Prisma.Decimal('12.00'),
      cod_moneda: 'EUR',
      fecha_gasto: '2026-10-15',
      cod_categoria: 20101,
      created_at: new Date('2026-10-14T14:30:00.000Z'),
      updated_at: new Date('2026-10-15T15:00:00.000Z'),
      cod_categoria_n1: 20000,
      dsc_categoria_n1: 'Alimentación',
      cod_categoria_n2: 20100,
      dsc_categoria_n2: 'Supermercado',
      cod_categoria_n3: 20101,
      dsc_categoria_n3: 'Fruta y verdura',
    };

    prismaMock.$queryRaw.mockResolvedValue([filaRaw]);

    const resultado = await repository.actualizar(idUsuarioValido, 42, {
      codCategoria: 20101,
      fechaGasto: '2026-10-15',
    });

    expect(prismaMock.gasto.updateMany).toHaveBeenCalledWith({
      where: {
        idGasto: 42n,
        idUser: idUsuarioValido,
      },
      data: {
        codCategoria: 20101,
        fechaGasto: new Date('2026-10-15T00:00:00.000Z'),
      },
    });

    expect(resultado?.codCategoria).toBe(20101);
  });

  it('actualizar devuelve null si el gasto no existe o es ajeno al usuario', async () => {
    prismaMock.gasto.updateMany.mockResolvedValue({ count: 0 });

    const resultado = await repository.actualizar(idUsuarioValido, 42, {
      dscGasto: 'Nuevo',
    });

    expect(resultado).toBeNull();
  });

  it('eliminar elimina con deleteMany filtrando por idGasto e idUser (Principio I)', async () => {
    prismaMock.gasto.deleteMany.mockResolvedValue({ count: 1 });

    const resultado = await repository.eliminar(idUsuarioValido, 42);

    expect(prismaMock.gasto.deleteMany).toHaveBeenCalledWith({
      where: {
        idGasto: 42n,
        idUser: idUsuarioValido,
      },
    });
    expect(resultado).toBe(true);
  });

  it('eliminar devuelve false si el gasto no existe o es ajeno al usuario', async () => {
    prismaMock.gasto.deleteMany.mockResolvedValue({ count: 0 });

    const resultado = await repository.eliminar(idUsuarioValido, 999);

    expect(resultado).toBe(false);
  });
});
