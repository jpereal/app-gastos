import { Injectable } from '@nestjs/common';

import type { Pais, Moneda, Categoria, TipoMovimiento, Icono } from '@gastos/shared';

import { PrismaService } from '../prisma/prisma.service';

export interface CategoriaDetalle {
  codCategoria: number;
  tipoMovimiento: TipoMovimiento;
  codPadre: number | null;
  nivel: number;
  dscCategoria: string;
  orden: number;
  activo: boolean;
  idUser: string | null;
}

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

  async listarIconos(): Promise<Icono[]> {
    const registros = await this.prisma.icono.findMany({
      orderBy: { orden: 'asc' },
    });

    return registros.map((r) => ({
      codIcono: r.codIcono,
      dscIcono: r.dscIcono,
      orden: r.orden,
    }));
  }

  async listarCategorias(): Promise<Categoria[]> {
    const registros = await this.prisma.categoria.findMany({
      where: {
        idUser: null,
        activo: true,
      },
      orderBy: [{ nivel: 'asc' }, { orden: 'asc' }, { codCategoria: 'asc' }],
    });

    return registros.map((r) => ({
      codCategoria: r.codCategoria,
      codPadre: r.codPadre,
      tipoMovimiento: r.tipoMovimiento as TipoMovimiento,
      nivel: r.nivel,
      dscCategoria: r.dscCategoria,
      orden: r.orden,
      codIcono: r.codIcono,
    }));
  }

  /**
   * Busca una categoría por código, permitiendo las del sistema (idUser IS NULL)
   * y opcionalmente las propias del usuario indicado (plan.md §4.3).
   * Si la categoría pertenece a otro usuario o no existe, devuelve null.
   */
  async buscarCategoria(
    codCategoria: number,
    idUser?: string,
  ): Promise<CategoriaDetalle | null> {
    const registro = await this.prisma.categoria.findFirst({
      where: {
        codCategoria,
        OR: [
          { idUser: null },
          ...(idUser ? [{ idUser }] : []),
        ],
      },
    });

    if (!registro) {
      return null;
    }

    return {
      codCategoria: registro.codCategoria,
      tipoMovimiento: registro.tipoMovimiento as TipoMovimiento,
      codPadre: registro.codPadre,
      nivel: registro.nivel,
      dscCategoria: registro.dscCategoria,
      orden: registro.orden,
      activo: registro.activo,
      idUser: registro.idUser,
    };
  }
}
