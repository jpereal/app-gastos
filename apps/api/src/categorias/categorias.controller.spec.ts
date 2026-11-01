import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { CategoriaPropia, CategoriaPropiaEntrada } from '@gastos/shared';

import { CategoriasController } from './categorias.controller';
import type { CategoriasService } from './categorias.service';

describe('T155 y T157 · CategoriasController', () => {
  let controller: CategoriasController;
  let serviceMock: {
    listarPropias: ReturnType<typeof vi.fn>;
    crear: ReturnType<typeof vi.fn>;
  };

  const idUser = '11111111-1111-4111-8111-111111111111';

  beforeEach(() => {
    serviceMock = {
      listarPropias: vi.fn(),
      crear: vi.fn(),
    };

    controller = new CategoriasController(serviceMock as unknown as CategoriasService);
  });

  it('GET /categorias/propias devuelve las categorías propias obtenidas del servicio', async () => {
    const listaMock: CategoriaPropia[] = [
      {
        codCategoria: 10000001,
        codPadre: null,
        tipoMovimiento: 'gasto',
        nivel: 1,
        dscCategoria: 'Mascotas',
        orden: 1,
        codIcono: 1,
        activo: true,
        tieneMovimientosEnRama: true,
      },
    ];

    serviceMock.listarPropias.mockResolvedValue(listaMock);

    const resultado = await controller.listar(idUser);

    expect(resultado).toEqual(listaMock);
    expect(serviceMock.listarPropias).toHaveBeenCalledWith(idUser);
  });

  it('POST /categorias/propias llama a crear con el idUser autenticado y el DTO', async () => {
    const entrada: CategoriaPropiaEntrada = {
      tipoMovimiento: 'gasto',
      dscCategoria: 'Mascotas',
      codIcono: 1,
    };

    const creadasMock: CategoriaPropia[] = [
      {
        codCategoria: 10000001,
        codPadre: null,
        tipoMovimiento: 'gasto',
        nivel: 1,
        dscCategoria: 'Mascotas',
        orden: 0,
        codIcono: 1,
        activo: true,
        tieneMovimientosEnRama: false,
      },
    ];

    serviceMock.crear.mockResolvedValue(creadasMock);

    const resultado = await controller.crear(idUser, entrada);

    expect(resultado).toEqual(creadasMock);
    expect(serviceMock.crear).toHaveBeenCalledWith(idUser, entrada);
  });
});
