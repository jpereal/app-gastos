import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import * as argon2 from 'argon2';
import type { HashOptions } from 'argon2';

/**
 * Servicio de hasheado de contraseñas y tokens (RN-001, D-09).
 * Utiliza argon2id con los parámetros recomendados por OWASP para contraseñas.
 */
@Injectable()
export class HashService {
  // Parámetros OWASP para argon2id: ~19 MB memoria, 2 iteraciones, 1 hilo
  private readonly opcionesArgon2: HashOptions & { raw?: false } = {
    type: argon2.argon2id,
    memoryCost: 19456, // 19456 KiB (~19 MB)
    timeCost: 2,
    parallelism: 1,
    raw: false,
  };

  /**
   * Hashea una contraseña con argon2id garantizando devolución en cadena (H-01).
   */
  async hashearPassword(password: string): Promise<string> {
    return argon2.hash(password, this.opcionesArgon2);
  }

  /**
   * Verifica una contraseña contra su hash argon2id.
   */
  async verificarPassword(hash: string, password: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, password);
    } catch {
      return false;
    }
  }

  /**
   * Genera un hash determinista SHA-256 para tokens de refresco,
   * permitiendo indexación y búsqueda por igualdad en la base de datos (T036).
   */
  hashearToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
