import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { CategoriaPropia } from '@gastos/shared';

import { CategoriasController } from './categorias.controller';
import type { CategoriasService } from './categorias.service';

describe('T155 · CategoriasController (GET /categorias/propias)', () => {
  let controller: CategoriasController;
  let serviceMock: {
    listarPropias: ReturnType<typeof vi.fn>;
  };

  const idUser = '11111111-1111-4111-8111-111111111111';

  beforeEach(() => {
    serviceMock = {
      listarPropias: vi.fn(),
    };

    controller = new CategoriasController(serviceMock as unknown as CategoriasService);
  });

  it('listar devuelve las categorías propias obtenidas del servicio para el usuario autenticado', async () => {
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
});
