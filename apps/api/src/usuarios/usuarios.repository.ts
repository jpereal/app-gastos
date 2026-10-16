import { Injectable } from '@nestjs/common';
import type { Usuario } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

/**
 * Repositorio del dominio de usuarios (CONVENTIONS.md §3).
 * Única capa de usuarios con acceso directo a la tabla f_usuario.
 */
@Injectable()
export class UsuariosRepository {
  constructor(private readonly prisma: PrismaService) {}

  async buscarPorId(idUser: string): Promise<Usuario | null> {
    return this.prisma.usuario.findUnique({
      where: { idUser },
    });
  }
}
