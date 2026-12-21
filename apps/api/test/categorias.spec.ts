import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';

import type { Categoria } from '@gastos/shared';

import { CategoriasController } from '../src/catalogos/categorias.controller';
import { CatalogosService } from '../src/catalogos/catalogos.service';
import { CatalogosRepository } from '../src/catalogos/catalogos.repository';
import type { PrismaService } from '../src/prisma/prisma.service';
import type { ConfiguracionEntorno } from '../src/config/env';

describe('T128 · Catálogo de categorías con tipo e icono (RF-071, RF-072, RN-005, RN-018)', () => {
  let catalogosServiceMock: {
    listarCategorias: ReturnType<typeof vi.fn>;
  };
  let categoriasController: CategoriasController;

  // Generamos un lote simulado de 147 nodos con jerarquía y tipos (gasto e ingreso)
  const categoriasMock: Categoria[] = Array.from({ length: 147 }, (_, i) => {
    const id = i + 1;
    let nivel = 1;
    let codPadre: number | null = null;
    const tipoMovimiento = id <= 120 ? 'gasto' : 'ingreso';

    if (id > 15 && id <= 50) {
      nivel = 2;
      codPadre = (id % 15) + 1;
    } else if (id > 50) {
      nivel = 3;
      codPadre = (id % 35) + 16;
    }

    return {
      codCategoria: id,
      codPadre,
      tipoMovimiento,
      nivel,
      dscCategoria: `Categoría ${id}`,
      orden: i,
      codIcono: nivel === 1 ? (id % 30) + 1 : null,
    };
  });

  const configMock: ConfiguracionEntorno = {
    DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
    DATABASE_URL_UNPOOLED: 'postgresql://test:test@localhost:5432/test',
    JWT_SECRET: 'clave-secreta-de-prueba-muy-larga-y-segura-32-chars',
    JWT_ACCESS_TTL: '15m',
    JWT_REFRESH_TTL: '7d',
    CORS_ORIGIN: 'http://localhost:4200',
    NODE_ENV: 'test',
    accessTtlMs: 900_000,
    refreshTtlMs: 604_800_000,
    PROCESO_PROGRAMADO_ACTIVO: false,
    CORREO_TRANSPORTE: 'simulado',
    CORREO_REMITENTE: 'no-responder@puntoclaro.es',
    URL_PUBLICA: 'http://localhost:4200',
  };

  beforeEach(() => {
    catalogosServiceMock = {
      listarCategorias: vi.fn(),
    };

    categoriasController = new CategoriasController(
      catalogosServiceMock as unknown as CatalogosService,
      configMock,
    );
  });

  it('devuelve los 147 nodos activos de ambos tipos en una sola llamada con codPadre, nivel, tipo y codIcono', async () => {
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
    for (const nodo of resultado as Categoria[]) {
      expect(nodo).toHaveProperty('codCategoria');
      expect(nodo).toHaveProperty('codPadre');
      expect(nodo).toHaveProperty('tipoMovimiento');
      expect(['gasto', 'ingreso']).toContain(nodo.tipoMovimiento);
      expect(nodo).toHaveProperty('nivel');
      expect(nodo).toHaveProperty('dscCategoria');
      expect(nodo).toHaveProperty('orden');
      expect(nodo).toHaveProperty('codIcono');
      expect([1, 2, 3]).toContain(nodo.nivel);
      if (nodo.nivel === 1) {
        expect(nodo.codIcono).not.toBeNull();
      } else {
        expect(nodo.codIcono).toBeNull();
      }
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
    const statusMock = vi.fn().mockReturnThis();
    const reqMock2 = {
      headers: { 'if-none-match': etag },
    } as unknown as Request;
    const resMock2 = {
      setHeader: vi.fn(),
      status: statusMock,
    } as unknown as Response;

    const resultado = await categoriasController.listar(reqMock2, resMock2);

    expect(statusMock).toHaveBeenCalledWith(HttpStatus.NOT_MODIFIED);
    expect(resultado).toBeUndefined();
  });

  it('CatalogosRepository consulta solo las categorías del sistema (idUser IS NULL) y activas, con tipo e icono', async () => {
    const prismaMock = {
      categoria: {
        findMany: vi.fn().mockResolvedValue([
          {
            codCategoria: 1,
            codPadre: null,
            tipoMovimiento: 'gasto',
            idUser: null,
            nivel: 1,
            dscCategoria: 'Alimentación',
            orden: 1,
            activo: true,
            codIcono: 1,
          },
          {
            codCategoria: 201,
            codPadre: null,
            tipoMovimiento: 'ingreso',
            idUser: null,
            nivel: 1,
            dscCategoria: 'Nómina',
            orden: 1,
            activo: true,
            codIcono: 21,
          },
          {
            codCategoria: 2,
            codPadre: 1,
            tipoMovimiento: 'gasto',
            idUser: null,
            nivel: 2,
            dscCategoria: 'Supermercado',
            orden: 1,
            activo: true,
            codIcono: null,
          },
        ]),
      },
    };

    const repository = new CatalogosRepository(prismaMock as unknown as PrismaService);
    const resultado = await repository.listarCategorias();

    expect(prismaMock.categoria.findMany).toHaveBeenCalledWith({
      where: {
        idUser: null,
        activo: true,
      },
      orderBy: [{ nivel: 'asc' }, { orden: 'asc' }, { codCategoria: 'asc' }],
    });
    expect(resultado).toEqual([
      {
        codCategoria: 1,
        codPadre: null,
        tipoMovimiento: 'gasto',
        nivel: 1,
        dscCategoria: 'Alimentación',
        orden: 1,
        codIcono: 1,
      },
      {
        codCategoria: 201,
        codPadre: null,
        tipoMovimiento: 'ingreso',
        nivel: 1,
        dscCategoria: 'Nómina',
        orden: 1,
        codIcono: 21,
      },
      {
        codCategoria: 2,
        codPadre: 1,
        tipoMovimiento: 'gasto',
        nivel: 2,
        dscCategoria: 'Supermercado',
        orden: 1,
        codIcono: null,
      },
    ]);
  });
});
