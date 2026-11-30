import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HttpStatus } from '@nestjs/common';
import type { Recurrente } from '@gastos/shared';
import { ErrorAplicacionException } from '../common/error.filter';
import { RecurrentesService } from './recurrentes.service';
import type { RecurrentesRepository } from './recurrentes.repository';
import type { CatalogosRepository } from '../catalogos/catalogos.repository';
import type { CrearRecurrenteDto } from './dto/crear-recurrente.dto';

describe('RecurrentesService (T275, RF-209, RF-210, RF-211, RN-030)', () => {
  let service: RecurrentesService;
  let mockRecurrentesRepo: {
    listar: ReturnType<typeof vi.fn>;
    buscarPorCodPublico: ReturnType<typeof vi.fn>;
    crearConBloqueo: ReturnType<typeof vi.fn>;
  };
  let mockCatalogosRepo: {
    buscarCategoria: ReturnType<typeof vi.fn>;
  };

  const idUser = '11111111-1111-1111-1111-111111111111';

  const recurrenteEjemplo: Recurrente = {
    codPublico: '22222222-2222-2222-2222-222222222222',
    tipoMovimiento: 'gasto',
    dscRecurrente: 'Alquiler',
    valueRecurrente: '750.00',
    codCategoria: 101,
    categoria: {
      codN1: 1,
      dscN1: 'Vivienda',
      codN2: 101,
      dscN2: 'Alquiler',
      codN3: null,
      dscN3: null,
      codIcono: 1,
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
    mockRecurrentesRepo = {
      listar: vi.fn(),
      buscarPorCodPublico: vi.fn(),
      crearConBloqueo: vi.fn(),
    };

    mockCatalogosRepo = {
      buscarCategoria: vi.fn(),
    };

    service = new RecurrentesService(
      mockRecurrentesRepo as unknown as RecurrentesRepository,
      mockCatalogosRepo as unknown as CatalogosRepository,
    );
  });

  describe('listar', () => {
    it('delega en el repositorio para obtener los recurrentes de la persona', async () => {
      mockRecurrentesRepo.listar.mockResolvedValue([recurrenteEjemplo]);

      const resultado = await service.listar(idUser);

      expect(mockRecurrentesRepo.listar).toHaveBeenCalledWith(idUser);
      expect(resultado).toEqual([recurrenteEjemplo]);
    });
  });

  describe('crear', () => {
    const dtoValido: CrearRecurrenteDto = {
      tipoMovimiento: 'gasto',
      dscRecurrente: 'Gimnasio',
      valueRecurrente: '39.99',
      codCategoria: 201,
      periodicidad: 'mensual',
      fechaInicio: '2026-02-01',
      fechaFin: null,
    };

    it('crea el recurrente con datos válidos redondeando el importe', async () => {
      mockCatalogosRepo.buscarCategoria.mockResolvedValue({
        codCategoria: 201,
        dscCategoria: 'Gimnasio',
        tipoMovimiento: 'gasto',
        activo: true,
        codIcono: 2,
      });

      mockRecurrentesRepo.crearConBloqueo.mockResolvedValue({
        ...recurrenteEjemplo,
        dscRecurrente: 'Gimnasio',
        valueRecurrente: '40.00',
      });

      const resultado = await service.crear(idUser, {
        ...dtoValido,
        valueRecurrente: '39.996', // Redondeo a 40.00
      });

      expect(mockCatalogosRepo.buscarCategoria).toHaveBeenCalledWith(201, idUser);
      expect(mockRecurrentesRepo.crearConBloqueo).toHaveBeenCalledWith(idUser, {
        tipoMovimiento: 'gasto',
        dscRecurrente: 'Gimnasio',
        valueRecurrente: '40.00',
        codCategoria: 201,
        periodicidad: 'mensual',
        fechaInicio: '2026-02-01',
        fechaFin: null,
      });
      expect(resultado.valueRecurrente).toBe('40.00');
    });

    it('rechaza importes cero o negativos con 400 VALIDACION', async () => {
      await expect(service.crear(idUser, { ...dtoValido, valueRecurrente: '0' })).rejects.toThrowError(
        new ErrorAplicacionException('VALIDACION', 'El importe debe ser estrictamente mayor que cero', HttpStatus.BAD_REQUEST),
      );

      await expect(service.crear(idUser, { ...dtoValido, valueRecurrente: '0.00' })).rejects.toThrowError(
        new ErrorAplicacionException('VALIDACION', 'El importe debe ser estrictamente mayor que cero', HttpStatus.BAD_REQUEST),
      );

      await expect(service.crear(idUser, { ...dtoValido, valueRecurrente: '-15.00' })).rejects.toThrowError(
        new ErrorAplicacionException('VALIDACION', 'El importe debe ser estrictamente mayor que cero', HttpStatus.BAD_REQUEST),
      );

      expect(mockRecurrentesRepo.crearConBloqueo).not.toHaveBeenCalled();
    });

    it('rechaza fechaFin anterior a fechaInicio con 400 VALIDACION', async () => {
      await expect(
        service.crear(idUser, {
          ...dtoValido,
          fechaInicio: '2026-05-10',
          fechaFin: '2026-05-09',
        }),
      ).rejects.toThrowError(
        new ErrorAplicacionException(
          'VALIDACION',
          'La fecha de fin no puede ser anterior a la fecha de inicio',
          HttpStatus.BAD_REQUEST,
        ),
      );

      expect(mockRecurrentesRepo.crearConBloqueo).not.toHaveBeenCalled();
    });

    it('rechaza categoría inexistente o ajena con 400 CATEGORIA_NO_VALIDA', async () => {
      mockCatalogosRepo.buscarCategoria.mockResolvedValue(null);

      await expect(service.crear(idUser, dtoValido)).rejects.toThrowError(
        new ErrorAplicacionException(
          'CATEGORIA_NO_VALIDA',
          'La categoría elegida no es válida',
          HttpStatus.BAD_REQUEST,
        ),
      );

      expect(mockRecurrentesRepo.crearConBloqueo).not.toHaveBeenCalled();
    });

    it('rechaza categoría de otro tipo con 400 CATEGORIA_NO_VALIDA', async () => {
      mockCatalogosRepo.buscarCategoria.mockResolvedValue({
        codCategoria: 201,
        dscCategoria: 'Nómina',
        tipoMovimiento: 'ingreso', // El DTO es de gasto
        activo: true,
      });

      await expect(service.crear(idUser, dtoValido)).rejects.toThrowError(
        new ErrorAplicacionException(
          'CATEGORIA_NO_VALIDA',
          'La categoría elegida no es válida',
          HttpStatus.BAD_REQUEST,
        ),
      );

      expect(mockRecurrentesRepo.crearConBloqueo).not.toHaveBeenCalled();
    });

    it('rechaza categoría desactivada con 409 CATEGORIA_DESACTIVADA', async () => {
      mockCatalogosRepo.buscarCategoria.mockResolvedValue({
        codCategoria: 201,
        dscCategoria: 'Antigua',
        tipoMovimiento: 'gasto',
        activo: false,
      });

      await expect(service.crear(idUser, dtoValido)).rejects.toThrowError(
        new ErrorAplicacionException(
          'CATEGORIA_DESACTIVADA',
          'La categoría está desactivada. Elige otra o reactívala en «Mis categorías»',
          HttpStatus.CONFLICT,
        ),
      );

      expect(mockRecurrentesRepo.crearConBloqueo).not.toHaveBeenCalled();
    });
  });
});
