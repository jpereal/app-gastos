import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Recurrente } from '@gastos/shared';
import { RecurrentesController } from './recurrentes.controller';
import type { RecurrentesService } from './recurrentes.service';
import type { CrearRecurrenteDto } from './dto/crear-recurrente.dto';

describe('RecurrentesController (T275, RF-209, RF-210, RF-211)', () => {
  let controller: RecurrentesController;
  let mockService: {
    listar: ReturnType<typeof vi.fn>;
    crear: ReturnType<typeof vi.fn>;
  };

  const idUser = '11111111-1111-1111-1111-111111111111';

  const recurrenteMock: Recurrente = {
    codPublico: '33333333-3333-3333-3333-333333333333',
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
    const dto: CrearRecurrenteDto = {
      tipoMovimiento: 'gasto',
      dscRecurrente: 'Internet',
      valueRecurrente: '50.00',
      codCategoria: 10,
      periodicidad: 'mensual',
      fechaInicio: '2026-01-01',
      fechaFin: null,
    };

    mockService.crear.mockResolvedValue(recurrenteMock);

    const resultado = await controller.crear(idUser, dto);

    expect(mockService.crear).toHaveBeenCalledWith(idUser, dto);
    expect(resultado).toEqual(recurrenteMock);
  });
});
