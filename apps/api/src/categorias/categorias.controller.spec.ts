import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';
import type { CategoriaPropia, CategoriaPropiaEntrada } from '@gastos/shared';

import { CategoriasController } from './categorias.controller';
import type { CategoriasService } from './categorias.service';
import { CrearCategoriaPropiaDto } from './dto/crear-categoria-propia.dto';
import { crearValidationPipe } from '../common/validation.pipe';

describe('T155, T157, T158 y T161 · CategoriasController', () => {
  let controller: CategoriasController;
  let serviceMock: {
    listarPropias: ReturnType<typeof vi.fn>;
    crear: ReturnType<typeof vi.fn>;
    actualizar: ReturnType<typeof vi.fn>;
    eliminar: ReturnType<typeof vi.fn>;
  };

  const idUser = '11111111-1111-4111-8111-111111111111';

  beforeEach(() => {
    serviceMock = {
      listarPropias: vi.fn(),
      crear: vi.fn(),
      actualizar: vi.fn(),
      eliminar: vi.fn(),
    };

    controller = new CategoriasController(serviceMock as unknown as CategoriasService);
  });

  it('GET /categorias/propias devuelve las categorías propias obtenidas del servicio', async () => {
    const listaMock: CategoriaPropia[] = [
      {
        codCategoria: 10000001,
        codPadre: null,
        tipoMovimiento: 'gasto',
        nivel: 1,
        dscCategoria: 'Mascotas',
        orden: 1,
        codIcono: 1,
        activo: true,
        tieneMovimientosEnRama: true,
      },
    ];

    serviceMock.listarPropias.mockResolvedValue(listaMock);

    const resultado = await controller.listar(idUser);

    expect(resultado).toEqual(listaMock);
    expect(serviceMock.listarPropias).toHaveBeenCalledWith(idUser);
  });

  it('POST /categorias/propias llama a crear con el idUser autenticado y el DTO', async () => {
    const entrada: CategoriaPropiaEntrada = {
      tipoMovimiento: 'gasto',
      dscCategoria: 'Mascotas',
      codIcono: 1,
    };

    const creadasMock: CategoriaPropia[] = [
      {
        codCategoria: 10000001,
        codPadre: null,
        tipoMovimiento: 'gasto',
        nivel: 1,
        dscCategoria: 'Mascotas',
        orden: 0,
        codIcono: 1,
        activo: true,
        tieneMovimientosEnRama: false,
      },
    ];

    serviceMock.crear.mockResolvedValue(creadasMock);

    const resultado = await controller.crear(idUser, entrada);

    expect(resultado).toEqual(creadasMock);
    expect(serviceMock.crear).toHaveBeenCalledWith(idUser, entrada);
  });

  it('la validación de longitud identifica la posición de la subcategoría anidada', async () => {
    const pipe = crearValidationPipe();
    const metadata: ArgumentMetadata = {
      type: 'body',
      metatype: CrearCategoriaPropiaDto,
      data: '',
    };

    let error: unknown;
    try {
      await pipe.transform({
        tipoMovimiento: 'gasto',
        dscCategoria: 'Raíz',
        codIcono: 1,
        subcategorias: [
          { dscCategoria: 'Nivel 2', subcategorias: [{ dscCategoria: 'x'.repeat(61) }] },
        ],
      }, metadata);
    } catch (capturado) {
      error = capturado;
    }

    expect(error).toBeInstanceOf(BadRequestException);
    const respuesta = (error as BadRequestException).getResponse() as { message: string[] };
    expect(respuesta.message.join('; ')).toContain('subcategorias.0.subcategorias.0.dscCategoria');
  });

  it('PATCH /categorias/propias/:codCategoria llama a actualizar con idUser, codCategoria y DTO', async () => {
    const codCategoria = 10000001;
    const dto = { dscCategoria: 'Nuevo nombre' };
    const ramaMock: CategoriaPropia[] = [
      {
        codCategoria,
        codPadre: null,
        tipoMovimiento: 'gasto',
        nivel: 1,
        dscCategoria: 'Nuevo nombre',
        orden: 1,
        codIcono: 1,
        activo: true,
        tieneMovimientosEnRama: false,
      },
    ];

    serviceMock.actualizar.mockResolvedValue(ramaMock);

    const resultado = await controller.actualizar(idUser, codCategoria, dto);

    expect(resultado).toEqual(ramaMock);
    expect(serviceMock.actualizar).toHaveBeenCalledWith(idUser, codCategoria, dto);
  });

  it('DELETE /categorias/propias/:codCategoria llama a eliminar con idUser, codCategoria y DTO', async () => {
    const codCategoria = 10000001;
    const dto = { recategorizarEn: 10000 };
    const resultadoMock = { resultado: 'borrada' as const, movimientosRecategorizados: 5 };

    serviceMock.eliminar.mockResolvedValue(resultadoMock);

    const resultado = await controller.eliminar(idUser, codCategoria, dto);

    expect(resultado).toEqual(resultadoMock);
    expect(serviceMock.eliminar).toHaveBeenCalledWith(idUser, codCategoria, dto);
  });
});
