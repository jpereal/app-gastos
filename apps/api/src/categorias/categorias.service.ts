import { Injectable } from '@nestjs/common';
import type { CategoriaPropia } from '@gastos/shared';

import { CategoriasRepository } from './categorias.repository';

/**
 * Servicio de categorías propias (Fase 11, plan.md §4.4, RF-150, RF-151, RF-172).
 * Libre de dependencias HTTP y de Prisma (CONVENTIONS.md §3).
 */
@Injectable()
export class CategoriasService {
  constructor(private readonly categoriasRepository: CategoriasRepository) {}

  /**
   * Obtiene la lista de categorías propias de la persona, activas y desactivadas,
   * con tieneMovimientosEnRama calculado (RF-150, RF-151, RF-172).
   */
  async listarPropias(idUser: string): Promise<CategoriaPropia[]> {
    return this.categoriasRepository.listarPropias(idUser);
  }
}
