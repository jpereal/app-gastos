import { Injectable } from '@nestjs/common';

import type { Pais, Moneda } from '@gastos/shared';

import { PrismaService } from '../prisma/prisma.service';

/**
 * Repositorio de catálogos estáticos (CONVENTIONS.md §3).
 * Acceso directo a d_pais y d_moneda a través de Prisma.
 */
@Injectable()
export class CatalogosRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listarPaises(): Promise<Pais[]> {
    const registros = await this.prisma.pais.findMany({
      where: { activo: true },
      orderBy: { dscPais: 'asc' },
    });

    return registros.map((r) => ({
      codPais: r.codPais,
      dscPais: r.dscPais,
    }));
  }

  async listarMonedas(): Promise<Moneda[]> {
    const registros = await this.prisma.moneda.findMany({
      where: { activo: true },
      orderBy: { dscMoneda: 'asc' },
    });

    return registros.map((r) => ({
      codMoneda: r.codMoneda,
      dscMoneda: r.dscMoneda,
      simbolo: r.simbolo,
    }));
  }
}
