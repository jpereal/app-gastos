import { Injectable } from '@nestjs/common';
import type { Prisma, RefreshToken } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { HashService } from './hash.service';
import { DIAS_MARGEN_SESIONES } from '../config/env';

export interface GuardarRefreshTokenParams {
  idUser: string;
  idFamilia: string;
  token: string;
  expiraEn: Date;
}

/**
 * Repositorio de tokens de refresco (RF-024, D-10).
 * Maneja el ciclo de vida y la persistencia de refresh_token en base de datos.
 */
@Injectable()
export class RefreshRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly hashService: HashService,
  ) {}

  /**
   * Guarda un nuevo token de refresco en base de datos almacenando únicamente su hash (RF-024).
   * Admite opcionalmente un cliente de transacción Prisma (H-08).
   */
  async guardar(
    params: GuardarRefreshTokenParams,
    tx?: Prisma.TransactionClient,
  ): Promise<RefreshToken> {
    const client = tx ?? this.prisma;
    const tokenHash = this.hashService.hashearToken(params.token);

    return client.refreshToken.create({
      data: {
        idUser: params.idUser,
        idFamilia: params.idFamilia,
        tokenHash,
        expiraEn: params.expiraEn,
      },
    });
  }

  /**
   * Localiza un token de refresco por su token en texto plano, hasheándolo para buscar por token_hash.
   */
  async buscarPorToken(token: string): Promise<RefreshToken | null> {
    const tokenHash = this.hashService.hashearToken(token);
    return this.buscarPorHash(tokenHash);
  }

  /**
   * Localiza un token de refresco directamente por su hash.
   */
  async buscarPorHash(tokenHash: string): Promise<RefreshToken | null> {
    return this.prisma.refreshToken.findUnique({
      where: { tokenHash },
    });
  }

  /**
   * Marca un token de refresco como usado durante la rotación.
   * Admite opcionalmente un cliente de transacción Prisma (H-08).
   * Devuelve true si el token estaba activo y se marcó, false si ya estaba usado o revocado (EM-027).
   */
  async marcarUsado(id: string, tx?: Prisma.TransactionClient): Promise<boolean> {
    const client = tx ?? this.prisma;
    const { count } = await client.refreshToken.updateMany({
      where: { id, usadoEn: null, revocadoEn: null },
      data: { usadoEn: new Date() },
    });
    return count === 1;
  }

  /**
   * Revoca un token individual estableciendo revocado_en.
   */
  async revocar(id: string): Promise<RefreshToken> {
    return this.prisma.refreshToken.update({
      where: { id },
      data: {
        revocadoEn: new Date(),
      },
    });
  }

  /**
   * Revoca todos los tokens pertenecientes a una familia al detectar reuso (D-10).
   */
  async revocarFamilia(idFamilia: string): Promise<{ count: number }> {
    return this.prisma.refreshToken.updateMany({
      where: {
        idFamilia,
        revocadoEn: null,
      },
      data: {
        revocadoEn: new Date(),
      },
    });
  }

  /**
   * Revoca todas las sesiones activas de un usuario (ej. cambio de contraseña, RF-027).
   * Nota (H-11): Infraestructura transversal consumida en T094.
   */
  async revocarTodosDeUsuario(
    idUser: string,
    tx?: Prisma.TransactionClient,
  ): Promise<{ count: number }> {
    const client = tx ?? this.prisma;
    return client.refreshToken.updateMany({
      where: {
        idUser,
        revocadoEn: null,
      },
      data: {
        revocadoEn: new Date(),
      },
    });
  }

  /**
   * Limpia las familias muertas desde hace más de margenDias (RF-200, DP-110, data-model.md §5.4).
   * Una familia está muerta si su token más reciente está revocado o caducado.
   * Se borra la familia entera o nada: las familias vivas conservan sus tokens usados (D-10).
   */
  async limpiarSesionesMuertas(
    margenDias: number = DIAS_MARGEN_SESIONES,
  ): Promise<{ familias: number; tokens: number }> {
    const [resultado] = await this.prisma.$queryRaw<
      Array<{ familias: number; tokens: number }>
    >`
      WITH ultimo AS (
        SELECT DISTINCT ON (id_familia)
               id_familia,
               LEAST(COALESCE(revocado_en, 'infinity'), expira_en) AS muerta_desde
        FROM refresh_token
        ORDER BY id_familia, created_at DESC
      ),
      borradas AS (
        DELETE FROM refresh_token r
        USING ultimo u
        WHERE r.id_familia = u.id_familia
          AND u.muerta_desde < now() - make_interval(days => ${margenDias}::int)
        RETURNING r.id_familia
      )
      SELECT
        COUNT(DISTINCT id_familia)::int AS familias,
        COUNT(*)::int AS tokens
      FROM borradas
    `;

    return {
      familias: resultado?.familias ?? 0,
      tokens: resultado?.tokens ?? 0,
    };
  }
}
