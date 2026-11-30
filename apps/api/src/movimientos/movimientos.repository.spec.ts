import { describe, expect, it, vi, beforeEach } from 'vitest';
import { Prisma } from '@prisma/client';

import { MovimientosRepository } from './movimientos.repository';
import type { PrismaService } from '../prisma/prisma.service';
import type { FilaMovimientoDb } from './movimiento-db.mapeador';

describe('MovimientosRepository', () => {
  let repository: MovimientosRepository;
  let prismaMock: {
    movimiento: {
      create: ReturnType<typeof vi.fn>;
      updateMany: ReturnType<typeof vi.fn>;
      deleteMany: ReturnType<typeof vi.fn>;
    };
    $queryRaw: ReturnType<typeof vi.fn>;
  };

  const idUsuarioValido = '11111111-1111-1111-1111-111111111111';
  const codPublicoValido = '123e4567-e89b-12d3-a456-426614174000';

  beforeEach(() => {
    prismaMock = {
      movimiento: {
        create: vi.fn(),
        updateMany: vi.fn(),
        deleteMany: vi.fn(),
      },
      $queryRaw: vi.fn(),
    };
    repository = new MovimientosRepository(prismaMock as unknown as PrismaService);
  });

  it('crear inserta el movimiento con idUser y recupera la entidad completa con categoria por codPublico', async () => {
    prismaMock.movimiento.create.mockResolvedValue({
      idMovimiento: 10n,
      codPublico: codPublicoValido,
      idUser: idUsuarioValido,
      tipoMovimiento: 'gasto',
      dscMovimiento: 'Compra semanal',
      valueMovimiento: new Prisma.Decimal('45.50'),
      codMoneda: 'EUR',
      codCategoria: 101,
      fechaMovimiento: new Date('2026-10-15T00:00:00.000Z'),
      createdAt: new Date('2026-10-15T12:00:00.000Z'),
      updatedAt: new Date('2026-10-15T12:00:00.000Z'),
    });

    const filaRaw: FilaMovimientoDb = {
      id_movimiento: 10n,
      cod_publico: codPublicoValido,
      id_user: idUsuarioValido,
      tipo_movimiento: 'gasto',
      dsc_movimiento: 'Compra semanal',
      value_movimiento: new Prisma.Decimal('45.50'),
      cod_moneda: 'EUR',
      fecha_movimiento: '2026-10-15',
      cod_categoria: 20100,
      created_at: new Date('2026-10-15T12:00:00.000Z'),
      updated_at: new Date('2026-10-15T12:00:00.000Z'),
      cod_categoria_n1: 20000,
      dsc_categoria_n1: 'Alimentación',
      cod_categoria_n2: 20100,
      dsc_categoria_n2: 'Supermercado',
      cod_categoria_n3: null,
      dsc_categoria_n3: null,
      cod_icono_n1: 1,
      activo: true,
    };

    prismaMock.$queryRaw.mockResolvedValue([filaRaw]);

    const resultado = await repository.crear(idUsuarioValido, {
      tipoMovimiento: 'gasto',
      dscMovimiento: 'Compra semanal',
      valueMovimiento: '45.50',
      codMoneda: 'EUR',
      fechaMovimiento: '2026-10-15',
      codCategoria: 20100,
    });

    expect(prismaMock.movimiento.create).toHaveBeenCalledWith({
      data: {
        idUser: idUsuarioValido,
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Compra semanal',
        valueMovimiento: new Prisma.Decimal('45.50'),
        codMoneda: 'EUR',
        codCategoria: 20100,
        fechaMovimiento: new Date('2026-10-15T00:00:00.000Z'),
      },
    });

    expect(resultado).toEqual({
      codPublico: codPublicoValido,
      tipoMovimiento: 'gasto',
      dscMovimiento: 'Compra semanal',
      valueMovimiento: '45.50',
      codMoneda: 'EUR',
      fechaMovimiento: '2026-10-15',
      codCategoria: 20100,
      categoria: {
        codN1: 20000,
        dscN1: 'Alimentación',
        codN2: 20100,
        dscN2: 'Supermercado',
        codN3: null,
        dscN3: null,
        codIcono: 1,
        activa: true,
      },
      generadoPorRecurrente: false,
      createdAt: '2026-10-15T12:00:00.000Z',
      updatedAt: '2026-10-15T12:00:00.000Z',
    });
  });

  it('buscarPorCodPublico filtra obligatoriamente por cod_publico e id_user en la misma consulta (Principio I, RF-097, RF-136)', async () => {
    prismaMock.$queryRaw.mockResolvedValue([]);

    const resultado = await repository.buscarPorCodPublico(idUsuarioValido, codPublicoValido);

    expect(resultado).toBeNull();
    expect(prismaMock.$queryRaw).toHaveBeenCalled();

    const llamada = prismaMock.$queryRaw.mock.calls[0];
    const primerArg = llamada[0];
    const sqlTexto = Array.isArray(primerArg)
      ? primerArg.join(' ')
      : ((primerArg as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArg as { text?: string })?.text ?? '');

    expect(sqlTexto).toContain('m.cod_publico =');
    expect(sqlTexto).toContain('m.id_user =');

    const valores = Array.isArray(primerArg) ? llamada.slice(1) : ((primerArg as { values?: unknown[] })?.values ?? llamada.slice(1));
    expect(valores).toContain(idUsuarioValido);
    expect(valores).toContain(codPublicoValido);
  });

  it('buscarPorCodPublico mapea correctamente nombres snake_case a camelCase y formatea importes sin float', async () => {
    const filaRaw: FilaMovimientoDb = {
      id_movimiento: 42n,
      cod_publico: codPublicoValido,
      id_user: idUsuarioValido,
      tipo_movimiento: 'gasto',
      dsc_movimiento: 'Menú del día',
      value_movimiento: new Prisma.Decimal('12.00'),
      cod_moneda: 'EUR',
      fecha_movimiento: '2026-10-14',
      cod_categoria: 20200,
      created_at: new Date('2026-10-14T14:30:00.000Z'),
      updated_at: new Date('2026-10-14T14:30:00.000Z'),
      cod_categoria_n1: 20000,
      dsc_categoria_n1: 'Alimentación',
      cod_categoria_n2: 20200,
      dsc_categoria_n2: 'Restauración',
      cod_categoria_n3: null,
      dsc_categoria_n3: null,
      cod_icono_n1: 2,
      activo: true,
    };

    prismaMock.$queryRaw.mockResolvedValue([filaRaw]);

    const resultado = await repository.buscarPorCodPublico(idUsuarioValido, codPublicoValido);

    expect(resultado).toEqual({
      codPublico: codPublicoValido,
      tipoMovimiento: 'gasto',
      dscMovimiento: 'Menú del día',
      valueMovimiento: '12.00',
      codMoneda: 'EUR',
      fechaMovimiento: '2026-10-14',
      codCategoria: 20200,
      categoria: {
        codN1: 20000,
        dscN1: 'Alimentación',
        codN2: 20200,
        dscN2: 'Restauración',
        codN3: null,
        dscN3: null,
        codIcono: 2,
        activa: true,
      },
      generadoPorRecurrente: false,
      createdAt: '2026-10-14T14:30:00.000Z',
      updatedAt: '2026-10-14T14:30:00.000Z',
    });
  });

  it('actualizar actualiza con updateMany filtrando por codPublico e idUser en la misma consulta (Principio I, RF-136)', async () => {
    prismaMock.movimiento.updateMany.mockResolvedValue({ count: 1 });

    const filaRaw: FilaMovimientoDb = {
      id_movimiento: 42n,
      cod_publico: codPublicoValido,
      id_user: idUsuarioValido,
      tipo_movimiento: 'gasto',
      dsc_movimiento: 'Menú del día actualizado',
      value_movimiento: new Prisma.Decimal('14.50'),
      cod_moneda: 'EUR',
      fecha_movimiento: '2026-10-14',
      cod_categoria: 20200,
      created_at: new Date('2026-10-14T14:30:00.000Z'),
      updated_at: new Date('2026-10-14T15:00:00.000Z'),
      cod_categoria_n1: 20000,
      dsc_categoria_n1: 'Alimentación',
      cod_categoria_n2: 20200,
      dsc_categoria_n2: 'Restauración',
      cod_categoria_n3: null,
      dsc_categoria_n3: null,
      cod_icono_n1: 2,
      activo: true,
    };

    prismaMock.$queryRaw.mockResolvedValue([filaRaw]);

    const resultado = await repository.actualizar(idUsuarioValido, codPublicoValido, {
      dscMovimiento: 'Menú del día actualizado',
      valueMovimiento: '14.50',
    });

    expect(prismaMock.movimiento.updateMany).toHaveBeenCalledWith({
      where: {
        codPublico: codPublicoValido,
        idUser: idUsuarioValido,
      },
      data: {
        dscMovimiento: 'Menú del día actualizado',
        valueMovimiento: new Prisma.Decimal('14.50'),
      },
    });

    expect(resultado?.dscMovimiento).toBe('Menú del día actualizado');
    expect(resultado?.valueMovimiento).toBe('14.50');
  });

  it('actualizar modifica codCategoria y fechaMovimiento usando datos unchecked para claves foráneas', async () => {
    prismaMock.movimiento.updateMany.mockResolvedValue({ count: 1 });

    const filaRaw: FilaMovimientoDb = {
      id_movimiento: 42n,
      cod_publico: codPublicoValido,
      id_user: idUsuarioValido,
      tipo_movimiento: 'gasto',
      dsc_movimiento: 'Menú del día',
      value_movimiento: new Prisma.Decimal('12.00'),
      cod_moneda: 'EUR',
      fecha_movimiento: '2026-10-15',
      cod_categoria: 20101,
      created_at: new Date('2026-10-14T14:30:00.000Z'),
      updated_at: new Date('2026-10-15T15:00:00.000Z'),
      cod_categoria_n1: 20000,
      dsc_categoria_n1: 'Alimentación',
      cod_categoria_n2: 20100,
      dsc_categoria_n2: 'Supermercado',
      cod_categoria_n3: 20101,
      dsc_categoria_n3: 'Fruta y verdura',
      cod_icono_n1: 1,
      activo: true,
    };

    prismaMock.$queryRaw.mockResolvedValue([filaRaw]);

    const resultado = await repository.actualizar(idUsuarioValido, codPublicoValido, {
      codCategoria: 20101,
      fechaMovimiento: '2026-10-15',
    });

    expect(prismaMock.movimiento.updateMany).toHaveBeenCalledWith({
      where: {
        codPublico: codPublicoValido,
        idUser: idUsuarioValido,
      },
      data: {
        codCategoria: 20101,
        fechaMovimiento: new Date('2026-10-15T00:00:00.000Z'),
      },
    });

    expect(resultado?.codCategoria).toBe(20101);
  });

  it('actualizar devuelve null si el movimiento no existe o es ajeno al usuario', async () => {
    prismaMock.movimiento.updateMany.mockResolvedValue({ count: 0 });

    const resultado = await repository.actualizar(idUsuarioValido, codPublicoValido, {
      dscMovimiento: 'Nuevo',
    });

    expect(resultado).toBeNull();
  });

  it('eliminar elimina con deleteMany filtrando por codPublico e idUser en la misma consulta (Principio I, RF-136)', async () => {
    prismaMock.movimiento.deleteMany.mockResolvedValue({ count: 1 });

    const resultado = await repository.eliminar(idUsuarioValido, codPublicoValido);

    expect(prismaMock.movimiento.deleteMany).toHaveBeenCalledWith({
      where: {
        codPublico: codPublicoValido,
        idUser: idUsuarioValido,
      },
    });
    expect(resultado).toBe(true);
  });

  it('eliminar devuelve false si el movimiento no existe o es ajeno al usuario', async () => {
    prismaMock.movimiento.deleteMany.mockResolvedValue({ count: 0 });

    const resultado = await repository.eliminar(idUsuarioValido, codPublicoValido);

    expect(resultado).toBe(false);
  });
});
