import { describe, expect, it, vi, beforeEach } from 'vitest';
import { Prisma } from '@prisma/client';

import { ResumenRepository } from './resumen.repository';
import type { PrismaService } from '../prisma/prisma.service';

describe('ResumenRepository', () => {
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

  it('devuelve lista vacía y no un error cuando no hay movimientos en el rango (RF-032)', async () => {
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

  it('obtiene acumulados agrupados por mes formateando importes como cadena decimal (RF-030)', async () => {
    prismaMock.$queryRaw.mockResolvedValue([
      { periodo: '2026-08', total: new Prisma.Decimal('150.25') },
      { periodo: '2026-09', total: new Prisma.Decimal('230.00') },
    ]);

    const resultado = await repository.obtenerAcumulados(
      idUsuario,
      '2026-01-01',
      '2026-10-15',
      'mes',
    );

    expect(resultado).toEqual([
      { periodo: '2026-08', ingresos: '0.00', gastos: '150.25', balance: '-150.25', total: '150.25' },
      { periodo: '2026-09', ingresos: '0.00', gastos: '230.00', balance: '-230.00', total: '230.00' },
    ]);
  });

  it('obtiene acumulados agrupados por anio', async () => {
    prismaMock.$queryRaw.mockResolvedValue([
      { periodo: '2025', total: new Prisma.Decimal('1200.50') },
      { periodo: '2026', total: new Prisma.Decimal('850.75') },
    ]);

    const resultado = await repository.obtenerAcumulados(
      idUsuario,
      '2025-01-01',
      '2026-12-31',
      'anio',
    );

    expect(resultado).toEqual([
      { periodo: '2025', ingresos: '0.00', gastos: '1200.50', balance: '-1200.50', total: '1200.50' },
      { periodo: '2026', ingresos: '0.00', gastos: '850.75', balance: '-850.75', total: '850.75' },
    ]);
  });

  it('obtiene acumulado total del rango solicitado', async () => {
    prismaMock.$queryRaw.mockResolvedValue([
      { periodo: 'total', total: new Prisma.Decimal('2051.25') },
    ]);

    const resultado = await repository.obtenerAcumulados(
      idUsuario,
      '2026-01-01',
      '2026-10-15',
      'total',
    );

    expect(resultado).toEqual([
      { periodo: 'total', ingresos: '0.00', gastos: '2051.25', balance: '-2051.25', total: '2051.25' },
    ]);
  });
});
