import { Injectable } from '@nestjs/common';

import type { Pais, Moneda, Categoria } from '@gastos/shared';

import { PrismaService } from '../prisma/prisma.service';

/**
 * Repositorio de catálogos estáticos (CONVENTIONS.md §3).
 * Acceso directo a d_pais, d_moneda y d_categoria a través de Prisma.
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

  async listarCategorias(): Promise<Categoria[]> {
    const registros = await this.prisma.categoria.findMany({
      where: { activo: true },
      orderBy: [{ nivel: 'asc' }, { orden: 'asc' }, { codCategoria: 'asc' }],
    });

    return registros.map((r) => ({
      codCategoria: r.codCategoria,
      codPadre: r.codPadre,
      nivel: r.nivel,
      dscCategoria: r.dscCategoria,
      orden: r.orden,
    }));
  }

  async buscarCategoria(codCategoria: number): Promise<Categoria | null> {
    const registro = await this.prisma.categoria.findFirst({
      where: { codCategoria, activo: true },
    });

    if (!registro) {
      return null;
    }

    return {
      codCategoria: registro.codCategoria,
      codPadre: registro.codPadre,
      nivel: registro.nivel,
      dscCategoria: registro.dscCategoria,
      orden: registro.orden,
    };
  }
}
