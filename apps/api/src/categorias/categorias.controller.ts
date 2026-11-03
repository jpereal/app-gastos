import {
  Body,
  BadRequestException,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';
import type { CategoriaPropia, ResultadoEliminacionCategoria } from '@gastos/shared';

import { CategoriasService } from './categorias.service';
import { CrearCategoriaPropiaDto } from './dto/crear-categoria-propia.dto';
import { ActualizarCategoriaPropiaDto } from './dto/actualizar-categoria-propia.dto';
import { EliminarCategoriaPropiaDto } from './dto/eliminar-categoria-propia.dto';
import { SesionGuard } from '../auth/sesion.guard';
import { Sujeto } from '../auth/sujeto.decorator';

export class ParseCodigoCategoriaPipe extends ParseIntPipe {
  override async transform(value: string, metadata: ArgumentMetadata): Promise<number> {
    const codCategoria = await super.transform(value, metadata);
    if (codCategoria < -2_147_483_648 || codCategoria > 2_147_483_647) {
      throw new BadRequestException('El código de categoría está fuera de rango');
    }
    return codCategoria;
  }
}

/**
 * Controlador HTTP para categorías propias de la persona (RF-150, RF-151, RF-155, RF-157, RF-158, RF-160, openapi.yaml).
 * Todas las rutas requieren sesión autenticada y extraen el idUser mediante @Sujeto() (Principio I).
 */
@Controller('categorias/propias')
@UseGuards(SesionGuard)
export class CategoriasController {
  constructor(private readonly categoriasService: CategoriasService) {}

  @Get()
  async listar(
    @Sujeto() idUser: string,
  ): Promise<CategoriaPropia[]> {
    return this.categoriasService.listarPropias(idUser);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async crear(
    @Sujeto() idUser: string,
    @Body() dto: CrearCategoriaPropiaDto,
  ): Promise<CategoriaPropia[]> {
    return this.categoriasService.crear(idUser, dto);
  }

  @Patch(':codCategoria')
  async actualizar(
    @Sujeto() idUser: string,
    @Param('codCategoria', new ParseCodigoCategoriaPipe()) codCategoria: number,
    @Body() dto: ActualizarCategoriaPropiaDto,
  ): Promise<CategoriaPropia[]> {
    return this.categoriasService.actualizar(idUser, codCategoria, dto);
  }

  @Delete(':codCategoria')
  async eliminar(
    @Sujeto() idUser: string,
    @Param('codCategoria', new ParseCodigoCategoriaPipe()) codCategoria: number,
    @Body() dto?: EliminarCategoriaPropiaDto,
  ): Promise<ResultadoEliminacionCategoria> {
    return this.categoriasService.eliminar(idUser, codCategoria, dto);
  }
}
