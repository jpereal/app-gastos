import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom, forkJoin } from 'rxjs';

import type { Categoria, Moneda, Pais } from '@gastos/shared';

import { API_BASE_URL } from './auth/auth.service';

export type EstadoCargaCatalogos = 'inactivo' | 'cargando' | 'cargado' | 'error';

/**
 * Servicio centralizado de catálogos estáticos (países, monedas y árbol de categorías) (T058, RF-017, RF-072).
 * Carga los tres catálogos una única vez al arrancar y los mantiene en memoria mediante signals
 * para que navegar entre pantallas no genere peticiones adicionales.
 * Expone estado observable y soporte de reintento ante fallos de red (Hallazgo 2 de revisión F2).
 */
@Injectable({ providedIn: 'root' })
export class CatalogosService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  private readonly paisesInterno = signal<readonly Pais[]>([]);
  private readonly monedasInterno = signal<readonly Moneda[]>([]);
  private readonly categoriasInterno = signal<readonly Categoria[]>([]);
  private readonly cargadosInterno = signal<boolean>(false);
  private readonly cargandoInterno = signal<boolean>(false);
  private readonly errorCargaInterno = signal<string | null>(null);

  private cargaEnVuelo: Promise<void> | null = null;

  readonly paises = this.paisesInterno.asReadonly();
  readonly monedas = this.monedasInterno.asReadonly();
  readonly categorias = this.categoriasInterno.asReadonly();

  readonly categoriasGastos = computed<readonly Categoria[]>(() => {
    return this.categoriasInterno().filter((c) => !c.tipoMovimiento || c.tipoMovimiento === 'gasto');
  });

  readonly categoriasIngresos = computed<readonly Categoria[]>(() => {
    return this.categoriasInterno().filter((c) => c.tipoMovimiento === 'ingreso');
  });
  readonly cargados = this.cargadosInterno.asReadonly();
  readonly errorCarga = this.errorCargaInterno.asReadonly();

  readonly estado = computed<EstadoCargaCatalogos>(() => {
    if (this.cargadosInterno()) {
      return 'cargado';
    }
    if (this.cargandoInterno()) {
      return 'cargando';
    }
    if (this.errorCargaInterno() !== null) {
      return 'error';
    }
    return 'inactivo';
  });

  /**
   * Carga los tres catálogos desde la API si aún no están en memoria.
   * Si ya se han cargado o hay una carga en curso, reutiliza el estado existente.
   * Si una carga anterior falló, permite reintentar efectivamente.
   */
  cargarCatalogos(): Promise<void> {
    if (this.cargadosInterno()) {
      return Promise.resolve();
    }

    if (this.cargaEnVuelo) {
      return this.cargaEnVuelo;
    }

    this.cargandoInterno.set(true);
    this.errorCargaInterno.set(null);

    this.cargaEnVuelo = firstValueFrom(
      forkJoin({
        paises: this.http.get<Pais[]>(`${this.baseUrl}/paises`),
        monedas: this.http.get<Moneda[]>(`${this.baseUrl}/monedas`),
        categorias: this.http.get<Categoria[]>(`${this.baseUrl}/categorias`),
      }),
    )
      .then(({ paises, monedas, categorias }) => {
        this.paisesInterno.set(paises);
        this.monedasInterno.set(monedas);
        this.categoriasInterno.set(categorias);
        this.cargadosInterno.set(true);
        this.errorCargaInterno.set(null);
      })
      .catch(() => {
        this.errorCargaInterno.set(
          'No se han podido cargar los catálogos necesarios. Comprueba tu conexión a internet.',
        );
      })
      .finally(() => {
        this.cargandoInterno.set(false);
        this.cargaEnVuelo = null;
      });

    return this.cargaEnVuelo;
  }

  /**
   * Obtiene las categorías de un nivel específico ordenadas según orden (RF-063, RF-072).
   */
  filtrarCategoriasPorPadre(
    nivel: number,
    codPadre: number | null,
    tipoMovimiento: 'gasto' | 'ingreso' = 'gasto',
  ): readonly Categoria[] {
    return this.categorias()
      .filter(
        (c) =>
          c.nivel === nivel &&
          c.codPadre === codPadre &&
          (!c.tipoMovimiento || c.tipoMovimiento === tipoMovimiento),
      )
      .sort((a, b) => a.orden - b.orden);
  }
}
