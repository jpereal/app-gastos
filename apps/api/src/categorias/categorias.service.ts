import { HttpStatus, Injectable } from '@nestjs/common';
import type {
  CategoriaPropia,
  CategoriaPropiaActualizacion,
  CategoriaPropiaEntrada,
  SubcategoriaEntrada,
  TipoMovimiento,
} from '@gastos/shared';

import { ErrorAplicacionException, MENSAJE_RECURSO_INEXISTENTE } from '../common/error.filter';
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

  /**
   * Modifica parcialmente una categoría propia (renombrar, mover o reactivar) (RF-160, RF-161, RF-173, D-26).
   * Corre en una transacción con bloqueo interactivo por persona.
   * Si la categoría no existe o es del sistema / ajena, responde 404 NO_ENCONTRADO.
   * Devuelve la categoría modificada con su rama (CategoriaPropia[]).
   */
  async actualizar(
    idUser: string,
    codCategoria: number,
    entrada: CategoriaPropiaActualizacion,
  ): Promise<CategoriaPropia[]> {
    if (
      entrada.dscCategoria === undefined &&
      entrada.codPadre === undefined &&
      entrada.codIcono === undefined &&
      entrada.activo === undefined
    ) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'Debe proporcionarse al menos un campo a modificar',
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.categoriasRepository.ejecutarConBloqueo(idUser, async (txRepo) => {
      const propia = await txRepo.buscarPropia(codCategoria);
      if (!propia) {
        throw new ErrorAplicacionException(
          'NO_ENCONTRADO',
          MENSAJE_RECURSO_INEXISTENTE,
          HttpStatus.NOT_FOUND,
        );
      }

      // T158: Renombrar (RF-160, RN-016)
      if (entrada.dscCategoria !== undefined) {
        const nuevoNombre = entrada.dscCategoria.trim();
        if (nuevoNombre.length === 0) {
          throw new ErrorAplicacionException(
            'VALIDACION',
            'El nombre de la categoría no puede estar vacío',
            HttpStatus.BAD_REQUEST,
          );
        }

        await CategoriasReglas.validarNombreHermana(
          txRepo,
          propia.codPadre,
          propia.tipoMovimiento as TipoMovimiento,
          nuevoNombre,
          propia.codCategoria,
        );

        await txRepo.actualizarCategoria(codCategoria, {
          dscCategoria: nuevoNombre,
        });
      }

      return txRepo.obtenerRama(codCategoria);
    });
  }
}
