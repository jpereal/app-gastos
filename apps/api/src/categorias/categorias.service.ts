import { HttpStatus, Injectable } from '@nestjs/common';
import type {
  CategoriaPropia,
  CategoriaPropiaActualizacion,
  CategoriaPropiaEliminacion,
  CategoriaPropiaEntrada,
  ResultadoEliminacionCategoria,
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

      // 2. Insertar nodo raíz (orden = 1000 según data-model.md §4.3)
      const raizCreada = await txRepo.crearCategoria({
        tipoMovimiento: entrada.tipoMovimiento,
        dscCategoria: entrada.dscCategoria.trim(),
        codPadre,
        nivel: nivelRaiz,
        orden: 1000,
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
        tieneRecurrentesEnRama: false,
      });

      // 3. Insertar subcategorías recursivamente de la raíz a las hojas
      const insertarHijas = async (
        padreId: number,
        nivelPadre: number,
        subs?: SubcategoriaEntrada[],
      ) => {
        if (!subs || subs.length === 0) return;
        for (const sub of subs) {
          const subCreada = await txRepo.crearCategoria({
            tipoMovimiento: entrada.tipoMovimiento,
            dscCategoria: sub.dscCategoria.trim(),
            codPadre: padreId,
            nivel: nivelPadre + 1,
            orden: 1000,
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
            tieneRecurrentesEnRama: false,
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

      const ramaActual = await txRepo.obtenerRama(codCategoria);
      const maxNivelEnRama = Math.max(...ramaActual.map((n) => n.nivel));
      const altura = maxNivelEnRama - propia.nivel;

      // 1. Determinar nuevo nombre si se proporciona (RF-160, RN-016)
      let nuevoNombre = propia.dscCategoria;
      if (entrada.dscCategoria !== undefined) {
        nuevoNombre = entrada.dscCategoria.trim();
        if (nuevoNombre.length === 0) {
          throw new ErrorAplicacionException(
            'VALIDACION',
            'El nombre de la categoría no puede estar vacío',
            HttpStatus.BAD_REQUEST,
          );
        }
      }

      // 2. Determinar madre, nivel e icono (Mover: RF-161, RN-018, RN-019)
      const esMover = entrada.codPadre !== undefined;
      const nuevoCodPadre: number | null = esMover ? (entrada.codPadre ?? null) : propia.codPadre;
      let nuevoNivelRaiz = propia.nivel;
      let nuevoCodIcono = propia.codIcono;

      if (esMover) {
        if (nuevoCodPadre === null) {
          nuevoNivelRaiz = 1;
          if (propia.nivel !== 1) {
            if (entrada.codIcono === undefined || entrada.codIcono === null) {
              throw new ErrorAplicacionException(
                'CATEGORIA_NO_VALIDA',
                'El icono es obligatorio para categorías de nivel 1',
                HttpStatus.BAD_REQUEST,
              );
            }
            nuevoCodIcono = entrada.codIcono;
            await CategoriasReglas.validarIconoExistente(txRepo, nuevoCodIcono);
          } else {
            // Ya era nivel 1: no se permite cambiar el icono sin mover (H-02)
            if (entrada.codIcono !== undefined) {
              throw new ErrorAplicacionException(
                'CATEGORIA_NO_VALIDA',
                'El icono solo puede especificarse al mover una categoría a nivel 1',
                HttpStatus.BAD_REQUEST,
              );
            }
          }
        } else {
          // Nueva madre indicada: no puede ser de la propia rama (RF-161)
          if (ramaActual.some((n) => n.codCategoria === nuevoCodPadre)) {
            throw new ErrorAplicacionException(
              'CATEGORIA_NO_VALIDA',
              'La nueva madre no puede pertenecer a la propia rama',
              HttpStatus.BAD_REQUEST,
            );
          }

          const madre = await txRepo.buscarMadre(
            nuevoCodPadre,
            propia.tipoMovimiento as TipoMovimiento,
          );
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

          nuevoNivelRaiz = madre.nivel + 1;
          if (nuevoNivelRaiz + altura > 3) {
            throw new ErrorAplicacionException(
              'CATEGORIA_NO_VALIDA',
              'La rama no puede superar el nivel 3',
              HttpStatus.BAD_REQUEST,
            );
          }

          // Al dejar el nivel 1 no se admite icono y se descarta (RN-018, RF-161)
          if (entrada.codIcono !== undefined && entrada.codIcono !== null) {
            throw new ErrorAplicacionException(
              'CATEGORIA_NO_VALIDA',
              'Solo las categorías de nivel 1 pueden tener icono',
              HttpStatus.BAD_REQUEST,
            );
          }
          nuevoCodIcono = null;
        }
      } else {
        // No es mover: no se admite codIcono directamente (H-02)
        if (entrada.codIcono !== undefined) {
          throw new ErrorAplicacionException(
            'CATEGORIA_NO_VALIDA',
            'El icono solo puede especificarse al mover una categoría a nivel 1',
            HttpStatus.BAD_REQUEST,
          );
        }
      }

      // 3. Validar reactivación (RF-173): madre activa y ningún nombre de la rama repetido
      const esReactivar = entrada.activo === true;
      if (esReactivar) {
        if (nuevoCodPadre !== null) {
          const madre = await txRepo.buscarMadre(
            nuevoCodPadre,
            propia.tipoMovimiento as TipoMovimiento,
          );
          if (!madre || !madre.activo) {
            throw new ErrorAplicacionException(
              'CATEGORIA_DESACTIVADA',
              'La categoría madre está desactivada',
              HttpStatus.CONFLICT,
            );
          }
        }

        // Comprobar que ningún nodo de la rama choque con una hermana activa
        for (const nodo of ramaActual) {
          const nombreNodo = nodo.codCategoria === propia.codCategoria ? nuevoNombre : nodo.dscCategoria;
          const codPadreNodo: number | null = nodo.codCategoria === propia.codCategoria ? nuevoCodPadre : (nodo.codPadre ?? null);
          await CategoriasReglas.validarNombreHermana(
            txRepo,
            codPadreNodo,
            propia.tipoMovimiento as TipoMovimiento,
            nombreNodo,
            nodo.codCategoria,
          );
        }
      } else if (entrada.dscCategoria !== undefined || esMover) {
        // Regla de hermanas solo para la raíz si no es reactivación completa
        await CategoriasReglas.validarNombreHermana(
          txRepo,
          nuevoCodPadre,
          propia.tipoMovimiento as TipoMovimiento,
          nuevoNombre,
          propia.codCategoria,
        );
      }

      // 4. Actualizar en base de datos de arriba a abajo
      const deltaNivel = nuevoNivelRaiz - propia.nivel;

      await txRepo.actualizarCategoria(propia.codCategoria, {
        dscCategoria: nuevoNombre,
        codPadre: nuevoCodPadre,
        nivel: nuevoNivelRaiz,
        codIcono: nuevoCodIcono,
        ...(esReactivar ? { activo: true } : {}),
      });

      if (deltaNivel !== 0 || esReactivar) {
        for (const descendiente of ramaActual.slice(1)) {
          await txRepo.actualizarCategoria(descendiente.codCategoria, {
            nivel: descendiente.nivel + deltaNivel,
            ...(esReactivar ? { activo: true } : {}),
          });
        }
      }

      return txRepo.obtenerRama(codCategoria);
    });
  }

  /**
   * Elimina una categoría propia y su rama, o la desactiva si tiene movimientos (RF-162, RF-165 a RF-170, RN-020).
   * Corre en una transacción interactiva con bloqueo por persona (D-26).
   */
  async eliminar(
    idUser: string,
    codCategoria: number,
    entrada?: CategoriaPropiaEliminacion,
  ): Promise<ResultadoEliminacionCategoria> {
    return this.categoriasRepository.ejecutarConBloqueo(idUser, async (txRepo) => {
      const propia = await txRepo.buscarPropia(codCategoria);
      if (!propia) {
        throw new ErrorAplicacionException(
          'NO_ENCONTRADO',
          MENSAJE_RECURSO_INEXISTENTE,
          HttpStatus.NOT_FOUND,
        );
      }

      // Obtener la rama completa (raíz, hijas y nietas)
      const rama = await txRepo.obtenerRama(codCategoria);
      const codigosRama = rama.map((c) => c.codCategoria);

      // Contar movimientos de la rama dentro de la transacción
      const totalMovimientos = await txRepo.contarMovimientosEnRama(codigosRama);
      // Contar recurrentes vivos (activos o pausados) de la rama (RF-166, RF-216)
      const totalRecurrentesVivos = await txRepo.contarRecurrentesVivosEnRama(codigosRama);

      const tieneUso = totalMovimientos > 0 || totalRecurrentesVivos > 0;

      // Si no tiene uso (sin movimientos y sin recurrentes activos o pausados):
      // se ignora recategorizarEn y se borra de nietas a raíz (RF-166)
      if (!tieneUso) {
        // Pasa los recurrentes terminados o eliminados a «Otros gastos» u «Otros ingresos» (RF-166, DP-107)
        await txRepo.recategorizarRecurrentesTerminadosYEliminados(codigosRama);

        // Ordenar de nietas a raíz (nivel DESC)
        const codigosBorrado = [...rama]
          .sort((a, b) => b.nivel - a.nivel)
          .map((c) => c.codCategoria);

        await txRepo.eliminarRama(codigosBorrado);

        return {
          resultado: 'borrada',
          movimientosRecategorizados: 0,
          recurrentesRecategorizados: 0,
          recurrentesPausados: 0,
        };
      }

      // Con uso:
      const destinoId = entrada?.recategorizarEn;

      if (destinoId !== undefined && destinoId !== null) {
        // Validar destino: no puede ser de la propia rama
        if (codigosRama.includes(destinoId)) {
          throw new ErrorAplicacionException(
            'CATEGORIA_NO_VALIDA',
            'La categoría destino no puede pertenecer a la propia rama',
            HttpStatus.BAD_REQUEST,
          );
        }

        const destino = await txRepo.buscarMadre(
          destinoId,
          propia.tipoMovimiento as TipoMovimiento,
        );
        if (!destino) {
          throw new ErrorAplicacionException(
            'CATEGORIA_NO_VALIDA',
            'La categoría destino no es válida',
            HttpStatus.BAD_REQUEST,
          );
        }

        if (!destino.activo) {
          throw new ErrorAplicacionException(
            'CATEGORIA_DESACTIVADA',
            'La categoría destino está desactivada',
            HttpStatus.CONFLICT,
          );
        }

        // Recategorizar todos los movimientos
        const recategorizadosMovs = await txRepo.recategorizarMovimientos(codigosRama, destino.codCategoria);

        // Recategorizar todos los recurrentes (activos, pausados, terminados y eliminados) (RF-167, RF-168)
        const recategorizadosRecs = await txRepo.recategorizarTodosLosRecurrentes(codigosRama, destino.codCategoria);

        // Borrar la rama de nietas a raíz
        const codigosBorrado = [...rama]
          .sort((a, b) => b.nivel - a.nivel)
          .map((c) => c.codCategoria);

        await txRepo.eliminarRama(codigosBorrado);

        return {
          resultado: 'borrada',
          movimientosRecategorizados: recategorizadosMovs,
          recurrentesRecategorizados: recategorizadosRecs,
          recurrentesPausados: 0,
        };
      }

      // Con uso y sin destino: desactivar la rama entera (RF-168) y pausar recurrentes vivos (RF-168, RF-213)
      await txRepo.desactivarRama(codigosRama);
      const pausadosRecs = await txRepo.pausarRecurrentesDeRama(codigosRama);

      return {
        resultado: 'desactivada',
        movimientosRecategorizados: 0,
        recurrentesRecategorizados: 0,
        recurrentesPausados: pausadosRecs,
      };
    });
  }
}
