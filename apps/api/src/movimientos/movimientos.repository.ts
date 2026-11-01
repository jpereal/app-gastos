import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import type { Movimiento, MovimientoActualizacion, TipoMovimiento } from '@gastos/shared';

import { PrismaService } from '../prisma/prisma.service';
import { type FilaMovimientoDb, mapearFilaAMovimiento } from './movimiento-db.mapeador';

export interface DatosCrearMovimiento {
  tipoMovimiento?: TipoMovimiento;
  dscMovimiento: string;
  valueMovimiento: string;
  codMoneda: string;
  fechaMovimiento: string;
  codCategoria: number;
}

export type DatosActualizarMovimiento = MovimientoActualizacion;

/**
 * Repositorio del dominio de movimientos (CONVENTIONS.md §3, Principio I).
 * Única capa con acceso a la tabla f_movimiento y vista v_categoria_plana.
 * Toda consulta filtra obligatoriamente por el sujeto del token (idUser).
 */
@Injectable()
export class MovimientosRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Inserta un movimiento asegurando el id_user obtenido de la sesión (RF-070, RF-074, RN-012, Principio I).
   */
  async crear(idUser: string, datos: DatosCrearMovimiento): Promise<Movimiento> {
    const fechaDate = new Date(`${datos.fechaMovimiento}T00:00:00.000Z`);

    const movimientoCreado = await this.prisma.movimiento.create({
      data: {
        idUser,
        tipoMovimiento: datos.tipoMovimiento ?? 'gasto',
        dscMovimiento: datos.dscMovimiento,
        valueMovimiento: new Prisma.Decimal(datos.valueMovimiento),
        codMoneda: datos.codMoneda,
        codCategoria: datos.codCategoria,
        fechaMovimiento: fechaDate,
      },
    });

    const movimientoCompleto = await this.buscarPorId(idUser, Number(movimientoCreado.idMovimiento));
    if (!movimientoCompleto) {
      throw new Error('No se pudo recuperar el movimiento recién creado');
    }

    return movimientoCompleto;
  }

  /**
   * Recupera un movimiento por identificador asegurando que pertenezca al usuario (Principio I, RF-097).
   * Si el movimiento no existe o pertenece a otro usuario, devuelve null.
   */
  async buscarPorId(idUser: string, idMovimiento: number): Promise<Movimiento | null> {
    const filas = await this.prisma.$queryRaw<FilaMovimientoDb[]>`
      SELECT
        m.id_movimiento,
        m.cod_publico,
        m.id_user,
        m.tipo_movimiento,
        m.dsc_movimiento,
        m.value_movimiento,
        m.cod_moneda,
        to_char(m.fecha_movimiento, 'YYYY-MM-DD') AS fecha_movimiento,
        m.cod_categoria,
        m.created_at,
        m.updated_at,
        v.cod_categoria_n1,
        v.dsc_categoria_n1,
        v.cod_categoria_n2,
        v.dsc_categoria_n2,
        v.cod_categoria_n3,
        v.dsc_categoria_n3,
        v.cod_icono_n1,
        v.activo
      FROM f_movimiento m
      JOIN v_categoria_plana v ON v.cod_categoria = m.cod_categoria
      WHERE m.id_movimiento = ${BigInt(idMovimiento)} AND m.id_user = ${idUser}::uuid
    `;

    if (!filas || filas.length === 0) {
      return null;
    }

    return mapearFilaAMovimiento(filas[0]);
  }

  /**
   * Modifica los campos proporcionados de un movimiento perteneciente al usuario (RF-091, RF-092, Principio I).
   */
  async actualizar(
    idUser: string,
    idMovimiento: number,
    cambios: DatosActualizarMovimiento,
  ): Promise<Movimiento | null> {
    const data: Prisma.MovimientoUncheckedUpdateManyInput = {};
    if (cambios.tipoMovimiento !== undefined) {
      data.tipoMovimiento = cambios.tipoMovimiento;
    }
    if (cambios.dscMovimiento !== undefined) {
      data.dscMovimiento = cambios.dscMovimiento;
    }
    if (cambios.valueMovimiento !== undefined) {
      data.valueMovimiento = new Prisma.Decimal(cambios.valueMovimiento);
    }
    if (cambios.fechaMovimiento !== undefined) {
      data.fechaMovimiento = new Date(`${cambios.fechaMovimiento}T00:00:00.000Z`);
    }
    if (cambios.codCategoria !== undefined) {
      data.codCategoria = cambios.codCategoria;
    }

    const resultado = await this.prisma.movimiento.updateMany({
      where: {
        idMovimiento: BigInt(idMovimiento),
        idUser,
      },
      data,
    });

    if (resultado.count === 0) {
      return null;
    }

    return this.buscarPorId(idUser, idMovimiento);
  }

  /**
   * Elimina un movimiento asegurando que pertenezca al usuario (Principio I, RF-094).
   * Devuelve true si se eliminó, o false si no existía o pertenecía a otro usuario.
   */
  async eliminar(idUser: string, idMovimiento: number): Promise<boolean> {
    const resultado = await this.prisma.movimiento.deleteMany({
      where: {
        idMovimiento: BigInt(idMovimiento),
        idUser,
      },
    });
    return resultado.count > 0;
  }
}
