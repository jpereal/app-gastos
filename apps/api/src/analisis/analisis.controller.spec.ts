import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ArgumentMetadata, BadRequestException, HttpStatus } from '@nestjs/common';
import type {
  BalancePorPeriodo,
  DesglosePorCategoria,
  RepartoPorGrupo,
} from '@gastos/shared';
import { crearValidationPipe } from '../common/validation.pipe';
import { AnalisisController } from './analisis.controller';
import { AnalisisService } from './analisis.service';
import { BalanceConsultaDto } from './dto/balance-consulta.dto';
import { DesgloseConsultaDto } from './dto/desglose-consulta.dto';
import { GruposConsultaDto } from './dto/grupos-consulta.dto';
import type { AnalisisRepository } from './analisis.repository';
import type { AuthRepository } from '../auth/auth.repository';
import type { ExportacionService } from '../exportacion/exportacion.service';

describe('AnalisisController & AnalisisService (T281, T282, RF-192, RF-201, RF-202, RF-203, RN-026, RN-027)', () => {
  let controller: AnalisisController;
  let service: AnalisisService;
  let mockAuthRepo: {
    buscarPorId: ReturnType<typeof vi.fn>;
  };
  let mockAnalisisRepo: {
    obtenerBalance: ReturnType<typeof vi.fn>;
    obtenerReparto: ReturnType<typeof vi.fn>;
    obtenerDesglose: ReturnType<typeof vi.fn>;
  };

  const idUser = '11111111-1111-1111-1111-111111111111';

  beforeEach(() => {
    mockAuthRepo = {
      buscarPorId: vi.fn(),
    };
    mockAnalisisRepo = {
      obtenerBalance: vi.fn(),
      obtenerReparto: vi.fn(),
      obtenerDesglose: vi.fn(),
    };
    service = new AnalisisService(
      mockAuthRepo as unknown as AuthRepository,
      mockAnalisisRepo as unknown as AnalisisRepository,
      { generarExcelDesglose: vi.fn() } as unknown as ExportacionService,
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
        { desde: '2025-01-01', hasta: '2026-10-01', agrupar: 'trimestre' },
        metadata,
      );
      expect(res).toEqual({
        desde: '2025-01-01',
        hasta: '2026-10-01',
        agrupar: 'trimestre',
      });
    });

    it('acepta parámetros válidos de mes', async () => {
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

    it('acepta parámetros válidos de día', async () => {
      const res = await pipe.transform(
        { desde: '2026-05-01', hasta: '2026-05-30', agrupar: 'dia' },
        metadata,
      );
      expect(res).toEqual({
        desde: '2026-05-01',
        hasta: '2026-05-30',
        agrupar: 'dia',
      });
    });

    it('rechaza el parámetro acumulado retirado (AJ-19)', async () => {
      await expect(
        pipe.transform(
          { desde: '2026-01-01', hasta: '2026-03-31', agrupar: 'mes', acumulado: 'true' },
          metadata,
        ),
      ).rejects.toThrow(BadRequestException);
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
      });

      expect(resultado).toEqual<BalancePorPeriodo>({
        codMoneda: 'EUR',
        agrupar: 'mes',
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
      );
    });
  });

  describe('ValidationPipe sobre GruposConsultaDto', () => {
    const pipe = crearValidationPipe();
    const metadata: ArgumentMetadata = {
      type: 'query',
      metatype: GruposConsultaDto,
    };

    it('acepta parámetros válidos de grupos con principales', async () => {
      const res = await pipe.transform(
        { tipo: 'gasto', desde: '2026-01-01', hasta: '2026-12-31', principales: '5' },
        metadata,
      );
      expect(res).toEqual({
        tipo: 'gasto',
        desde: '2026-01-01',
        hasta: '2026-12-31',
        principales: 5,
      });
    });

    it('acepta parámetros válidos sin principales (default undefined)', async () => {
      const res = await pipe.transform(
        { tipo: 'ingreso', desde: '2026-01-01', hasta: '2026-06-30' },
        metadata,
      );
      expect(res).toEqual({
        tipo: 'ingreso',
        desde: '2026-01-01',
        hasta: '2026-06-30',
      });
    });

    it('rechaza tipo de movimiento no permitido', async () => {
      await expect(
        pipe.transform(
          { tipo: 'transferencia', desde: '2026-01-01', hasta: '2026-06-30' },
          metadata,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('rechaza principales menor a 1 o mayor a 14', async () => {
      await expect(
        pipe.transform(
          { tipo: 'gasto', desde: '2026-01-01', hasta: '2026-06-30', principales: '0' },
          metadata,
        ),
      ).rejects.toThrow(BadRequestException);

      await expect(
        pipe.transform(
          { tipo: 'gasto', desde: '2026-01-01', hasta: '2026-06-30', principales: '15' },
          metadata,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('rechaza campos no permitidos en query', async () => {
      await expect(
        pipe.transform(
          { tipo: 'gasto', desde: '2026-01-01', hasta: '2026-06-30', extra: '123' },
          metadata,
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Reglas de negocio en AnalisisService.grupos', () => {
    it('rechaza si desde es posterior a hasta con 400 VALIDACION', async () => {
      await expect(
        service.grupos(idUser, {
          tipo: 'gasto',
          desde: '2026-06-01',
          hasta: '2026-01-01',
        }),
      ).rejects.toThrow(
        expect.objectContaining({
          codigo: 'VALIDACION',
          status: HttpStatus.BAD_REQUEST,
        }),
      );
    });

    it('rechaza si el rango supera 731 días con 400 VALIDACION', async () => {
      // 2024-01-01 a 2026-01-10 son 741 días
      await expect(
        service.grupos(idUser, {
          tipo: 'gasto',
          desde: '2024-01-01',
          hasta: '2026-01-10',
        }),
      ).rejects.toThrow(
        expect.objectContaining({
          codigo: 'VALIDACION',
          response: expect.objectContaining({
            mensaje: expect.stringContaining('731 días'),
          }),
        }),
      );
    });

    it('rechaza con 401 si el usuario no existe', async () => {
      mockAuthRepo.buscarPorId.mockResolvedValue(null);

      await expect(
        service.grupos(idUser, {
          tipo: 'gasto',
          desde: '2026-01-01',
          hasta: '2026-06-30',
        }),
      ).rejects.toThrow(
        expect.objectContaining({
          codigo: 'NO_AUTENTICADO',
          status: HttpStatus.UNAUTHORIZED,
        }),
      );
    });

    it('devuelve el reparto correctamente delegando con principales por defecto (6)', async () => {
      mockAuthRepo.buscarPorId.mockResolvedValue({
        idUser,
        codMoneda: 'EUR',
      });
      mockAnalisisRepo.obtenerReparto.mockResolvedValue({
        total: '100.00',
        grupos: [
          {
            codCategoria: 1,
            dscCategoria: 'Alimentación',
            propia: false,
            orden: 1,
            importe: '100.00',
            porcentaje: '100.00',
          },
        ],
        resto: null,
      });

      const resultado = await controller.grupos(idUser, {
        tipo: 'gasto',
        desde: '2026-01-01',
        hasta: '2026-01-31',
      });

      expect(resultado).toEqual<RepartoPorGrupo>({
        codMoneda: 'EUR',
        tipoMovimiento: 'gasto',
        total: '100.00',
        grupos: [
          {
            codCategoria: 1,
            dscCategoria: 'Alimentación',
            propia: false,
            orden: 1,
            importe: '100.00',
            porcentaje: '100.00',
          },
        ],
        resto: null,
      });
      expect(mockAnalisisRepo.obtenerReparto).toHaveBeenCalledWith(
        idUser,
        'gasto',
        '2026-01-01',
        '2026-01-31',
        6,
      );
    });
  });

  describe('ValidationPipe sobre DesgloseConsultaDto', () => {
    const pipe = crearValidationPipe();
    const metadata: ArgumentMetadata = {
      type: 'query',
      metatype: DesgloseConsultaDto,
    };

    it('acepta parámetros válidos de desglose', async () => {
      const res = await pipe.transform(
        { tipo: 'gasto', desde: '2026-01-01', hasta: '2026-06-30' },
        metadata,
      );
      expect(res).toEqual({
        tipo: 'gasto',
        desde: '2026-01-01',
        hasta: '2026-06-30',
      });
    });

    it('rechaza campos no permitidos en query', async () => {
      await expect(
        pipe.transform(
          { tipo: 'gasto', desde: '2026-01-01', hasta: '2026-06-30', principales: '6' },
          metadata,
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Reglas de negocio en AnalisisService.desglose', () => {
    it('rechaza si desde es posterior a hasta con 400 VALIDACION', async () => {
      await expect(
        service.desglose(idUser, {
          tipo: 'gasto',
          desde: '2026-06-01',
          hasta: '2026-01-01',
        }),
      ).rejects.toThrow(
        expect.objectContaining({
          codigo: 'VALIDACION',
          status: HttpStatus.BAD_REQUEST,
        }),
      );
    });

    it('rechaza si el rango supera 731 días con 400 VALIDACION', async () => {
      await expect(
        service.desglose(idUser, {
          tipo: 'gasto',
          desde: '2024-01-01',
          hasta: '2026-01-10',
        }),
      ).rejects.toThrow(
        expect.objectContaining({
          codigo: 'VALIDACION',
          response: expect.objectContaining({
            mensaje: expect.stringContaining('731 días'),
          }),
        }),
      );
    });

    it('rechaza con 401 si el usuario no existe', async () => {
      mockAuthRepo.buscarPorId.mockResolvedValue(null);

      await expect(
        service.desglose(idUser, {
          tipo: 'gasto',
          desde: '2026-01-01',
          hasta: '2026-06-30',
        }),
      ).rejects.toThrow(
        expect.objectContaining({
          codigo: 'NO_AUTENTICADO',
          status: HttpStatus.UNAUTHORIZED,
        }),
      );
    });

    it('anida las filas y asigna directo solo cuando hay hijos', async () => {
      mockAuthRepo.buscarPorId.mockResolvedValue({
        idUser,
        codMoneda: 'EUR',
      });
      mockAnalisisRepo.obtenerDesglose.mockResolvedValue({
        total: '100.00',
        filas: [
          {
            codCategoria: 10000,
            codCategoriaN1: 10000,
            codCategoriaN2: null,
            dscCategoria: 'Hogar',
            nivel: 1,
            propia: false,
            importe: '70.00',
            porcentaje: '70.00',
            directoImporte: '20.00',
            directoPorcentaje: '20.00',
          },
          {
            codCategoria: 20000,
            codCategoriaN1: 20000,
            codCategoriaN2: null,
            dscCategoria: 'Alimentación',
            nivel: 1,
            propia: false,
            importe: '30.00',
            porcentaje: '30.00',
            directoImporte: '30.00',
            directoPorcentaje: '30.00',
          },
          {
            codCategoria: 10100,
            codCategoriaN1: 10000,
            codCategoriaN2: 10100,
            dscCategoria: 'Suministros',
            nivel: 2,
            propia: false,
            importe: '50.00',
            porcentaje: '50.00',
            directoImporte: null,
            directoPorcentaje: null,
          },
          {
            codCategoria: 10101,
            codCategoriaN1: 10000,
            codCategoriaN2: 10100,
            dscCategoria: 'Luz',
            nivel: 3,
            propia: false,
            importe: '50.00',
            porcentaje: '50.00',
            directoImporte: null,
            directoPorcentaje: null,
          },
        ],
      });

      const resultado = await controller.desglose(idUser, {
        tipo: 'gasto',
        desde: '2026-01-01',
        hasta: '2026-01-31',
      });

      expect(resultado).toEqual<DesglosePorCategoria>({
        codMoneda: 'EUR',
        tipoMovimiento: 'gasto',
        total: '100.00',
        grupos: [
          {
            codCategoria: 10000,
            dscCategoria: 'Hogar',
            nivel: 1,
            propia: false,
            importe: '70.00',
            porcentaje: '70.00',
            directo: { importe: '20.00', porcentaje: '20.00' },
            hijos: [
              {
                codCategoria: 10100,
                dscCategoria: 'Suministros',
                nivel: 2,
                propia: false,
                importe: '50.00',
                porcentaje: '50.00',
                directo: null,
                hijos: [
                  {
                    codCategoria: 10101,
                    dscCategoria: 'Luz',
                    nivel: 3,
                    propia: false,
                    importe: '50.00',
                    porcentaje: '50.00',
                    directo: null,
                    hijos: [],
                  },
                ],
              },
            ],
          },
          {
            codCategoria: 20000,
            dscCategoria: 'Alimentación',
            nivel: 1,
            propia: false,
            importe: '30.00',
            porcentaje: '30.00',
            directo: null,
            hijos: [],
          },
        ],
      });
    });
  });
});
