import { describe, expect, it, vi, beforeEach } from 'vitest';
import { Prisma } from '@prisma/client';

import { ListaRepository } from './lista.repository';
import type { PrismaService } from '../prisma/prisma.service';
import type { FilaMovimientoDb } from './movimiento-db.mapeador';
import { codificarCursor, decodificarCursor } from './cursor';
import { ErrorAplicacionException } from '../common/error.filter';

describe('ListaRepository (T146, RF-050 a RF-053, RF-067, D-20)', () => {
  let repository: ListaRepository;
  let prismaMock: {
    $queryRaw: ReturnType<typeof vi.fn>;
  };

  const idUsuario = 'a0000000-0000-0000-0000-000000000001';

  beforeEach(() => {
    prismaMock = {
      $queryRaw: vi.fn(),
    };
    repository = new ListaRepository(prismaMock as unknown as PrismaService);
  });

  const crearFila = (indice: number, fecha = '2026-10-15'): FilaMovimientoDb => ({
    id_movimiento: BigInt(indice),
    cod_publico: `a3f2c891-0000-0000-0000-${String(indice).padStart(12, '0')}`,
    id_user: idUsuario,
    tipo_movimiento: 'gasto',
    dsc_movimiento: `Movimiento ${indice}`,
    value_movimiento: new Prisma.Decimal('14.20'),
    cod_moneda: 'EUR',
    fecha_movimiento: fecha,
    cod_categoria: 20100,
    created_at: `2026-10-15T10:00:00.${String(indice).padStart(6, '0')}Z`,
    updated_at: `2026-10-15T10:00:00.${String(indice).padStart(6, '0')}Z`,
    cod_categoria_n1: 20000,
    dsc_categoria_n1: 'Alimentación',
    cod_categoria_n2: 20100,
    dsc_categoria_n2: 'Supermercado',
    cod_categoria_n3: null,
    dsc_categoria_n3: null,
    cod_icono_n1: 1,
    activo: true,
  });

  it('ordena por los tres criterios y pide 21 filas para devolver 20 con siguienteCursor (D-20)', async () => {
    // 21 filas simuladas para límite 20
    const filasSimuladas = Array.from({ length: 21 }, (_, i) => crearFila(i + 1));

    prismaMock.$queryRaw.mockResolvedValueOnce(filasSimuladas);

    const resultado = await repository.listar(idUsuario, { limite: 20 });

    expect(prismaMock.$queryRaw).toHaveBeenCalledTimes(1);
    expect(resultado.datos).toHaveLength(20);
    expect(resultado.siguienteCursor).not.toBeNull();

    // El cursor debe corresponder al vigésimo elemento
    const vigesimo = resultado.datos[19];
    const cursorDecodificado = decodificarCursor(resultado.siguienteCursor!);
    expect(cursorDecodificado.codPublico).toBe(vigesimo.codPublico);
    expect(cursorDecodificado.fechaMovimiento).toBe(vigesimo.fechaMovimiento);
    expect(cursorDecodificado.createdAt).toBe(vigesimo.createdAt);

    // Sin desplazamiento ni total
    expect((resultado as Record<string, unknown>)['total']).toBeUndefined();
    expect((resultado as Record<string, unknown>)['desplazamiento']).toBeUndefined();

    // Verificación del SQL emitido
    const llamada = prismaMock.$queryRaw.mock.calls[0];
    const primerArg = llamada[0];
    const sqlTexto = Array.isArray(primerArg)
      ? primerArg.join(' ')
      : ((primerArg as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArg as { text?: string })?.text ?? '');

    expect(sqlTexto).toContain('ORDER BY m.fecha_movimiento DESC, m.created_at DESC, m.cod_publico DESC');
    expect(sqlTexto).toContain('LIMIT');
    expect(sqlTexto).toContain('(m.fecha_movimiento, m.created_at, m.cod_publico) <');
    expect(sqlTexto).not.toContain('OFFSET');
    expect(sqlTexto).not.toContain('COUNT(');
  });

  it('devuelve siguienteCursor null si se devuelven 20 filas o menos (fin de la lista)', async () => {
    const filasSimuladas = Array.from({ length: 15 }, (_, i) => crearFila(i + 1));
    prismaMock.$queryRaw.mockResolvedValueOnce(filasSimuladas);

    const resultado = await repository.listar(idUsuario, { limite: 20 });

    expect(resultado.datos).toHaveLength(15);
    expect(resultado.siguienteCursor).toBeNull();
  });

  it('devuelve datos vacíos y siguienteCursor null si no hay filas', async () => {
    prismaMock.$queryRaw.mockResolvedValueOnce([]);

    const resultado = await repository.listar(idUsuario, { limite: 20 });

    expect(resultado.datos).toEqual([]);
    expect(resultado.siguienteCursor).toBeNull();
  });

  it('pasa los parámetros de cursor a la comparación de tupla en SQL cuando se proporciona cursor', async () => {
    const cursor = codificarCursor({
      fechaMovimiento: '2026-10-15',
      createdAt: '2026-10-15T10:00:00.000020Z',
      codPublico: 'a3f2c891-0000-0000-0000-000000000020',
    });

    prismaMock.$queryRaw.mockResolvedValueOnce([crearFila(21)]);

    await repository.listar(idUsuario, { limite: 20, cursor });

    const llamada = prismaMock.$queryRaw.mock.calls[0];
    const primerArg = llamada[0];
    const valores = Array.isArray(primerArg)
      ? llamada.slice(1)
      : ((primerArg as { values?: unknown[] })?.values ?? llamada.slice(1));

    expect(valores).toContain('2026-10-15');
    expect(valores).toContain('2026-10-15T10:00:00.000020Z');
    expect(valores).toContain('a3f2c891-0000-0000-0000-000000000020');
  });

  it('falla con 400 VALIDACION si el cursor es mal formado', async () => {
    await expect(
      repository.listar(idUsuario, { limite: 20, cursor: 'invalido-no-base64' }),
    ).rejects.toThrow(ErrorAplicacionException);
  });

  it('escapa los caracteres comodín % y _ en la búsqueda textual (RF-054, H-11)', async () => {
    prismaMock.$queryRaw.mockResolvedValueOnce([]);

    await repository.listar(idUsuario, {
      limite: 20,
      busqueda: '50%_descuento',
    });

    const llamada = prismaMock.$queryRaw.mock.calls[0];
    const primerArg = llamada[0];
    const valores = Array.isArray(primerArg)
      ? llamada.slice(1)
      : ((primerArg as { values?: unknown[] })?.values ?? llamada.slice(1));
    expect(valores).toContain('50\\%\\_descuento');
  });

  it('filtra contra las columnas de nivel de v_categoria_plana (RF-062)', async () => {
    prismaMock.$queryRaw.mockResolvedValueOnce([crearFila(1)]);

    const resultado = await repository.listar(idUsuario, {
      categoriaN1: 20000,
    });

    expect(resultado.datos).toHaveLength(1);

    const llamada = prismaMock.$queryRaw.mock.calls[0];
    const primerArg = llamada[0];
    const sqlTexto = Array.isArray(primerArg)
      ? primerArg.join(' ')
      : ((primerArg as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArg as { text?: string })?.text ?? '');

    expect(sqlTexto).toContain('v.cod_categoria_n1 =');
    expect(sqlTexto).not.toContain('m.cod_categoria =');
  });

  it('permite combinar filtros simultáneamente con AND (RF-064)', async () => {
    prismaMock.$queryRaw.mockResolvedValueOnce([]);

    await repository.listar(idUsuario, {
      tipo: 'gasto',
      categoriaN1: 10000,
      categoriaN2: 10100,
      categoriaN3: 10101,
      desde: '2026-10-01',
      hasta: '2026-10-31',
      busqueda: 'alquiler',
    });

    const llamada = prismaMock.$queryRaw.mock.calls[0];
    const primerArg = llamada[0];
    const valores = Array.isArray(primerArg)
      ? llamada.slice(1)
      : ((primerArg as { values?: unknown[] })?.values ?? llamada.slice(1));

    expect(valores).toContain('gasto');
    expect(valores).toContain(10000);
    expect(valores).toContain(10100);
    expect(valores).toContain(10101);
    expect(valores).toContain('2026-10-01');
    expect(valores).toContain('2026-10-31');
    expect(valores).toContain('alquiler');
  });

  describe('T163 · Búsqueda y filtros con categorías propias (RF-054, RF-062, RF-065, RF-176, RN-013)', () => {
    it('la consulta SQL une contra v_categoria_plana y filtra por la dueña (Principio I, RF-176)', async () => {
      prismaMock.$queryRaw.mockResolvedValueOnce([]);

      await repository.listar(idUsuario, { limite: 20 });

      const llamada = prismaMock.$queryRaw.mock.calls[0];
      const primerArg = llamada[0];
      const sqlTexto = Array.isArray(primerArg)
        ? primerArg.join(' ')
        : ((primerArg as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArg as { text?: string })?.text ?? '');

      expect(sqlTexto).toContain('JOIN v_categoria_plana v ON v.cod_categoria = m.cod_categoria');
      expect(sqlTexto).toContain('(v.id_user IS NULL OR v.id_user =');
      expect(sqlTexto).toContain('m.id_user =');
    });

    it('la condición de búsqueda SQL cubre descripción y niveles 1, 2 y 3 con f_unaccent y lower (RF-054, RF-065)', async () => {
      prismaMock.$queryRaw.mockResolvedValueOnce([]);

      await repository.listar(idUsuario, { busqueda: 'jardineria' });

      const llamada = prismaMock.$queryRaw.mock.calls[0];
      const primerArg = llamada[0];
      const sqlTexto = Array.isArray(primerArg)
        ? primerArg.join(' ')
        : ((primerArg as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArg as { text?: string })?.text ?? '');

      expect(sqlTexto).toContain('f_unaccent(lower(m.dsc_movimiento)) LIKE');
      expect(sqlTexto).toContain('f_unaccent(lower(v.dsc_categoria_n1)) LIKE');
      expect(sqlTexto).toContain('f_unaccent(lower(v.dsc_categoria_n2)) LIKE');
      expect(sqlTexto).toContain('f_unaccent(lower(v.dsc_categoria_n3)) LIKE');
    });

    it('los filtros por nivel usan v.cod_categoria_n1, n2 y n3 para incluir descendientes (RF-062, RN-013)', async () => {
      prismaMock.$queryRaw.mockResolvedValueOnce([]);

      await repository.listar(idUsuario, {
        categoriaN1: 10000001,
        categoriaN2: 10000002,
        categoriaN3: 10000003,
      });

      const llamada = prismaMock.$queryRaw.mock.calls[0];
      const primerArg = llamada[0];
      const sqlTexto = Array.isArray(primerArg)
        ? primerArg.join(' ')
        : ((primerArg as { strings?: string[]; text?: string })?.strings?.join(' ') ?? (primerArg as { text?: string })?.text ?? '');

      expect(sqlTexto).toContain('v.cod_categoria_n1 =');
      expect(sqlTexto).toContain('v.cod_categoria_n2 =');
      expect(sqlTexto).toContain('v.cod_categoria_n3 =');
    });
  });
});
