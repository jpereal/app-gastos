import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { TipoMovimiento } from '@gastos/shared';

import { PrismaService } from '../prisma/prisma.service';

/**
 * Operaciones transaccionales sobre categorías propias vinculadas a un usuario y bloqueadas por persona (D-26).
 * Se obtiene únicamente a través de CategoriasRepository.ejecutarConBloqueo.
 * Todas las operaciones filtran estrictamente por la persona bloqueada (Principio I).
 */
export class CategoriasTransaccional {
  constructor(
    private readonly tx: Prisma.TransactionClient,
    public readonly idUser: string,
  ) {}

  /**
   * Cuenta las categorías propias de la persona por tipo, incluyendo activas y desactivadas (RN-017).
   */
  async contarPorTipo(tipoMovimiento: TipoMovimiento): Promise<number> {
    return this.tx.categoria.count({
      where: {
        idUser: this.idUser,
        tipoMovimiento,
      },
    });
  }

  /**
   * Busca una categoría candidata a madre (del sistema o propia del usuario bloqueado) del mismo tipo.
   * Una categoría ajena responde null y se trata como inexistente (Principio I).
   */
  async buscarMadre(codPadre: number, tipoMovimiento: TipoMovimiento) {
    return this.tx.categoria.findFirst({
      where: {
        codCategoria: codPadre,
        tipoMovimiento,
        OR: [{ idUser: null }, { idUser: this.idUser }],
      },
    });
  }

  /**
   * Obtiene las hermanas (del sistema o propias activas de la persona) bajo la misma madre.
   * Sirve para comprobar la regla de nombres de hermanas (RN-016).
   */
  async listarNombresHermanas(
    codPadre: number | null,
    tipoMovimiento: TipoMovimiento,
  ): Promise<string[]> {
    const filas = await this.tx.categoria.findMany({
      where: {
        codPadre,
        tipoMovimiento,
        OR: [
          { idUser: null, activo: true },
          { idUser: this.idUser, activo: true },
        ],
      },
      select: { dscCategoria: true },
    });

    return filas.map((f) => f.dscCategoria);
  }

  /**
   * Inserta una categoría propia para el usuario bloqueado.
   */
  async crearCategoria(datos: {
    tipoMovimiento: TipoMovimiento;
    dscCategoria: string;
    codPadre: number | null;
    nivel: number;
    orden: number;
    codIcono: number | null;
  }) {
    return this.tx.categoria.create({
      data: {
        idUser: this.idUser,
        tipoMovimiento: datos.tipoMovimiento,
        dscCategoria: datos.dscCategoria,
        codPadre: datos.codPadre,
        nivel: datos.nivel,
        orden: datos.orden,
        codIcono: datos.codIcono,
        activo: true,
      },
    });
  }

  /**
   * Busca una categoría propia de la persona por su código.
   */
  async buscarPropia(codCategoria: number) {
    return this.tx.categoria.findFirst({
      where: {
        codCategoria,
        idUser: this.idUser,
      },
    });
  }

  /**
   * Actualiza una categoría propia de la persona asegurando que pertenezca al usuario (Principio I).
   */
  async actualizarCategoria(
    codCategoria: number,
    datos: Prisma.CategoriaUpdateManyMutationInput,
  ) {
    return this.tx.categoria.updateMany({
      where: {
        codCategoria,
        idUser: this.idUser,
      },
      data: datos,
    });
  }

  /**
   * Elimina una categoría propia de la persona asegurando que pertenezca al usuario (Principio I).
   */
  async eliminarCategoria(codCategoria: number) {
    return this.tx.categoria.deleteMany({
      where: {
        codCategoria,
        idUser: this.idUser,
      },
    });
  }

  /**
   * Acceso al cliente transaccional si una consulta específica o función SQL lo requiere.
   */
  get client(): Prisma.TransactionClient {
    return this.tx;
  }
}

/**
 * Repositorio de categorías propias (Fase 11, plan.md §4.4, D-22, D-26).
 * Única capa que importa Prisma para el módulo de categorías.
 */
@Injectable()
export class CategoriasRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Toda escritura sobre categorías propias corre en una transacción interactiva
   * que empieza bloqueando la fila de la persona:
   *   SELECT 1 FROM f_usuario WHERE id_user = $1 FOR UPDATE (D-26).
   *
   * Las reglas de negocio (límite de 100, unicidad de nombres, niveles, madre activa)
   * se comprueban DESPUÉS del bloqueo dentro de la transacción.
   */
  async ejecutarConBloqueo<T>(
    idUser: string,
    operacion: (txRepo: CategoriasTransaccional) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT 1 FROM f_usuario WHERE id_user = ${idUser}::uuid FOR UPDATE`;
      const txRepo = new CategoriasTransaccional(tx, idUser);
      return operacion(txRepo);
    });
  }

  /**
   * Cuenta las categorías propias de una persona para un tipo (RN-017).
   * Filtra estrictamente por idUser (Principio I).
   */
  async contarPorTipo(idUser: string, tipoMovimiento: TipoMovimiento): Promise<number> {
    return this.prisma.categoria.count({
      where: {
        idUser,
        tipoMovimiento,
      },
    });
  }

  /**
   * Busca una categoría propia por código para el usuario autenticado.
   * Si no existe o pertenece a otro usuario, devuelve null (Principio I).
   */
  async buscarPropiaPorCodigo(
    idUser: string,
    codCategoria: number,
  ) {
    return this.prisma.categoria.findFirst({
      where: {
        codCategoria,
        idUser,
      },
    });
  }
}
