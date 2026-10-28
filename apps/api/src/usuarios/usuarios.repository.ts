import { Injectable } from '@nestjs/common';
import type { Prisma, Usuario } from '@prisma/client';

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

  async actualizar(
    idUser: string,
    datos: {
      nombre?: string;
      apellidos?: string | null;
      codSexo?: number | null;
      codPais?: string;
    },
  ): Promise<Usuario> {
    return this.prisma.usuario.update({
      where: { idUser },
      data: {
        ...(datos.nombre !== undefined && { nombre: datos.nombre.trim() }),
        ...(datos.apellidos !== undefined && {
          apellidos: datos.apellidos?.trim() || null,
        }),
        ...(datos.codSexo !== undefined && { codSexo: datos.codSexo }),
        ...(datos.codPais !== undefined && {
          codPais: datos.codPais.toUpperCase(),
        }),
      },
    });
  }

  async actualizarPassword(
    idUser: string,
    passHash: string,
    tx?: Prisma.TransactionClient,
  ): Promise<Usuario> {
    const client = tx ?? this.prisma;
    return client.usuario.update({
      where: { idUser },
      data: { passHash },
    });
  }

  /**
   * Elimina la cuenta de usuario mediante una sola sentencia DELETE sobre f_usuario (RF-122, RF-123).
   * La cascada de clave foránea de PostgreSQL (ON DELETE CASCADE) arrastra gastos y refresh_tokens
   * de forma atómica sin borrado tabla por tabla.
   */
  async eliminarCuenta(idUser: string): Promise<void> {
    await this.prisma.usuario.delete({
      where: { idUser },
    });
  }
}


