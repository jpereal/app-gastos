import { Injectable } from '@nestjs/common';
import type { Prisma, Usuario } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';

export interface CrearUsuarioDatos {
  email: string;
  passHash: string;
  nombre: string;
  apellidos?: string | null;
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
    // Igualdad exacta sobre el correo normalizado en minúsculas.
    // NUNCA usar mode: 'insensitive' de Prisma aquí: genera ILIKE en PostgreSQL,
    // convirtiendo los caracteres '_' y '%' (válidos en un correo) en comodines SQL.
    return this.prisma.usuario.findFirst({
      where: {
        email: email.trim().toLowerCase(),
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
        codPais: datos.codPais.toUpperCase(),
        codMoneda: datos.codMoneda.toUpperCase(),
      },
    });
  }

  async marcarCorreoVerificado(
    idUser: string,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    const cliente = tx ?? this.prisma;
    // RN-033, data-model.md §5.1: solo marca si aún está sin verificar usando now() de la base
    await cliente.$executeRaw`
      UPDATE f_usuario
      SET correo_verificado_en = now(),
          updated_at = now()
      WHERE id_user = ${idUser}::uuid
        AND correo_verificado_en IS NULL
    `;
  }

  async actualizarPassword(
    idUser: string,
    passHash: string,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    const cliente = tx ?? this.prisma;
    await cliente.usuario.update({
      where: { idUser },
      data: { passHash },
    });
  }

  /**
   * Elimina una a una, en su propia transacción, las cuentas sin verificar con más de
   * `diasSinVerificar` días desde el alta que no son de demostración (RF-250, D-80, data-model §5.1).
   */
  async eliminarCuentasSinVerificar(diasSinVerificar: number): Promise<number> {
    const candidatas = await this.prisma.$queryRaw<Array<{ id_user: string }>>`
      SELECT id_user
      FROM f_usuario
      WHERE correo_verificado_en IS NULL
        AND NOT es_demostracion
        AND fecha_registro < now() - make_interval(days => ${diasSinVerificar}::int)
    `;

    let eliminadas = 0;
    for (const { id_user } of candidatas) {
      const borradas = await this.prisma.$transaction(async (tx) => {
        return tx.$executeRaw`
          DELETE FROM f_usuario
          WHERE id_user = ${id_user}::uuid
            AND correo_verificado_en IS NULL
            AND NOT es_demostracion
        `;
      });
      eliminadas += borradas;
    }

    return eliminadas;
  }
}
