import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import type { Movimiento, MovimientoActualizacion, RepetirEntrada, TipoMovimiento } from '@gastos/shared';
import { LIMITE_RECURRENTES } from '@gastos/shared';

import { PrismaService } from '../prisma/prisma.service';
import { ErrorAplicacionException } from '../common/error.filter';
import { type FilaMovimientoDb, mapearFilaAMovimiento } from './movimiento-db.mapeador';

export interface DatosCrearMovimiento {
  tipoMovimiento: TipoMovimiento;
  dscMovimiento: string;
  valueMovimiento: string;
  codMoneda: string;
  fechaMovimiento: string;
  codCategoria: number;
  repetir?: RepetirEntrada;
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
   * Si incluye repetir (RF-208), crea el recurrente asociado y enlaza el movimiento en la misma transacción (RN-030, D-26).
   */
  async crear(idUser: string, datos: DatosCrearMovimiento): Promise<Movimiento> {
    if (datos.repetir) {
      return this.prisma.$transaction(async (tx) => {
        // Bloqueo pesimista del usuario para comprobar límite concurrentemente (D-26)
        await tx.$executeRaw`SELECT 1 FROM f_usuario WHERE id_user = ${idUser}::uuid FOR NO KEY UPDATE`;

        // Comprobación de límite de 50 recurrentes vivos (RN-030)
        const resultadoConteo = await tx.$queryRaw<{ count: bigint }[]>`
          SELECT count(*)::bigint AS count
          FROM f_recurrente
          WHERE id_user = ${idUser}::uuid
            AND estado IN ('activo', 'pausado')
        `;
        const totalVivos = Number(resultadoConteo[0]?.count ?? 0);
        if (totalVivos >= LIMITE_RECURRENTES) {
          throw new ErrorAplicacionException(
            'LIMITE_RECURRENTES',
            'Has alcanzado el límite de 50 recurrentes. Elimina o termina alguno antes de crear otro.',
            HttpStatus.CONFLICT,
          );
        }

        // Ayer en hora de España (D-47)
        const resultadoAyer = await tx.$queryRaw<{ ayer: string }[]>`
          SELECT to_char((now() AT TIME ZONE 'Europe/Madrid')::date - 1, 'YYYY-MM-DD') AS ayer
        `;
        const ayer = resultadoAyer[0]?.ayer;

        // Alta del recurrente asociado
        const resultadoRecurrente = await tx.$queryRaw<{ idRecurrente: bigint }[]>`
          INSERT INTO f_recurrente (
            id_user,
            tipo_movimiento,
            dsc_recurrente,
            value_recurrente,
            cod_categoria,
            periodicidad,
            fecha_inicio,
            fecha_fin,
            estado,
            motivo_pausa,
            generado_hasta
          ) VALUES (
            ${idUser}::uuid,
            ${datos.tipoMovimiento},
            ${datos.dscMovimiento.trim()},
            ${datos.valueMovimiento}::numeric(12,2),
            ${datos.codCategoria},
            ${datos.repetir!.periodicidad},
            ${datos.fechaMovimiento}::date,
            ${datos.repetir!.fechaFin ?? null}::date,
            'activo',
            null,
            ${ayer}::date
          )
          RETURNING id_recurrente AS "idRecurrente"
        `;
        const idRecurrente = resultadoRecurrente[0]?.idRecurrente;

        // Alta del movimiento enlazado al recurrente (RF-207, RF-208)
        const resultadoMovimiento = await tx.$queryRaw<{ codPublico: string }[]>`
          INSERT INTO f_movimiento (
            id_user,
            tipo_movimiento,
            dsc_movimiento,
            value_movimiento,
            cod_moneda,
            cod_categoria,
            fecha_movimiento,
            id_recurrente,
            fecha_generacion
          ) VALUES (
            ${idUser}::uuid,
            ${datos.tipoMovimiento},
            ${datos.dscMovimiento.trim()},
            ${datos.valueMovimiento}::numeric(12,2),
            ${datos.codMoneda},
            ${datos.codCategoria},
            ${datos.fechaMovimiento}::date,
            ${idRecurrente},
            ${datos.fechaMovimiento}::date
          )
          RETURNING cod_publico AS "codPublico"
        `;
        const codPublico = resultadoMovimiento[0]?.codPublico;
        const creado = await this.buscarPorCodPublico(idUser, codPublico, tx);
        if (!creado) {
          throw new Error('No se pudo recuperar el movimiento recién creado con recurrente');
        }
        return creado;
      });
    }

    const fechaDate = new Date(`${datos.fechaMovimiento}T00:00:00.000Z`);

    const movimientoCreado = await this.prisma.movimiento.create({
      data: {
        idUser,
        tipoMovimiento: datos.tipoMovimiento,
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
  async buscarPorCodPublico(
    idUser: string,
    codPublico: string,
    cliente: Prisma.TransactionClient | PrismaService = this.prisma,
  ): Promise<Movimiento | null> {
    const filas = await cliente.$queryRaw<FilaMovimientoDb[]>`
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
        v.activo,
        (m.id_recurrente IS NOT NULL) AS generado_por_recurrente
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
    const data: Prisma.MovimientoUncheckedUpdateInput = {};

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

  /**
   * Devuelve la menor fecha_movimiento del usuario (de ambos tipos) en formato YYYY-MM-DD,
   * o null si no tiene ningún movimiento (RF-226, RN-031, Principio I).
   */
  async obtenerFechaMasAntigua(idUser: string): Promise<string | null> {
    const filas = await this.prisma.$queryRaw<{ fecha: string | null }[]>`
      SELECT to_char(min(fecha_movimiento), 'YYYY-MM-DD') AS fecha
      FROM f_movimiento
      WHERE id_user = ${idUser}::uuid
    `;
    return filas[0]?.fecha ?? null;
  }
}
