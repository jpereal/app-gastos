import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

import { MovimientosService, obtenerFechaActual, superaImporteMaximo, ZONA_HORARIA_MAS_ADELANTADA } from './movimientos.service';
import type { MovimientosRepository } from './movimientos.repository';
import type { ResumenRepository } from './resumen.repository';
import type { ListaRepository } from './lista.repository';
import type { AuthRepository } from '../auth/auth.repository';
import type { CatalogosRepository } from '../catalogos/catalogos.repository';
import type { ExportacionService } from '../exportacion/exportacion.service';
import type { ActualizarMovimientoDto } from './dto/actualizar-movimiento.dto';
import { ErrorAplicacionException } from '../common/error.filter';

describe('MovimientosService', () => {
  let service: MovimientosService;
  let movimientosRepoMock: {
    crear: ReturnType<typeof vi.fn>;
    buscarPorCodPublico: ReturnType<typeof vi.fn>;
    actualizar: ReturnType<typeof vi.fn>;
    eliminar: ReturnType<typeof vi.fn>;
  };
  let resumenRepoMock: {
    obtenerAcumulados: ReturnType<typeof vi.fn>;
  };
  let listaRepoMock: {
    listar: ReturnType<typeof vi.fn>;
  };
  let authRepoMock: {
    buscarPorId: ReturnType<typeof vi.fn>;
  };
  let catalogosRepoMock: {
    buscarCategoria: ReturnType<typeof vi.fn>;
  };

  const idUsuario = 'user-123-uuid';

  beforeEach(() => {
    movimientosRepoMock = {
      crear: vi.fn(),
      buscarPorCodPublico: vi.fn(),
      actualizar: vi.fn(),
      eliminar: vi.fn(),
    };
    resumenRepoMock = {
      obtenerAcumulados: vi.fn(),
    };
    listaRepoMock = {
      listar: vi.fn(),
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
        tipoMovimiento: 'gasto',
        dscCategoria: 'Supermercado',
        nivel: 2,
        codPadre: 1,
        orden: 1,
        activo: true,
        idUser: null,
      }),
    };

    service = new MovimientosService(
      movimientosRepoMock as unknown as MovimientosRepository,
      resumenRepoMock as unknown as ResumenRepository,
      listaRepoMock as unknown as ListaRepository,
      authRepoMock as unknown as AuthRepository,
      catalogosRepoMock as unknown as CatalogosRepository,
      { generarExcelMovimientos: vi.fn() } as unknown as ExportacionService,
    );
  });

  describe('superaImporteMaximo', () => {
    it('devuelve false para el importe máximo 9999999999.99', () => {
      expect(superaImporteMaximo('9999999999.99')).toBe(false);
    });

    it('devuelve true para un importe que supera el máximo (10000000000.00)', () => {
      expect(superaImporteMaximo('10000000000.00')).toBe(true);
    });
  });

  describe('crear', () => {
    it('asigna la moneda del perfil del usuario sin solicitarla en el formulario (RF-078)', async () => {
      movimientosRepoMock.crear.mockResolvedValue({
        codPublico: 'uuid-1',
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Compra semanal',
        valueMovimiento: '25.00',
        codMoneda: 'EUR',
        fechaMovimiento: '2026-10-15',
        codCategoria: 10,
        categoria: {
          codN1: 1,
          dscN1: 'Alimentación',
          codN2: 10,
          dscN2: 'Supermercado',
          codN3: null,
          dscN3: null,
          codIcono: 1,
          activa: true,
        },
        createdAt: '2026-10-15T10:00:00.000Z',
        updatedAt: '2026-10-15T10:00:00.000Z',
      });

      const resultado = await service.crear(idUsuario, {
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Compra semanal',
        valueMovimiento: '25.00',
        fechaMovimiento: '2026-10-15',
        codCategoria: 10,
      });

      expect(authRepoMock.buscarPorId).toHaveBeenCalledWith(idUsuario);
      expect(movimientosRepoMock.crear).toHaveBeenCalledWith(
        idUsuario,
        expect.objectContaining({
          codMoneda: 'EUR',
          tipoMovimiento: 'gasto',
        }),
      );
      expect(resultado.codMoneda).toBe('EUR');
    });

    it('rechaza una fecha futura con error de validación (RF-077)', async () => {
      await expect(
        service.crear(idUsuario, {
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Movimiento del futuro',
          valueMovimiento: '15.00',
          fechaMovimiento: '2099-01-01',
          codCategoria: 10,
        }),
      ).rejects.toThrow(ErrorAplicacionException);

      expect(movimientosRepoMock.crear).not.toHaveBeenCalled();
    });

    it('calcula la fecha actual en la zona horaria indicada evitando el desfase respecto a UTC (H-03, D-06, EM-033)', () => {
      const mediodiaUtc = new Date('2026-10-27T12:00:00.000Z');
      expect(obtenerFechaActual(ZONA_HORARIA_MAS_ADELANTADA, mediodiaUtc)).toBe('2026-10-28');
    });

    it('rechaza una categoría inexistente o ajena con 400 CATEGORIA_NO_VALIDA (RF-071, RF-176, plan.md §4.3)', async () => {
      catalogosRepoMock.buscarCategoria.mockResolvedValue(null);

      await expect(
        service.crear(idUsuario, {
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto',
          valueMovimiento: '10.00',
          fechaMovimiento: '2026-10-15',
          codCategoria: 9999,
        }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_NO_VALIDA',
          mensaje: 'La categoría elegida no es válida',
        },
      });

      expect(movimientosRepoMock.crear).not.toHaveBeenCalled();
    });

    it('rechaza una categoría del otro tipo de movimiento con 400 CATEGORIA_NO_VALIDA (RN-014, plan.md §4.3)', async () => {
      catalogosRepoMock.buscarCategoria.mockResolvedValue({
        codCategoria: 10,
        tipoMovimiento: 'ingreso',
        dscCategoria: 'Nómina',
        nivel: 1,
        codPadre: null,
        orden: 1,
        activo: true,
        idUser: null,
      });

      await expect(
        service.crear(idUsuario, {
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto',
          valueMovimiento: '10.00',
          fechaMovimiento: '2026-10-15',
          codCategoria: 10,
        }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_NO_VALIDA',
          mensaje: 'La categoría elegida no es válida',
        },
      });

      expect(movimientosRepoMock.crear).not.toHaveBeenCalled();
    });

    it('rechaza una categoría desactivada con 409 CATEGORIA_DESACTIVADA (RF-071, plan.md §4.3)', async () => {
      catalogosRepoMock.buscarCategoria.mockResolvedValue({
        codCategoria: 10,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Supermercado',
        nivel: 2,
        codPadre: 1,
        orden: 1,
        activo: false,
        idUser: null,
      });

      await expect(
        service.crear(idUsuario, {
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto',
          valueMovimiento: '10.00',
          fechaMovimiento: '2026-10-15',
          codCategoria: 10,
        }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_DESACTIVADA',
          mensaje: 'La categoría está desactivada. Elige otra o reactívala en «Mis categorías»',
        },
      });

      expect(movimientosRepoMock.crear).not.toHaveBeenCalled();
    });

    it('rechaza repetir con fechaFin anterior a fechaMovimiento con 400 VALIDACION (RF-208)', async () => {
      catalogosRepoMock.buscarCategoria.mockResolvedValue({
        codCategoria: 10,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Alquiler',
        nivel: 1,
        codPadre: null,
        orden: 1,
        activo: true,
        idUser: null,
      });

      await expect(
        service.crear(idUsuario, {
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Alquiler',
          valueMovimiento: '800.00',
          fechaMovimiento: '2026-05-10',
          codCategoria: 10,
          repetir: {
            periodicidad: 'mensual',
            fechaFin: '2026-05-09',
          },
        }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'VALIDACION',
          mensaje: 'La fecha de fin no puede ser anterior a la fecha del movimiento',
        },
      });

      expect(movimientosRepoMock.crear).not.toHaveBeenCalled();
    });

    it('acepta repetir válido y delega en el repositorio con repetir (RF-208)', async () => {
      catalogosRepoMock.buscarCategoria.mockResolvedValue({
        codCategoria: 10,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Alquiler',
        nivel: 1,
        codPadre: null,
        orden: 1,
        activo: true,
        idUser: null,
      });

      await service.crear(idUsuario, {
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Alquiler',
        valueMovimiento: '800.00',
        fechaMovimiento: '2026-05-10',
        codCategoria: 10,
        repetir: {
          periodicidad: 'mensual',
          fechaFin: '2026-12-31',
        },
      });

      expect(movimientosRepoMock.crear).toHaveBeenCalledWith(idUsuario, {
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Alquiler',
        valueMovimiento: '800.00',
        codMoneda: 'EUR',
        fechaMovimiento: '2026-05-10',
        codCategoria: 10,
        repetir: {
          periodicidad: 'mensual',
          fechaFin: '2026-12-31',
        },
      });
    });

    it('rechaza descripción vacía o de solo espacios (RF-070)', async () => {
      await expect(
        service.crear(idUsuario, {
          tipoMovimiento: 'gasto',
          dscMovimiento: '   ',
          valueMovimiento: '10.00',
          fechaMovimiento: '2026-10-15',
          codCategoria: 10,
        }),
      ).rejects.toThrow(ErrorAplicacionException);

      expect(movimientosRepoMock.crear).not.toHaveBeenCalled();
    });

    it('rechaza importe cero o negativo con 400 VALIDACION (RF-074, RN-009, H-02, H-05)', async () => {
      await expect(
        service.crear(idUsuario, {
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Cero',
          valueMovimiento: '0.00',
          fechaMovimiento: '2026-10-15',
          codCategoria: 10,
        }),
      ).rejects.toThrow(ErrorAplicacionException);

      await expect(
        service.crear(idUsuario, {
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Negativo',
          valueMovimiento: '-5.00',
          fechaMovimiento: '2026-10-15',
          codCategoria: 10,
        }),
      ).rejects.toThrow(ErrorAplicacionException);

      expect(movimientosRepoMock.crear).not.toHaveBeenCalled();
    });

    it('rechaza un importe entre 0.001 y 0.004 que redondea a cero con 400 VALIDACION (H-02)', async () => {
      await expect(
        service.crear(idUsuario, {
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Fracción insignificante',
          valueMovimiento: '0.001',
          fechaMovimiento: '2026-10-15',
          codCategoria: 10,
        }),
      ).rejects.toThrow(ErrorAplicacionException);

      expect(movimientosRepoMock.crear).not.toHaveBeenCalled();
    });

    it('rechaza con 400 VALIDACION un importe que supera el maximo tras redondear (9999999999.995 -> 10000000000.00) sin llamar al repositorio (EM-034)', async () => {
      await expect(
        service.crear(idUsuario, {
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Movimiento desorbitado',
          valueMovimiento: '9999999999.995',
          fechaMovimiento: '2026-10-15',
          codCategoria: 10,
        }),
      ).rejects.toThrow(
        expect.objectContaining({
          response: {
            codigo: 'VALIDACION',
            mensaje: 'El importe no puede superar 9.999.999.999,99',
          },
        }),
      );

      expect(movimientosRepoMock.crear).not.toHaveBeenCalled();
    });

    it('acepta y guarda 9999999999.99 cuando el importe 9999999999.994 redondea hacia abajo al maximo (EM-034)', async () => {
      movimientosRepoMock.crear.mockResolvedValue({
        codPublico: 'uuid-1',
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Movimiento en el límite',
        valueMovimiento: '9999999999.99',
        codMoneda: 'EUR',
        fechaMovimiento: '2026-10-15',
        codCategoria: 10,
        categoria: {
          codN1: 1,
          dscN1: 'Alimentación',
          codN2: 10,
          dscN2: 'Supermercado',
          codN3: null,
          dscN3: null,
          codIcono: 1,
          activa: true,
        },
        createdAt: '2026-10-15T10:00:00.000Z',
        updatedAt: '2026-10-15T10:00:00.000Z',
      });

      const res = await service.crear(idUsuario, {
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Movimiento en el límite',
        valueMovimiento: '9999999999.994',
        fechaMovimiento: '2026-10-15',
        codCategoria: 10,
      });

      expect(movimientosRepoMock.crear).toHaveBeenCalledWith(
        idUsuario,
        expect.objectContaining({
          valueMovimiento: '9999999999.99',
        }),
      );
      expect(res.valueMovimiento).toBe('9999999999.99');
    });

    it('redondea importe con más de dos decimales usando ROUND_HALF_UP (2.345 -> 2.35) antes de insertar (RN-012)', async () => {
      catalogosRepoMock.buscarCategoria.mockResolvedValue({
        codCategoria: 10,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Supermercado',
        codPadre: 1,
        nivel: 2,
        activo: true,
        orden: 1,
        idUser: null,
      });

      authRepoMock.buscarPorId.mockResolvedValue({
        idUser: idUsuario,
        email: 'ana@ejemplo.com',
        nombre: 'Ana',
        apellidos: 'García',
        codPais: 'ES',
        codMoneda: 'EUR',
        fechaRegistro: new Date(),
        fechaBaja: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await service.crear(idUsuario, {
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Gasolina',
        valueMovimiento: '2.345',
        fechaMovimiento: '2026-10-15',
        codCategoria: 10,
      });

      expect(movimientosRepoMock.crear).toHaveBeenCalledWith(
        idUsuario,
        expect.objectContaining({
          valueMovimiento: '2.35',
        }),
      );
    });
  });

  describe('obtenerResumen', () => {
    it('obtiene acumulados en la moneda del usuario con agrupar=total por omisión (openapi.yaml, RF-030)', async () => {
      const periodosSimulados = [
        { periodo: 'total', ingresos: '100.00', gastos: '50.00', balance: '50.00' },
      ];
      resumenRepoMock.obtenerAcumulados.mockResolvedValue(periodosSimulados);

      const resultado = await service.obtenerResumen(idUsuario, {
        desde: '2026-01-01',
        hasta: '2026-10-15',
      });

      expect(resultado).toEqual({
        codMoneda: 'EUR',
        periodos: periodosSimulados,
      });
      expect(resumenRepoMock.obtenerAcumulados).toHaveBeenCalledWith(
        idUsuario,
        '2026-01-01',
        '2026-10-15',
        'total',
      );
    });

    it('obtiene acumulados en la moneda del usuario con agrupar=mes si se solicita (RF-030, RF-031)', async () => {
      const periodosSimulados = [
        { periodo: '2026-08', ingresos: '100.00', gastos: '50.00', balance: '50.00' },
        { periodo: '2026-09', ingresos: '150.00', gastos: '75.00', balance: '75.00' },
      ];
      resumenRepoMock.obtenerAcumulados.mockResolvedValue(periodosSimulados);

      const resultado = await service.obtenerResumen(idUsuario, {
        desde: '2026-01-01',
        hasta: '2026-10-15',
        agrupar: 'mes',
      });

      expect(resultado).toEqual({
        codMoneda: 'EUR',
        periodos: periodosSimulados,
      });
      expect(resumenRepoMock.obtenerAcumulados).toHaveBeenCalledWith(
        idUsuario,
        '2026-01-01',
        '2026-10-15',
        'mes',
      );
    });

    it('rechaza si la fecha desde es posterior a hasta', async () => {
      await expect(
        service.obtenerResumen(idUsuario, {
          desde: '2026-10-15',
          hasta: '2026-01-01',
        }),
      ).rejects.toThrow(ErrorAplicacionException);

      expect(resumenRepoMock.obtenerAcumulados).not.toHaveBeenCalled();
    });
  });

  describe('listar', () => {
    it('delega en listaRepository.listar con los parámetros normalizados (RF-050 a RF-053)', async () => {
      const listaEsperada = {
        datos: [],
        siguienteCursor: null,
      };
      listaRepoMock.listar.mockResolvedValue(listaEsperada);

      const resultado = await service.listar(idUsuario, {
        limite: 20,
        cursor: 'eyJmIjoiMjAyNi0xMC0yNCJ9',
        categoria_n1: 1,
      });

      expect(resultado).toEqual(listaEsperada);
      expect(listaRepoMock.listar).toHaveBeenCalledWith(idUsuario, {
        limite: 20,
        cursor: 'eyJmIjoiMjAyNi0xMC0yNCJ9',
        tipo: undefined,
        busqueda: undefined,
        categoriaN1: 1,
        categoriaN2: undefined,
        categoriaN3: undefined,
        desde: undefined,
        hasta: undefined,
      });
    });

    it('rechaza si la fecha desde es posterior a hasta', async () => {
      await expect(
        service.listar(idUsuario, {
          desde: '2026-12-31',
          hasta: '2026-01-01',
        }),
      ).rejects.toThrow(ErrorAplicacionException);

      expect(listaRepoMock.listar).not.toHaveBeenCalled();
    });
  });

  describe('obtenerPorCodPublico', () => {
    it('devuelve el detalle del movimiento si existe y pertenece al usuario (RF-090, RF-097, RF-136)', async () => {
      const movimientoEsperado = {
        codPublico: 'uuid-10',
        tipoMovimiento: 'gasto' as const,
        dscMovimiento: 'Cena',
        valueMovimiento: '30.00',
        codMoneda: 'EUR',
        fechaMovimiento: '2026-10-15',
        codCategoria: 5,
        categoria: {
          codN1: 5,
          dscN1: 'Restauración',
          codN2: null,
          dscN2: null,
          codN3: null,
          dscN3: null,
          codIcono: 5,
          activa: true,
        },
        createdAt: '2026-10-15T12:00:00.000Z',
        updatedAt: '2026-10-15T12:00:00.000Z',
      };

      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(movimientoEsperado);

      const resultado = await service.obtenerPorCodPublico(idUsuario, 'uuid-10');

      expect(movimientosRepoMock.buscarPorCodPublico).toHaveBeenCalledWith(idUsuario, 'uuid-10');
      expect(resultado).toEqual(movimientoEsperado);
    });

    it('un movimiento inexistente o ajeno lanza NO_ENCONTRADO con 404 (RF-097, Principio I)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(null);

      await expect(service.obtenerPorCodPublico(idUsuario, 'uuid-inexistente')).rejects.toThrow(ErrorAplicacionException);

      try {
        await service.obtenerPorCodPublico(idUsuario, 'uuid-inexistente');
      } catch (error) {
        expect(error).toBeInstanceOf(ErrorAplicacionException);
        const appErr = error as ErrorAplicacionException;
        expect(appErr.codigo).toBe('NO_ENCONTRADO');
        expect(appErr.getStatus()).toBe(404);
      }
    });
  });

  describe('actualizar', () => {
    const movimientoBase = {
      codPublico: 'uuid-10',
      tipoMovimiento: 'gasto' as const,
      dscMovimiento: 'Cena habitual',
      valueMovimiento: '25.00',
      codMoneda: 'EUR',
      fechaMovimiento: '2026-10-15',
      codCategoria: 10,
      categoria: {
        codN1: 1,
        dscN1: 'Alimentación',
        codN2: 10,
        dscN2: 'Supermercado',
        codN3: null,
        dscN3: null,
        codIcono: 1,
        activa: true,
      },
      createdAt: '2026-10-15T12:00:00.000Z',
      updatedAt: '2026-10-15T12:00:00.000Z',
    };

    it('sin cambios reales NO escribe y updated_at no varía (RF-093)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(movimientoBase);

      const resultado = await service.actualizar(idUsuario, 'uuid-10', {
        dscMovimiento: 'Cena habitual',
        valueMovimiento: '25.000', // Mismo importe tras redondeo
        fechaMovimiento: '2026-10-15',
        codCategoria: 10,
      });

      expect(movimientosRepoMock.actualizar).not.toHaveBeenCalled();
      expect(resultado).toEqual(movimientoBase);
      expect(resultado.updatedAt).toBe(movimientoBase.updatedAt);
    });

    it('con cambios reales llama a actualizar en repositorio y devuelve movimiento modificado', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(movimientoBase);
      const movimientoModificado = {
        ...movimientoBase,
        dscMovimiento: 'Cena especial',
        valueMovimiento: '35.50',
        updatedAt: '2026-10-15T13:00:00.000Z',
      };
      movimientosRepoMock.actualizar.mockResolvedValue(movimientoModificado);

      const resultado = await service.actualizar(idUsuario, 'uuid-10', {
        dscMovimiento: 'Cena especial',
        valueMovimiento: '35.50',
      });

      expect(movimientosRepoMock.actualizar).toHaveBeenCalledWith(idUsuario, 'uuid-10', {
        dscMovimiento: 'Cena especial',
        valueMovimiento: '35.50',
      });
      expect(resultado).toEqual(movimientoModificado);
    });

    it('redondea a dos decimales al alza en caso intermedio al editar (RN-012, RF-092)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(movimientoBase);
      movimientosRepoMock.actualizar.mockResolvedValue({
        ...movimientoBase,
        valueMovimiento: '12.35',
      });

      await service.actualizar(idUsuario, 'uuid-10', {
        valueMovimiento: '12.345',
      });

      expect(movimientosRepoMock.actualizar).toHaveBeenCalledWith(idUsuario, 'uuid-10', {
        valueMovimiento: '12.35',
      });
    });

    it('rechaza descripción vacía con 400 (RF-092)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(movimientoBase);

      await expect(
        service.actualizar(idUsuario, 'uuid-10', { dscMovimiento: '   ' }),
      ).rejects.toThrow(ErrorAplicacionException);
      expect(movimientosRepoMock.actualizar).not.toHaveBeenCalled();
    });

    it('rechaza importe menor o igual que cero con 400 (RF-074, RF-092)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(movimientoBase);

      await expect(
        service.actualizar(idUsuario, 'uuid-10', { valueMovimiento: '0.00' }),
      ).rejects.toThrow(ErrorAplicacionException);

      await expect(
        service.actualizar(idUsuario, 'uuid-10', { valueMovimiento: '-5.00' }),
      ).rejects.toThrow(ErrorAplicacionException);

      expect(movimientosRepoMock.actualizar).not.toHaveBeenCalled();
    });

    it('rechaza fecha futura con 400 (RF-077, RF-092)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(movimientoBase);

      await expect(
        service.actualizar(idUsuario, 'uuid-10', { fechaMovimiento: '2099-01-01' }),
      ).rejects.toThrow(ErrorAplicacionException);
      expect(movimientosRepoMock.actualizar).not.toHaveBeenCalled();
    });

    it('valida la categoría nueva contra el tipo actual del movimiento al actualizar (RF-092, plan.md §4.3)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(movimientoBase);
      catalogosRepoMock.buscarCategoria.mockResolvedValue({
        codCategoria: 20,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Restaurantes',
        nivel: 2,
        codPadre: 1,
        orden: 2,
        activo: true,
        idUser: null,
      });
      movimientosRepoMock.actualizar.mockResolvedValue({
        ...movimientoBase,
        codCategoria: 20,
      });

      const res = await service.actualizar(idUsuario, 'uuid-10', { codCategoria: 20 });
      expect(catalogosRepoMock.buscarCategoria).toHaveBeenCalledWith(20, idUsuario);
      expect(res.codCategoria).toBe(20);
    });

    it('rechaza categoría inexistente o de otro tipo con 400 CATEGORIA_NO_VALIDA al actualizar (RF-092, plan.md §4.3)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(movimientoBase);
      catalogosRepoMock.buscarCategoria.mockResolvedValue(null);

      await expect(
        service.actualizar(idUsuario, 'uuid-10', { codCategoria: 9999 }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_NO_VALIDA',
          mensaje: 'La categoría elegida no es válida',
        },
      });
      expect(movimientosRepoMock.actualizar).not.toHaveBeenCalled();
    });

    it('rechaza cambiar a una categoría desactivada con 409 CATEGORIA_DESACTIVADA (RF-099, plan.md §4.3)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(movimientoBase);
      catalogosRepoMock.buscarCategoria.mockResolvedValue({
        codCategoria: 999,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Antigua',
        nivel: 2,
        codPadre: 1,
        orden: 1,
        activo: false,
        idUser: null,
      });

      await expect(
        service.actualizar(idUsuario, 'uuid-10', { codCategoria: 999 }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_DESACTIVADA',
          mensaje: 'La categoría está desactivada. Elige otra o reactívala en «Mis categorías»',
        },
      });
      expect(movimientosRepoMock.actualizar).not.toHaveBeenCalled();
    });

    it('conserva una categoría desactivada sin error si solo se modifican otros campos (RF-099)', async () => {
      const movimientoConCategoriaDesactivada = {
        ...movimientoBase,
        codCategoria: 888,
      };
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(movimientoConCategoriaDesactivada);
      movimientosRepoMock.actualizar.mockResolvedValue({
        ...movimientoConCategoriaDesactivada,
        dscMovimiento: 'Cena actualizada',
      });

      const res = await service.actualizar(idUsuario, 'uuid-10', {
        dscMovimiento: 'Cena actualizada',
      });

      expect(res.dscMovimiento).toBe('Cena actualizada');
      expect(catalogosRepoMock.buscarCategoria).not.toHaveBeenCalled();
      expect(movimientosRepoMock.actualizar).toHaveBeenCalled();
    });

    it('exige codCategoria al cambiar el tipo de movimiento con 400 VALIDACION (RF-098, T175)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(movimientoBase);

      await expect(
        service.actualizar(idUsuario, 'uuid-10', { tipoMovimiento: 'ingreso' }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'VALIDACION',
          mensaje: 'El código de categoría es obligatorio al indicar el tipo de movimiento',
        },
      });
      expect(movimientosRepoMock.actualizar).not.toHaveBeenCalled();
    });

    it('permite cambiar el tipo de movimiento con una categoría activa del nuevo tipo (RF-098, T175)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(movimientoBase);
      catalogosRepoMock.buscarCategoria.mockResolvedValue({
        codCategoria: 500000,
        tipoMovimiento: 'ingreso',
        dscCategoria: 'Nómina',
        nivel: 1,
        codPadre: null,
        orden: 1,
        activo: true,
        idUser: null,
      });
      const movimientoActualizado = {
        ...movimientoBase,
        tipoMovimiento: 'ingreso' as const,
        codCategoria: 500000,
      };
      movimientosRepoMock.actualizar.mockResolvedValue(movimientoActualizado);

      const res = await service.actualizar(idUsuario, 'uuid-10', {
        tipoMovimiento: 'ingreso',
        codCategoria: 500000,
      });

      expect(catalogosRepoMock.buscarCategoria).toHaveBeenCalledWith(500000, idUsuario);
      expect(movimientosRepoMock.actualizar).toHaveBeenCalledWith(idUsuario, 'uuid-10', {
        tipoMovimiento: 'ingreso',
        codCategoria: 500000,
      });
      expect(res.tipoMovimiento).toBe('ingreso');
      expect(res.codCategoria).toBe(500000);
    });

    it('rechaza cambiar el tipo si la categoría elegida es del árbol antiguo (RF-098, T175)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(movimientoBase);
      catalogosRepoMock.buscarCategoria.mockResolvedValue({
        codCategoria: 10,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Supermercado',
        nivel: 2,
        codPadre: 1,
        orden: 1,
        activo: true,
        idUser: null,
      });

      await expect(
        service.actualizar(idUsuario, 'uuid-10', {
          tipoMovimiento: 'ingreso',
          codCategoria: 10,
        }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_NO_VALIDA',
          mensaje: 'La categoría elegida no es válida',
        },
      });
      expect(movimientosRepoMock.actualizar).not.toHaveBeenCalled();
    });

    it('rechaza cambiar el tipo si la categoría del nuevo árbol está desactivada (RF-098, RF-099, T175)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(movimientoBase);
      catalogosRepoMock.buscarCategoria.mockResolvedValue({
        codCategoria: 500000,
        tipoMovimiento: 'ingreso',
        dscCategoria: 'Nómina antigua',
        nivel: 1,
        codPadre: null,
        orden: 1,
        activo: false,
        idUser: null,
      });

      await expect(
        service.actualizar(idUsuario, 'uuid-10', {
          tipoMovimiento: 'ingreso',
          codCategoria: 500000,
        }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_DESACTIVADA',
          mensaje: 'La categoría está desactivada. Elige otra o reactívala en «Mis categorías»',
        },
      });
      expect(movimientosRepoMock.actualizar).not.toHaveBeenCalled();
    });

    it('un movimiento inexistente o ajeno lanza NO_ENCONTRADO 404 (RF-097)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(null);

      await expect(
        service.actualizar(idUsuario, 'uuid-inexistente', { dscMovimiento: 'Nuevo' }),
      ).rejects.toThrow(ErrorAplicacionException);
      expect(movimientosRepoMock.actualizar).not.toHaveBeenCalled();
    });

    it('lanza NO_ENCONTRADO si el movimiento no existe o es ajeno al actualizar en BD', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue({
        codPublico: 'uuid-10',
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Viejo',
        valueMovimiento: '10.00',
        fechaMovimiento: '2026-10-10',
        codCategoria: 1,
      });
      movimientosRepoMock.actualizar.mockResolvedValue(null);

      await expect(
        service.actualizar(idUsuario, 'uuid-10', { dscMovimiento: 'Nuevo' }),
      ).rejects.toThrow(ErrorAplicacionException);
    });

    it('rechaza con 400 VALIDACION un importe que supera el maximo tras redondear al actualizar (EM-034)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(movimientoBase);

      await expect(
        service.actualizar(idUsuario, 'uuid-10', { valueMovimiento: '9999999999.995' }),
      ).rejects.toThrow(
        expect.objectContaining({
          response: {
            codigo: 'VALIDACION',
            mensaje: 'El importe no puede superar 9.999.999.999,99',
          },
        }),
      );
      expect(movimientosRepoMock.actualizar).not.toHaveBeenCalled();
    });

    it('un objeto vacío sin campos produce VALIDACION 400', async () => {
      await expect(
        service.actualizar(idUsuario, 'uuid-10', {} as unknown as ActualizarMovimientoDto),
      ).rejects.toThrow(ErrorAplicacionException);
    });
  });

  describe('duplicar', () => {
    const originalGasto = {
      codPublico: 'uuid-original-1',
      tipoMovimiento: 'gasto' as const,
      dscMovimiento: 'Compra mensual',
      valueMovimiento: '85.50',
      codMoneda: 'EUR',
      fechaMovimiento: '2026-10-10',
      codCategoria: 20000,
      categoria: {
        codN1: 20000,
        dscN1: 'Alimentación',
        codN2: null,
        dscN2: null,
        codN3: null,
        dscN3: null,
        codIcono: 2,
        activa: true,
      },
      createdAt: '2026-10-10T10:00:00.000Z',
      updatedAt: '2026-10-10T10:00:00.000Z',
    };

    it('duplica con éxito copiando tipo, descripción, importe y categoría con la fecha recibida (RF-140, RF-141, D-25)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(originalGasto);
      catalogosRepoMock.buscarCategoria.mockResolvedValue({
        codCategoria: 20000,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Alimentación',
        nivel: 1,
        codPadre: null,
        orden: 1,
        activo: true,
        idUser: null,
      });
      authRepoMock.buscarPorId.mockResolvedValue({
        idUser: idUsuario,
        codMoneda: 'EUR',
      });
      const copiaGenerada = {
        ...originalGasto,
        codPublico: 'uuid-copia-nueva-2',
        fechaMovimiento: '2026-10-25',
        createdAt: '2026-10-25T11:00:00.000Z',
        updatedAt: '2026-10-25T11:00:00.000Z',
      };
      movimientosRepoMock.crear.mockResolvedValue(copiaGenerada);

      const resultado = await service.duplicar(idUsuario, 'uuid-original-1', {
        fechaMovimiento: '2026-10-25',
      });

      expect(movimientosRepoMock.buscarPorCodPublico).toHaveBeenCalledWith(idUsuario, 'uuid-original-1');
      expect(catalogosRepoMock.buscarCategoria).toHaveBeenCalledWith(20000, idUsuario);
      expect(movimientosRepoMock.crear).toHaveBeenCalledWith(idUsuario, {
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Compra mensual',
        valueMovimiento: '85.50',
        codMoneda: 'EUR',
        fechaMovimiento: '2026-10-25',
        codCategoria: 20000,
      });
      expect(resultado.codPublico).toBe('uuid-copia-nueva-2');
      expect(resultado.codPublico).not.toBe(originalGasto.codPublico);
    });

    it('rechaza fecha futura con 400 VALIDACION (RF-077)', async () => {
      await expect(
        service.duplicar(idUsuario, 'uuid-original-1', {
          fechaMovimiento: '2099-01-01',
        }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'VALIDACION',
          mensaje: 'La fecha del movimiento no puede ser posterior al día actual',
        },
      });
      expect(movimientosRepoMock.crear).not.toHaveBeenCalled();
    });

    it('devuelve 404 NO_ENCONTRADO si el movimiento original no existe o es ajeno (RF-097, D-21)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(null);

      await expect(
        service.duplicar(idUsuario, 'uuid-inexistente', {
          fechaMovimiento: '2026-10-20',
        }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'NO_ENCONTRADO',
        },
      });
      expect(movimientosRepoMock.crear).not.toHaveBeenCalled();
    });

    it('devuelve 409 CATEGORIA_DESACTIVADA si la categoría del original está desactivada (RF-143)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue(originalGasto);
      catalogosRepoMock.buscarCategoria.mockResolvedValue({
        codCategoria: 20000,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Alimentación antigua',
        nivel: 1,
        codPadre: null,
        orden: 1,
        activo: false,
        idUser: null,
      });

      await expect(
        service.duplicar(idUsuario, 'uuid-original-1', {
          fechaMovimiento: '2026-10-20',
        }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_DESACTIVADA',
          mensaje: 'La categoría está desactivada. Elige otra o reactívala en «Mis categorías»',
        },
      });
      expect(movimientosRepoMock.crear).not.toHaveBeenCalled();
    });
  });

  describe('eliminar', () => {
    it('elimina un movimiento existente perteneciente al usuario (RF-094, RF-096, RF-136)', async () => {
      movimientosRepoMock.eliminar.mockResolvedValue(true);

      await expect(service.eliminar(idUsuario, 'uuid-10')).resolves.toBeUndefined();

      expect(movimientosRepoMock.eliminar).toHaveBeenCalledWith(idUsuario, 'uuid-10');
    });

    it('un movimiento inexistente o ajeno lanza NO_ENCONTRADO con 404 (RF-097, Principio I)', async () => {
      movimientosRepoMock.eliminar.mockResolvedValue(false);

      await expect(service.eliminar(idUsuario, 'uuid-inexistente')).rejects.toThrow(ErrorAplicacionException);

      try {
        await service.eliminar(idUsuario, 'uuid-inexistente');
      } catch (error) {
        expect(error).toBeInstanceOf(ErrorAplicacionException);
        const appErr = error as ErrorAplicacionException;
        expect(appErr.codigo).toBe('NO_ENCONTRADO');
        expect(appErr.getStatus()).toBe(404);
      }
    });
  });

  describe('Validación de fecha máxima respecto a UTC+14 Pacific/Kiritimati (RF-077, EM-033)', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-10-27T12:00:00Z'));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('crear() acepta la fecha del día actual en Kiritimati (2026-10-28)', async () => {
      movimientosRepoMock.crear.mockResolvedValue({
        codPublico: 'uuid-1',
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Movimiento',
        valueMovimiento: '10.00',
        codMoneda: 'EUR',
        fechaMovimiento: '2026-10-28',
        codCategoria: 10,
        createdAt: '2026-10-27T12:00:00Z',
        updatedAt: '2026-10-27T12:00:00Z',
      });

      await expect(
        service.crear(idUsuario, {
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Movimiento',
          valueMovimiento: '10.00',
          fechaMovimiento: '2026-10-28',
          codCategoria: 10,
        }),
      ).resolves.toBeDefined();
    });

    it('crear() rechaza una fecha posterior al día actual en Kiritimati (2026-10-29) con 400', async () => {
      await expect(
        service.crear(idUsuario, {
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Movimiento',
          valueMovimiento: '10.00',
          fechaMovimiento: '2026-10-29',
          codCategoria: 10,
        }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'VALIDACION',
          mensaje: 'La fecha del movimiento no puede ser posterior al día actual',
        },
      });
    });

    it('actualizar() acepta la fecha del día actual en Kiritimati (2026-10-28)', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue({
        codPublico: 'uuid-1',
        tipoMovimiento: 'gasto',
        idUser: idUsuario,
        valueMovimiento: '10.00',
        fechaMovimiento: '2026-10-20',
        codCategoria: 10,
        dscMovimiento: 'Movimiento original',
      });
      movimientosRepoMock.actualizar.mockResolvedValue({
        codPublico: 'uuid-1',
        fechaMovimiento: '2026-10-28',
      });

      await expect(
        service.actualizar(idUsuario, 'uuid-1', {
          fechaMovimiento: '2026-10-28',
        }),
      ).resolves.toBeDefined();
    });

    it('actualizar() rechaza una fecha posterior al día actual en Kiritimati (2026-10-29) con 400', async () => {
      movimientosRepoMock.buscarPorCodPublico.mockResolvedValue({
        codPublico: 'uuid-1',
        tipoMovimiento: 'gasto',
        idUser: idUsuario,
        valueMovimiento: '10.00',
        fechaMovimiento: '2026-10-20',
        codCategoria: 10,
        dscMovimiento: 'Movimiento original',
      });

      await expect(
        service.actualizar(idUsuario, 'uuid-1', {
          fechaMovimiento: '2026-10-29',
        }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'VALIDACION',
          mensaje: 'La fecha del movimiento no puede ser posterior al día actual',
        },
      });
    });
  });
});
