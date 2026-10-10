import { Injectable } from '@nestjs/common';

import type { Pais, Moneda } from '@gastos/shared';

import { CatalogosRepository } from './catalogos.repository';

/**
 * Servicio de catálogos estáticos (RF-017).
 * Libre de dependencias HTTP (CONVENTIONS.md §3).
 */
@Injectable()
export class CatalogosService {
  constructor(private readonly catalogosRepository: CatalogosRepository) {}

  async listarPaises(): Promise<Pais[]> {
    return this.catalogosRepository.listarPaises();
  }

  async listarMonedas(): Promise<Moneda[]> {
    return this.catalogosRepository.listarMonedas();
  }
}
