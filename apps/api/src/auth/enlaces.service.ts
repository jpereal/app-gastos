import { Inject, Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { randomBytes } from 'crypto';

import { CONFIGURACION_ENTORNO } from '../config/config.module';
import type { ConfiguracionEntorno } from '../config/env';
import { HashService } from './hash.service';
import {
  EnlacesRepository,
  type ConteoEnviosRecientes,
  type TipoEnlace,
} from './enlaces.repository';

export const BYTES_SECRETO_ENLACE = 32;
export const HORAS_CADUCIDAD_VERIFICACION = 24;
export const HORAS_CADUCIDAD_RECUPERACION = 1;

export interface EnlaceGenerado {
  secreto: string;
  url: string;
}

/**
 * Servicio de creación, validación y consumo de enlaces de un solo uso (RN-034, RF-256, D-75, D-79).
 */
@Injectable()
export class EnlacesService {
  constructor(
    private readonly enlacesRepository: EnlacesRepository,
    private readonly hashService: HashService,
    @Inject(CONFIGURACION_ENTORNO)
    private readonly config: ConfiguracionEntorno,
  ) {}

  async crear(idUser: string, tipo: TipoEnlace): Promise<EnlaceGenerado> {
    const secreto = randomBytes(BYTES_SECRETO_ENLACE).toString('base64url');
    const tokenHash = this.hashService.hashearToken(secreto);
    const horasCaducidad =
      tipo === 'verificacion'
        ? HORAS_CADUCIDAD_VERIFICACION
        : HORAS_CADUCIDAD_RECUPERACION;

    await this.enlacesRepository.crear({
      idUser,
      tipo,
      tokenHash,
      horasCaducidad,
    });

    const ruta = tipo === 'verificacion' ? '/verificar' : '/recuperar';
    const url = `${this.config.URL_PUBLICA}${ruta}#${secreto}`;

    return { secreto, url };
  }

  async gastar(
    secreto: string,
    tipo: TipoEnlace,
    tx?: Prisma.TransactionClient,
  ): Promise<string | null> {
    const tokenHash = this.hashService.hashearToken(secreto);
    return this.enlacesRepository.gastar(tokenHash, tipo, tx);
  }

  async comprobarRecuperacion(secreto: string): Promise<boolean> {
    const tokenHash = this.hashService.hashearToken(secreto);
    return this.enlacesRepository.existeValido(tokenHash, 'recuperacion');
  }

  async contarEnviosRecientes(idUser: string): Promise<ConteoEnviosRecientes> {
    return this.enlacesRepository.contarEnviosRecientes(idUser);
  }

  async limpiarCaducados(diasMargen = 1): Promise<number> {
    return this.enlacesRepository.limpiarCaducados(diasMargen);
  }
}
