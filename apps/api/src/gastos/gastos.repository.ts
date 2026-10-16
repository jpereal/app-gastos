import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import type { Gasto } from '@gastos/shared';

import { PrismaService } from '../prisma/prisma.service';
import { type FilaGastoDb, mapearFilaAGasto } from './gasto-db.mapeador';

export interface DatosCrearGasto {
  dscGasto: string;
  valueGasto: string;
  codMoneda: string;
  fechaGasto: string;
  codCategoria: number;
}

export interface DatosActualizarGasto {
  dscGasto?: string;
  valueGasto?: string;
  fechaGasto?: string;
  codCategoria?: number;
}

/**
 * Repositorio del dominio de gastos (CONVENTIONS.md §3, Principio I).
 * Única capa con acceso a la tabla f_gasto y vista v_categoria_plana.
 * Toda consulta filtra obligatoriamente por el sujeto del token (idUser).
 */
@Injectable()
export class GastosRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Inserta un gasto asegurando el id_user obtenido de la sesión (RF-070, RF-074, RN-012, Principio I).
   */
  async crear(idUser: string, datos: DatosCrearGasto): Promise<Gasto> {
    const fechaDate = new Date(`${datos.fechaGasto}T00:00:00.000Z`);

    const gastoCreado = await this.prisma.gasto.create({
      data: {
        idUser,
        dscGasto: datos.dscGasto,
        valueGasto: new Prisma.Decimal(datos.valueGasto),
        codMoneda: datos.codMoneda,
        codCategoria: datos.codCategoria,
        fechaGasto: fechaDate,
      },
    });

    const gastoCompleto = await this.buscarPorId(idUser, Number(gastoCreado.idGasto));
    if (!gastoCompleto) {
      throw new Error('No se pudo recuperar el gasto recién creado');
    }

    return gastoCompleto;
  }

  /**
   * Recupera un gasto por identificador asegurando que pertenezca al usuario (Principio I, RF-097).
   * Si el gasto no existe o pertenece a otro usuario, devuelve null.
   */
  async buscarPorId(idUser: string, idGasto: number): Promise<Gasto | null> {
    const filas = await this.prisma.$queryRaw<FilaGastoDb[]>`
      SELECT
        g.id_gasto,
        g.id_user,
        g.dsc_gasto,
        g.value_gasto,
        g.cod_moneda,
        to_char(g.fecha_gasto, 'YYYY-MM-DD') AS fecha_gasto,
        g.cod_categoria,
        g.created_at,
        g.updated_at,
        v.cod_categoria_n1,
        v.dsc_categoria_n1,
        v.cod_categoria_n2,
        v.dsc_categoria_n2,
        v.cod_categoria_n3,
        v.dsc_categoria_n3
      FROM f_gasto g
      JOIN v_categoria_plana v ON v.cod_categoria = g.cod_categoria
      WHERE g.id_gasto = ${BigInt(idGasto)} AND g.id_user = ${idUser}::uuid
    `;

    if (!filas || filas.length === 0) {
      return null;
    }

    return mapearFilaAGasto(filas[0]);
  }

  /**
   * Modifica los campos proporcionados de un gasto perteneciente al usuario (RF-091, RF-092, Principio I).
   */
  async actualizar(
    idUser: string,
    idGasto: number,
    cambios: DatosActualizarGasto,
  ): Promise<Gasto> {
    const data: Prisma.GastoUpdateInput = {};
    if (cambios.dscGasto !== undefined) {
      data.dscGasto = cambios.dscGasto;
    }
    if (cambios.valueGasto !== undefined) {
      data.valueGasto = new Prisma.Decimal(cambios.valueGasto);
    }
    if (cambios.fechaGasto !== undefined) {
      data.fechaGasto = new Date(`${cambios.fechaGasto}T00:00:00.000Z`);
    }
    if (cambios.codCategoria !== undefined) {
      data.codCategoria = cambios.codCategoria;
    }

    const resultado = await this.prisma.gasto.updateMany({
      where: {
        idGasto: BigInt(idGasto),
        idUser,
      },
      data,
    });

    if (resultado.count === 0) {
      throw new Error('Gasto no encontrado o ajeno al usuario');
    }

    const actualizado = await this.buscarPorId(idUser, idGasto);
    if (!actualizado) {
      throw new Error('No se pudo recuperar el gasto recién actualizado');
    }

    return actualizado;
  }

  /**
   * Elimina un gasto asegurando que pertenezca al usuario (Principio I, RF-094).
   * Devuelve true si se eliminó, o false si no existía o pertenecía a otro usuario.
   */
  async eliminar(idUser: string, idGasto: number): Promise<boolean> {
    const resultado = await this.prisma.gasto.deleteMany({
      where: {
        idGasto: BigInt(idGasto),
        idUser,
      },
    });
    return resultado.count > 0;
  }
}
