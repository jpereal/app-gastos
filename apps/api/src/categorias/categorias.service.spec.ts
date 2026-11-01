import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { CategoriaPropia } from '@gastos/shared';

import { CategoriasService } from './categorias.service';
import type { CategoriasRepository } from './categorias.repository';

describe('T155 · CategoriasService', () => {
  let service: CategoriasService;
  let repositoryMock: {
    listarPropias: ReturnType<typeof vi.fn>;
  };

  const idUser = '11111111-1111-4111-8111-111111111111';

  beforeEach(() => {
    repositoryMock = {
      listarPropias: vi.fn(),
    };

    service = new CategoriasService(repositoryMock as unknown as CategoriasRepository);
  });

  it('listarPropias delega en el repositorio con el idUser recibido', async () => {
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
        tieneMovimientosEnRama: false,
      },
    ];

    repositoryMock.listarPropias.mockResolvedValue(listaMock);

    const resultado = await service.listarPropias(idUser);

    expect(resultado).toEqual(listaMock);
    expect(repositoryMock.listarPropias).toHaveBeenCalledWith(idUser);
  });
});
