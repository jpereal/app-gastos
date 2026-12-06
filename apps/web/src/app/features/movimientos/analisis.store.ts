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
  FechaMasAntigua,
  GrupoReparto,
  RepartoPorGrupo,
  TipoMovimiento,
} from '@gastos/shared';

import { API_BASE_URL, AuthService } from '../../core/auth/auth.service';
import { isoAFechaLocal, obtenerAnio, obtenerFechaHoy } from '../../shared/fechas';
import {
  calcularVentanaParaPeriodo,
  type EstadoTablonParametros,
  obtenerPeriodoPorDefecto,
  type RangoPeriodo,
  type Temporalidad,
} from '../../shared/ventanas-analisis';
import { MovimientosStore } from './movimientos.store';

/**
 * Almacén de estado para análisis de movimientos y ranking de grupos (T293, T321, RF-033, RF-189, RF-192, RF-201 a RF-205, RF-219, RF-222).
 * Utiliza ventanas temporales calculadas en frontend según RN-026 y RN-031, y descarta respuestas viejas mediante contador de generación (EM-031).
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

  // Estado del ranking de grupos con más gasto (RF-192, RN-025)
  private readonly rankingInterno = signal<RepartoPorGrupo | null>(null);
  private readonly cargandoRankingInterno = signal<boolean>(false);
  private readonly errorRankingInterno = signal<string | null>(null);

  // Fecha más antigua de los movimientos de la persona (RF-226, RN-031)
  private readonly fechaMasAntiguaInterna = signal<string | null>(null);

  // Selectores de análisis activos (RF-189, RF-202, RF-219)
  private readonly graficoActivoInterno = signal<'balance' | 'grupos'>('balance');
  private readonly temporalidadInterno = signal<Temporalidad>('mensual');
  private readonly periodoInterno = signal<RangoPeriodo>(
    obtenerPeriodoPorDefecto('mensual'),
  );
  private readonly tipoInterno = signal<TipoMovimiento>('gasto');

  // Contadores de generación para descarte de respuestas obsoletas (EM-031)
  private generacionBalance = 0;
  private generacionReparto = 0;
  private generacionRanking = 0;
  private generacionFechaMasAntigua = 0;

  // Signals públicos de solo lectura (CONVENTIONS.md §7)
  readonly balance = this.balanceInterno.asReadonly();
  readonly cargandoBalance = this.cargandoBalanceInterno.asReadonly();
  readonly errorBalance = this.errorBalanceInterno.asReadonly();

  readonly reparto = this.repartoInterno.asReadonly();
  readonly cargandoReparto = this.cargandoRepartoInterno.asReadonly();
  readonly errorReparto = this.errorRepartoInterno.asReadonly();

  readonly ranking = this.rankingInterno.asReadonly();
  readonly cargandoRanking = this.cargandoRankingInterno.asReadonly();
  readonly errorRanking = this.errorRankingInterno.asReadonly();

  readonly fechaMasAntigua = this.fechaMasAntiguaInterna.asReadonly();
  readonly graficoActivo = this.graficoActivoInterno.asReadonly();
  readonly temporalidad = this.temporalidadInterno.asReadonly();
  readonly periodo = this.periodoInterno.asReadonly();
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
      this.cargandoRankingInterno()
    );
  });

  readonly error = computed<string | null>(() => {
    return (
      this.errorBalanceInterno() ??
      this.errorRepartoInterno() ??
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
   * Cambia la temporalidad activa al periodo por defecto de esa temporalidad y recarga balance y reparto (RF-189, RF-222).
   */
  async setTemporalidad(
    temporalidad: Temporalidad,
    diaDispositivo: string = obtenerFechaHoy(),
  ): Promise<void> {
    const periodo = obtenerPeriodoPorDefecto(temporalidad, diaDispositivo);
    this.temporalidadInterno.set(temporalidad);
    this.periodoInterno.set(periodo);
    await Promise.all([
      this.cargarBalance(temporalidad, periodo, diaDispositivo),
      this.cargarReparto(temporalidad, this.tipoInterno(), periodo, diaDispositivo),
    ]);
  }

  /**
   * Aplica una temporalidad y un periodo elegido y recarga balance y reparto (RF-219).
   */
  async setPeriodo(
    temporalidad: Temporalidad,
    desde: string,
    hasta: string,
    diaDispositivo: string = obtenerFechaHoy(),
  ): Promise<void> {
    const periodo: RangoPeriodo = { desde, hasta };
    this.temporalidadInterno.set(temporalidad);
    this.periodoInterno.set(periodo);
    await Promise.all([
      this.cargarBalance(temporalidad, periodo, diaDispositivo),
      this.cargarReparto(temporalidad, this.tipoInterno(), periodo, diaDispositivo),
    ]);
  }

  /**
   * Cambia el gráfico activo de análisis (RF-189).
   */
  setGraficoActivo(grafico: 'balance' | 'grupos'): void {
    this.graficoActivoInterno.set(grafico);
  }

  /**
   * Acepta un estado completo desde la dirección del tablón de detalle (RF-225, D-52).
   */
  async aplicarEstadoTablon(
    estado: EstadoTablonParametros,
    diaDispositivo: string = obtenerFechaHoy(),
  ): Promise<void> {
    const periodo: RangoPeriodo = { desde: estado.desde, hasta: estado.hasta };
    this.graficoActivoInterno.set('grupos');
    this.tipoInterno.set(estado.tipo);
    this.temporalidadInterno.set(estado.temporalidad);
    this.periodoInterno.set(periodo);
    await Promise.all([
      this.cargarBalance(estado.temporalidad, periodo, diaDispositivo),
      this.cargarReparto(estado.temporalidad, estado.tipo, periodo, diaDispositivo),
    ]);
  }

  /**
   * Cambia el tipo activo para el reparto por grupo y recarga el reparto (RF-202).
   */
  async setTipo(
    tipo: TipoMovimiento,
    diaDispositivo: string = obtenerFechaHoy(),
  ): Promise<void> {
    this.tipoInterno.set(tipo);
    await this.cargarReparto(
      this.temporalidadInterno(),
      tipo,
      this.periodoInterno(),
      diaDispositivo,
    );
  }

  /**
   * Carga la fecha del movimiento más antiguo de la persona (RF-226, RN-031).
   */
  async cargarFechaMasAntigua(): Promise<void> {
    const generacion = ++this.generacionFechaMasAntigua;

    try {
      const respuesta = await firstValueFrom(
        this.http.get<FechaMasAntigua>(
          `${this.apiBaseUrl}/movimientos/fecha-mas-antigua`,
        ),
      );
      if (generacion !== this.generacionFechaMasAntigua) return;
      this.fechaMasAntiguaInterna.set(respuesta.fecha);
    } catch {
      if (generacion !== this.generacionFechaMasAntigua) return;
    }
  }

  /**
   * Carga el balance de movimientos para la temporalidad y periodo especificados (RF-201, RF-219).
   */
  async cargarBalance(
    temporalidad: Temporalidad = this.temporalidadInterno(),
    periodo?: RangoPeriodo,
    diaDispositivo: string = obtenerFechaHoy(),
  ): Promise<void> {
    const generacion = ++this.generacionBalance;
    this.cargandoBalanceInterno.set(true);
    this.errorBalanceInterno.set(null);

    const rango =
      periodo ?? obtenerPeriodoPorDefecto(temporalidad, diaDispositivo);
    const ventana = calcularVentanaParaPeriodo(
      temporalidad,
      rango.desde,
      rango.hasta,
      diaDispositivo,
    );
    const params = new HttpParams()
      .set('desde', ventana.desde)
      .set('hasta', ventana.hasta)
      .set('agrupar', ventana.agrupar);

    try {
      const respuesta = await firstValueFrom(
        this.http.get<BalancePorPeriodo>(`${this.apiBaseUrl}/analisis/balance`, {
          params,
        }),
      );

      if (generacion !== this.generacionBalance) return;
      this.balanceInterno.set(respuesta);
    } catch {
      if (generacion !== this.generacionBalance) return;
      this.errorBalanceInterno.set(
        'No se ha podido cargar el balance de movimientos.',
      );
    } finally {
      if (generacion === this.generacionBalance) {
        this.cargandoBalanceInterno.set(false);
      }
    }
  }

  /**
   * Carga el reparto por grupo para la temporalidad, tipo y periodo especificados (RF-202, RF-203, RF-219).
   */
  async cargarReparto(
    temporalidad: Temporalidad = this.temporalidadInterno(),
    tipo: TipoMovimiento = this.tipoInterno(),
    periodo?: RangoPeriodo,
    diaDispositivo: string = obtenerFechaHoy(),
  ): Promise<void> {
    const generacion = ++this.generacionReparto;
    this.cargandoRepartoInterno.set(true);
    this.errorRepartoInterno.set(null);

    const rango =
      periodo ?? obtenerPeriodoPorDefecto(temporalidad, diaDispositivo);
    const ventana = calcularVentanaParaPeriodo(
      temporalidad,
      rango.desde,
      rango.hasta,
      diaDispositivo,
    );
    const params = new HttpParams()
      .set('tipo', tipo)
      .set('desde', ventana.desde)
      .set('hasta', ventana.hasta)
      .set('principales', '6');

    try {
      const respuesta = await firstValueFrom(
        this.http.get<RepartoPorGrupo>(`${this.apiBaseUrl}/analisis/grupos`, {
          params,
        }),
      );

      if (generacion !== this.generacionReparto) return;
      this.repartoInterno.set(respuesta);
    } catch {
      if (generacion !== this.generacionReparto) return;
      this.errorRepartoInterno.set(
        'No se ha podido cargar el análisis por grupo.',
      );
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
        this.http.get<RepartoPorGrupo>(`${this.apiBaseUrl}/analisis/grupos`, {
          params,
        }),
      );

      if (generacion !== this.generacionRanking) return;
      this.rankingInterno.set(respuesta);
    } catch {
      if (generacion !== this.generacionRanking) return;
      this.errorRankingInterno.set(
        'No se han podido cargar los grupos con más gasto.',
      );
    } finally {
      if (generacion === this.generacionRanking) {
        this.cargandoRankingInterno.set(false);
      }
    }
  }

  /**
   * Recarga todos los datos de análisis con el periodo vigente y actualiza la fecha más antigua (RF-033).
   */
  async recargar(diaDispositivo?: string): Promise<void> {
    await Promise.all([
      this.cargarBalance(
        this.temporalidadInterno(),
        this.periodoInterno(),
        diaDispositivo,
      ),
      this.cargarReparto(
        this.temporalidadInterno(),
        this.tipoInterno(),
        this.periodoInterno(),
        diaDispositivo,
      ),
      this.cargarRanking(diaDispositivo),
      this.cargarFechaMasAntigua(),
    ]);
  }

  /**
   * Carga inicial al entrar en la pantalla principal.
   * Si no hay tablón abierto, vuelve a mensual, su periodo por defecto y gastos (RF-189, RF-222).
   */
  cargarTodo(
    diaDispositivo: string = obtenerFechaHoy(),
    conTablon = false,
  ): Promise<void> {
    if (!conTablon) {
      this.graficoActivoInterno.set('balance');
      this.temporalidadInterno.set('mensual');
      this.periodoInterno.set(obtenerPeriodoPorDefecto('mensual', diaDispositivo));
      this.tipoInterno.set('gasto');
    }
    return this.recargar(diaDispositivo);
  }

  /**
   * Restablece el estado completo del store e invalida peticiones en curso (EM-032).
   */
  reiniciar(): void {
    ++this.generacionBalance;
    ++this.generacionReparto;
    ++this.generacionRanking;
    ++this.generacionFechaMasAntigua;

    this.balanceInterno.set(null);
    this.cargandoBalanceInterno.set(false);
    this.errorBalanceInterno.set(null);

    this.repartoInterno.set(null);
    this.cargandoRepartoInterno.set(false);
    this.errorRepartoInterno.set(null);

    this.rankingInterno.set(null);
    this.cargandoRankingInterno.set(false);
    this.errorRankingInterno.set(null);

    this.fechaMasAntiguaInterna.set(null);
    this.graficoActivoInterno.set('balance');
    this.temporalidadInterno.set('mensual');
    this.periodoInterno.set(obtenerPeriodoPorDefecto('mensual'));
    this.tipoInterno.set('gasto');
  }
}
