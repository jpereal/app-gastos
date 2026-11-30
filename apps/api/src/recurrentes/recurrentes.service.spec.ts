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
    actualizar: ReturnType<typeof vi.fn>;
    eliminar: ReturnType<typeof vi.fn>;
    obtenerHoy: ReturnType<typeof vi.fn>;
    obtenerIdsVivos: ReturnType<typeof vi.fn>;
    procesarRecurrente: ReturnType<typeof vi.fn>;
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
      actualizar: vi.fn(),
      eliminar: vi.fn(),
      obtenerHoy: vi.fn(),
      obtenerIdsVivos: vi.fn(),
      procesarRecurrente: vi.fn(),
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

  describe('actualizar (T276, RF-212, RF-213)', () => {
    const codPublico = '44444444-4444-4444-4444-444444444444';

    it('rechaza modificación si viene tipoMovimiento en el body con 400 VALIDACION', async () => {
      await expect(
        service.actualizar(idUser, codPublico, {
          tipoMovimiento: 'ingreso',
        } as unknown as Record<string, unknown>),
      ).rejects.toThrowError(
        new ErrorAplicacionException(
          'VALIDACION',
          'El tipo de movimiento no se puede modificar',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });

    it('rechaza body vacío con 400 VALIDACION', async () => {
      await expect(service.actualizar(idUser, codPublico, {})).rejects.toThrowError(
        new ErrorAplicacionException(
          'VALIDACION',
          'Debe indicar al menos un campo para actualizar',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });

    it('devuelve 404 NO_ENCONTRADO si el recurrente no existe o está terminado/eliminado', async () => {
      mockRecurrentesRepo.buscarPorCodPublico.mockResolvedValue(null);

      await expect(
        service.actualizar(idUser, codPublico, { dscRecurrente: 'Nuevo nombre' }),
      ).rejects.toThrowError(
        new ErrorAplicacionException(
          'NO_ENCONTRADO',
          'El recurso solicitado no existe',
          HttpStatus.NOT_FOUND,
        ),
      );
    });

    it('rechaza descripción vacía con 400 VALIDACION', async () => {
      mockRecurrentesRepo.buscarPorCodPublico.mockResolvedValue(recurrenteEjemplo);

      await expect(
        service.actualizar(idUser, codPublico, { dscRecurrente: '   ' }),
      ).rejects.toThrowError(
        new ErrorAplicacionException(
          'VALIDACION',
          'La descripción del recurrente no puede estar vacía',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });

    it('rechaza importe menor o igual a cero con 400 VALIDACION', async () => {
      mockRecurrentesRepo.buscarPorCodPublico.mockResolvedValue(recurrenteEjemplo);

      await expect(
        service.actualizar(idUser, codPublico, { valueRecurrente: '0.00' }),
      ).rejects.toThrowError(
        new ErrorAplicacionException(
          'VALIDACION',
          'El importe debe ser estrictamente mayor que cero',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });

    it('rechaza fechaFin anterior a fechaInicio con 400 VALIDACION', async () => {
      mockRecurrentesRepo.buscarPorCodPublico.mockResolvedValue({
        ...recurrenteEjemplo,
        fechaInicio: '2026-05-01',
      });

      await expect(
        service.actualizar(idUser, codPublico, { fechaFin: '2026-04-30' }),
      ).rejects.toThrowError(
        new ErrorAplicacionException(
          'VALIDACION',
          'La fecha de fin no puede ser anterior a la fecha de inicio',
          HttpStatus.BAD_REQUEST,
        ),
      );
    });

    it('devuelve el recurrente sin cambios y sin escribir si los valores coinciden con los almacenados', async () => {
      mockRecurrentesRepo.buscarPorCodPublico.mockResolvedValue(recurrenteEjemplo);

      const resultado = await service.actualizar(idUser, codPublico, {
        dscRecurrente: recurrenteEjemplo.dscRecurrente,
        valueRecurrente: recurrenteEjemplo.valueRecurrente,
      });

      expect(resultado).toBe(recurrenteEjemplo);
      expect(mockRecurrentesRepo.actualizar).not.toHaveBeenCalled();
    });

    it('pausar (enPausa: true): pasa a estado pausado y motivo_pausa persona', async () => {
      mockRecurrentesRepo.buscarPorCodPublico.mockResolvedValue({
        ...recurrenteEjemplo,
        enPausa: false,
      });
      mockRecurrentesRepo.actualizar.mockResolvedValue({
        ...recurrenteEjemplo,
        enPausa: true,
        motivoPausa: 'persona',
      });

      const res = await service.actualizar(idUser, codPublico, { enPausa: true });

      expect(mockRecurrentesRepo.actualizar).toHaveBeenCalledWith(idUser, codPublico, {
        dscRecurrente: undefined,
        valueRecurrente: undefined,
        codCategoria: undefined,
        periodicidad: undefined,
        fechaInicio: undefined,
        fechaFin: undefined,
        nuevoEstado: 'pausado',
        nuevoMotivoPausa: 'persona',
        actualizarGeneradoHastaAyer: false,
      });
      expect(res.enPausa).toBe(true);
    });

    it('reanudar (enPausa: false) con categoría activa: pasa a estado activo, motivoPausa null y actualiza generadoHasta', async () => {
      mockRecurrentesRepo.buscarPorCodPublico.mockResolvedValue({
        ...recurrenteEjemplo,
        enPausa: true,
        motivoPausa: 'persona',
        categoria: { ...recurrenteEjemplo.categoria, activa: true },
      });
      mockRecurrentesRepo.actualizar.mockResolvedValue({
        ...recurrenteEjemplo,
        enPausa: false,
        motivoPausa: null,
      });

      const res = await service.actualizar(idUser, codPublico, { enPausa: false });

      expect(mockRecurrentesRepo.actualizar).toHaveBeenCalledWith(idUser, codPublico, {
        dscRecurrente: undefined,
        valueRecurrente: undefined,
        codCategoria: undefined,
        periodicidad: undefined,
        fechaInicio: undefined,
        fechaFin: undefined,
        nuevoEstado: 'activo',
        nuevoMotivoPausa: null,
        actualizarGeneradoHastaAyer: true,
      });
      expect(res.enPausa).toBe(false);
    });

    it('reanudar (enPausa: false) con categoría actual desactivada sin enviar nueva: lanza 409 CATEGORIA_DESACTIVADA', async () => {
      mockRecurrentesRepo.buscarPorCodPublico.mockResolvedValue({
        ...recurrenteEjemplo,
        enPausa: true,
        motivoPausa: 'categoria_desactivada',
        categoria: { ...recurrenteEjemplo.categoria, activa: false },
      });

      await expect(
        service.actualizar(idUser, codPublico, { enPausa: false }),
      ).rejects.toThrowError(
        new ErrorAplicacionException(
          'CATEGORIA_DESACTIVADA',
          'La categoría del recurrente está desactivada. Elige otra categoría activa para reanudarlo',
          HttpStatus.CONFLICT,
        ),
      );
      expect(mockRecurrentesRepo.actualizar).not.toHaveBeenCalled();
    });

    it('reanudar (enPausa: false) con categoría actual desactivada enviando nueva categoría activa: se reanuda con éxito', async () => {
      mockRecurrentesRepo.buscarPorCodPublico.mockResolvedValue({
        ...recurrenteEjemplo,
        enPausa: true,
        motivoPausa: 'categoria_desactivada',
        categoria: { ...recurrenteEjemplo.categoria, activa: false },
      });
      mockCatalogosRepo.buscarCategoria.mockResolvedValue({
        codCategoria: 10000,
        dscCategoria: 'Hogar',
        tipoMovimiento: 'gasto',
        activo: true,
      });
      mockRecurrentesRepo.actualizar.mockResolvedValue({
        ...recurrenteEjemplo,
        codCategoria: 10000,
        enPausa: false,
        motivoPausa: null,
      });

      const res = await service.actualizar(idUser, codPublico, {
        enPausa: false,
        codCategoria: 10000,
      });

      expect(mockRecurrentesRepo.actualizar).toHaveBeenCalledWith(idUser, codPublico, {
        dscRecurrente: undefined,
        valueRecurrente: undefined,
        codCategoria: 10000,
        periodicidad: undefined,
        fechaInicio: undefined,
        fechaFin: undefined,
        nuevoEstado: 'activo',
        nuevoMotivoPausa: null,
        actualizarGeneradoHastaAyer: true,
      });
      expect(res.enPausa).toBe(false);
    });
  });

  describe('eliminar (T276, RF-214)', () => {
    const codPublico = '44444444-4444-4444-4444-444444444444';

    it('elimina lógicamente llamando al repositorio', async () => {
      mockRecurrentesRepo.eliminar.mockResolvedValue(true);

      await expect(service.eliminar(idUser, codPublico)).resolves.toBeUndefined();
      expect(mockRecurrentesRepo.eliminar).toHaveBeenCalledWith(idUser, codPublico);
    });

    it('lanza 404 NO_ENCONTRADO si el recurrente no existía o ya estaba eliminado', async () => {
      mockRecurrentesRepo.eliminar.mockResolvedValue(false);

      await expect(service.eliminar(idUser, codPublico)).rejects.toThrowError(
        new ErrorAplicacionException(
          'NO_ENCONTRADO',
          'El recurso solicitado no existe',
          HttpStatus.NOT_FOUND,
        ),
      );
    });
  });

  describe('generarPendientes (T279, RF-215, RF-216, RN-028, RN-029, CE-014, D-47)', () => {
    it('obtiene hoy de la base si no se pasa como parámetro y procesa los IDs vivos', async () => {
      mockRecurrentesRepo.obtenerHoy.mockResolvedValue('2026-03-01');
      mockRecurrentesRepo.obtenerIdsVivos.mockResolvedValue([BigInt(1), BigInt(2)]);
      mockRecurrentesRepo.procesarRecurrente
        .mockResolvedValueOnce({ procesado: true, movimientosGenerados: 1, terminado: false })
        .mockResolvedValueOnce({ procesado: true, movimientosGenerados: 0, terminado: true });

      const resultado = await service.generarPendientes();

      expect(mockRecurrentesRepo.obtenerHoy).toHaveBeenCalled();
      expect(mockRecurrentesRepo.obtenerIdsVivos).toHaveBeenCalled();
      expect(mockRecurrentesRepo.procesarRecurrente).toHaveBeenCalledWith(BigInt(1), '2026-03-01');
      expect(mockRecurrentesRepo.procesarRecurrente).toHaveBeenCalledWith(BigInt(2), '2026-03-01');
      expect(resultado).toEqual({
        recurrentesProcesados: 2,
        movimientosGenerados: 1,
        recurrentesTerminados: 1,
      });
    });

    it('utiliza el parámetro hoy si se pasa explícitamente sin llamar a obtenerHoy', async () => {
      mockRecurrentesRepo.obtenerIdsVivos.mockResolvedValue([BigInt(10)]);
      mockRecurrentesRepo.procesarRecurrente.mockResolvedValue({
        procesado: true,
        movimientosGenerados: 2,
        terminado: false,
      });

      const resultado = await service.generarPendientes('2026-05-15');

      expect(mockRecurrentesRepo.obtenerHoy).not.toHaveBeenCalled();
      expect(mockRecurrentesRepo.procesarRecurrente).toHaveBeenCalledWith(BigInt(10), '2026-05-15');
      expect(resultado).toEqual({
        recurrentesProcesados: 1,
        movimientosGenerados: 2,
        recurrentesTerminados: 0,
      });
    });

    it('omite del recuento de procesados los recurrentes tomados concurrentemente por otra instancia', async () => {
      mockRecurrentesRepo.obtenerIdsVivos.mockResolvedValue([BigInt(1), BigInt(2)]);
      mockRecurrentesRepo.procesarRecurrente
        .mockResolvedValueOnce({ procesado: false, movimientosGenerados: 0, terminado: false })
        .mockResolvedValueOnce({ procesado: true, movimientosGenerados: 1, terminado: false });

      const resultado = await service.generarPendientes('2026-05-15');

      expect(resultado).toEqual({
        recurrentesProcesados: 1,
        movimientosGenerados: 1,
        recurrentesTerminados: 0,
      });
    });
  });
});
