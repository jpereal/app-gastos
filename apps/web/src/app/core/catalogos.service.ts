import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { firstValueFrom, forkJoin } from 'rxjs';

import type { Categoria, Moneda, Pais } from '@gastos/shared';

import { API_BASE_URL } from './auth/auth.service';

/**
 * Servicio centralizado de catálogos estáticos (países, monedas y árbol de categorías) (T058, RF-017, RF-072).
 * Carga los tres catálogos una única vez al arrancar y los mantiene en memoria mediante signals
 * para que navegar entre pantallas no genere peticiones adicionales.
 */
@Injectable({ providedIn: 'root' })
export class CatalogosService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  private readonly paisesInterno = signal<readonly Pais[]>([]);
  private readonly monedasInterno = signal<readonly Moneda[]>([]);
  private readonly categoriasInterno = signal<readonly Categoria[]>([]);
  private readonly cargadosInterno = signal<boolean>(false);

  private cargaEnVuelo: Promise<void> | null = null;

  readonly paises = this.paisesInterno.asReadonly();
  readonly monedas = this.monedasInterno.asReadonly();
  readonly categorias = this.categoriasInterno.asReadonly();
  readonly cargados = this.cargadosInterno.asReadonly();

  /**
   * Carga los tres catálogos desde la API si aún no están en memoria.
   * Si ya se han cargado o hay una carga en curso, reutiliza el estado existente sin lanzar nuevas peticiones.
   */
  cargarCatalogos(): Promise<void> {
    if (this.cargadosInterno()) {
      return Promise.resolve();
    }

    if (this.cargaEnVuelo) {
      return this.cargaEnVuelo;
    }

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
      })
      .catch(() => {
        // Permite reintentar más adelante si el arranque inicial ocurre sin red disponible
      })
      .finally(() => {
        this.cargaEnVuelo = null;
      });

    return this.cargaEnVuelo;
  }
}
