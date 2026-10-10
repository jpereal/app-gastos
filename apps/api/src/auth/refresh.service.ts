import { Injectable, HttpStatus } from '@nestjs/common';
import { randomBytes, randomUUID } from 'crypto';
import { RefreshRepository } from './refresh.repository';
import { ErrorAplicacionException } from '../common/error.filter';

function parsearTtlMs(ttl: string): number {
  if (/^\d+d$/.test(ttl)) {
    return parseInt(ttl, 10) * 24 * 60 * 60 * 1000;
  }
  if (/^\d+h$/.test(ttl)) {
    return parseInt(ttl, 10) * 60 * 60 * 1000;
  }
  if (/^\d+m$/.test(ttl)) {
    return parseInt(ttl, 10) * 60 * 1000;
  }
  if (/^\d+s$/.test(ttl)) {
    return parseInt(ttl, 10) * 1000;
  }
  const num = Number(ttl);
  return isNaN(num) ? 7 * 24 * 60 * 60 * 1000 : num * 1000;
}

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
 * Servicio de ciclo de vida de tokens de refresco (RF-024, RF-025, D-10).
 * Implementa emisión inicial, rotación en cada uso y detección de reuso con revocación de familia.
 */
@Injectable()
export class RefreshService {
  private readonly refreshTtlMs: number;

  constructor(private readonly refreshRepository: RefreshRepository) {
    const ttlConfig = process.env.JWT_REFRESH_TTL || '7d';
    this.refreshTtlMs = parsearTtlMs(ttlConfig);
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
   * Rota el token de refresco:
   * 1. Si no existe o ya está revocado -> Error SESION_EXPIRADA.
   * 2. Si ya ha sido usado (reuso detectado) -> Revoca TODA la familia y lanza SESION_EXPIRADA.
   * 3. Si ha caducado -> Revoca y lanza SESION_EXPIRADA.
   * 4. Si es válido -> Marca el actual como usado y emite uno nuevo de la MISMA familia.
   */
  async rotar(tokenEntrante: string): Promise<RotacionTokenResultado> {
    const registro = await this.refreshRepository.buscarPorToken(tokenEntrante);

    if (!registro) {
      throw new ErrorAplicacionException(
        'SESION_EXPIRADA',
        'Sesión no válida o expirada',
        HttpStatus.UNAUTHORIZED,
      );
    }

    // 1. Detección de reuso: si el token ya tenía usadoEn, alguien lo copió/interceptó
    if (registro.usadoEn !== null) {
      await this.refreshRepository.revocarFamilia(registro.idFamilia);
      throw new ErrorAplicacionException(
        'SESION_EXPIRADA',
        'Sesión invalidada por actividad sospechosa',
        HttpStatus.UNAUTHORIZED,
      );
    }

    // 2. Comprobar si ya está revocado
    if (registro.revocadoEn !== null) {
      throw new ErrorAplicacionException(
        'SESION_EXPIRADA',
        'Sesión no válida o revocada',
        HttpStatus.UNAUTHORIZED,
      );
    }

    // 3. Comprobar si ha expirado
    if (registro.expiraEn.getTime() <= Date.now()) {
      await this.refreshRepository.revocar(registro.id);
      throw new ErrorAplicacionException(
        'SESION_EXPIRADA',
        'La sesión ha caducado',
        HttpStatus.UNAUTHORIZED,
      );
    }

    // 4. Token válido: marcar el actual como usado y emitir nuevo en la misma familia
    await this.refreshRepository.marcarUsado(registro.id);

    const tokenNuevo = randomBytes(32).toString('hex');
    const expiraEn = new Date(Date.now() + this.refreshTtlMs);

    await this.refreshRepository.guardar({
      idUser: registro.idUser,
      idFamilia: registro.idFamilia,
      token: tokenNuevo,
      expiraEn,
    });

    return {
      tokenNuevo,
      idUser: registro.idUser,
      idFamilia: registro.idFamilia,
      expiraEn,
    };
  }

  /**
   * Revoca un token de refresco individual (ej. logout, RF-026).
   */
  async revocar(token: string): Promise<void> {
    const registro = await this.refreshRepository.buscarPorToken(token);
    if (registro && registro.revocadoEn === null) {
      await this.refreshRepository.revocar(registro.id);
    }
  }

  /**
   * Revoca todas las sesiones activas de un usuario (ej. cambio de contraseña, RF-027).
   */
  async revocarTodosDeUsuario(idUser: string): Promise<void> {
    await this.refreshRepository.revocarTodosDeUsuario(idUser);
  }
}
