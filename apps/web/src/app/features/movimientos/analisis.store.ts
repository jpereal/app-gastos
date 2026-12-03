import {
  computed,
  effect,
  inject,
  Injectable,
  OnDestroy,
  signal,
  untracked,
} from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom, Subscription } from 'rxjs';

import type {
  BalancePorPeriodo,
  GrupoReparto,
  RepartoPorGrupo,
  TipoMovimiento,
} from '@gastos/shared';

import { API_BASE_URL, AuthService } from '../../core/auth/auth.service';
import { isoAFechaLocal, obtenerAnio, obtenerFechaHoy } from '../../shared/fechas';
import {
  calcularVentanaAnalisis,
  type Temporalidad,
} from '../../shared/ventanas-analisis';
import { MovimientosStore } from './movimientos.store';

/**
 * Almacén de estado para análisis de movimientos, minigráfico anual y ranking de grupos (T293, RF-033, RF-189, RF-192, RF-201 a RF-206).
 * Utiliza ventanas temporales calculadas en frontend según RN-026 y descarta respuestas viejas mediante contador de generación (EM-031).
 * Se recarga automáticamente ante cualquier modificación en MovimientosStore (RF-033).
 */
@Injectable({ providedIn: 'root' })
export class AnalisisStore implements OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);
  private readonly authService = inject(AuthService);
  private readonly movimientosStore = inject(MovimientosStore);

  // Estado del balance por periodo (RF-201)
  private readonly balanceInterno = signal<BalancePorPeriodo | null>(null);
  private readonly cargandoBalanceInterno = signal<boolean>(false);
  private readonly errorBalanceInterno = signal<string | null>(null);

  // Estado del reparto por grupo (RF-202, RF-203)
  private readonly repartoInterno = signal<RepartoPorGrupo | null>(null);
  private readonly cargandoRepartoInterno = signal<boolean>(false);
  private readonly errorRepartoInterno = signal<string | null>(null);

  // Estado del minigráfico anual (RF-206)
  private readonly minigraficoInterno = signal<BalancePorPeriodo | null>(null);
  private readonly cargandoMinigraficoInterno = signal<boolean>(false);
  private readonly errorMinigraficoInterno = signal<string | null>(null);

  // Estado del ranking de grupos con más gasto (RF-192, RN-025)
  private readonly rankingInterno = signal<RepartoPorGrupo | null>(null);
  private readonly cargandoRankingInterno = signal<boolean>(false);
  private readonly errorRankingInterno = signal<string | null>(null);

  // Selectores de análisis activos (RF-189, RF-202)
  private readonly temporalidadInterno = signal<Temporalidad>('mensual');
  private readonly tipoInterno = signal<TipoMovimiento>('gasto');

  // Contadores de generación para descarte de respuestas obsoletas (EM-031)
  private generacionBalance = 0;
  private generacionReparto = 0;
  private generacionMinigrafico = 0;
  private generacionRanking = 0;

  // Signals públicos de solo lectura (CONVENTIONS.md §7)
  readonly balance = this.balanceInterno.asReadonly();
  readonly cargandoBalance = this.cargandoBalanceInterno.asReadonly();
  readonly errorBalance = this.errorBalanceInterno.asReadonly();

  readonly reparto = this.repartoInterno.asReadonly();
  readonly cargandoReparto = this.cargandoRepartoInterno.asReadonly();
  readonly errorReparto = this.errorRepartoInterno.asReadonly();

  readonly minigrafico = this.minigraficoInterno.asReadonly();
  readonly cargandoMinigrafico = this.cargandoMinigraficoInterno.asReadonly();
  readonly errorMinigrafico = this.errorMinigraficoInterno.asReadonly();

  readonly ranking = this.rankingInterno.asReadonly();
  readonly cargandoRanking = this.cargandoRankingInterno.asReadonly();
  readonly errorRanking = this.errorRankingInterno.asReadonly();

  readonly temporalidad = this.temporalidadInterno.asReadonly();
  readonly tipo = this.tipoInterno.asReadonly();

  // Lista de grupos para el ranking (RF-192)
  readonly gruposRanking = computed<readonly GrupoReparto[]>(() => {
    return this.rankingInterno()?.grupos ?? [];
  });

  // Estado global de carga y error combinados
  readonly cargando = computed<boolean>(() => {
    return (
      this.cargandoBalanceInterno() ||
      this.cargandoRepartoInterno() ||
      this.cargandoMinigraficoInterno() ||
      this.cargandoRankingInterno()
    );
  });

  readonly error = computed<string | null>(() => {
    return (
      this.errorBalanceInterno() ??
      this.errorRepartoInterno() ??
      this.errorMinigraficoInterno() ??
      this.errorRankingInterno() ??
      null
    );
  });

  // Suscripción a modificaciones en MovimientosStore (RF-033)
  private readonly subscripcionModificaciones: Subscription;

  // Al cerrar sesión, restablecer estado (EM-032)
  private readonly reinicioAlCerrarSesion = effect(() => {
    if (this.authService.usuarioActual() === null) {
      untracked(() => this.reiniciar());
    }
  });

  constructor() {
    this.subscripcionModificaciones =
      this.movimientosStore.movimientosModificados?.subscribe(() => {
        void this.recargar();
      }) ?? Subscription.EMPTY;
  }

  ngOnDestroy(): void {
    this.subscripcionModificaciones?.unsubscribe();
  }

  /**
   * Cambia la temporalidad activa y recarga balance y reparto (RF-189).
   */
  async setTemporalidad(temporalidad: Temporalidad, diaDispositivo?: string): Promise<void> {
    this.temporalidadInterno.set(temporalidad);
    await Promise.all([
      this.cargarBalance(temporalidad, diaDispositivo),
      this.cargarReparto(temporalidad, this.tipoInterno(), diaDispositivo),
    ]);
  }

  /**
   * Cambia el tipo activo para el reparto por grupo y recarga el reparto (RF-202).
   */
  async setTipo(tipo: TipoMovimiento, diaDispositivo?: string): Promise<void> {
    this.tipoInterno.set(tipo);
    await this.cargarReparto(this.temporalidadInterno(), tipo, diaDispositivo);
  }

  /**
   * Carga el balance de movimientos para la temporalidad especificada (RF-201).
   */
  async cargarBalance(
    temporalidad: Temporalidad = this.temporalidadInterno(),
    diaDispositivo: string = obtenerFechaHoy(),
  ): Promise<void> {
    const generacion = ++this.generacionBalance;
    this.cargandoBalanceInterno.set(true);
    this.errorBalanceInterno.set(null);

    const ventana = calcularVentanaAnalisis(temporalidad, diaDispositivo);
    const params = new HttpParams()
      .set('desde', ventana.desde)
      .set('hasta', ventana.hasta)
      .set('agrupar', ventana.agrupar)
      .set('acumulado', 'false');

    try {
      const respuesta = await firstValueFrom(
        this.http.get<BalancePorPeriodo>(`${this.apiBaseUrl}/analisis/balance`, { params }),
      );

      if (generacion !== this.generacionBalance) return;
      this.balanceInterno.set(respuesta);
    } catch {
      if (generacion !== this.generacionBalance) return;
      this.errorBalanceInterno.set('No se ha podido cargar el balance de movimientos.');
    } finally {
      if (generacion === this.generacionBalance) {
        this.cargandoBalanceInterno.set(false);
      }
    }
  }

  /**
   * Carga el reparto por grupo para la temporalidad y tipo especificados (RF-202, RF-203).
   */
  async cargarReparto(
    temporalidad: Temporalidad = this.temporalidadInterno(),
    tipo: TipoMovimiento = this.tipoInterno(),
    diaDispositivo: string = obtenerFechaHoy(),
  ): Promise<void> {
    const generacion = ++this.generacionReparto;
    this.cargandoRepartoInterno.set(true);
    this.errorRepartoInterno.set(null);

    const ventana = calcularVentanaAnalisis(temporalidad, diaDispositivo);
    const params = new HttpParams()
      .set('tipo', tipo)
      .set('desde', ventana.desde)
      .set('hasta', ventana.hasta)
      .set('principales', '6');

    try {
      const respuesta = await firstValueFrom(
        this.http.get<RepartoPorGrupo>(`${this.apiBaseUrl}/analisis/grupos`, { params }),
      );

      if (generacion !== this.generacionReparto) return;
      this.repartoInterno.set(respuesta);
    } catch {
      if (generacion !== this.generacionReparto) return;
      this.errorRepartoInterno.set('No se ha podido cargar el análisis por grupo.');
    } finally {
      if (generacion === this.generacionReparto) {
        this.cargandoRepartoInterno.set(false);
      }
    }
  }

  private extraerAnioValido(diaDispositivo: string): string {
    if (!isoAFechaLocal(diaDispositivo)) {
      throw new Error(`Fecha de dispositivo no válida: ${diaDispositivo}`);
    }
    return obtenerAnio(diaDispositivo);
  }

  /**
   * Carga los datos acumulados del año para el minigráfico en escritorio (RF-206).
   */
  async cargarMinigrafico(diaDispositivo: string = obtenerFechaHoy()): Promise<void> {
    const generacion = ++this.generacionMinigrafico;
    this.cargandoMinigraficoInterno.set(true);
    this.errorMinigraficoInterno.set(null);

    const anio = this.extraerAnioValido(diaDispositivo);
    const desde = `${anio}-01-01`;
    const params = new HttpParams()
      .set('desde', desde)
      .set('hasta', diaDispositivo)
      .set('agrupar', 'mes')
      .set('acumulado', 'true');

    try {
      const respuesta = await firstValueFrom(
        this.http.get<BalancePorPeriodo>(`${this.apiBaseUrl}/analisis/balance`, { params }),
      );

      if (generacion !== this.generacionMinigrafico) return;
      this.minigraficoInterno.set(respuesta);
    } catch {
      if (generacion !== this.generacionMinigrafico) return;
      this.errorMinigraficoInterno.set('No se ha podido cargar el minigráfico del año.');
    } finally {
      if (generacion === this.generacionMinigrafico) {
        this.cargandoMinigraficoInterno.set(false);
      }
    }
  }

  /**
   * Carga los 5 grupos de mayor gasto del año en curso para el ranking (RF-192, RN-025).
   */
  async cargarRanking(diaDispositivo: string = obtenerFechaHoy()): Promise<void> {
    const generacion = ++this.generacionRanking;
    this.cargandoRankingInterno.set(true);
    this.errorRankingInterno.set(null);

    const anio = this.extraerAnioValido(diaDispositivo);
    const desde = `${anio}-01-01`;
    const params = new HttpParams()
      .set('tipo', 'gasto')
      .set('desde', desde)
      .set('hasta', diaDispositivo)
      .set('principales', '5');

    try {
      const respuesta = await firstValueFrom(
        this.http.get<RepartoPorGrupo>(`${this.apiBaseUrl}/analisis/grupos`, { params }),
      );

      if (generacion !== this.generacionRanking) return;
      this.rankingInterno.set(respuesta);
    } catch {
      if (generacion !== this.generacionRanking) return;
      this.errorRankingInterno.set('No se han podido cargar los grupos con más gasto.');
    } finally {
      if (generacion === this.generacionRanking) {
        this.cargandoRankingInterno.set(false);
      }
    }
  }

  /**
   * Recarga todos los datos de análisis con los filtros y temporalidad vigentes (RF-033).
   */
  async recargar(diaDispositivo?: string): Promise<void> {
    await Promise.all([
      this.cargarBalance(this.temporalidadInterno(), diaDispositivo),
      this.cargarReparto(this.temporalidadInterno(), this.tipoInterno(), diaDispositivo),
      this.cargarMinigrafico(diaDispositivo),
      this.cargarRanking(diaDispositivo),
    ]);
  }

  /**
   * Carga inicial completa de todos los análisis.
   */
  cargarTodo(diaDispositivo?: string): Promise<void> {
    return this.recargar(diaDispositivo);
  }

  /**
   * Restablece el estado completo del store e invalida peticiones en curso (EM-032).
   */
  reiniciar(): void {
    ++this.generacionBalance;
    ++this.generacionReparto;
    ++this.generacionMinigrafico;
    ++this.generacionRanking;

    this.balanceInterno.set(null);
    this.cargandoBalanceInterno.set(false);
    this.errorBalanceInterno.set(null);

    this.repartoInterno.set(null);
    this.cargandoRepartoInterno.set(false);
    this.errorRepartoInterno.set(null);

    this.minigraficoInterno.set(null);
    this.cargandoMinigraficoInterno.set(false);
    this.errorMinigraficoInterno.set(null);

    this.rankingInterno.set(null);
    this.cargandoRankingInterno.set(false);
    this.errorRankingInterno.set(null);

    this.temporalidadInterno.set('mensual');
    this.tipoInterno.set('gasto');
  }
}
