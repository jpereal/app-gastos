import { describe, expect, it, vi, beforeEach } from 'vitest';
import { Prisma } from '@prisma/client';

import { ListaRepository } from './lista.repository';
import type { PrismaService } from '../prisma/prisma.service';
import type { FilaMovimientoDb } from './movimiento-db.mapeador';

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

  it('une contra v_categoria_plana, ordena por los tres criterios y devuelve el bloque con total (H-08)', async () => {
    const filaSimulada: FilaMovimientoDb = {
      id_movimiento: 101n,
      cod_publico: 'uuid-101',
      id_user: idUsuario,
      tipo_movimiento: 'gasto',
      dsc_movimiento: 'Compra en frutería',
      value_movimiento: new Prisma.Decimal('14.20'),
      cod_moneda: 'EUR',
      fecha_movimiento: '2026-10-15',
      cod_categoria: 20100,
      created_at: new Date('2026-10-15T10:00:00.000Z'),
      updated_at: new Date('2026-10-15T10:00:00.000Z'),
      cod_categoria_n1: 20000,
      dsc_categoria_n1: 'Alimentación',
      cod_categoria_n2: 20100,
      dsc_categoria_n2: 'Supermercado',
      cod_categoria_n3: null,
      dsc_categoria_n3: null,
      cod_icono_n1: 1,
      activo: true,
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
      codPublico: 'uuid-101',
      tipoMovimiento: 'gasto',
      dscMovimiento: 'Compra en frutería',
      valueMovimiento: '14.20',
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
      createdAt: '2026-10-15T10:00:00.000Z',
      updatedAt: '2026-10-15T10:00:00.000Z',
    });

    // H-08: Verificación estricta del SQL emitido contra la vista y de los tres criterios de ordenación
    const llamadaDatos = prismaMock.$queryRaw.mock.calls[0];
    const primerArg = llamadaDatos[0];
    const sqlTexto = Array.isArray(primerArg)
      ? primerArg.join(' ')
      : ((primerArg as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArg as { text?: string })?.text ?? '');

    expect(sqlTexto).toContain('JOIN v_categoria_plana v ON v.cod_categoria = m.cod_categoria');
    expect(sqlTexto).toContain('ORDER BY m.fecha_movimiento DESC, m.created_at DESC, m.id_movimiento DESC');
    expect(sqlTexto).toContain('m.id_user =');
    const valores = Array.isArray(primerArg) ? llamadaDatos.slice(1) : ((primerArg as { values?: unknown[] })?.values ?? llamadaDatos.slice(1));
    expect(valores).toContain(idUsuario);
  });

  it('escapa los caracteres comodín % y _ en la búsqueda textual (RF-054, H-11)', async () => {
    prismaMock.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ total: 0n }]);

    await repository.listar(idUsuario, {
      limite: 20,
      desplazamiento: 0,
      busqueda: '50%_descuento',
    });

    const llamada = prismaMock.$queryRaw.mock.calls[0];
    const primerArg = llamada[0];
    const valores = Array.isArray(primerArg) ? llamada.slice(1) : ((primerArg as { values?: unknown[] })?.values ?? llamada.slice(1));
    expect(valores).toContain('50\\%\\_descuento');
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

  it('filtra contra las columnas de nivel de v_categoria_plana de modo que filtrar por Alimentacion devuelve tambien movimientos de Fruta y verdura', async () => {
    const movimientoFrutaYVerdura: FilaMovimientoDb = {
      id_movimiento: 205n,
      cod_publico: 'uuid-205',
      id_user: idUsuario,
      tipo_movimiento: 'gasto',
      dsc_movimiento: 'Manzanas y peras',
      value_movimiento: new Prisma.Decimal('6.50'),
      cod_moneda: 'EUR',
      fecha_movimiento: '2026-10-16',
      cod_categoria: 20101,
      created_at: new Date('2026-10-16T09:00:00.000Z'),
      updated_at: new Date('2026-10-16T09:00:00.000Z'),
      cod_categoria_n1: 20000,
      dsc_categoria_n1: 'Alimentación',
      cod_categoria_n2: 20100,
      dsc_categoria_n2: 'Supermercado',
      cod_categoria_n3: 20101,
      dsc_categoria_n3: 'Fruta y verdura',
      cod_icono_n1: 1,
      activo: true,
    };

    prismaMock.$queryRaw
      .mockResolvedValueOnce([movimientoFrutaYVerdura])
      .mockResolvedValueOnce([{ total: 1n }]);

    const resultado = await repository.listar(idUsuario, {
      categoriaN1: 20000,
    });

    expect(resultado.total).toBe(1);
    expect(resultado.datos).toHaveLength(1);
    expect(resultado.datos[0].codCategoria).toBe(20101);
    expect(resultado.datos[0].categoria.codN1).toBe(20000);
    expect(resultado.datos[0].categoria.dscN1).toBe('Alimentación');
    expect(resultado.datos[0].categoria.codN3).toBe(20101);
    expect(resultado.datos[0].categoria.dscN3).toBe('Fruta y verdura');

    const llamadaDatos = prismaMock.$queryRaw.mock.calls[0];
    const primerArg = llamadaDatos[0];
    const sqlTexto = Array.isArray(primerArg)
      ? primerArg.join(' ')
      : ((primerArg as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArg as { text?: string })?.text ?? '');

    expect(sqlTexto).toContain('v.cod_categoria_n1 =');
    expect(sqlTexto).not.toContain('m.cod_categoria =');

    const valores = Array.isArray(primerArg) ? llamadaDatos.slice(1) : ((primerArg as { values?: unknown[] })?.values ?? llamadaDatos.slice(1));
    expect(valores).toContain(20000);
  });

  it('permite combinar filtros de niveles de categoría simultáneamente con AND (RF-064)', async () => {
    prismaMock.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ total: 0n }]);

    await repository.listar(idUsuario, {
      categoriaN1: 20000,
      categoriaN2: 20100,
      categoriaN3: 20101,
    });

    const llamada = prismaMock.$queryRaw.mock.calls[0];
    const primerArg = llamada[0];
    const sqlTexto = Array.isArray(primerArg)
      ? primerArg.join(' ')
      : ((primerArg as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArg as { text?: string })?.text ?? '');

    expect(sqlTexto).toContain('v.cod_categoria_n1 =');
    expect(sqlTexto).toContain('v.cod_categoria_n2 =');
    expect(sqlTexto).toContain('v.cod_categoria_n3 =');

    const valores = Array.isArray(primerArg) ? llamada.slice(1) : ((primerArg as { values?: unknown[] })?.values ?? llamada.slice(1));
    expect(valores).toContain(20000);
    expect(valores).toContain(20100);
    expect(valores).toContain(20101);
  });

  it('aplica filtro por rango de fechas desde y hasta inclusivos, opcionales y combinados con AND (RF-055, RF-064)', async () => {
    prismaMock.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ total: 0n }]);

    await repository.listar(idUsuario, {
      desde: '2026-10-01',
      hasta: '2026-10-15',
      categoriaN1: 20000,
    });

    const llamada = prismaMock.$queryRaw.mock.calls[0];
    const primerArg = llamada[0];
    const sqlTexto = Array.isArray(primerArg)
      ? primerArg.join(' ')
      : ((primerArg as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArg as { text?: string })?.text ?? '');

    expect(sqlTexto).toContain('m.fecha_movimiento >=');
    expect(sqlTexto).toContain('m.fecha_movimiento <=');

    const valores = Array.isArray(primerArg) ? llamada.slice(1) : ((primerArg as { values?: unknown[] })?.values ?? llamada.slice(1));
    expect(valores).toContain('2026-10-01');
    expect(valores).toContain('2026-10-15');
    expect(valores).toContain(20000);
  });

  it('permite omitir desde o hasta individualmente de forma opcional (RF-055)', async () => {
    prismaMock.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ total: 0n }]);

    await repository.listar(idUsuario, {
      desde: '2026-10-01',
    });

    const llamadaSoloDesde = prismaMock.$queryRaw.mock.calls[0];
    const primerArgDesde = llamadaSoloDesde[0];
    const valoresDesde = Array.isArray(primerArgDesde)
      ? llamadaSoloDesde.slice(1)
      : ((primerArgDesde as { values?: unknown[] })?.values ?? llamadaSoloDesde.slice(1));

    expect(valoresDesde).toContain('2026-10-01');
    expect(valoresDesde).toContain(null);
  });

  it('busca insensible a mayusculas y acentos en descripcion de movimiento y categorias, y calcula el total de todas las coincidencias', async () => {
    const movimientoCafe: FilaMovimientoDb = {
      id_movimiento: 301n,
      cod_publico: 'uuid-301',
      id_user: idUsuario,
      tipo_movimiento: 'gasto',
      dsc_movimiento: 'Café expreso y tostada',
      value_movimiento: new Prisma.Decimal('2.80'),
      cod_moneda: 'EUR',
      fecha_movimiento: '2026-10-16',
      cod_categoria: 20201,
      created_at: new Date('2026-10-16T08:30:00.000Z'),
      updated_at: new Date('2026-10-16T08:30:00.000Z'),
      cod_categoria_n1: 20000,
      dsc_categoria_n1: 'Alimentación',
      cod_categoria_n2: 20200,
      dsc_categoria_n2: 'Restauración',
      cod_categoria_n3: 20201,
      dsc_categoria_n3: 'Cafeterías',
      cod_icono_n1: 2,
      activo: true,
    };

    prismaMock.$queryRaw
      .mockResolvedValueOnce([movimientoCafe])
      .mockResolvedValueOnce([{ total: 25n }]);

    const resultado = await repository.listar(idUsuario, {
      limite: 20,
      desplazamiento: 0,
      busqueda: 'cafe',
    });

    expect(resultado.total).toBe(25);
    expect(resultado.datos).toHaveLength(1);
    expect(resultado.datos[0].dscMovimiento).toBe('Café expreso y tostada');

    const llamadaDatos = prismaMock.$queryRaw.mock.calls[0];
    const primerArg = llamadaDatos[0];
    const sqlTexto = Array.isArray(primerArg)
      ? primerArg.join(' ')
      : ((primerArg as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArg as { text?: string })?.text ?? '');

    expect(sqlTexto).toContain('f_unaccent(lower(m.dsc_movimiento)) LIKE');
    expect(sqlTexto).toContain('f_unaccent(lower(v.dsc_categoria_n1)) LIKE');
    expect(sqlTexto).toContain('f_unaccent(lower(v.dsc_categoria_n2)) LIKE');
    expect(sqlTexto).toContain('f_unaccent(lower(v.dsc_categoria_n3)) LIKE');

    const llamadaTotal = prismaMock.$queryRaw.mock.calls[1];
    const primerArgTotal = llamadaTotal[0];
    const sqlTotal = Array.isArray(primerArgTotal)
      ? primerArgTotal.join(' ')
      : ((primerArgTotal as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArgTotal as { text?: string })?.text ?? '');

    expect(sqlTotal).toContain('COUNT(*)::bigint AS total');
    expect(sqlTotal).toContain('f_unaccent(lower(m.dsc_movimiento)) LIKE');
  });

  describe('Filtro por tipo de movimiento (T135, RF-050, RF-055, RF-064)', () => {
    it('tipo omitido devuelve los dos tipos pasando null al parámetro SQL', async () => {
      prismaMock.$queryRaw
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([{ total: 0n }]);

      await repository.listar(idUsuario, {});

      const llamadaDatos = prismaMock.$queryRaw.mock.calls[0];
      const primerArg = llamadaDatos[0];
      const sqlTexto = Array.isArray(primerArg)
        ? primerArg.join(' ')
        : ((primerArg as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArg as { text?: string })?.text ?? '');

      expect(sqlTexto).toContain('m.tipo_movimiento =');
      const valores = Array.isArray(primerArg) ? llamadaDatos.slice(1) : ((primerArg as { values?: unknown[] })?.values ?? llamadaDatos.slice(1));
      expect(valores).toContain(null);
    });

    it('tipo con valor filtra exclusivamente ese tipo y se combina con otros filtros (RF-064)', async () => {
      prismaMock.$queryRaw
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([{ total: 0n }]);

      await repository.listar(idUsuario, {
        tipo: 'ingreso',
        categoriaN1: 500000,
        desde: '2026-01-01',
      });

      const llamadaDatos = prismaMock.$queryRaw.mock.calls[0];
      const primerArg = llamadaDatos[0];
      const sqlTexto = Array.isArray(primerArg)
        ? primerArg.join(' ')
        : ((primerArg as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArg as { text?: string })?.text ?? '');

      expect(sqlTexto).toContain('m.tipo_movimiento =');
      expect(sqlTexto).toContain('v.cod_categoria_n1 =');
      expect(sqlTexto).toContain('m.fecha_movimiento >=');

      const valores = Array.isArray(primerArg) ? llamadaDatos.slice(1) : ((primerArg as { values?: unknown[] })?.values ?? llamadaDatos.slice(1));
      expect(valores).toContain('ingreso');
      expect(valores).toContain(500000);
      expect(valores).toContain('2026-01-01');
    });
  });
});
