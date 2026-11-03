import { describe, expect, it, vi, beforeEach } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';

import { MovimientosController, pipeCodPublico } from './movimientos.controller';
import type { MovimientosService } from './movimientos.service';
import type { Resumen } from '@gastos/shared';
import type { CrearMovimientoDto } from './dto/crear-movimiento.dto';
import { ListaMovimientosConsultaDto } from './dto/lista-movimientos-consulta.dto';
import { ResumenConsultaDto } from './dto/resumen-consulta.dto';
import { crearValidationPipe } from '../common/validation.pipe';
import { ErrorAplicacionException, MENSAJE_RECURSO_INEXISTENTE } from '../common/error.filter';

describe('MovimientosController', () => {
  let controller: MovimientosController;
  let serviceMock: {
    crear: ReturnType<typeof vi.fn>;
    obtenerResumen: ReturnType<typeof vi.fn>;
    listar: ReturnType<typeof vi.fn>;
    obtenerPorCodPublico: ReturnType<typeof vi.fn>;
    actualizar: ReturnType<typeof vi.fn>;
    duplicar: ReturnType<typeof vi.fn>;
    eliminar: ReturnType<typeof vi.fn>;
  };

  const idUsuario = 'user-uuid-123';
  const codPublicoValido = '123e4567-e89b-12d3-a456-426614174000';

  beforeEach(() => {
    serviceMock = {
      crear: vi.fn(),
      obtenerResumen: vi.fn(),
      listar: vi.fn(),
      obtenerPorCodPublico: vi.fn(),
      actualizar: vi.fn(),
      duplicar: vi.fn(),
      eliminar: vi.fn(),
    };
    controller = new MovimientosController(serviceMock as unknown as MovimientosService);
  });

  it('crear delega al servicio pasando el idUser del decorador y el DTO', async () => {
    const dto: CrearMovimientoDto = {
      tipoMovimiento: 'gasto',
      dscMovimiento: 'Cena con amigos',
      valueMovimiento: '35.00',
      fechaMovimiento: '2026-10-15',
      codCategoria: 5,
    };

    const movimientoEsperado = {
      codPublico: codPublicoValido,
      tipoMovimiento: 'gasto' as const,
      dscMovimiento: 'Cena con amigos',
      valueMovimiento: '35.00',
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

    serviceMock.crear.mockResolvedValue(movimientoEsperado);

    const resultado = await controller.crear(idUsuario, dto);

    expect(serviceMock.crear).toHaveBeenCalledWith(idUsuario, dto);
    expect(resultado).toEqual(movimientoEsperado);
  });

  it('resumen delega al servicio pasando idUser y parametros de consulta (RF-030, T134)', async () => {
    const consulta = {
      desde: '2026-01-01',
      hasta: '2026-10-15',
      agrupar: 'mes' as const,
    };

    const resumenEsperado: Resumen = {
      codMoneda: 'EUR',
      periodos: [
        {
          periodo: '2026-08',
          ingresos: '1000.00',
          gastos: '150.00',
          balance: '850.00',
        },
        {
          periodo: '2026-09',
          ingresos: '0.00',
          gastos: '200.00',
          balance: '-200.00',
        },
      ],
    };

    serviceMock.obtenerResumen.mockResolvedValue(resumenEsperado);

    const resultado = await controller.resumen(idUsuario, consulta);

    expect(serviceMock.obtenerResumen).toHaveBeenCalledWith(idUsuario, consulta);
    expect(resultado).toEqual(resumenEsperado);
  });

  it('listar delega al servicio pasando idUser y filtros de consulta (RF-050 a RF-053)', async () => {
    const consulta = {
      limite: 20,
      cursor: 'eyJmIjoiMjAyNi0xMC0yNCJ9',
    };

    const listaEsperada = {
      datos: [],
      siguienteCursor: null,
    };

    serviceMock.listar.mockResolvedValue(listaEsperada);

    const resultado = await controller.listar(idUsuario, consulta);

    expect(serviceMock.listar).toHaveBeenCalledWith(idUsuario, consulta);
    expect(resultado).toEqual(listaEsperada);
  });

  it('obtenerPorCodPublico delega al servicio pasando idUser y codPublico (RF-090, RF-097, RF-136)', async () => {
    const movimientoEsperado = {
      codPublico: codPublicoValido,
      tipoMovimiento: 'gasto' as const,
      dscMovimiento: 'Menú del día',
      valueMovimiento: '12.00',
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

    serviceMock.obtenerPorCodPublico.mockResolvedValue(movimientoEsperado);

    const resultado = await controller.obtenerPorCodPublico(idUsuario, codPublicoValido);

    expect(serviceMock.obtenerPorCodPublico).toHaveBeenCalledWith(idUsuario, codPublicoValido);
    expect(resultado).toEqual(movimientoEsperado);
  });

  it('actualizar delega al servicio pasando idUser, codPublico y DTO (RF-091 a RF-093, RF-136)', async () => {
    const dto = {
      dscMovimiento: 'Cena de empresa',
    };

    const movimientoActualizado = {
      codPublico: codPublicoValido,
      tipoMovimiento: 'gasto' as const,
      dscMovimiento: 'Cena de empresa',
      valueMovimiento: '50.00',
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
      updatedAt: '2026-10-15T13:00:00.000Z',
    };

    serviceMock.actualizar.mockResolvedValue(movimientoActualizado);

    const resultado = await controller.actualizar(idUsuario, codPublicoValido, dto);

    expect(serviceMock.actualizar).toHaveBeenCalledWith(idUsuario, codPublicoValido, dto);
    expect(resultado).toEqual(movimientoActualizado);
  });

  it('duplicar delega al servicio pasando idUser, codPublico y dto (RF-140, RF-141, RF-143)', async () => {
    const dto = { fechaMovimiento: '2026-10-20' };
    const movimientoDuplicado = {
      codPublico: '88888888-8888-4888-8888-888888888888',
      tipoMovimiento: 'gasto' as const,
      dscMovimiento: 'Menú del día',
      valueMovimiento: '12.00',
      codMoneda: 'EUR',
      fechaMovimiento: '2026-10-20',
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
      createdAt: '2026-10-20T12:00:00.000Z',
      updatedAt: '2026-10-20T12:00:00.000Z',
    };

    serviceMock.duplicar.mockResolvedValue(movimientoDuplicado);

    const resultado = await controller.duplicar(idUsuario, codPublicoValido, dto);

    expect(serviceMock.duplicar).toHaveBeenCalledWith(idUsuario, codPublicoValido, dto);
    expect(resultado).toEqual(movimientoDuplicado);
  });

  it('eliminar delega al servicio pasando idUser y codPublico (RF-094, RF-096, RF-136)', async () => {
    serviceMock.eliminar.mockResolvedValue(undefined);

    await controller.eliminar(idUsuario, codPublicoValido);

    expect(serviceMock.eliminar).toHaveBeenCalledWith(idUsuario, codPublicoValido);
  });

  it('listar delega al servicio pasando idUser y los ocho parámetros del contrato (RF-055 a RF-058)', async () => {
    const consultaCompleta = {
      limite: 10,
      cursor: 'eyJmIjoiMjAyNi0xMC0yNCJ9',
      busqueda: 'compra',
      categoria_n1: 20000,
      categoria_n2: 20100,
      categoria_n3: 20101,
      desde: '2026-10-01',
      hasta: '2026-10-15',
    };

    const listaEsperada = {
      datos: [],
      siguienteCursor: null,
    };

    serviceMock.listar.mockResolvedValue(listaEsperada);

    const resultado = await controller.listar(idUsuario, consultaCompleta);

    expect(serviceMock.listar).toHaveBeenCalledWith(idUsuario, consultaCompleta);
    expect(resultado).toEqual(listaEsperada);
  });

  describe('ListaMovimientosConsultaDto y validación de los parámetros', () => {
    const pipe = crearValidationPipe();
    const metadata: ArgumentMetadata = {
      type: 'query',
      metatype: ListaMovimientosConsultaDto,
      data: '',
    };

    it('acepta una consulta vacía con los valores por defecto (todos los parámetros son opcionales)', async () => {
      const transformado = await pipe.transform({}, metadata);
      expect(transformado).toBeInstanceOf(ListaMovimientosConsultaDto);
      expect(transformado.limite).toBe(20);
      expect(transformado.cursor).toBeUndefined();
      expect(transformado.busqueda).toBeUndefined();
      expect(transformado.categoria_n1).toBeUndefined();
      expect(transformado.categoria_n2).toBeUndefined();
      expect(transformado.categoria_n3).toBeUndefined();
      expect(transformado.desde).toBeUndefined();
      expect(transformado.hasta).toBeUndefined();
    });

    it('acepta y transforma los parámetros válidos según el contrato', async () => {
      const entrada = {
        limite: '15',
        cursor: 'eyJmIjoiMjAyNi0xMC0yNCJ9',
        busqueda: 'panadería',
        categoria_n1: '20000',
        categoria_n2: '20100',
        categoria_n3: '20101',
        desde: '2026-10-01',
        hasta: '2026-10-15',
      };

      const transformado = await pipe.transform(entrada, metadata);
      expect(transformado.limite).toBe(15);
      expect(transformado.cursor).toBe('eyJmIjoiMjAyNi0xMC0yNCJ9');
      expect(transformado.busqueda).toBe('panadería');
      expect(transformado.categoria_n1).toBe(20000);
      expect(transformado.categoria_n2).toBe(20100);
      expect(transformado.categoria_n3).toBe(20101);
      expect(transformado.desde).toBe('2026-10-01');
      expect(transformado.hasta).toBe('2026-10-15');
    });

    it('rechaza límite fuera de rango [1, 100]', async () => {
      await expect(pipe.transform({ limite: '0' }, metadata)).rejects.toThrow(BadRequestException);
      await expect(pipe.transform({ limite: '101' }, metadata)).rejects.toThrow(BadRequestException);
    });

    it('rechaza cursor que supera los 300 caracteres', async () => {
      await expect(pipe.transform({ cursor: 'a'.repeat(301) }, metadata)).rejects.toThrow(BadRequestException);
    });

    it('rechaza búsqueda que supera los 120 caracteres', async () => {
      await expect(pipe.transform({ busqueda: 'a'.repeat(121) }, metadata)).rejects.toThrow(BadRequestException);
    });

    it('rechaza categorías que no son enteros', async () => {
      await expect(pipe.transform({ categoria_n1: 'abc' }, metadata)).rejects.toThrow(BadRequestException);
      await expect(pipe.transform({ categoria_n2: '12.34' }, metadata)).rejects.toThrow(BadRequestException);
    });

    it('rechaza códigos de categoría fuera del rango de enteros de PostgreSQL', async () => {
      await expect(pipe.transform({ categoria_n1: '-1' }, metadata)).rejects.toThrow(BadRequestException);
      await expect(pipe.transform({ categoria_n2: '-1' }, metadata)).rejects.toThrow(BadRequestException);
      await expect(pipe.transform({ categoria_n3: '-1' }, metadata)).rejects.toThrow(BadRequestException);
      await expect(pipe.transform({ categoria_n1: '2147483648' }, metadata)).rejects.toThrow(BadRequestException);
      await expect(pipe.transform({ categoria_n2: '2147483648' }, metadata)).rejects.toThrow(BadRequestException);
      await expect(pipe.transform({ categoria_n3: '2147483648' }, metadata)).rejects.toThrow(BadRequestException);
    });

    it('rechaza fechas con formato diferente a AAAA-MM-DD o fechas de calendario inexistentes (H-04)', async () => {
      await expect(pipe.transform({ desde: '15/10/2026' }, metadata)).rejects.toThrow(BadRequestException);
      await expect(pipe.transform({ hasta: '2026-10' }, metadata)).rejects.toThrow(BadRequestException);
      await expect(pipe.transform({ desde: '2026-13-45' }, metadata)).rejects.toThrow(BadRequestException);
      await expect(pipe.transform({ hasta: '2026-02-30' }, metadata)).rejects.toThrow(BadRequestException);
      await expect(pipe.transform({ desde: '2025-02-29' }, metadata)).rejects.toThrow(BadRequestException);
    });

    it('ListaMovimientosConsultaDto acepta tipo gasto, ingreso o ausente (T135)', async () => {
      const resGasto = await pipe.transform({ tipo: 'gasto' }, metadata);
      expect(resGasto.tipo).toBe('gasto');
      const resIngreso = await pipe.transform({ tipo: 'ingreso' }, metadata);
      expect(resIngreso.tipo).toBe('ingreso');
      const resVacio = await pipe.transform({}, metadata);
      expect(resVacio.tipo).toBeUndefined();
    });

    it('ListaMovimientosConsultaDto rechaza tipo desconocido con 400 (T135)', async () => {
      await expect(pipe.transform({ tipo: 'invalido' }, metadata)).rejects.toThrow(BadRequestException);
    });

    it('ResumenConsultaDto rechaza fechas de calendario inexistentes (H-04)', async () => {
      const resumenMetadata: ArgumentMetadata = {
        type: 'query',
        metatype: ResumenConsultaDto,
        data: '',
      };
      await expect(
        pipe.transform({ desde: '2026-13-45', hasta: '2026-10-15' }, resumenMetadata),
      ).rejects.toThrow(BadRequestException);
      await expect(
        pipe.transform({ desde: '2026-10-01', hasta: '2026-02-30' }, resumenMetadata),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('pipeCodPublico (RF-097, RF-136, D-21)', () => {
    it('acepta un UUID válido en minúsculas o mayúsculas y lo normaliza a minúsculas', () => {
      const resultado = pipeCodPublico.transform('123E4567-E89B-12D3-A456-426614174000', { type: 'param', data: 'codPublico' });
      expect(resultado).toBe('123e4567-e89b-12d3-a456-426614174000');
    });

    it('lanza 404 NO_ENCONTRADO con MENSAJE_RECURSO_INEXISTENTE para codPublico mal formado (no UUID) (RF-097, RF-136)', () => {
      const casosMalFormados = ['42', 'abc', '123e4567', 'not-a-uuid', '99999999999999999999', '123e4567-e89b-12d3-a456-42661417400Z'];
      for (const valor of casosMalFormados) {
        try {
          pipeCodPublico.transform(valor, { type: 'param', data: 'codPublico' });
          expect.unreachable(`Debería haber fallado para ${valor}`);
        } catch (error) {
          expect(error).toBeInstanceOf(ErrorAplicacionException);
          const appErr = error as ErrorAplicacionException;
          expect(appErr.codigo).toBe('NO_ENCONTRADO');
          expect(appErr.getStatus()).toBe(404);
          expect(appErr.getResponse()).toEqual({
            codigo: 'NO_ENCONTRADO',
            mensaje: MENSAJE_RECURSO_INEXISTENTE,
          });
        }
      }
    });
  });
});
