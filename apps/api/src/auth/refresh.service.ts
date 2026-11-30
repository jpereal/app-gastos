import { Inject, Injectable, HttpStatus, Logger } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { randomBytes, randomUUID } from 'crypto';

import { PrismaService } from '../prisma/prisma.service';
import type { ConfiguracionEntorno } from '../config/env';
import { CONFIGURACION_ENTORNO } from '../config/config.module';
import { RefreshRepository } from './refresh.repository';
import { ErrorAplicacionException } from '../common/error.filter';

export interface EmisionTokenResultado {
  token: string;
  idFamilia: string;
  expiraEn: Date;
}

export interface RotacionTokenResultado {
  tokenNuevo: string;
  idUser: string;
  idFamilia: string;
  expiraEn: Date;
}

/**
 * Error interno para señalar colisión de rotación concurrente y abortar la transacción (EM-027).
 */
class TokenYaRotadoError extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = 'TokenYaRotadoError';
  }
}

/**
 * Servicio de ciclo de vida de tokens de refresco (RF-024, RF-025, D-10).
 * Implementa emisión inicial, rotación atómica y detección de reuso con revocación de familia.
 */
@Injectable()
export class RefreshService {
  private readonly logger = new Logger(RefreshService.name);
  private readonly refreshTtlMs: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly refreshRepository: RefreshRepository,
    @Inject(CONFIGURACION_ENTORNO)
    config: ConfiguracionEntorno,
  ) {
    this.refreshTtlMs = config.refreshTtlMs;
  }

  /**
   * Emite el token de refresco inicial al iniciar sesión o registrarse,
   * asignándole una nueva familia (id_familia UUID).
   */
  async emitirTokenInicial(idUser: string): Promise<EmisionTokenResultado> {
    const idFamilia = randomUUID();
    const token = randomBytes(32).toString('hex');
    const expiraEn = new Date(Date.now() + this.refreshTtlMs);

    await this.refreshRepository.guardar({
      idUser,
      idFamilia,
      token,
      expiraEn,
    });

    return { token, idFamilia, expiraEn };
  }

  /**
   * Rota el token de refresco de forma ATÓMICA (H-08, D-10, EM-027):
   * 1. Si no existe o ya está revocado -> Error SESION_EXPIRADA.
   * 2. Si ya ha sido usado (reuso detectado) -> Revoca TODA la familia y lanza SESION_EXPIRADA.
   * 3. Si ha caducado -> Revoca y lanza SESION_EXPIRADA.
   * 4. Si es válido -> En una sola transacción Prisma, marca el actual como usado condicionalmente y emite uno nuevo en la misma familia.
   */
  async rotar(tokenEntrante: string): Promise<RotacionTokenResultado> {
    const registro = await this.refreshRepository.buscarPorToken(tokenEntrante);

    if (!registro) {
      this.logger.warn('Intento de refresco con token no encontrado');
      throw new ErrorAplicacionException(
        'SESION_EXPIRADA',
        'La sesión ha caducado',
        HttpStatus.UNAUTHORIZED,
      );
    }

    // 1. Detección de reuso: si el token ya tenía usadoEn, alguien lo copió/interceptó
    if (registro.usadoEn !== null) {
      await this.refreshRepository.revocarFamilia(registro.idFamilia);
      this.logger.warn(
        `Detección de reuso de token de refresco para familia ${registro.idFamilia}`,
      );
      throw new ErrorAplicacionException(
        'SESION_EXPIRADA',
        'La sesión ha caducado',
        HttpStatus.UNAUTHORIZED,
      );
    }

    // 2. Comprobar si ya está revocado
    if (registro.revocadoEn !== null) {
      this.logger.warn(`Intento de refresco con token revocado ${registro.id}`);
      throw new ErrorAplicacionException(
        'SESION_EXPIRADA',
        'La sesión ha caducado',
        HttpStatus.UNAUTHORIZED,
      );
    }

    // 3. Comprobar si ha expirado
    if (registro.expiraEn.getTime() <= Date.now()) {
      await this.refreshRepository.revocar(registro.id);
      this.logger.warn(`Intento de refresco con token caducado ${registro.id}`);
      throw new ErrorAplicacionException(
        'SESION_EXPIRADA',
        'La sesión ha caducado',
        HttpStatus.UNAUTHORIZED,
      );
    }

    // 4. Token válido: anular entrante y emitir nuevo dentro de una transacción atómica (H-08, EM-027)
    const tokenNuevo = randomBytes(32).toString('hex');
    const expiraEn = new Date(Date.now() + this.refreshTtlMs);

    try {
      await this.prisma.$transaction(async (tx) => {
        const conseguido = await this.refreshRepository.marcarUsado(registro.id, tx);
        if (!conseguido) {
          throw new TokenYaRotadoError(`El token ${registro.id} ya ha sido rotado`);
        }
        await this.refreshRepository.guardar(
          {
            idUser: registro.idUser,
            idFamilia: registro.idFamilia,
            token: tokenNuevo,
            expiraEn,
          },
          tx,
        );
      });
    } catch (err: unknown) {
      if (err instanceof TokenYaRotadoError) {
        await this.refreshRepository.revocarFamilia(registro.idFamilia);
        this.logger.warn(
          `Detección de reuso de token de refresco para familia ${registro.idFamilia}`,
        );
        throw new ErrorAplicacionException(
          'SESION_EXPIRADA',
          'La sesión ha caducado',
          HttpStatus.UNAUTHORIZED,
        );
      }
      throw err;
    }

    return {
      tokenNuevo,
      idUser: registro.idUser,
      idFamilia: registro.idFamilia,
      expiraEn,
    };
  }

  /**
   * Revoca un token de refresco individual (ej. logout, RF-026 → T046).
   */
  async revocar(token: string): Promise<void> {
    const registro = await this.refreshRepository.buscarPorToken(token);
    if (registro && registro.revocadoEn === null) {
      await this.refreshRepository.revocar(registro.id);
    }
  }

  /**
   * Revoca todas las sesiones activas de un usuario (ej. cambio de contraseña, RF-027 → T094).
   */
  async revocarTodosDeUsuario(
    idUser: string,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    if (tx) {
      await this.refreshRepository.revocarTodosDeUsuario(idUser, tx);
    } else {
      await this.refreshRepository.revocarTodosDeUsuario(idUser);
    }
  }

  /**
   * Limpia las familias muertas desde hace más de margenDias (RF-200, DP-110).
   */
  async limpiarSesionesMuertas(
    margenDias?: number,
  ): Promise<{ familias: number; tokens: number }> {
    return this.refreshRepository.limpiarSesionesMuertas(margenDias);
  }
}
