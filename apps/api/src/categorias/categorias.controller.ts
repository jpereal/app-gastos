import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import type { CategoriaPropia } from '@gastos/shared';

import { CategoriasService } from './categorias.service';
import { CrearCategoriaPropiaDto } from './dto/crear-categoria-propia.dto';
import { SesionGuard } from '../auth/sesion.guard';
import { Sujeto } from '../auth/sujeto.decorator';

/**
 * Controlador HTTP para categorías propias de la persona (RF-150, RF-151, RF-155, RF-157, RF-158, openapi.yaml).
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
}
