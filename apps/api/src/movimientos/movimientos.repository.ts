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
 * La identificación pública se realiza exclusivamente por cod_publico UUID (RF-097, RF-136, D-21).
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

    const movimientoCompleto = await this.buscarPorCodPublico(idUser, movimientoCreado.codPublico);
    if (!movimientoCompleto) {
      throw new Error('No se pudo recuperar el movimiento recién creado');
    }

    return movimientoCompleto;
  }

  /**
   * Recupera un movimiento por su código público asegurando que pertenezca al usuario (Principio I, RF-097, RF-136).
   * Si el movimiento no existe o pertenece a otro usuario, devuelve null.
   * Filtra por cod_publico e id_user en la misma consulta SQL.
   */
  async buscarPorCodPublico(idUser: string, codPublico: string): Promise<Movimiento | null> {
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
      WHERE m.cod_publico = ${codPublico}::uuid AND m.id_user = ${idUser}::uuid
    `;

    if (!filas || filas.length === 0) {
      return null;
    }

    return mapearFilaAMovimiento(filas[0]);
  }

  /**
   * Modifica los campos proporcionados de un movimiento perteneciente al usuario (RF-091, RF-092, Principio I).
   * Busca y actualiza filtrando por cod_publico e id_user en la misma consulta.
   */
  async actualizar(
    idUser: string,
    codPublico: string,
    cambios: DatosActualizarMovimiento,
  ): Promise<Movimiento | null> {
    const data: Prisma.MovimientoUncheckedUpdateInput = {
      updatedAt: new Date(),
    };

    if (cambios.dscMovimiento !== undefined) {
      data.dscMovimiento = cambios.dscMovimiento;
    }
    if (cambios.valueMovimiento !== undefined) {
      data.valueMovimiento = new Prisma.Decimal(cambios.valueMovimiento);
    }
    if (cambios.codCategoria !== undefined) {
      data.codCategoria = cambios.codCategoria;
    }
    if (cambios.fechaMovimiento !== undefined) {
      data.fechaMovimiento = new Date(`${cambios.fechaMovimiento}T00:00:00.000Z`);
    }
    if (cambios.tipoMovimiento !== undefined) {
      data.tipoMovimiento = cambios.tipoMovimiento;
    }

    const resultado = await this.prisma.movimiento.updateMany({
      where: {
        codPublico,
        idUser,
      },
      data,
    });

    if (resultado.count === 0) {
      return null;
    }

    return this.buscarPorCodPublico(idUser, codPublico);
  }

  /**
   * Elimina un movimiento verificando la pertenencia al usuario en la misma consulta (RF-094, RF-096, Principio I).
   * Devuelve true si el registro existía y se eliminó; false si no existía o era ajeno.
   */
  async eliminar(idUser: string, codPublico: string): Promise<boolean> {
    const resultado = await this.prisma.movimiento.deleteMany({
      where: {
        codPublico,
        idUser,
      },
    });

    return resultado.count > 0;
  }
}
