import { describe, expect, it, vi, beforeEach } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';

import { MovimientosController, pipeIdMovimiento } from './movimientos.controller';
import type { MovimientosService } from './movimientos.service';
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
    obtenerPorId: ReturnType<typeof vi.fn>;
    actualizar: ReturnType<typeof vi.fn>;
    eliminar: ReturnType<typeof vi.fn>;
  };

  const idUsuario = 'user-uuid-123';

  beforeEach(() => {
    serviceMock = {
      crear: vi.fn(),
      obtenerResumen: vi.fn(),
      listar: vi.fn(),
      obtenerPorId: vi.fn(),
      actualizar: vi.fn(),
      eliminar: vi.fn(),
    };
    controller = new MovimientosController(serviceMock as unknown as MovimientosService);
  });

  it('crear delega al servicio pasando el idUser del decorador y el DTO', async () => {
    const dto: CrearMovimientoDto = {
      dscMovimiento: 'Cena con amigos',
      valueMovimiento: '35.00',
      fechaMovimiento: '2026-10-15',
      codCategoria: 5,
    };

    const movimientoEsperado = {
      codPublico: 'uuid-1',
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

  it('resumen delega al servicio pasando idUser y parametros de consulta (RF-030)', async () => {
    const consulta = {
      desde: '2026-01-01',
      hasta: '2026-10-15',
      agrupar: 'mes' as const,
    };

    const resumenEsperado = {
      codMoneda: 'EUR',
      periodos: [
        { periodo: '2026-08', total: '150.00' },
        { periodo: '2026-09', total: '200.00' },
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
      desplazamiento: 0,
    };

    const listaEsperada = {
      datos: [],
      siguienteCursor: null,
      total: 0,
      limite: 20,
      desplazamiento: 0,
    };

    serviceMock.listar.mockResolvedValue(listaEsperada);

    const resultado = await controller.listar(idUsuario, consulta);

    expect(serviceMock.listar).toHaveBeenCalledWith(idUsuario, consulta);
    expect(resultado).toEqual(listaEsperada);
  });

  it('obtenerPorId delega al servicio pasando idUser e id (RF-090, RF-097)', async () => {
    const movimientoEsperado = {
      codPublico: 'uuid-42',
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

    serviceMock.obtenerPorId.mockResolvedValue(movimientoEsperado);

    const resultado = await controller.obtenerPorId(idUsuario, 42);

    expect(serviceMock.obtenerPorId).toHaveBeenCalledWith(idUsuario, 42);
    expect(resultado).toEqual(movimientoEsperado);
  });

  it('actualizar delega al servicio pasando idUser, id y DTO (RF-091 a RF-093)', async () => {
    const dto = {
      dscMovimiento: 'Cena de empresa',
    };

    const movimientoActualizado = {
      codPublico: 'uuid-42',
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

    const resultado = await controller.actualizar(idUsuario, 42, dto);

    expect(serviceMock.actualizar).toHaveBeenCalledWith(idUsuario, 42, dto);
    expect(resultado).toEqual(movimientoActualizado);
  });

  it('eliminar delega al servicio pasando idUser e id (RF-094, RF-096)', async () => {
    serviceMock.eliminar.mockResolvedValue(undefined);

    await controller.eliminar(idUsuario, 42);

    expect(serviceMock.eliminar).toHaveBeenCalledWith(idUsuario, 42);
  });

  it('listar delega al servicio pasando idUser y los ocho parámetros del contrato (T087 criterio ✓, RF-055 a RF-058)', async () => {
    const consultaCompleta = {
      limite: 10,
      desplazamiento: 5,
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
      total: 0,
      limite: 10,
      desplazamiento: 5,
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
      expect(transformado.desplazamiento).toBe(0);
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
        desplazamiento: '30',
        busqueda: 'panadería',
        categoria_n1: '20000',
        categoria_n2: '20100',
        categoria_n3: '20101',
        desde: '2026-10-01',
        hasta: '2026-10-15',
      };

      const transformado = await pipe.transform(entrada, metadata);
      expect(transformado.limite).toBe(15);
      expect(transformado.desplazamiento).toBe(30);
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

    it('rechaza desplazamiento negativo', async () => {
      await expect(pipe.transform({ desplazamiento: '-1' }, metadata)).rejects.toThrow(BadRequestException);
    });

    it('rechaza búsqueda que supera los 120 caracteres', async () => {
      await expect(pipe.transform({ busqueda: 'a'.repeat(121) }, metadata)).rejects.toThrow(BadRequestException);
    });

    it('rechaza categorías que no son enteros', async () => {
      await expect(pipe.transform({ categoria_n1: 'abc' }, metadata)).rejects.toThrow(BadRequestException);
      await expect(pipe.transform({ categoria_n2: '12.34' }, metadata)).rejects.toThrow(BadRequestException);
    });

    it('rechaza fechas con formato diferente a AAAA-MM-DD o fechas de calendario inexistentes (H-04)', async () => {
      await expect(pipe.transform({ desde: '15/10/2026' }, metadata)).rejects.toThrow(BadRequestException);
      await expect(pipe.transform({ hasta: '2026-10' }, metadata)).rejects.toThrow(BadRequestException);
      await expect(pipe.transform({ desde: '2026-13-45' }, metadata)).rejects.toThrow(BadRequestException);
      await expect(pipe.transform({ hasta: '2026-02-30' }, metadata)).rejects.toThrow(BadRequestException);
      await expect(pipe.transform({ desde: '2025-02-29' }, metadata)).rejects.toThrow(BadRequestException);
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

  describe('pipeIdMovimiento (RF-131, DESIGN.md §4, EM-034)', () => {
    it('convierte un parámetro numérico válido (42)', () => {
      const resultado = pipeIdMovimiento.transform('42', { type: 'param', data: 'id' });
      expect(resultado).toBe(42);
    });

    it('lanza BadRequestException con mensaje en castellano ante parámetro no entero (abc, 1.5)', () => {
      expect(() => pipeIdMovimiento.transform('abc', { type: 'param', data: 'id' })).toThrow(
        new BadRequestException('El identificador del movimiento debe ser un número entero'),
      );
      expect(() => pipeIdMovimiento.transform('1.5', { type: 'param', data: 'id' })).toThrow(
        new BadRequestException('El identificador del movimiento debe ser un número entero'),
      );
    });

    it('lanza 404 NO_ENCONTRADO con MENSAJE_RECURSO_INEXISTENTE para identificador fuera de rango o <= 0 (EM-034)', () => {
      const casos = ['99999999999999999999', '9223372036854775808', '0', '-5'];
      for (const valor of casos) {
        try {
          pipeIdMovimiento.transform(valor, { type: 'param', data: 'id' });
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
