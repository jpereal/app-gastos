import { describe, expect, it, vi, beforeEach } from 'vitest';
import { Prisma } from '@prisma/client';

import { ListaRepository } from './lista.repository';
import type { PrismaService } from '../prisma/prisma.service';

describe('ListaRepository (T065)', () => {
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

  it('une contra v_categoria_plana, ordena por los tres criterios y devuelve el bloque con total (T065 criterio ✓, H-08)', async () => {
    const filaSimulada = {
      id_gasto: 101n,
      id_user: idUsuario,
      dsc_gasto: 'Compra en frutería',
      value_gasto: new Prisma.Decimal('14.20'),
      cod_moneda: 'EUR',
      fecha_gasto: '2026-10-15',
      cod_categoria: 20100,
      created_at: new Date('2026-10-15T10:00:00.000Z'),
      updated_at: new Date('2026-10-15T10:00:00.000Z'),
      cod_categoria_n1: 20000,
      dsc_categoria_n1: 'Alimentación',
      cod_categoria_n2: 20100,
      dsc_categoria_n2: 'Supermercado',
      cod_categoria_n3: null,
      dsc_categoria_n3: null,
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
      codCategoria: 20100,
      categoria: {
        codN1: 20000,
        dscN1: 'Alimentación',
        codN2: 20100,
        dscN2: 'Supermercado',
        codN3: null,
        dscN3: null,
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

    // Criterio 1: Unión contra la vista plana
    expect(sqlTexto).toContain('JOIN v_categoria_plana v ON v.cod_categoria = g.cod_categoria');

    // Criterio 2: Orden determinista por los tres criterios en orden descendente
    expect(sqlTexto).toContain('ORDER BY g.fecha_gasto DESC, g.created_at DESC, g.id_gasto DESC');

    // Criterio 3: Filtro por sujeto del token
    expect(sqlTexto).toContain('g.id_user =');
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

    // Verificar que el parámetro de búsqueda fue escapado a '50\\%\\_descuento'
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

  it('filtra contra las columnas de nivel de v_categoria_plana de modo que filtrar por Alimentacion devuelve tambien gastos de Fruta y verdura (T084 criterio ✓, RF-055, RF-062, RF-064, RN-013)', async () => {
    // Gasto en Fruta y verdura (nivel 3, cod 20101) con padre Supermercado (20100) y abuelo Alimentacion (20000)
    const gastoFrutaYVerdura = {
      id_gasto: 205n,
      id_user: idUsuario,
      dsc_gasto: 'Manzanas y peras',
      value_gasto: new Prisma.Decimal('6.50'),
      cod_moneda: 'EUR',
      fecha_gasto: '2026-10-16',
      cod_categoria: 20101, // Nivel 3
      created_at: new Date('2026-10-16T09:00:00.000Z'),
      updated_at: new Date('2026-10-16T09:00:00.000Z'),
      cod_categoria_n1: 20000,
      dsc_categoria_n1: 'Alimentación',
      cod_categoria_n2: 20100,
      dsc_categoria_n2: 'Supermercado',
      cod_categoria_n3: 20101,
      dsc_categoria_n3: 'Fruta y verdura',
    };

    prismaMock.$queryRaw
      .mockResolvedValueOnce([gastoFrutaYVerdura])
      .mockResolvedValueOnce([{ total: 1n }]);

    // Filtrar por categoría N1 (Alimentación: 20000)
    const resultado = await repository.listar(idUsuario, {
      categoriaN1: 20000,
    });

    expect(resultado.total).toBe(1);
    expect(resultado.datos).toHaveLength(1);
    expect(resultado.datos[0].codCategoria).toBe(20101); // Es de Fruta y verdura
    expect(resultado.datos[0].categoria.codN1).toBe(20000); // Pertenece a Alimentación en N1
    expect(resultado.datos[0].categoria.dscN1).toBe('Alimentación');
    expect(resultado.datos[0].categoria.codN3).toBe(20101);
    expect(resultado.datos[0].categoria.dscN3).toBe('Fruta y verdura');

    // Comprobar que las consultas filtran contra v.cod_categoria_n1 y no contra g.cod_categoria
    const llamadaDatos = prismaMock.$queryRaw.mock.calls[0];
    const primerArg = llamadaDatos[0];
    const sqlTexto = Array.isArray(primerArg)
      ? primerArg.join(' ')
      : ((primerArg as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArg as { text?: string })?.text ?? '');

    expect(sqlTexto).toContain('v.cod_categoria_n1 =');
    expect(sqlTexto).not.toContain('g.cod_categoria =');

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

  it('aplica filtro por rango de fechas desde y hasta inclusivos, opcionales y combinados con AND (T085 criterio ✓, RF-055, RF-064)', async () => {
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

    // Criterio ✓: desde y hasta inclusivos (>= y <=) y combinables con los demás con AND
    expect(sqlTexto).toContain('g.fecha_gasto >=');
    expect(sqlTexto).toContain('g.fecha_gasto <=');
    expect(sqlTexto).toContain('AND (');

    const valores = Array.isArray(primerArg) ? llamada.slice(1) : ((primerArg as { values?: unknown[] })?.values ?? llamada.slice(1));
    expect(valores).toContain('2026-10-01');
    expect(valores).toContain('2026-10-15');
    expect(valores).toContain(20000);
  });

  it('permite omitir desde o hasta individualmente de forma opcional (RF-055)', async () => {
    prismaMock.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ total: 0n }]);

    // Solo desde
    await repository.listar(idUsuario, {
      desde: '2026-10-01',
    });

    const llamadaSoloDesde = prismaMock.$queryRaw.mock.calls[0];
    const primerArgDesde = llamadaSoloDesde[0];
    const valoresDesde = Array.isArray(primerArgDesde)
      ? llamadaSoloDesde.slice(1)
      : ((primerArgDesde as { values?: unknown[] })?.values ?? llamadaSoloDesde.slice(1));

    expect(valoresDesde).toContain('2026-10-01');
    expect(valoresDesde).toContain(null); // hasta es null (opcional con IS NULL OR)
  });

  it('busca insensible a mayusculas y acentos en descripcion de gasto y categorias, y calcula el total de todas las coincidencias (T086 criterio ✓, RF-054, RF-056, RF-065)', async () => {
    const gastoCafe = {
      id_gasto: 301n,
      id_user: idUsuario,
      dsc_gasto: 'Café expreso y tostada',
      value_gasto: new Prisma.Decimal('2.80'),
      cod_moneda: 'EUR',
      fecha_gasto: '2026-10-16',
      cod_categoria: 20201,
      created_at: new Date('2026-10-16T08:30:00.000Z'),
      updated_at: new Date('2026-10-16T08:30:00.000Z'),
      cod_categoria_n1: 20000,
      dsc_categoria_n1: 'Alimentación',
      cod_categoria_n2: 20200,
      dsc_categoria_n2: 'Restauración',
      cod_categoria_n3: 20201,
      dsc_categoria_n3: 'Cafeterías',
    };

    // Simulamos que hay 25 coincidencias totales en la base de datos (opera sobre el total, no solo el bloque de 20)
    prismaMock.$queryRaw
      .mockResolvedValueOnce([gastoCafe])
      .mockResolvedValueOnce([{ total: 25n }]);

    const resultado = await repository.listar(idUsuario, {
      limite: 20,
      desplazamiento: 0,
      busqueda: 'cafe',
    });

    expect(resultado.total).toBe(25);
    expect(resultado.datos).toHaveLength(1);
    expect(resultado.datos[0].dscGasto).toBe('Café expreso y tostada');

    // Comprobar SQL de búsqueda: insensible a acentos y mayúsculas sobre descripción y los 3 niveles de categoría
    const llamadaDatos = prismaMock.$queryRaw.mock.calls[0];
    const primerArg = llamadaDatos[0];
    const sqlTexto = Array.isArray(primerArg)
      ? primerArg.join(' ')
      : ((primerArg as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArg as { text?: string })?.text ?? '');

    expect(sqlTexto).toContain('f_unaccent(lower(g.dsc_gasto)) LIKE');
    expect(sqlTexto).toContain('f_unaccent(lower(v.dsc_categoria_n1)) LIKE');
    expect(sqlTexto).toContain('f_unaccent(lower(v.dsc_categoria_n2)) LIKE');
    expect(sqlTexto).toContain('f_unaccent(lower(v.dsc_categoria_n3)) LIKE');

    // Comprobar que la consulta de total aplica exactamente el mismo filtro de búsqueda
    const llamadaTotal = prismaMock.$queryRaw.mock.calls[1];
    const primerArgTotal = llamadaTotal[0];
    const sqlTotal = Array.isArray(primerArgTotal)
      ? primerArgTotal.join(' ')
      : ((primerArgTotal as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArgTotal as { text?: string })?.text ?? '');

    expect(sqlTotal).toContain('COUNT(*)::bigint AS total');
    expect(sqlTotal).toContain('f_unaccent(lower(g.dsc_gasto)) LIKE');
  });
});
