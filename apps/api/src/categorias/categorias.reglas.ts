import { HttpStatus } from '@nestjs/common';
import type { TipoMovimiento, CategoriaPropiaEntrada, SubcategoriaEntrada } from '@gastos/shared';

import { ErrorAplicacionException } from '../common/error.filter';
import type { CategoriasTransaccional } from './categorias.repository';

/**
 * Reglas de negocio del árbol de categorías (RN-004, RN-016, RN-017, RF-156, RF-176).
 * No importa Prisma: solo trabaja sobre la clase transaccional o estructuras en memoria.
 */
export class CategoriasReglas {
  /**
   * Valida la madre de una categoría (RF-156, RF-176).
   * - Sin madre (null o undefined): nivel 1.
   * - Con madre: debe ser activa, del mismo tipo y del sistema o propia.
   * - Si es inexistente, de otro tipo o ajena: 400 CATEGORIA_NO_VALIDA.
   * - Si está desactivada: 409 CATEGORIA_DESACTIVADA.
   */
  static async validarMadre(
    txRepo: CategoriasTransaccional,
    codPadre: number | null | undefined,
    tipoMovimiento: TipoMovimiento,
  ): Promise<{ codPadre: number | null; nivelRaiz: number }> {
    if (codPadre === null || codPadre === undefined) {
      return { codPadre: null, nivelRaiz: 1 };
    }

    const madre = await txRepo.buscarMadre(codPadre, tipoMovimiento);
    if (!madre) {
      throw new ErrorAplicacionException(
        'CATEGORIA_NO_VALIDA',
        'La categoría elegida no es válida',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!madre.activo) {
      throw new ErrorAplicacionException(
        'CATEGORIA_DESACTIVADA',
        'La categoría madre está desactivada',
        HttpStatus.CONFLICT,
      );
    }

    const nivelRaiz = madre.nivel + 1;
    if (nivelRaiz > 3) {
      throw new ErrorAplicacionException(
        'CATEGORIA_NO_VALIDA',
        'La rama no puede superar el nivel 3',
        HttpStatus.BAD_REQUEST,
      );
    }

    return { codPadre: madre.codCategoria, nivelRaiz };
  }

  /**
   * Cuenta los nodos de una rama (raíz + subcategorías recursivas).
   */
  static contarNodosRama(entrada: CategoriaPropiaEntrada): number {
    let total = 1;
    const contar = (subs?: SubcategoriaEntrada[]) => {
      if (!subs) return;
      for (const s of subs) {
        total++;
        contar(s.subcategorias);
      }
    };
    contar(entrada.subcategorias);
    return total;
  }

  /**
   * Valida que no se supere el límite de 100 categorías propias por tipo (RN-017, RF-159).
   * Cuenta activas y desactivadas.
   */
  static async validarLimite(
    txRepo: CategoriasTransaccional,
    tipoMovimiento: TipoMovimiento,
    cantidadNuevas: number,
  ): Promise<void> {
    const actuales = await txRepo.contarPorTipo(tipoMovimiento);
    if (actuales + cantidadNuevas > 100) {
      throw new ErrorAplicacionException(
        'LIMITE_CATEGORIAS',
        `Has alcanzado el máximo de 100 categorías propias de ${tipoMovimiento}`,
        HttpStatus.CONFLICT,
      );
    }
  }

  /**
   * Valida la profundidad de la rama completa (RN-004, RF-157).
   */
  static validarProfundidad(nivelRaiz: number, subs?: SubcategoriaEntrada[]): void {
    const buscarSubcategoriaIlegal = (
      nodos: SubcategoriaEntrada[] | undefined,
      nivelPadre: number,
      rutaPadre: number[],
    ): { nombre: string; ruta: number[] } | null => {
      if (!nodos) return null;
      for (const [indice, nodo] of nodos.entries()) {
        const ruta = [...rutaPadre, indice + 1];
        if (nivelPadre + 1 > 3) return { nombre: nodo.dscCategoria, ruta };
        const descendienteIlegal = buscarSubcategoriaIlegal(nodo.subcategorias, nivelPadre + 1, ruta);
        if (descendienteIlegal) return descendienteIlegal;
      }
      return null;
    };

    const subcategoriaIlegal = buscarSubcategoriaIlegal(subs, nivelRaiz, []);
    if (subcategoriaIlegal) {
      throw new ErrorAplicacionException(
        'CATEGORIA_NO_VALIDA',
        `La subcategoría «${subcategoriaIlegal.nombre}» (posición ${subcategoriaIlegal.ruta.join('.')}) no puede superar el nivel 3`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Valida el icono de la categoría (RN-018, RF-155).
   * Obligatorio si la categoría raíz queda en nivel 1; prohibido en cualquier otro nodo.
   */
  static validarIcono(nivelRaiz: number, codIcono: number | null | undefined): void {
    if (nivelRaiz === 1) {
      if (codIcono === null || codIcono === undefined) {
        throw new ErrorAplicacionException(
          'CATEGORIA_NO_VALIDA',
          'El icono es obligatorio para categorías de nivel 1',
          HttpStatus.BAD_REQUEST,
        );
      }
    } else {
      if (codIcono !== null && codIcono !== undefined) {
        throw new ErrorAplicacionException(
          'CATEGORIA_NO_VALIDA',
          'Solo las categorías de nivel 1 pueden tener icono',
          HttpStatus.BAD_REQUEST,
        );
      }
    }
  }

  static async validarIconoExistente(
    txRepo: CategoriasTransaccional,
    codIcono: number,
  ): Promise<void> {
    if (!(await txRepo.existeIcono(codIcono))) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'El código de icono no es válido',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Valida la unicidad de nombres entre hermanas (RN-016, RF-158).
   * Compara sin distinguir mayúsculas ni acentos.
   * Rechaza colisiones frente a hermanas del sistema y propias activas.
   * Permite excluir una categoría (útil al renombrar).
   */
  static async validarNombreHermana(
    txRepo: CategoriasTransaccional,
    codPadre: number | null,
    tipoMovimiento: TipoMovimiento,
    dscCategoria: string,
    codCategoriaExcluir?: number,
  ): Promise<void> {
    const hermanasDb = await txRepo.listarNombresHermanas(codPadre, tipoMovimiento, codCategoriaExcluir);
    const nombresNormalizados = await txRepo.normalizarNombres([
      dscCategoria.trim(),
      ...hermanasDb,
    ]);

    const nombreNorm = nombresNormalizados[0];
    const choca = nombresNormalizados.slice(1).includes(nombreNorm);
    if (choca) {
      throw new ErrorAplicacionException(
        'NOMBRE_REPETIDO',
        `Ya existe una categoría «${dscCategoria}» en ese mismo lugar`,
        HttpStatus.CONFLICT,
      );
    }
  }

  /**
   * Valida que una lista de subcategorías hermanas no tenga nombres repetidos entre sí.
   */
  static async validarNombresHermanasLocales(
    txRepo: CategoriasTransaccional,
    subs?: SubcategoriaEntrada[],
    rutaPadre: number[] = [],
  ): Promise<void> {
    if (!subs || subs.length === 0) return;
    if (subs.length > 1) {
      const vistos = new Set<string>();
      const nombresNormalizados = await txRepo.normalizarNombres(
        subs.map((sub) => sub.dscCategoria.trim()),
      );
      for (const [indice, s] of subs.entries()) {
        const ruta = [...rutaPadre, indice + 1];
        const norm = nombresNormalizados[indice];
        if (vistos.has(norm)) {
          throw new ErrorAplicacionException(
            'NOMBRE_REPETIDO',
            `Ya existe una categoría «${s.dscCategoria}» en ese mismo lugar (posición ${ruta.join('.')})`,
            HttpStatus.CONFLICT,
          );
        }
        vistos.add(norm);
      }
    }
    for (const [indice, sub] of subs.entries()) {
      await this.validarNombresHermanasLocales(txRepo, sub.subcategorias, [
        ...rutaPadre,
        indice + 1,
      ]);
    }
  }

  /**
   * Valida recursivamente toda la rama antes de escribir (RF-158, D-26).
   */
  static async validarRama(
    txRepo: CategoriasTransaccional,
    entrada: CategoriaPropiaEntrada,
  ): Promise<{ codPadre: number | null; nivelRaiz: number }> {
    // 1. Validar madre (existencia, tipo, activa, no ajena)
    const { codPadre, nivelRaiz } = await this.validarMadre(
      txRepo,
      entrada.codPadre,
      entrada.tipoMovimiento,
    );

    // 2. Validar profundidad máxima de 3 niveles
    this.validarProfundidad(nivelRaiz, entrada.subcategorias);

    // 3. Validar límite de 100 categorías propias del tipo
    const totalNuevas = this.contarNodosRama(entrada);
    await this.validarLimite(txRepo, entrada.tipoMovimiento, totalNuevas);

    // 4. Validar icono de la raíz
    this.validarIcono(nivelRaiz, entrada.codIcono);
    if (nivelRaiz === 1 && entrada.codIcono !== null && entrada.codIcono !== undefined) {
      await this.validarIconoExistente(txRepo, entrada.codIcono);
    }

    // 5. Validar nombre de la raíz frente a hermanas existentes en BBDD
    await this.validarNombreHermana(
      txRepo,
      codPadre,
      entrada.tipoMovimiento,
      entrada.dscCategoria,
    );

    // 6. Validar subcategorías recursivamente
    await this.validarNombresHermanasLocales(txRepo, entrada.subcategorias);

    return { codPadre, nivelRaiz };
  }
}
