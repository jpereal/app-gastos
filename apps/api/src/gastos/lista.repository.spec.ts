import { describe, expect, it, vi, beforeEach } from 'vitest';
import { Prisma } from '@prisma/client';

import { ListaRepository } from './lista.repository';
import type { PrismaService } from '../prisma/prisma.service';

describe('ListaRepository', () => {
  let repository: ListaRepository;
  let prismaMock: {
    $queryRaw: ReturnType<typeof vi.fn>;
  };

  const idUsuario = 'user-uuid-1111';

  beforeEach(() => {
    prismaMock = {
      $queryRaw: vi.fn(),
    };
    repository = new ListaRepository(prismaMock as unknown as PrismaService);
  });

  it('devuelve el bloque paginado y el total general de elementos (RF-050 a RF-053)', async () => {
    const filaSimulada = {
      id_gasto: 101n,
      id_user: idUsuario,
      dsc_gasto: 'Compra en frutería',
      value_gasto: new Prisma.Decimal('14.20'),
      cod_moneda: 'EUR',
      fecha_gasto: '2026-10-15',
      cod_categoria: 101,
      created_at: new Date('2026-10-15T10:00:00.000Z'),
      updated_at: new Date('2026-10-15T10:00:00.000Z'),
      cod_categoria_n1: 1,
      dsc_categoria_n1: 'Alimentación',
      cod_categoria_n2: 10,
      dsc_categoria_n2: 'Supermercado',
      cod_categoria_n3: 101,
      dsc_categoria_n3: 'Fruta y verdura',
    };

    // Primera llamada para los datos, segunda para el total COUNT(*)
    prismaMock.$queryRaw
      .mockResolvedValueOnce([filaSimulada])
      .mockResolvedValueOnce([{ total: 45n }]);

    const resultado = await repository.listar(idUsuario, {
      limite: 20,
      desplazamiento: 0,
    });

    expect(resultado.total).toBe(45);
    expect(resultado.limite).toBe(20);
    expect(resultado.desplazamiento).toBe(0);
    expect(resultado.datos).toHaveLength(1);
    expect(resultado.datos[0]).toEqual({
      idGasto: 101,
      dscGasto: 'Compra en frutería',
      valueGasto: '14.20',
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
      createdAt: '2026-10-15T10:00:00.000Z',
      updatedAt: '2026-10-15T10:00:00.000Z',
    });
  });

  it('devuelve lista vacia y total 0 cuando no hay coincidencias', async () => {
    prismaMock.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ total: 0n }]);

    const resultado = await repository.listar(idUsuario, {
      limite: 20,
      desplazamiento: 0,
      busqueda: 'inexistente',
    });

    expect(resultado.total).toBe(0);
    expect(resultado.datos).toEqual([]);
  });
});
