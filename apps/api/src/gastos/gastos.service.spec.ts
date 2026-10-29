import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

import { GastosService, obtenerFechaActual, superaImporteMaximo, ZONA_HORARIA_MAS_ADELANTADA } from './gastos.service';
import type { GastosRepository } from './gastos.repository';
import type { ResumenRepository } from './resumen.repository';
import type { ListaRepository } from './lista.repository';
import type { AuthRepository } from '../auth/auth.repository';
import type { CatalogosRepository } from '../catalogos/catalogos.repository';
import type { ActualizarGastoDto } from './dto/actualizar-gasto.dto';
import { ErrorAplicacionException } from '../common/error.filter';

describe('GastosService', () => {
  let service: GastosService;
  let gastosRepoMock: {
    crear: ReturnType<typeof vi.fn>;
    buscarPorId: ReturnType<typeof vi.fn>;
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
    gastosRepoMock = {
      crear: vi.fn(),
      buscarPorId: vi.fn(),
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
        dscCategoria: 'Supermercado',
        nivel: 2,
        codPadre: 1,
        orden: 1,
      }),
    };

    service = new GastosService(
      gastosRepoMock as unknown as GastosRepository,
      resumenRepoMock as unknown as ResumenRepository,
      listaRepoMock as unknown as ListaRepository,
      authRepoMock as unknown as AuthRepository,
      catalogosRepoMock as unknown as CatalogosRepository,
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

    it('calcula la fecha actual en la zona horaria indicada evitando el desfase respecto a UTC (H-03, D-06, EM-033)', () => {
      // A las 12:00 UTC del 27 de octubre, en Pacific/Kiritimati (UTC+14) ya son las 02:00 del 28 de octubre
      const mediodiaUtc = new Date('2026-10-27T12:00:00.000Z');
      expect(obtenerFechaActual(ZONA_HORARIA_MAS_ADELANTADA, mediodiaUtc)).toBe('2026-10-28');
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

    it('rechaza importe cero o negativo con 400 VALIDACION (RF-074, RN-009, H-02, H-05)', async () => {
      await expect(
        service.crear(idUsuario, {
          dscGasto: 'Cero',
          valueGasto: '0.00',
          fechaGasto: '2026-10-15',
          codCategoria: 10,
        }),
      ).rejects.toThrow(ErrorAplicacionException);

      await expect(
        service.crear(idUsuario, {
          dscGasto: 'Negativo',
          valueGasto: '-5.00',
          fechaGasto: '2026-10-15',
          codCategoria: 10,
        }),
      ).rejects.toThrow(ErrorAplicacionException);

      expect(gastosRepoMock.crear).not.toHaveBeenCalled();
    });

    it('rechaza un importe entre 0.001 y 0.004 que redondea a cero con 400 VALIDACION (H-02)', async () => {
      await expect(
        service.crear(idUsuario, {
          dscGasto: 'Fracción insignificante',
          valueGasto: '0.001',
          fechaGasto: '2026-10-15',
          codCategoria: 10,
        }),
      ).rejects.toThrow(ErrorAplicacionException);

      expect(gastosRepoMock.crear).not.toHaveBeenCalled();
    });

    it('rechaza con 400 VALIDACION un importe que supera el maximo tras redondear (9999999999.995 -> 10000000000.00) sin llamar al repositorio (EM-034)', async () => {
      await expect(
        service.crear(idUsuario, {
          dscGasto: 'Gasto desorbitado',
          valueGasto: '9999999999.995',
          fechaGasto: '2026-10-15',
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

      expect(gastosRepoMock.crear).not.toHaveBeenCalled();
    });

    it('acepta y guarda 9999999999.99 cuando el importe 9999999999.994 redondea hacia abajo al maximo (EM-034)', async () => {
      gastosRepoMock.crear.mockResolvedValue({
        idGasto: 1,
        dscGasto: 'Gasto en el límite',
        valueGasto: '9999999999.99',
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

      const res = await service.crear(idUsuario, {
        dscGasto: 'Gasto en el límite',
        valueGasto: '9999999999.994',
        fechaGasto: '2026-10-15',
        codCategoria: 10,
      });

      expect(gastosRepoMock.crear).toHaveBeenCalledWith(
        idUsuario,
        expect.objectContaining({
          valueGasto: '9999999999.99',
        }),
      );
      expect(res.valueGasto).toBe('9999999999.99');
    });

    it('redondea importe con más de dos decimales usando ROUND_HALF_UP (2.345 -> 2.35) antes de insertar (RN-012)', async () => {
      catalogosRepoMock.buscarCategoria.mockResolvedValue({
        codCategoria: 10,
        nombre: 'Supermercado',
        codPadre: 1,
        nivel: 2,
        activo: true,
      });

      authRepoMock.buscarPorId.mockResolvedValue({
        idUser: idUsuario,
        email: 'ana@ejemplo.com',
        nombre: 'Ana',
        apellidos: 'García',
        codSexo: 1,
        codPais: 'ES',
        codMoneda: 'EUR',
        fechaRegistro: new Date(),
        fechaBaja: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await service.crear(idUsuario, {
        dscGasto: 'Gasolina',
        valueGasto: '2.345',
        fechaGasto: '2026-10-15',
        codCategoria: 10,
      });

      expect(gastosRepoMock.crear).toHaveBeenCalledWith(
        idUsuario,
        expect.objectContaining({
          valueGasto: '2.35',
        }),
      );
    });
  });

  describe('obtenerResumen', () => {
    it('obtiene acumulados en la moneda del usuario con agrupar=mes (RF-030, RF-031)', async () => {
      const periodosSimulados = [
        { periodo: '2026-08', total: '100.00' },
        { periodo: '2026-09', total: '150.00' },
        { periodo: '2026-10', total: '80.00' },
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
        total: 0,
        limite: 20,
        desplazamiento: 0,
      };
      listaRepoMock.listar.mockResolvedValue(listaEsperada);

      const resultado = await service.listar(idUsuario, {
        limite: 20,
        desplazamiento: 0,
        categoria_n1: 1,
      });

      expect(resultado).toEqual(listaEsperada);
      expect(listaRepoMock.listar).toHaveBeenCalledWith(idUsuario, {
        limite: 20,
        desplazamiento: 0,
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

  describe('obtenerPorId', () => {
    it('devuelve el detalle del gasto si existe y pertenece al usuario (RF-090)', async () => {
      const gastoEsperado = {
        idGasto: 10,
        dscGasto: 'Cena',
        valueGasto: '30.00',
        codMoneda: 'EUR',
        fechaGasto: '2026-10-15',
        codCategoria: 5,
        categoria: {
          codN1: 5,
          dscN1: 'Restauración',
          codN2: null,
          dscN2: null,
          codN3: null,
          dscN3: null,
        },
        createdAt: '2026-10-15T12:00:00.000Z',
        updatedAt: '2026-10-15T12:00:00.000Z',
      };

      gastosRepoMock.buscarPorId.mockResolvedValue(gastoEsperado);

      const resultado = await service.obtenerPorId(idUsuario, 10);

      expect(gastosRepoMock.buscarPorId).toHaveBeenCalledWith(idUsuario, 10);
      expect(resultado).toEqual(gastoEsperado);
    });

    it('un gasto inexistente o ajeno lanza NO_ENCONTRADO con 404 (RF-097, Principio I)', async () => {
      gastosRepoMock.buscarPorId.mockResolvedValue(null);

      await expect(service.obtenerPorId(idUsuario, 999)).rejects.toThrow(ErrorAplicacionException);

      try {
        await service.obtenerPorId(idUsuario, 999);
      } catch (error) {
        expect(error).toBeInstanceOf(ErrorAplicacionException);
        const appErr = error as ErrorAplicacionException;
        expect(appErr.codigo).toBe('NO_ENCONTRADO');
        expect(appErr.getStatus()).toBe(404);
      }
    });
  });

  describe('actualizar', () => {
    const gastoBase = {
      idGasto: 10,
      dscGasto: 'Cena habitual',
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
      createdAt: '2026-10-15T12:00:00.000Z',
      updatedAt: '2026-10-15T12:00:00.000Z',
    };

    it('sin cambios reales NO escribe y updated_at no varía (RF-093)', async () => {
      gastosRepoMock.buscarPorId.mockResolvedValue(gastoBase);

      const resultado = await service.actualizar(idUsuario, 10, {
        dscGasto: 'Cena habitual',
        valueGasto: '25.000', // Mismo importe tras redondeo
        fechaGasto: '2026-10-15',
        codCategoria: 10,
      });

      expect(gastosRepoMock.actualizar).not.toHaveBeenCalled();
      expect(resultado).toEqual(gastoBase);
      expect(resultado.updatedAt).toBe(gastoBase.updatedAt);
    });

    it('con cambios reales llama a actualizar en repositorio y devuelve gasto modificado', async () => {
      gastosRepoMock.buscarPorId.mockResolvedValue(gastoBase);
      const gastoModificado = {
        ...gastoBase,
        dscGasto: 'Cena especial',
        valueGasto: '35.50',
        updatedAt: '2026-10-15T13:00:00.000Z',
      };
      gastosRepoMock.actualizar.mockResolvedValue(gastoModificado);

      const resultado = await service.actualizar(idUsuario, 10, {
        dscGasto: 'Cena especial',
        valueGasto: '35.50',
      });

      expect(gastosRepoMock.actualizar).toHaveBeenCalledWith(idUsuario, 10, {
        dscGasto: 'Cena especial',
        valueGasto: '35.50',
      });
      expect(resultado).toEqual(gastoModificado);
    });

    it('redondea a dos decimales al alza en caso intermedio al editar (RN-012, RF-092)', async () => {
      gastosRepoMock.buscarPorId.mockResolvedValue(gastoBase);
      gastosRepoMock.actualizar.mockResolvedValue({
        ...gastoBase,
        valueGasto: '12.35',
      });

      await service.actualizar(idUsuario, 10, {
        valueGasto: '12.345',
      });

      expect(gastosRepoMock.actualizar).toHaveBeenCalledWith(idUsuario, 10, {
        valueGasto: '12.35',
      });
    });

    it('rechaza descripción vacía con 400 (RF-092)', async () => {
      gastosRepoMock.buscarPorId.mockResolvedValue(gastoBase);

      await expect(
        service.actualizar(idUsuario, 10, { dscGasto: '   ' }),
      ).rejects.toThrow(ErrorAplicacionException);
      expect(gastosRepoMock.actualizar).not.toHaveBeenCalled();
    });

    it('rechaza importe menor o igual que cero con 400 (RF-074, RF-092)', async () => {
      gastosRepoMock.buscarPorId.mockResolvedValue(gastoBase);

      await expect(
        service.actualizar(idUsuario, 10, { valueGasto: '0.00' }),
      ).rejects.toThrow(ErrorAplicacionException);

      await expect(
        service.actualizar(idUsuario, 10, { valueGasto: '-5.00' }),
      ).rejects.toThrow(ErrorAplicacionException);

      expect(gastosRepoMock.actualizar).not.toHaveBeenCalled();
    });

    it('rechaza fecha futura con 400 (RF-077, RF-092)', async () => {
      gastosRepoMock.buscarPorId.mockResolvedValue(gastoBase);

      await expect(
        service.actualizar(idUsuario, 10, { fechaGasto: '2099-01-01' }),
      ).rejects.toThrow(ErrorAplicacionException);
      expect(gastosRepoMock.actualizar).not.toHaveBeenCalled();
    });

    it('rechaza categoría inexistente con 400 (RF-092)', async () => {
      gastosRepoMock.buscarPorId.mockResolvedValue(gastoBase);
      catalogosRepoMock.buscarCategoria.mockResolvedValue(null);

      await expect(
        service.actualizar(idUsuario, 10, { codCategoria: 9999 }),
      ).rejects.toThrow(ErrorAplicacionException);
      expect(gastosRepoMock.actualizar).not.toHaveBeenCalled();
    });

    it('un gasto inexistente o ajeno lanza NO_ENCONTRADO 404 (RF-097)', async () => {
      gastosRepoMock.buscarPorId.mockResolvedValue(null);

      await expect(
        service.actualizar(idUsuario, 999, { dscGasto: 'Nuevo' }),
      ).rejects.toThrow(ErrorAplicacionException);
      expect(gastosRepoMock.actualizar).not.toHaveBeenCalled();
    });

    it('lanza NO_ENCONTRADO si el gasto no existe o es ajeno al actualizar en BD', async () => {
      gastosRepoMock.buscarPorId.mockResolvedValue({
        idGasto: 10,
        dscGasto: 'Viejo',
        valueGasto: '10.00',
        fechaGasto: '2026-10-10',
        codCategoria: 1,
      });
      gastosRepoMock.actualizar.mockResolvedValue(null);

      await expect(
        service.actualizar(idUsuario, 10, { dscGasto: 'Nuevo' }),
      ).rejects.toThrow(ErrorAplicacionException);
    });

    it('rechaza con 400 VALIDACION un importe que supera el maximo tras redondear al actualizar (EM-034)', async () => {
      gastosRepoMock.buscarPorId.mockResolvedValue(gastoBase);

      await expect(
        service.actualizar(idUsuario, 10, { valueGasto: '9999999999.995' }),
      ).rejects.toThrow(
        expect.objectContaining({
          response: {
            codigo: 'VALIDACION',
            mensaje: 'El importe no puede superar 9.999.999.999,99',
          },
        }),
      );
      expect(gastosRepoMock.actualizar).not.toHaveBeenCalled();
    });

    it('un objeto vacío sin campos produce VALIDACION 400', async () => {
      await expect(
        service.actualizar(idUsuario, 10, {} as unknown as ActualizarGastoDto),
      ).rejects.toThrow(ErrorAplicacionException);
    });
  });

  describe('eliminar', () => {
    it('elimina un gasto existente perteneciente al usuario (RF-094, RF-096)', async () => {
      gastosRepoMock.eliminar.mockResolvedValue(true);

      await expect(service.eliminar(idUsuario, 10)).resolves.toBeUndefined();

      expect(gastosRepoMock.eliminar).toHaveBeenCalledWith(idUsuario, 10);
    });

    it('un gasto inexistente o ajeno lanza NO_ENCONTRADO con 404 (RF-097, Principio I)', async () => {
      gastosRepoMock.eliminar.mockResolvedValue(false);

      await expect(service.eliminar(idUsuario, 999)).rejects.toThrow(ErrorAplicacionException);

      try {
        await service.eliminar(idUsuario, 999);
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
      gastosRepoMock.crear.mockResolvedValue({
        idGasto: 1,
        dscGasto: 'Gasto',
        valueGasto: '10.00',
        codMoneda: 'EUR',
        fechaGasto: '2026-10-28',
        codCategoria: 10,
        createdAt: '2026-10-27T12:00:00Z',
        updatedAt: '2026-10-27T12:00:00Z',
      });

      await expect(
        service.crear(idUsuario, {
          dscGasto: 'Gasto',
          valueGasto: '10.00',
          fechaGasto: '2026-10-28',
          codCategoria: 10,
        }),
      ).resolves.toBeDefined();
    });

    it('crear() rechaza una fecha posterior al día actual en Kiritimati (2026-10-29) con 400', async () => {
      await expect(
        service.crear(idUsuario, {
          dscGasto: 'Gasto',
          valueGasto: '10.00',
          fechaGasto: '2026-10-29',
          codCategoria: 10,
        }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'VALIDACION',
          mensaje: 'La fecha del gasto no puede ser posterior al día actual',
        },
      });
    });

    it('actualizar() acepta la fecha del día actual en Kiritimati (2026-10-28)', async () => {
      gastosRepoMock.buscarPorId.mockResolvedValue({
        idGasto: 1,
        idUser: idUsuario,
        valueGasto: '10.00',
        fechaGasto: '2026-10-20',
        codCategoria: 10,
        dscGasto: 'Gasto original',
      });
      gastosRepoMock.actualizar.mockResolvedValue({
        idGasto: 1,
        fechaGasto: '2026-10-28',
      });

      await expect(
        service.actualizar(idUsuario, 1, {
          fechaGasto: '2026-10-28',
        }),
      ).resolves.toBeDefined();
    });

    it('actualizar() rechaza una fecha posterior al día actual en Kiritimati (2026-10-29) con 400', async () => {
      gastosRepoMock.buscarPorId.mockResolvedValue({
        idGasto: 1,
        idUser: idUsuario,
        valueGasto: '10.00',
        fechaGasto: '2026-10-20',
        codCategoria: 10,
        dscGasto: 'Gasto original',
      });

      await expect(
        service.actualizar(idUsuario, 1, {
          fechaGasto: '2026-10-29',
        }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'VALIDACION',
          mensaje: 'La fecha del gasto no puede ser posterior al día actual',
        },
      });
    });
  });

});


