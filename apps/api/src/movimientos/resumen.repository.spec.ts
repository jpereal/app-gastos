import { describe, expect, it, vi, beforeEach } from 'vitest';
import { Prisma } from '@prisma/client';

import { ResumenRepository } from './resumen.repository';
import type { PrismaService } from '../prisma/prisma.service';

describe('ResumenRepository (T133, D-24)', () => {
  let repository: ResumenRepository;
  let prismaMock: {
    $queryRaw: ReturnType<typeof vi.fn>;
  };

  const idUsuario = 'user-uuid-1111';

  beforeEach(() => {
    prismaMock = {
      $queryRaw: vi.fn(),
    };
    repository = new ResumenRepository(prismaMock as unknown as PrismaService);
  });

  it('devuelve lista vacía y no un error cuando no hay movimientos en el rango para mes (RF-032)', async () => {
    prismaMock.$queryRaw.mockResolvedValue([]);

    const resultado = await repository.obtenerAcumulados(
      idUsuario,
      '2026-01-01',
      '2026-12-31',
      'mes',
    );

    expect(resultado).toEqual([]);
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
  });

  it('devuelve siempre un periodo con 0.00 si no hay datos con agrupar=total (RF-032, T133)', async () => {
    prismaMock.$queryRaw.mockResolvedValue([]);

    const resultado = await repository.obtenerAcumulados(
      idUsuario,
      '2026-01-01',
      '2026-10-15',
      'total',
    );

    expect(resultado).toEqual([
      {
        periodo: 'total',
        ingresos: '0.00',
        gastos: '0.00',
        balance: '0.00',
        total: '0.00',
      },
    ]);
  });

  it('obtiene acumulados agrupados por mes calculando ingresos, gastos y balance en SQL (RF-030, D-24)', async () => {
    prismaMock.$queryRaw.mockResolvedValue([
      {
        periodo: '2026-08',
        ingresos: new Prisma.Decimal('1000.00'),
        gastos: new Prisma.Decimal('150.25'),
        balance: new Prisma.Decimal('849.75'),
      },
      {
        periodo: '2026-09',
        ingresos: new Prisma.Decimal('0.00'),
        gastos: new Prisma.Decimal('230.00'),
        balance: new Prisma.Decimal('-230.00'),
      },
    ]);

    const resultado = await repository.obtenerAcumulados(
      idUsuario,
      '2026-01-01',
      '2026-10-15',
      'mes',
    );

    expect(resultado).toEqual([
      {
        periodo: '2026-08',
        ingresos: '1000.00',
        gastos: '150.25',
        balance: '849.75',
        total: '150.25',
      },
      {
        periodo: '2026-09',
        ingresos: '0.00',
        gastos: '230.00',
        balance: '-230.00',
        total: '230.00',
      },
    ]);
  });

  it('obtiene acumulados agrupados por anio (RF-036)', async () => {
    prismaMock.$queryRaw.mockResolvedValue([
      {
        periodo: '2025',
        ingresos: new Prisma.Decimal('20000.00'),
        gastos: new Prisma.Decimal('12000.50'),
        balance: new Prisma.Decimal('7999.50'),
      },
      {
        periodo: '2026',
        ingresos: new Prisma.Decimal('15000.00'),
        gastos: new Prisma.Decimal('15850.75'),
        balance: new Prisma.Decimal('-850.75'),
      },
    ]);

    const resultado = await repository.obtenerAcumulados(
      idUsuario,
      '2025-01-01',
      '2026-12-31',
      'anio',
    );

    expect(resultado).toEqual([
      {
        periodo: '2025',
        ingresos: '20000.00',
        gastos: '12000.50',
        balance: '7999.50',
        total: '12000.50',
      },
      {
        periodo: '2026',
        ingresos: '15000.00',
        gastos: '15850.75',
        balance: '-850.75',
        total: '15850.75',
      },
    ]);
  });

  it('obtiene acumulado total con balance negativo (RN-015, D-24)', async () => {
    prismaMock.$queryRaw.mockResolvedValue([
      {
        periodo: 'total',
        ingresos: new Prisma.Decimal('500.00'),
        gastos: new Prisma.Decimal('2051.25'),
        balance: new Prisma.Decimal('-1551.25'),
      },
    ]);

    const resultado = await repository.obtenerAcumulados(
      idUsuario,
      '2026-01-01',
      '2026-10-15',
      'total',
    );

    expect(resultado).toEqual([
      {
        periodo: 'total',
        ingresos: '500.00',
        gastos: '2051.25',
        balance: '-1551.25',
        total: '2051.25',
      },
    ]);
  });
});
