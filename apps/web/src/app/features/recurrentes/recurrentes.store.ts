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
  Recurrente,
  RecurrenteActualizacion,
  RecurrenteEntrada,
} from '@gastos/shared';

import { API_BASE_URL, AuthService } from '../../core/auth/auth.service';
import { mensajeDeError } from '../../shared/errores';

/**
 * Almacén de estado con señales para «Mis recurrentes» (T298, RF-210 a RF-217).
 * - Carga los recurrentes activos y en pausa desde `GET /recurrentes`.
 * - Mantiene secciones separadas para gastos e ingresos.
 * - Se vacía automáticamente al cerrar sesión (Principio I).
 */
@Injectable({ providedIn: 'root' })
export class RecurrentesStore {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);
  private readonly authService = inject(AuthService);

  private readonly recurrentesInterno = signal<readonly Recurrente[]>([]);
  private readonly cargandoInterno = signal<boolean>(false);
  private readonly errorInterno = signal<string | null>(null);
  private readonly cargadoInterno = signal<boolean>(false);
  private generacion = 0;

  readonly recurrentes = this.recurrentesInterno.asReadonly();
  readonly cargando = this.cargandoInterno.asReadonly();
  readonly error = this.errorInterno.asReadonly();
  readonly cargado = this.cargadoInterno.asReadonly();

  readonly recurrentesGastos = computed<readonly Recurrente[]>(() =>
    this.recurrentesInterno().filter((r) => r.tipoMovimiento === 'gasto'),
  );

  readonly recurrentesIngresos = computed<readonly Recurrente[]>(() =>
    this.recurrentesInterno().filter((r) => r.tipoMovimiento === 'ingreso'),
  );

  /**
   * Al cerrarse la sesión, vacía los recurrentes en memoria (Principio I).
   */
  private readonly reinicioAlCerrarSesion = effect(() => {
    const usuario = this.authService.usuarioActual();
    if (!usuario) {
      untracked(() => {
        this.generacion++;
        this.recurrentesInterno.set([]);
        this.cargandoInterno.set(false);
        this.errorInterno.set(null);
        this.cargadoInterno.set(false);
      });
    }
  });

  /**
   * Carga la lista de recurrentes activos y en pausa desde la API.
   */
  async cargar(): Promise<readonly Recurrente[]> {
    const gen = ++this.generacion;
    this.cargandoInterno.set(true);
    this.errorInterno.set(null);

    try {
      const lista = await firstValueFrom(
        this.http.get<readonly Recurrente[]>(`${this.baseUrl}/recurrentes`),
      );
      if (gen !== this.generacion) {
        return this.recurrentesInterno();
      }
      this.recurrentesInterno.set(lista ?? []);
      this.cargadoInterno.set(true);
      return this.recurrentesInterno();
    } catch (err) {
      if (gen === this.generacion) {
        this.errorInterno.set(
          mensajeDeError(err, 'No se han podido cargar los recurrentes.'),
        );
      }
      throw err;
    } finally {
      if (gen === this.generacion) {
        this.cargandoInterno.set(false);
      }
    }
  }

  /**
   * Busca un recurrente por su código público en el almacén, cargando primero si aún no se ha cargado.
   */
  async buscarPorCodPublico(codPublico: string): Promise<Recurrente | undefined> {
    if (!this.cargadoInterno()) {
      await this.cargar();
    }
    return this.recurrentesInterno().find((r) => r.codPublico === codPublico);
  }

  private async recargarTrasEscritura(actualizarLocal: () => void): Promise<void> {
    try {
      await this.cargar();
    } catch {
      this.errorInterno.set(null);
      actualizarLocal();
    }
  }

  /**
   * Crea un nuevo recurrente desde «Mis recurrentes» y recarga la lista para respetar el orden del servidor.
   */
  async crear(entrada: RecurrenteEntrada): Promise<Recurrente> {
    const creado = await firstValueFrom(
      this.http.post<Recurrente>(`${this.baseUrl}/recurrentes`, entrada),
    );
    await this.recargarTrasEscritura(() => {
      this.recurrentesInterno.update((lista) => [...lista, creado]);
    });
    return creado;
  }

  /**
   * Modifica, pausa o reanuda un recurrente existente y recarga la lista.
   */
  async actualizar(
    codPublico: string,
    datos: RecurrenteActualizacion,
  ): Promise<Recurrente> {
    const actualizado = await firstValueFrom(
      this.http.patch<Recurrente>(
        `${this.baseUrl}/recurrentes/${encodeURIComponent(codPublico)}`,
        datos,
      ),
    );
    await this.recargarTrasEscritura(() => {
      this.recurrentesInterno.update((lista) =>
        lista.map((r) => (r.codPublico === codPublico ? actualizado : r)),
      );
    });
    return actualizado;
  }

  /**
   * Elimina un recurrente sin tocar los movimientos ya generados.
   */
  async eliminar(codPublico: string): Promise<void> {
    await firstValueFrom(
      this.http.delete<void>(
        `${this.baseUrl}/recurrentes/${encodeURIComponent(codPublico)}`,
      ),
    );
    this.recurrentesInterno.update((lista) =>
      lista.filter((r) => r.codPublico !== codPublico),
    );
  }
}
