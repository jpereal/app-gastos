import { Injectable } from '@nestjs/common';
import type { CategoriaPropia, CategoriaPropiaEntrada, SubcategoriaEntrada, TipoMovimiento } from '@gastos/shared';

import { CategoriasRepository } from './categorias.repository';
import { CategoriasReglas } from './categorias.reglas';

/**
 * Servicio de categorías propias (Fase 11, plan.md §4.4, RF-150, RF-151, RF-155, RF-157, RF-158).
 * Libre de dependencias HTTP y de Prisma (CONVENTIONS.md §3).
 */
@Injectable()
export class CategoriasService {
  constructor(private readonly categoriasRepository: CategoriasRepository) {}

  /**
   * Obtiene la lista de categorías propias de la persona, activas y desactivadas,
   * con tieneMovimientosEnRama calculado (RF-150, RF-151, RF-172).
   */
  async listarPropias(idUser: string): Promise<CategoriaPropia[]> {
    return this.categoriasRepository.listarPropias(idUser);
  }

  /**
   * Crea una rama de categorías propias dentro de una transacción con bloqueo por persona (RF-155, RF-157, RF-158, D-26).
   * Valida el árbol entero antes de escribir nada. Si un nodo falla, no se crea ninguno.
   * Inserta de la raíz a las hojas para que el disparador de jerarquía compruebe la madre de cada fila.
   */
  async crear(
    idUser: string,
    entrada: CategoriaPropiaEntrada,
  ): Promise<CategoriaPropia[]> {
    return this.categoriasRepository.ejecutarConBloqueo(idUser, async (txRepo) => {
      // 1. Validar el árbol completo antes de escribir (RF-158)
      const { codPadre, nivelRaiz } = await CategoriasReglas.validarRama(txRepo, entrada);

      const creadas: CategoriaPropia[] = [];

      // 2. Insertar nodo raíz
      const raizCreada = await txRepo.crearCategoria({
        tipoMovimiento: entrada.tipoMovimiento,
        dscCategoria: entrada.dscCategoria.trim(),
        codPadre,
        nivel: nivelRaiz,
        orden: 0,
        codIcono: nivelRaiz === 1 ? (entrada.codIcono ?? null) : null,
      });

      creadas.push({
        codCategoria: raizCreada.codCategoria,
        codPadre: raizCreada.codPadre,
        tipoMovimiento: raizCreada.tipoMovimiento as TipoMovimiento,
        nivel: raizCreada.nivel,
        dscCategoria: raizCreada.dscCategoria,
        orden: raizCreada.orden,
        codIcono: raizCreada.codIcono,
        activo: true,
        tieneMovimientosEnRama: false,
      });

      // 3. Insertar subcategorías recursivamente de la raíz a las hojas
      const insertarHijas = async (
        padreId: number,
        nivelPadre: number,
        subs?: SubcategoriaEntrada[],
      ) => {
        if (!subs || subs.length === 0) return;
        let orden = 1;
        for (const sub of subs) {
          const subCreada = await txRepo.crearCategoria({
            tipoMovimiento: entrada.tipoMovimiento,
            dscCategoria: sub.dscCategoria.trim(),
            codPadre: padreId,
            nivel: nivelPadre + 1,
            orden: orden++,
            codIcono: null,
          });

          creadas.push({
            codCategoria: subCreada.codCategoria,
            codPadre: subCreada.codPadre,
            tipoMovimiento: subCreada.tipoMovimiento as TipoMovimiento,
            nivel: subCreada.nivel,
            dscCategoria: subCreada.dscCategoria,
            orden: subCreada.orden,
            codIcono: subCreada.codIcono,
            activo: true,
            tieneMovimientosEnRama: false,
          });

          await insertarHijas(subCreada.codCategoria, subCreada.nivel, sub.subcategorias);
        }
      };

      await insertarHijas(raizCreada.codCategoria, raizCreada.nivel, entrada.subcategorias);

      return creadas;
    });
  }
}
