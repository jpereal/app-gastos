import { Controller, Get, UseGuards } from '@nestjs/common';
import type { CategoriaPropia } from '@gastos/shared';

import { CategoriasService } from './categorias.service';
import { SesionGuard } from '../auth/sesion.guard';
import { Sujeto } from '../auth/sujeto.decorator';

/**
 * Controlador HTTP para categorías propias de la persona (RF-150, RF-151, RF-172, RF-175, RF-176, openapi.yaml).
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
}
