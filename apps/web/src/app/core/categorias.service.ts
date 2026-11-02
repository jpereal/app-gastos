import { HttpClient } from '@angular/common/http';
import {
  computed,
  effect,
  inject,
  Injectable,
  signal,
  untracked,
} from '@angular/core';
import { firstValueFrom } from 'rxjs';

import type {
  Categoria,
  CategoriaPropia,
  CategoriaPropiaActualizacion,
  CategoriaPropiaEliminacion,
  CategoriaPropiaEntrada,
  ResultadoEliminacionCategoria,
  TipoMovimiento,
} from '@gastos/shared';

import { API_BASE_URL, AuthService } from './auth/auth.service';
import { CatalogosService } from './catalogos.service';

/**
 * Representación unificada de una categoría en la interfaz (sistema o propia).
 * Cumple Categoria (Principio V) y añade metadatos de estado y propiedad.
 */
export interface CategoriaElemento extends Categoria {
  activo: boolean;
  esPropia: boolean;
  tieneMovimientosEnRama: boolean;
}

/**
 * Servicio centralizado de categorías del frontend (T164, RF-170, RF-172, RF-175).
 * - Une las categorías del sistema (públicas) y las categorías propias de la persona.
 * - Expone signals derivados por tipo:
 *   - Solo activas para alta y edición (RF-071, RF-170, RF-175).
 *   - Activas más desactivadas con movimientos para filtros (RF-172, RF-175).
 * - Recarga las propias tras cada operación de «Mis categorías» (RF-150..RF-173).
 * - Se vacía automáticamente al cerrar sesión (Principio I).
 */
@Injectable({ providedIn: 'root' })
export class CategoriasService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);
  private readonly authService = inject(AuthService);
  private readonly catalogosService = inject(CatalogosService, { optional: true });

  private readonly sistemaDirecto = signal<readonly Categoria[]>([]);
  private readonly propiasInterno = signal<readonly CategoriaPropia[]>([]);
  private readonly cargandoPropiasInterno = signal<boolean>(false);
  private readonly errorPropiasInterno = signal<string | null>(null);
  private cargadasPropiasInterno = false;
  private cargaPropiasEnVuelo: Promise<readonly CategoriaPropia[]> | null = null;
  private generacionPropias = 0;

  /**
   * Al cerrarse la sesión, no debe quedar ninguna categoría propia de la persona anterior (Principio I).
   */
  private readonly reinicioAlCerrarSesion = effect(() => {
    if (this.authService.usuarioActual() === null) {
      untracked(() => this.limpiar());
    }
  });

  /** Categorías del sistema (desde CatalogosService si está disponible, o directas). */
  readonly categoriasSistema = computed<readonly Categoria[]>(() => {
    const deCatalogos = this.catalogosService?.categorias() ?? [];
    if (deCatalogos.length > 0) {
      return deCatalogos;
    }
    return this.sistemaDirecto();
  });

  /** Categorías propias de la persona (activas y desactivadas). */
  readonly categoriasPropias = this.propiasInterno.asReadonly();
  readonly cargandoPropias = this.cargandoPropiasInterno.asReadonly();
  readonly errorPropias = this.errorPropiasInterno.asReadonly();

  /** Categorías propias filtradas por tipo. */
  readonly categoriasPropiasGastos = computed<readonly CategoriaPropia[]>(() =>
    this.propiasInterno().filter((c) => c.tipoMovimiento === 'gasto'),
  );

  readonly categoriasPropiasIngresos = computed<readonly CategoriaPropia[]>(() =>
    this.propiasInterno().filter((c) => c.tipoMovimiento === 'ingreso'),
  );

  /**
   * Lista unificada completa de todas las categorías (sistema + propias).
   * Las del sistema son siempre activas y disponibles.
   */
  readonly todas = computed<readonly CategoriaElemento[]>(() => {
    const sistema: CategoriaElemento[] = this.categoriasSistema().map((c) => ({
      ...c,
      activo: true,
      esPropia: false,
      tieneMovimientosEnRama: true,
    }));

    const propias: CategoriaElemento[] = this.propiasInterno().map((p) => ({
      ...p,
      esPropia: true,
    }));

    return [...sistema, ...propias];
  });

  /**
   * Categorías activas (para alta y edición, RF-071, RF-170, RF-175).
   * Excluye las categorías propias desactivadas.
   */
  readonly categoriasActivas = computed<readonly CategoriaElemento[]>(() =>
    this.todas().filter((c) => c.activo),
  );

  readonly categoriasAltaEdicionGastos = computed<readonly CategoriaElemento[]>(() =>
    this.categoriasActivas().filter((c) => c.tipoMovimiento === 'gasto'),
  );

  readonly categoriasAltaEdicionIngresos = computed<readonly CategoriaElemento[]>(() =>
    this.categoriasActivas().filter((c) => c.tipoMovimiento === 'ingreso'),
  );

  /** Alias para conveniencia */
  readonly categoriasActivasGastos = this.categoriasAltaEdicionGastos;
  readonly categoriasActivasIngresos = this.categoriasAltaEdicionIngresos;

  /**
   * Categorías para filtros (RF-172, RF-175).
   * Incluye todas las activas más aquellas desactivadas que tengan movimientos en su rama.
   */
  readonly categoriasFiltros = computed<readonly CategoriaElemento[]>(() =>
    this.todas().filter((c) => c.activo || c.tieneMovimientosEnRama),
  );

  readonly categoriasFiltrosGastos = computed<readonly CategoriaElemento[]>(() =>
    this.categoriasFiltros().filter((c) => c.tipoMovimiento === 'gasto'),
  );

  readonly categoriasFiltrosIngresos = computed<readonly CategoriaElemento[]>(() =>
    this.categoriasFiltros().filter((c) => c.tipoMovimiento === 'ingreso'),
  );

  /**
   * Carga las categorías del sistema si no están ya en memoria.
   */
  async cargarSistema(): Promise<void> {
    if (typeof this.catalogosService?.cargarCatalogos === 'function') {
      await this.catalogosService.cargarCatalogos();
    } else if (this.catalogosService?.categorias && this.catalogosService.categorias().length > 0) {
      return;
    } else {
      const cats = await firstValueFrom(
        this.http.get<Categoria[]>(`${this.baseUrl}/categorias`),
      );
      this.sistemaDirecto.set(cats);
    }
  }

  /**
   * Carga las categorías propias desde GET /categorias/propias (H-01, revisión F12).
   * Reutiliza la promesa en vuelo y el resultado en memoria salvo que se indique forzar = true.
   */
  async cargarPropias(forzar = false): Promise<readonly CategoriaPropia[]> {
    const autenticado =
      typeof this.authService?.estaAutenticado === 'function'
        ? this.authService.estaAutenticado()
        : Boolean(this.authService?.usuarioActual?.());

    if (!autenticado) {
      this.propiasInterno.set([]);
      this.cargadasPropiasInterno = false;
      return [];
    }

    if (!forzar && this.cargadasPropiasInterno) {
      return this.propiasInterno();
    }

    if (!forzar && this.cargaPropiasEnVuelo) {
      return this.cargaPropiasEnVuelo;
    }

    this.cargandoPropiasInterno.set(true);
    this.errorPropiasInterno.set(null);
    const generacion = this.generacionPropias;

    const promesa = firstValueFrom(
      this.http.get<CategoriaPropia[]>(`${this.baseUrl}/categorias/propias`),
    )
      .then((propias) => {
        if (generacion !== this.generacionPropias) {
          return [] as readonly CategoriaPropia[];
        }
        this.propiasInterno.set(propias);
        this.cargadasPropiasInterno = true;
        return propias as readonly CategoriaPropia[];
      })
      .catch(() => {
        if (generacion !== this.generacionPropias) {
          return [] as readonly CategoriaPropia[];
        }
        this.errorPropiasInterno.set('No se han podido cargar las categorías propias.');
        return [] as readonly CategoriaPropia[];
      })
      .finally(() => {
        if (generacion !== this.generacionPropias) {
          return;
        }
        this.cargandoPropiasInterno.set(false);
        this.cargaPropiasEnVuelo = null;
      });

    this.cargaPropiasEnVuelo = promesa;
    return promesa;
  }

  /**
   * Recarga las categorías propias (fuerza llamada HTTP al servidor).
   */
  async recargar(): Promise<void> {
    await this.cargarPropias(true);
  }

  /**
   * Vacía las categorías propias en memoria (usado al cerrar sesión).
   */
  limpiar(): void {
    ++this.generacionPropias;
    this.propiasInterno.set([]);
    this.cargadasPropiasInterno = false;
    this.cargaPropiasEnVuelo = null;
    this.errorPropiasInterno.set(null);
  }

  /**
   * Resuelve y ordena las categorías hijas de un nivel dado enteramente en memoria.
   */
  filtrarPorPadre(
    lista: readonly CategoriaElemento[] | readonly Categoria[],
    nivel: number,
    codPadre: number | null,
    tipoMovimiento?: TipoMovimiento,
  ): readonly CategoriaElemento[] {
    return (lista as readonly CategoriaElemento[])
      .filter(
        (c) =>
          c.nivel === nivel &&
          c.codPadre === codPadre &&
          (!tipoMovimiento || c.tipoMovimiento === tipoMovimiento),
      )
      .slice()
      .sort((a, b) => {
        if (a.orden !== b.orden) {
          return a.orden - b.orden;
        }
        return a.dscCategoria.localeCompare(b.dscCategoria, 'es', { sensitivity: 'base' });
      });
  }

  /**
   * Obtiene la ruta jerárquica de una categoría (ej: "Hogar › Vivienda").
   */
  obtenerRutaCategoria(codCategoria: number | null): string {
    if (!codCategoria) return '';
    const partes: string[] = [];
    let actual: CategoriaElemento | Categoria | undefined = this.todas().find(
      (c) => c.codCategoria === codCategoria,
    );

    while (actual) {
      partes.unshift(actual.dscCategoria);
      if (actual.codPadre) {
        actual = this.todas().find((c) => c.codCategoria === actual!.codPadre);
      } else {
        actual = undefined;
      }
    }

    return partes.join(' › ');
  }

  // ────────────────────────────────────────────────────────────
  // Operaciones de «Mis categorías» (recargan automáticamente)
  // ────────────────────────────────────────────────────────────

  async crear(datos: CategoriaPropiaEntrada): Promise<CategoriaPropia[]> {
    const res = await firstValueFrom(
      this.http.post<CategoriaPropia[]>(`${this.baseUrl}/categorias/propias`, datos),
    );
    await this.cargarPropias(true);
    return res;
  }

  async renombrar(codCategoria: number, dscCategoria: string): Promise<CategoriaPropia[]> {
    const res = await firstValueFrom(
      this.http.patch<CategoriaPropia[]>(
        `${this.baseUrl}/categorias/propias/${codCategoria}`,
        { dscCategoria },
      ),
    );
    await this.cargarPropias(true);
    return res;
  }

  async mover(
    codCategoria: number,
    codPadre: number | null,
    codIcono?: number | null,
  ): Promise<CategoriaPropia[]> {
    const cuerpo: CategoriaPropiaActualizacion = { codPadre };
    if (codIcono !== undefined) {
      cuerpo.codIcono = codIcono;
    }
    const res = await firstValueFrom(
      this.http.patch<CategoriaPropia[]>(
        `${this.baseUrl}/categorias/propias/${codCategoria}`,
        cuerpo,
      ),
    );
    await this.cargarPropias(true);
    return res;
  }

  async reactivar(
    codCategoria: number,
    dscCategoria?: string,
  ): Promise<CategoriaPropia[]> {
    const cuerpo: CategoriaPropiaActualizacion = { activo: true };
    if (dscCategoria !== undefined) {
      cuerpo.dscCategoria = dscCategoria;
    }
    const res = await firstValueFrom(
      this.http.patch<CategoriaPropia[]>(
        `${this.baseUrl}/categorias/propias/${codCategoria}`,
        cuerpo,
      ),
    );
    await this.cargarPropias(true);
    return res;
  }

  async eliminar(
    codCategoria: number,
    recategorizarEn?: number | null,
  ): Promise<ResultadoEliminacionCategoria> {
    const opciones =
      recategorizarEn !== undefined
        ? { body: { recategorizarEn } as CategoriaPropiaEliminacion }
        : {};
    const res = await firstValueFrom(
      this.http.delete<ResultadoEliminacionCategoria>(
        `${this.baseUrl}/categorias/propias/${codCategoria}`,
        opciones,
      ),
    );
    await this.cargarPropias(true);
    return res;
  }
}
