import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Periodicidad, Recurrente, TipoMovimiento } from '@gastos/shared';
import { LIMITE_RECURRENTES } from '@gastos/shared';
import { PrismaService } from '../prisma/prisma.service';
import { ErrorAplicacionException } from '../common/error.filter';
import { fechasQueTocan } from './fechas-que-tocan';

export interface DatosCrearRecurrenteInterno {
  tipoMovimiento: TipoMovimiento;
  dscRecurrente: string;
  valueRecurrente: string;
  codCategoria: number;
  periodicidad: Periodicidad;
  fechaInicio: string;
  fechaFin?: string | null;
}

export interface ParametrosActualizarRecurrente {
  dscRecurrente?: string;
  valueRecurrente?: string;
  codCategoria?: number;
  periodicidad?: Periodicidad;
  fechaInicio?: string;
  fechaFin?: string | null;
  nuevoEstado?: 'activo' | 'pausado';
  nuevoMotivoPausa?: 'persona' | null;
  actualizarGeneradoHastaAyer?: boolean;
}

interface FilaRecurrenteDb {
  codPublico: string;
  tipoMovimiento: string;
  dscRecurrente: string;
  valueRecurrente: Prisma.Decimal | string | number;
  codCategoria: number;
  periodicidad: string;
  fechaInicio: string;
  fechaFin: string | null;
  estado: string;
  motivoPausa: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  codN1: number;
  dscN1: string;
  codN2: number | null;
  dscN2: string | null;
  codN3: number | null;
  dscN3: string | null;
  codIcono: number;
  categoriaActiva: boolean;
}

/**
 * Repositorio de datos para recurrentes (f_recurrente).
 * CONVENTIONS.md §3, D-21, D-26, RN-030.
 */
@Injectable()
export class RecurrentesRepository {
  constructor(private readonly prisma: PrismaService) {}

  private mapearFila(fila: FilaRecurrenteDb): Recurrente {
    const valueRecurrente =
      typeof fila.valueRecurrente === 'object' && fila.valueRecurrente !== null && 'toFixed' in fila.valueRecurrente
        ? (fila.valueRecurrente as Prisma.Decimal).toFixed(2)
        : String(fila.valueRecurrente);

    return {
      codPublico: String(fila.codPublico),
      tipoMovimiento: fila.tipoMovimiento as TipoMovimiento,
      dscRecurrente: fila.dscRecurrente,
      valueRecurrente,
      codCategoria: fila.codCategoria,
      categoria: {
        codN1: fila.codN1,
        dscN1: fila.dscN1,
        codN2: fila.codN2,
        dscN2: fila.dscN2,
        codN3: fila.codN3,
        dscN3: fila.dscN3,
        codIcono: fila.codIcono,
        activa: fila.categoriaActiva ?? true,
      },
      periodicidad: fila.periodicidad as Periodicidad,
      fechaInicio: fila.fechaInicio,
      fechaFin: fila.fechaFin ?? null,
      enPausa: fila.estado === 'pausado',
      motivoPausa: fila.motivoPausa as Recurrente['motivoPausa'],
      createdAt: new Date(fila.createdAt).toISOString(),
      updatedAt: new Date(fila.updatedAt).toISOString(),
    };
  }

  /**
   * Lista los recurrentes no terminados ni eliminados de una persona (RF-210, RF-216).
   * Orden: gastos primero, luego ingresos, cada tipo alfabético sin mayúsculas ni acentos (DESIGN.md §8.24).
   */
  async listar(idUser: string): Promise<Recurrente[]> {
    const filas = await this.prisma.$queryRaw<FilaRecurrenteDb[]>`
      SELECT
        r.cod_publico AS "codPublico",
        r.tipo_movimiento AS "tipoMovimiento",
        r.dsc_recurrente AS "dscRecurrente",
        r.value_recurrente AS "valueRecurrente",
        r.cod_categoria AS "codCategoria",
        r.periodicidad AS "periodicidad",
        to_char(r.fecha_inicio, 'YYYY-MM-DD') AS "fechaInicio",
        to_char(r.fecha_fin, 'YYYY-MM-DD') AS "fechaFin",
        r.estado AS "estado",
        r.motivo_pausa AS "motivoPausa",
        r.created_at AS "createdAt",
        r.updated_at AS "updatedAt",
        v.cod_categoria_n1 AS "codN1",
        v.dsc_categoria_n1 AS "dscN1",
        v.cod_categoria_n2 AS "codN2",
        v.dsc_categoria_n2 AS "dscN2",
        v.cod_categoria_n3 AS "codN3",
        v.dsc_categoria_n3 AS "dscN3",
        v.cod_icono_n1 AS "codIcono",
        v.activo AS "categoriaActiva"
      FROM f_recurrente r
      JOIN v_categoria_plana v ON v.cod_categoria = r.cod_categoria
      WHERE r.id_user = ${idUser}::uuid
        AND r.estado IN ('activo', 'pausado')
      ORDER BY
        CASE WHEN r.tipo_movimiento = 'gasto' THEN 1 ELSE 2 END,
        f_unaccent(lower(r.dsc_recurrente)) ASC
    `;

    return filas.map((fila) => this.mapearFila(fila));
  }

  /**
   * Busca un recurrente por cod_publico e id_user (RF-097, D-21).
   * Devuelve null si no existe, si es de otra persona o si está terminado o eliminado.
   */
  async buscarPorCodPublico(
    idUser: string,
    codPublico: string,
    cliente: Prisma.TransactionClient | PrismaService = this.prisma,
  ): Promise<Recurrente | null> {
    const filas = await cliente.$queryRaw<FilaRecurrenteDb[]>`
      SELECT
        r.cod_publico AS "codPublico",
        r.tipo_movimiento AS "tipoMovimiento",
        r.dsc_recurrente AS "dscRecurrente",
        r.value_recurrente AS "valueRecurrente",
        r.cod_categoria AS "codCategoria",
        r.periodicidad AS "periodicidad",
        to_char(r.fecha_inicio, 'YYYY-MM-DD') AS "fechaInicio",
        to_char(r.fecha_fin, 'YYYY-MM-DD') AS "fechaFin",
        r.estado AS "estado",
        r.motivo_pausa AS "motivoPausa",
        r.created_at AS "createdAt",
        r.updated_at AS "updatedAt",
        v.cod_categoria_n1 AS "codN1",
        v.dsc_categoria_n1 AS "dscN1",
        v.cod_categoria_n2 AS "codN2",
        v.dsc_categoria_n2 AS "dscN2",
        v.cod_categoria_n3 AS "codN3",
        v.dsc_categoria_n3 AS "dscN3",
        v.cod_icono_n1 AS "codIcono",
        v.activo AS "categoriaActiva"
      FROM f_recurrente r
      JOIN v_categoria_plana v ON v.cod_categoria = r.cod_categoria
      WHERE r.id_user = ${idUser}::uuid
        AND r.cod_publico = ${codPublico}::uuid
        AND r.estado IN ('activo', 'pausado')
    `;

    if (!filas.length) {
      return null;
    }

    return this.mapearFila(filas[0]);
  }

  /**
   * Crea un recurrente bloqueando la fila de la persona (D-26) y comprobando el límite de 50 (RN-030).
   * Deja generado_hasta en ayer según la hora de España (RN-028, D-47).
   */
  async crearConBloqueo(idUser: string, datos: DatosCrearRecurrenteInterno): Promise<Recurrente> {
    return this.prisma.$transaction(async (tx) => {
      // Bloqueo pesimista de la fila de la persona (D-26)
      await tx.$executeRaw`SELECT 1 FROM f_usuario WHERE id_user = ${idUser}::uuid FOR NO KEY UPDATE`;

      // Recuento de recurrentes vivos (activos o pausados) (RN-030)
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

      // Obtener la fecha de ayer según la hora de España desde PostgreSQL (RN-028, D-47)
      const resultadoAyer = await tx.$queryRaw<{ ayer: string }[]>`
        SELECT to_char((now() AT TIME ZONE 'Europe/Madrid')::date - 1, 'YYYY-MM-DD') AS ayer
      `;
      const ayer = resultadoAyer[0]?.ayer;

      // Inserción en f_recurrente
      const resultadoInsert = await tx.$queryRaw<{ codPublico: string }[]>`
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
          ${datos.dscRecurrente.trim()},
          ${datos.valueRecurrente}::numeric(12,2),
          ${datos.codCategoria},
          ${datos.periodicidad},
          ${datos.fechaInicio}::date,
          ${datos.fechaFin ? datos.fechaFin : null}::date,
          'activo',
          null,
          ${ayer}::date
        )
        RETURNING cod_publico AS "codPublico"
      `;

      const nuevoCodPublico = resultadoInsert[0]?.codPublico;
      const creado = await this.buscarPorCodPublico(idUser, nuevoCodPublico, tx);
      if (!creado) {
        throw new Error('No se pudo recuperar el recurrente recién creado');
      }

      return creado;
    });
  }

  /**
   * Actualiza los datos de un recurrente (RF-212, RF-213, D-47).
   */
  async actualizar(
    idUser: string,
    codPublico: string,
    params: ParametrosActualizarRecurrente,
  ): Promise<Recurrente | null> {
    return this.prisma.$transaction(async (tx) => {
      let ayer: string | null = null;
      if (params.actualizarGeneradoHastaAyer) {
        const resAyer = await tx.$queryRaw<{ ayer: string }[]>`
          SELECT to_char((now() AT TIME ZONE 'Europe/Madrid')::date - 1, 'YYYY-MM-DD') AS ayer
        `;
        ayer = resAyer[0]?.ayer;
      }

      await tx.$executeRaw`
        UPDATE f_recurrente
        SET
          dsc_recurrente = CASE
            WHEN ${params.dscRecurrente !== undefined} THEN ${params.dscRecurrente ? params.dscRecurrente.trim() : null}
            ELSE dsc_recurrente
          END,
          value_recurrente = CASE
            WHEN ${params.valueRecurrente !== undefined} THEN ${params.valueRecurrente}::numeric(12,2)
            ELSE value_recurrente
          END,
          cod_categoria = CASE
            WHEN ${params.codCategoria !== undefined} THEN ${params.codCategoria}
            ELSE cod_categoria
          END,
          periodicidad = CASE
            WHEN ${params.periodicidad !== undefined} THEN ${params.periodicidad}
            ELSE periodicidad
          END,
          fecha_inicio = CASE
            WHEN ${params.fechaInicio !== undefined} THEN ${params.fechaInicio}::date
            ELSE fecha_inicio
          END,
          fecha_fin = CASE
            WHEN ${params.fechaFin !== undefined} THEN ${params.fechaFin ?? null}::date
            ELSE fecha_fin
          END,
          estado = CASE
            WHEN ${params.nuevoEstado !== undefined} THEN ${params.nuevoEstado}
            ELSE estado
          END,
          motivo_pausa = CASE
            WHEN ${params.nuevoEstado !== undefined} THEN ${params.nuevoMotivoPausa ?? null}
            ELSE motivo_pausa
          END,
          generado_hasta = CASE
            WHEN ${params.actualizarGeneradoHastaAyer === true} THEN GREATEST(generado_hasta, ${ayer}::date)
            ELSE generado_hasta
          END,
          updated_at = now()
        WHERE id_user = ${idUser}::uuid
          AND cod_publico = ${codPublico}::uuid
          AND estado IN ('activo', 'pausado')
      `;

      return this.buscarPorCodPublico(idUser, codPublico, tx);
    });
  }

  /**
   * Elimina lógicamente un recurrente pasando su estado a 'eliminado' (RF-214, DP-107).
   * Devuelve true si existía y se marcó como eliminado, false en caso contrario.
   */
  async eliminar(idUser: string, codPublico: string): Promise<boolean> {
    const res = await this.prisma.$executeRaw`
      UPDATE f_recurrente
      SET estado = 'eliminado', updated_at = now()
      WHERE id_user = ${idUser}::uuid
        AND cod_publico = ${codPublico}::uuid
        AND estado IN ('activo', 'pausado')
    `;
    return res > 0;
  }

  /**
   * Devuelve «hoy» según la hora de España desde PostgreSQL (RN-028, D-47).
   */
  async obtenerHoy(): Promise<string> {
    const filas = await this.prisma.$queryRaw<{ hoy: string }[]>`
      SELECT to_char((now() AT TIME ZONE 'Europe/Madrid')::date, 'YYYY-MM-DD') AS hoy
    `;
    return filas[0].hoy;
  }

  /**
   * Obtiene los identificadores de recurrentes vivos (activos o pausados), sin bloquear (D-47).
   */
  async obtenerIdsVivos(): Promise<bigint[]> {
    const filas = await this.prisma.$queryRaw<{ idRecurrente: bigint }[]>`
      SELECT id_recurrente AS "idRecurrente"
      FROM f_recurrente
      WHERE estado IN ('activo', 'pausado')
      ORDER BY id_recurrente ASC
    `;
    return filas.map((f) => f.idRecurrente);
  }

  /**
   * Procesa un recurrente individual en su propia transacción con FOR UPDATE SKIP LOCKED (RF-215, RF-216, D-47, Principio I 1.3.0).
   * Inserta con ON CONFLICT DO NOTHING sobre uq_movimiento_generado (RN-029, CE-014).
   * Actualiza generado_hasta a hoy y termina si fecha_fin < hoy.
   */
  async procesarRecurrente(
    idRecurrente: bigint,
    hoy: string,
  ): Promise<{ procesado: boolean; movimientosGenerados: number; terminado: boolean }> {
    return this.prisma.$transaction(async (tx) => {
      const filas = await tx.$queryRaw<
        {
          idRecurrente: bigint;
          idUser: string;
          tipoMovimiento: string;
          dscRecurrente: string;
          valueRecurrente: Prisma.Decimal;
          codCategoria: number;
          periodicidad: string;
          fechaInicio: string;
          fechaFin: string | null;
          estado: string;
          generadoHasta: string;
          codMoneda: string;
        }[]
      >`
        SELECT
          r.id_recurrente AS "idRecurrente",
          r.id_user AS "idUser",
          r.tipo_movimiento AS "tipoMovimiento",
          r.dsc_recurrente AS "dscRecurrente",
          r.value_recurrente AS "valueRecurrente",
          r.cod_categoria AS "codCategoria",
          r.periodicidad AS "periodicidad",
          to_char(r.fecha_inicio, 'YYYY-MM-DD') AS "fechaInicio",
          to_char(r.fecha_fin, 'YYYY-MM-DD') AS "fechaFin",
          r.estado AS "estado",
          to_char(r.generado_hasta, 'YYYY-MM-DD') AS "generadoHasta",
          u.cod_moneda AS "codMoneda"
        FROM f_recurrente r
        JOIN f_usuario u ON u.id_user = r.id_user
        WHERE r.id_recurrente = ${idRecurrente}::bigint
          AND r.estado IN ('activo', 'pausado')
        FOR UPDATE OF r SKIP LOCKED
      `;

      if (!filas.length) {
        return { procesado: false, movimientosGenerados: 0, terminado: false };
      }

      const r = filas[0];
      let movimientosGenerados = 0;
      let terminado = false;

      // Si está activo, generamos movimientos de fechas pendientes que tocan
      if (r.estado === 'activo') {
        const fechas = fechasQueTocan(
          {
            periodicidad: r.periodicidad as Periodicidad,
            fechaInicio: r.fechaInicio,
            fechaFin: r.fechaFin,
          },
          r.generadoHasta,
          hoy,
        );

        for (const fecha of fechas) {
          const filasInsertadas = await tx.$executeRaw`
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
              ${r.idUser}::uuid,
              ${r.tipoMovimiento},
              ${r.dscRecurrente},
              ${r.valueRecurrente}::numeric(12,2),
              ${r.codMoneda},
              ${r.codCategoria},
              ${fecha}::date,
              ${r.idRecurrente}::bigint,
              ${fecha}::date
            )
            ON CONFLICT ("id_recurrente", "fecha_generacion") WHERE "id_recurrente" IS NOT NULL DO NOTHING
          `;
          movimientosGenerados += filasInsertadas;
        }
      }

      // Si fecha_fin < hoy: pasa a terminado (RF-216, D-47), también si estaba en pausa
      if (r.fechaFin && r.fechaFin < hoy) {
        terminado = true;
        await tx.$executeRaw`
          UPDATE f_recurrente
          SET
            estado = 'terminado',
            motivo_pausa = null,
            generado_hasta = GREATEST(generado_hasta, ${hoy}::date),
            updated_at = now()
          WHERE id_recurrente = ${r.idRecurrente}::bigint
        `;
      } else if (r.estado === 'activo') {
        await tx.$executeRaw`
          UPDATE f_recurrente
          SET
            generado_hasta = GREATEST(generado_hasta, ${hoy}::date),
            updated_at = now()
          WHERE id_recurrente = ${r.idRecurrente}::bigint
        `;
      }

      return { procesado: true, movimientosGenerados, terminado };
    });
  }
}
