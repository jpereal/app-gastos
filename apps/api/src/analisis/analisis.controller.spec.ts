import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ArgumentMetadata, BadRequestException, HttpStatus } from '@nestjs/common';
import type { BalancePorPeriodo } from '@gastos/shared';
import { crearValidationPipe } from '../common/validation.pipe';
import { ErrorAplicacionException } from '../common/error.filter';
import { AnalisisController } from './analisis.controller';
import { AnalisisService } from './analisis.service';
import { BalanceConsultaDto } from './dto/balance-consulta.dto';
import type { AnalisisRepository } from './analisis.repository';
import type { AuthRepository } from '../auth/auth.repository';

describe('AnalisisController & AnalisisService (T281, RF-201, RF-206, RN-026)', () => {
  let controller: AnalisisController;
  let service: AnalisisService;
  let mockAuthRepo: {
    buscarPorId: ReturnType<typeof vi.fn>;
  };
  let mockAnalisisRepo: {
    obtenerBalance: ReturnType<typeof vi.fn>;
  };

  const idUser = '11111111-1111-1111-1111-111111111111';

  beforeEach(() => {
    mockAuthRepo = {
      buscarPorId: vi.fn(),
    };
    mockAnalisisRepo = {
      obtenerBalance: vi.fn(),
    };
    service = new AnalisisService(
      mockAuthRepo as unknown as AuthRepository,
      mockAnalisisRepo as unknown as AnalisisRepository,
    );
    controller = new AnalisisController(service);
  });

  describe('ValidationPipe sobre BalanceConsultaDto', () => {
    const pipe = crearValidationPipe();
    const metadata: ArgumentMetadata = {
      type: 'query',
      metatype: BalanceConsultaDto,
    };

    it('acepta parámetros válidos de trimestre', async () => {
      const res = await pipe.transform(
        { desde: '2025-01-01', hasta: '2026-10-01', agrupar: 'trimestre', acumulado: 'true' },
        metadata,
      );
      expect(res).toEqual({
        desde: '2025-01-01',
        hasta: '2026-10-01',
        agrupar: 'trimestre',
        acumulado: true,
      });
    });

    it('acepta parámetros válidos de mes sin acumulado (default undefined)', async () => {
      const res = await pipe.transform(
        { desde: '2025-01-01', hasta: '2026-12-31', agrupar: 'mes' },
        metadata,
      );
      expect(res).toEqual({
        desde: '2025-01-01',
        hasta: '2026-12-31',
        agrupar: 'mes',
      });
    });

    it('acepta parámetros válidos de día con acumulado false', async () => {
      const res = await pipe.transform(
        { desde: '2026-05-01', hasta: '2026-05-30', agrupar: 'dia', acumulado: 'false' },
        metadata,
      );
      expect(res).toEqual({
        desde: '2026-05-01',
        hasta: '2026-05-30',
        agrupar: 'dia',
        acumulado: false,
      });
    });

    it('rechaza fecha inexistente en calendario', async () => {
      await expect(
        pipe.transform(
          { desde: '2026-02-30', hasta: '2026-03-15', agrupar: 'mes' },
          metadata,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('rechaza modo de agrupación no permitido', async () => {
      await expect(
        pipe.transform(
          { desde: '2026-01-01', hasta: '2026-03-01', agrupar: 'semana' },
          metadata,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('rechaza campos no permitidos en query', async () => {
      await expect(
        pipe.transform(
          { desde: '2026-01-01', hasta: '2026-03-01', agrupar: 'mes', extra: 'valor' },
          metadata,
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Reglas de negocio en AnalisisService.balance', () => {
    it('rechaza si desde es posterior a hasta con 400 VALIDACION', async () => {
      await expect(
        service.balance(idUser, {
          desde: '2026-03-01',
          hasta: '2026-01-01',
          agrupar: 'mes',
        }),
      ).rejects.toThrow(
        expect.objectContaining({
          codigo: 'VALIDACION',
          status: HttpStatus.BAD_REQUEST,
        }),
      );
    });

    it('rechaza si el rango de trimestres supera 8 (400 VALIDACION)', async () => {
      // 2025-T1 a 2027-T1 son 9 trimestres
      await expect(
        service.balance(idUser, {
          desde: '2025-01-01',
          hasta: '2027-01-01',
          agrupar: 'trimestre',
        }),
      ).rejects.toThrow(
        expect.objectContaining({
          codigo: 'VALIDACION',
          response: expect.objectContaining({
            mensaje: expect.stringContaining('8 trimestres'),
          }),
        }),
      );
    });

    it('rechaza si el rango de meses supera 24 (400 VALIDACION)', async () => {
      // 2025-01 a 2027-01 son 25 meses
      await expect(
        service.balance(idUser, {
          desde: '2025-01-01',
          hasta: '2027-01-01',
          agrupar: 'mes',
        }),
      ).rejects.toThrow(
        expect.objectContaining({
          codigo: 'VALIDACION',
          response: expect.objectContaining({
            mensaje: expect.stringContaining('24 meses'),
          }),
        }),
      );
    });

    it('rechaza si el rango de días supera 62 (400 VALIDACION)', async () => {
      // 2026-01-01 a 2026-03-05 son 64 días
      await expect(
        service.balance(idUser, {
          desde: '2026-01-01',
          hasta: '2026-03-05',
          agrupar: 'dia',
        }),
      ).rejects.toThrow(
        expect.objectContaining({
          codigo: 'VALIDACION',
          response: expect.objectContaining({
            mensaje: expect.stringContaining('62 días'),
          }),
        }),
      );
    });

    it('rechaza con 401 si el usuario no existe', async () => {
      mockAuthRepo.buscarPorId.mockResolvedValue(null);

      await expect(
        service.balance(idUser, {
          desde: '2026-01-01',
          hasta: '2026-03-01',
          agrupar: 'mes',
        }),
      ).rejects.toThrow(
        expect.objectContaining({
          codigo: 'NO_AUTENTICADO',
          status: HttpStatus.UNAUTHORIZED,
        }),
      );
    });

    it('devuelve el balance correctamente con los datos de usuario y repositorio', async () => {
      mockAuthRepo.buscarPorId.mockResolvedValue({
        idUser,
        codMoneda: 'EUR',
      });
      mockAnalisisRepo.obtenerBalance.mockResolvedValue([
        {
          periodo: '2026-01',
          inicio: '2026-01-01',
          ingresos: '1000.00',
          gastos: '500.00',
        },
      ]);

      const resultado = await controller.balance(idUser, {
        desde: '2026-01-01',
        hasta: '2026-01-31',
        agrupar: 'mes',
        acumulado: false,
      });

      expect(resultado).toEqual<BalancePorPeriodo>({
        codMoneda: 'EUR',
        agrupar: 'mes',
        acumulado: false,
        periodos: [
          {
            periodo: '2026-01',
            inicio: '2026-01-01',
            ingresos: '1000.00',
            gastos: '500.00',
          },
        ],
      });
      expect(mockAnalisisRepo.obtenerBalance).toHaveBeenCalledWith(
        idUser,
        '2026-01-01',
        '2026-01-31',
        'mes',
        false,
      );
    });
  });
});
