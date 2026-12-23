import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

export type TipoEnlace = 'verificacion' | 'recuperacion';

export interface CrearEnlaceParams {
  idUser: string;
  tipo: TipoEnlace;
  tokenHash: string;
  horasCaducidad: number;
}

export interface ConteoEnviosRecientes {
  ultimoMinuto: number;
  ultimaHora: number;
}

/**
 * Repositorio de enlaces de verificación y recuperación en f_enlace_cuenta (D-75, D-79, data-model.md §5.6).
 */
@Injectable()
export class EnlacesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Anula los enlaces previos sin usar ni anular del mismo tipo y cuenta,
   * y crea el nuevo en la misma transacción con caducidad calculada por now() de la base.
   */
  async crear(params: CrearEnlaceParams): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`
        UPDATE f_enlace_cuenta
        SET anulado_en = now()
        WHERE id_user = ${params.idUser}::uuid
          AND tipo = ${params.tipo}
          AND usado_en IS NULL
          AND anulado_en IS NULL
      `;

      await tx.$executeRaw`
        INSERT INTO f_enlace_cuenta (id_user, tipo, token_hash, expira_en)
        VALUES (
          ${params.idUser}::uuid,
          ${params.tipo},
          ${params.tokenHash},
          now() + make_interval(hours => ${params.horasCaducidad}::int)
        )
      `;
    });
  }

  /**
   * Gasta un enlace en una única sentencia atómica UPDATE ... RETURNING.
   * Devuelve el id_user de la dueña si el enlace era válido, o null si no existe,
   * está usado, anulado, caducado o es de otro tipo (RF-256, D-75).
   */
  async gastar(
    tokenHash: string,
    tipo: TipoEnlace,
    tx?: Prisma.TransactionClient,
  ): Promise<string | null> {
    const cliente = tx ?? this.prisma;
    const filas = await cliente.$queryRaw<Array<{ id_user: string }>>`
      UPDATE f_enlace_cuenta
      SET usado_en = now()
      WHERE token_hash = ${tokenHash}
        AND tipo = ${tipo}
        AND usado_en IS NULL
        AND anulado_en IS NULL
        AND expira_en > now()
      RETURNING id_user
    `;

    return filas.length > 0 ? filas[0].id_user : null;
  }

  /**
   * Comprueba si un enlace es válido sin marcarlo como usado (D-75).
   */
  async existeValido(tokenHash: string, tipo: TipoEnlace): Promise<boolean> {
    const filas = await this.prisma.$queryRaw<Array<{ uno: number }>>`
      SELECT 1 AS uno
      FROM f_enlace_cuenta
      WHERE token_hash = ${tokenHash}
        AND tipo = ${tipo}
        AND usado_en IS NULL
        AND anulado_en IS NULL
        AND expira_en > now()
    `;

    return filas.length > 0;
  }

  /**
   * Cuenta los envíos recientes de una cuenta en el último minuto y la última hora,
   * sumando ambos tipos de enlace (RN-035, D-79).
   */
  async contarEnviosRecientes(idUser: string): Promise<ConteoEnviosRecientes> {
    const filas = await this.prisma.$queryRaw<
      Array<{ ultimo_minuto: number; ultima_hora: number }>
    >`
      SELECT
        count(*) FILTER (WHERE created_at > now() - interval '1 minute')::int AS ultimo_minuto,
        count(*)::int AS ultima_hora
      FROM f_enlace_cuenta
      WHERE id_user = ${idUser}::uuid
        AND created_at > now() - interval '1 hour'
    `;

    if (filas.length === 0) {
      return { ultimoMinuto: 0, ultimaHora: 0 };
    }

    return {
      ultimoMinuto: filas[0].ultimo_minuto,
      ultimaHora: filas[0].ultima_hora,
    };
  }

  /**
   * Elimina los enlaces caducados hace más de `diasMargen` días (D-79, D-80, data-model §5.6).
   */
  async limpiarCaducados(diasMargen = 1): Promise<number> {
    return this.prisma.$executeRaw`
      DELETE FROM f_enlace_cuenta
      WHERE expira_en < now() - make_interval(days => ${diasMargen}::int)
    `;
  }
}
