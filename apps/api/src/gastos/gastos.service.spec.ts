import { describe, expect, it, vi, beforeEach } from 'vitest';

import { GastosService } from './gastos.service';
import type { GastosRepository } from './gastos.repository';
import type { AuthRepository } from '../auth/auth.repository';
import type { CatalogosRepository } from '../catalogos/catalogos.repository';
import { ErrorAplicacionException } from '../common/error.filter';

describe('GastosService.crear', () => {
  let service: GastosService;
  let gastosRepoMock: {
    crear: ReturnType<typeof vi.fn>;
    buscarPorId: ReturnType<typeof vi.fn>;
  };
  let authRepoMock: {
    buscarPorId: ReturnType<typeof vi.fn>;
  };
  let catalogosRepoMock: {
    buscarCategoria: ReturnType<typeof vi.fn>;
  };

  const idUsuario = 'user-123-uuid';

  beforeEach(() => {
    gastosRepoMock = {
      crear: vi.fn(),
      buscarPorId: vi.fn(),
    };
    authRepoMock = {
      buscarPorId: vi.fn().mockResolvedValue({
        idUser: idUsuario,
        codMoneda: 'EUR',
      }),
    };
    catalogosRepoMock = {
      buscarCategoria: vi.fn().mockResolvedValue({
        codCategoria: 10,
        dscCategoria: 'Supermercado',
        nivel: 2,
        codPadre: 1,
        orden: 1,
      }),
    };

    service = new GastosService(
      gastosRepoMock as unknown as GastosRepository,
      authRepoMock as unknown as AuthRepository,
      catalogosRepoMock as unknown as CatalogosRepository,
    );
  });

  it('asigna la moneda del perfil del usuario sin solicitarla en el formulario (RF-078)', async () => {
    gastosRepoMock.crear.mockResolvedValue({
      idGasto: 1,
      dscGasto: 'Compra semanal',
      valueGasto: '25.00',
      codMoneda: 'EUR',
      fechaGasto: '2026-10-15',
      codCategoria: 10,
      categoria: {
        codN1: 1,
        dscN1: 'Alimentación',
        codN2: 10,
        dscN2: 'Supermercado',
        codN3: null,
        dscN3: null,
      },
      createdAt: '2026-10-15T10:00:00.000Z',
      updatedAt: '2026-10-15T10:00:00.000Z',
    });

    const resultado = await service.crear(idUsuario, {
      dscGasto: 'Compra semanal',
      valueGasto: '25.00',
      fechaGasto: '2026-10-15',
      codCategoria: 10,
    });

    expect(authRepoMock.buscarPorId).toHaveBeenCalledWith(idUsuario);
    expect(gastosRepoMock.crear).toHaveBeenCalledWith(
      idUsuario,
      expect.objectContaining({
        codMoneda: 'EUR',
      }),
    );
    expect(resultado.codMoneda).toBe('EUR');
  });

  it('rechaza una fecha futura con error de validación (RF-077)', async () => {
    await expect(
      service.crear(idUsuario, {
        dscGasto: 'Gasto del futuro',
        valueGasto: '15.00',
        fechaGasto: '2099-01-01',
        codCategoria: 10,
      }),
    ).rejects.toThrow(ErrorAplicacionException);

    expect(gastosRepoMock.crear).not.toHaveBeenCalled();
  });

  it('rechaza una categoría inexistente o inactiva (RF-071)', async () => {
    catalogosRepoMock.buscarCategoria.mockResolvedValue(null);

    await expect(
      service.crear(idUsuario, {
        dscGasto: 'Gasto',
        valueGasto: '10.00',
        fechaGasto: '2026-10-15',
        codCategoria: 9999,
      }),
    ).rejects.toThrow(ErrorAplicacionException);

    expect(gastosRepoMock.crear).not.toHaveBeenCalled();
  });

  it('rechaza descripción vacía o de solo espacios (RF-070)', async () => {
    await expect(
      service.crear(idUsuario, {
        dscGasto: '   ',
        valueGasto: '10.00',
        fechaGasto: '2026-10-15',
        codCategoria: 10,
      }),
    ).rejects.toThrow(ErrorAplicacionException);

    expect(gastosRepoMock.crear).not.toHaveBeenCalled();
  });
});
