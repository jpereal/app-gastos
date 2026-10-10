import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';

import type { Categoria } from '@gastos/shared';

import { CategoriasController } from '../src/catalogos/categorias.controller';
import { CatalogosService } from '../src/catalogos/catalogos.service';
import { CatalogosRepository } from '../src/catalogos/catalogos.repository';
import type { PrismaService } from '../src/prisma/prisma.service';

describe('T050 · Ruta del árbol de categorías (RF-071, RF-072)', () => {
  let catalogosServiceMock: {
    listarCategorias: ReturnType<typeof vi.fn>;
  };
  let categoriasController: CategoriasController;

  // Generamos un lote simulado de 147 nodos con jerarquía
  const categoriasMock: Categoria[] = Array.from({ length: 147 }, (_, i) => {
    const id = i + 1;
    let nivel = 1;
    let codPadre: number | null = null;

    if (id > 15 && id <= 50) {
      nivel = 2;
      codPadre = ((id % 15) + 1);
    } else if (id > 50) {
      nivel = 3;
      codPadre = ((id % 35) + 16);
    }

    return {
      codCategoria: id,
      codPadre,
      nivel,
      dscCategoria: `Categoría ${id}`,
      orden: i,
    };
  });

  beforeEach(() => {
    catalogosServiceMock = {
      listarCategorias: vi.fn(),
    };

    categoriasController = new CategoriasController(
      catalogosServiceMock as unknown as CatalogosService,
    );
  });

  it('devuelve los 147 nodos activos en una sola llamada con codPadre y nivel', async () => {
    catalogosServiceMock.listarCategorias.mockResolvedValue(categoriasMock);

    const headersSet: Record<string, string> = {};
    const reqMock = { headers: {} } as Request;
    const resMock = {
      setHeader: vi.fn((clave: string, valor: string) => {
        headersSet[clave.toLowerCase()] = valor;
      }),
      status: vi.fn().mockReturnThis(),
      end: vi.fn(),
    } as unknown as Response;

    const resultado = await categoriasController.listar(reqMock, resMock);

    expect(resultado).toBeDefined();
    expect(resultado).toHaveLength(147);

    // Verificamos que todos los nodos cuentan con las propiedades exigidas
    for (const nodo of (resultado as Categoria[])) {
      expect(nodo).toHaveProperty('codCategoria');
      expect(nodo).toHaveProperty('codPadre');
      expect(nodo).toHaveProperty('nivel');
      expect(nodo).toHaveProperty('dscCategoria');
      expect(nodo).toHaveProperty('orden');
      expect([1, 2, 3]).toContain(nodo.nivel);
    }

    // Cabeceras de caché presentes
    expect(headersSet['cache-control']).toBeDefined();
    expect(headersSet['etag']).toBeDefined();
  });

  it('repetir con If-None-Match devuelve 304 Not Modified sin enviar datos', async () => {
    catalogosServiceMock.listarCategorias.mockResolvedValue(categoriasMock);

    const headersSet: Record<string, string> = {};
    const reqMock1 = { headers: {} } as Request;
    const resMock1 = {
      setHeader: vi.fn((clave: string, valor: string) => {
        headersSet[clave.toLowerCase()] = valor;
      }),
      status: vi.fn().mockReturnThis(),
      end: vi.fn(),
    } as unknown as Response;

    await categoriasController.listar(reqMock1, resMock1);
    const etag = headersSet['etag'];

    // Segunda llamada con ETag
    const endMock = vi.fn();
    const statusMock = vi.fn().mockReturnValue({ end: endMock });
    const reqMock2 = {
      headers: { 'if-none-match': etag },
    } as unknown as Request;
    const resMock2 = {
      setHeader: vi.fn(),
      status: statusMock,
      end: endMock,
    } as unknown as Response;

    const resultado = await categoriasController.listar(reqMock2, resMock2);

    expect(statusMock).toHaveBeenCalledWith(HttpStatus.NOT_MODIFIED);
    expect(endMock).toHaveBeenCalled();
    expect(resultado).toBeUndefined();
  });

  it('CatalogosRepository consulta solo las categorías activas ordenadas por nivel y orden', async () => {
    const prismaMock = {
      categoria: {
        findMany: vi.fn().mockResolvedValue([
          {
            codCategoria: 1,
            codPadre: null,
            nivel: 1,
            dscCategoria: 'Alimentación',
            orden: 1,
            activo: true,
          },
        ]),
      },
    };

    const repository = new CatalogosRepository(prismaMock as unknown as PrismaService);
    const resultado = await repository.listarCategorias();

    expect(prismaMock.categoria.findMany).toHaveBeenCalledWith({
      where: { activo: true },
      orderBy: [{ nivel: 'asc' }, { orden: 'asc' }, { codCategoria: 'asc' }],
    });
    expect(resultado).toEqual([
      {
        codCategoria: 1,
        codPadre: null,
        nivel: 1,
        dscCategoria: 'Alimentación',
        orden: 1,
      },
    ]);
  });
});
