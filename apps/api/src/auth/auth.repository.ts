import { Injectable } from '@nestjs/common';
import type { Usuario } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

export interface CrearUsuarioDatos {
  email: string;
  passHash: string;
  nombre: string;
  apellidos?: string | null;
  codSexo?: number | null;
  codPais: string;
  codMoneda: string;
}

/**
 * Repositorio del dominio auth para operaciones sobre usuarios (CONVENTIONS.md §3).
 * Única capa de auth con acceso a la tabla f_usuario.
 */
@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async buscarPorEmail(email: string): Promise<Usuario | null> {
    return this.prisma.usuario.findFirst({
      where: {
        email: {
          equals: email.trim(),
          mode: 'insensitive',
        },
      },
    });
  }

  async buscarPorId(idUser: string): Promise<Usuario | null> {
    return this.prisma.usuario.findUnique({
      where: { idUser },
    });
  }

  async crear(datos: CrearUsuarioDatos): Promise<Usuario> {
    return this.prisma.usuario.create({
      data: {
        email: datos.email.trim().toLowerCase(),
        passHash: datos.passHash,
        nombre: datos.nombre.trim(),
        apellidos: datos.apellidos?.trim() || null,
        codSexo: datos.codSexo ?? null,
        codPais: datos.codPais.toUpperCase(),
        codMoneda: datos.codMoneda.toUpperCase(),
      },
    });
  }
}
