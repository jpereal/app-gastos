import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Recurrente } from '@gastos/shared';
import { RecurrentesController, pipeCodPublico } from './recurrentes.controller';
import type { RecurrentesService } from './recurrentes.service';
import type { CrearRecurrenteDto } from './dto/crear-recurrente.dto';
import type { ActualizarRecurrenteDto } from './dto/actualizar-recurrente.dto';

describe('RecurrentesController (T275, T276, RF-209 a RF-214)', () => {
  let controller: RecurrentesController;
  let mockService: {
    listar: ReturnType<typeof vi.fn>;
    crear: ReturnType<typeof vi.fn>;
    actualizar: ReturnType<typeof vi.fn>;
    eliminar: ReturnType<typeof vi.fn>;
  };

  const idUser = '11111111-1111-1111-1111-111111111111';
  const codPublicoValido = '33333333-3333-3333-3333-333333333333';

  const recurrenteMock: Recurrente = {
    codPublico: codPublicoValido,
    tipoMovimiento: 'gasto',
    dscRecurrente: 'Internet',
    valueRecurrente: '50.00',
    codCategoria: 10,
    categoria: {
      codN1: 1,
      dscN1: 'Hogar',
      codN2: 10,
      dscN2: 'Internet',
      codN3: null,
      dscN3: null,
      codIcono: 3,
      activa: true,
    },
    periodicidad: 'mensual',
    fechaInicio: '2026-01-01',
    fechaFin: null,
    enPausa: false,
    motivoPausa: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  beforeEach(() => {
    mockService = {
      listar: vi.fn(),
      crear: vi.fn(),
      actualizar: vi.fn(),
      eliminar: vi.fn(),
    };
    controller = new RecurrentesController(mockService as unknown as RecurrentesService);
  });

  it('GET /recurrentes delega en el servicio con el id del token', async () => {
    mockService.listar.mockResolvedValue([recurrenteMock]);

    const resultado = await controller.listar(idUser);

    expect(mockService.listar).toHaveBeenCalledWith(idUser);
    expect(resultado).toEqual([recurrenteMock]);
  });

  it('POST /recurrentes delega en el servicio con el id del token y el DTO', async () => {
    mockService.crear.mockResolvedValue(recurrenteMock);

    const dto: CrearRecurrenteDto = {
      tipoMovimiento: 'gasto',
      dscRecurrente: 'Internet',
      valueRecurrente: '50.00',
      codCategoria: 10,
      periodicidad: 'mensual',
      fechaInicio: '2026-01-01',
    };

    const resultado = await controller.crear(idUser, dto);

    expect(mockService.crear).toHaveBeenCalledWith(idUser, dto);
    expect(resultado).toEqual(recurrenteMock);
  });

  it('PATCH /recurrentes/:codPublico delega en el servicio con idUser, codPublico y dto', async () => {
    mockService.actualizar.mockResolvedValue(recurrenteMock);

    const dto: ActualizarRecurrenteDto = {
      dscRecurrente: 'Fibra y móvil',
    };

    const resultado = await controller.actualizar(idUser, codPublicoValido, dto);

    expect(mockService.actualizar).toHaveBeenCalledWith(idUser, codPublicoValido, dto);
    expect(resultado).toEqual(recurrenteMock);
  });

  it('DELETE /recurrentes/:codPublico delega en el servicio con idUser y codPublico', async () => {
    mockService.eliminar.mockResolvedValue(undefined);

    await controller.eliminar(idUser, codPublicoValido);

    expect(mockService.eliminar).toHaveBeenCalledWith(idUser, codPublicoValido);
  });

  describe('pipeCodPublico', () => {
    it('valida un UUID v4 y lo normaliza a minúsculas', () => {
      const uuid = '33333333-3333-3333-3333-333333333333';
      expect(pipeCodPublico.transform(uuid, { type: 'param', data: 'codPublico' })).toBe(uuid);
    });

    it('rechaza una cadena no UUID lanzando 404 NO_ENCONTRADO', () => {
      expect(() =>
        pipeCodPublico.transform('no-es-uuid', { type: 'param', data: 'codPublico' }),
      ).toThrow();
    });
  });
});
