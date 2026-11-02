import {
  computed,
  effect,
  inject,
  Injectable,
  signal,
  untracked,
} from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import type {
  ListaMovimientos,
  Movimiento,
  MovimientoActualizacion,
  MovimientoEntrada,
  Resumen,
  TipoMovimiento,
} from '@gastos/shared';

import { API_BASE_URL, AuthService } from '../../core/auth/auth.service';

export interface MovimientosFiltrosEntrada {
  tipo?: TipoMovimiento | null;
  busqueda?: string | null;
  categoria_n1?: number | null;
  categoria_n2?: number | null;
  categoria_n3?: number | null;
  desde?: string | null;
  hasta?: string | null;
}

/**
 * Totales acumulados de ingresos, gastos y balance devueltos por la base de datos (RF-030, RF-036, D-24).
 */
export interface ResumenTotales {
  readonly ingresos: string;
  readonly gastos: string;
  readonly balance: string;
}

export const RESUMEN_TOTALES_VACIO: ResumenTotales = {
  ingresos: '0.00',
  gastos: '0.00',
  balance: '0.00',
};

/**
 * Convierte una cadena de importe a céntimos en BigInt exacto sin usar coma flotante (Principio III).
 * Todo importe es estrictamente positivo según RN-009 y DESIGN.md §1 (H-12).
 */
export function aCentimosBigInt(importe: string): bigint {
  const limpio = importe.trim();
  if (!limpio) return 0n;
  if (limpio.startsWith('-')) {
    throw new Error('No se admiten importes negativos (RN-009, DESIGN.md §1)');
  }
  const partes = limpio.split(/[.,]/);
  const enteraStr = partes[0] || '0';
  let decimalStr = partes[1] || '00';
  if (decimalStr.length === 0) decimalStr = '00';
  else if (decimalStr.length === 1) decimalStr = `${decimalStr}0`;
  else if (decimalStr.length > 2) decimalStr = decimalStr.slice(0, 2);

  return BigInt(enteraStr) * 100n + BigInt(decimalStr);
}

/**
 * Convierte céntimos en BigInt a cadena decimal exacta con dos decimales (Principio III, RN-009).
 */
export function centimosACadena(centimos: bigint): string {
  if (centimos < 0n) {
    throw new Error('No se admiten importes negativos (RN-009, DESIGN.md §1)');
  }
  const entera = centimos / 100n;
  const decimal = centimos % 100n;
  const decimalStr = decimal < 10n ? `0${decimal}` : `${decimal}`;
  return `${entera}.${decimalStr}`;
}

/**
 * Suma dos cadenas de importe monetario con precisión decimal exacta (Principio III).
 */
export function sumarCadenasImporte(a: string, b: string): string {
  return centimosACadena(aCentimosBigInt(a) + aCentimosBigInt(b));
}

/**
 * Almacén de estado para movimientos e indicadores del panel (T148, RF-030 a RF-035, RF-050 a RF-058, RF-066, D-20).
 * Paginación por cursor con acumulación de bloques y control de generaciones (EM-031, EM-032).
 */
@Injectable({ providedIn: 'root' })
export class MovimientosStore {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);
  private readonly authService = inject(AuthService);

  /** Al cerrarse la sesión, no debe quedar ningún dato de la persona anterior (EM-032). */
  private readonly reinicioAlCerrarSesion = effect(() => {
    if (this.authService.usuarioActual() === null) {
      untracked(() => this.reiniciar());
    }
  });

  // Estado de lista y paginación por cursor (D-20, T148)
  private readonly movimientosInterno = signal<readonly Movimiento[]>([]);
  private readonly siguienteCursorInterno = signal<string | null>(null);
  private readonly limiteInterno = signal<number>(20);
  private readonly cargandoInterno = signal<boolean>(false);
  private readonly errorInterno = signal<string | null>(null);
  private readonly errorSiguienteBloqueInterno = signal<string | null>(null);

  // Indicadores del panel (RF-030, RF-036, D-24)
  private readonly resumenMesInterno = signal<ResumenTotales>(RESUMEN_TOTALES_VACIO);
  private readonly resumenAnioInterno = signal<ResumenTotales>(RESUMEN_TOTALES_VACIO);
  private readonly codMonedaInterno = signal<string>('EUR');
  private readonly cargandoResumenInterno = signal<boolean>(false);
  private readonly errorResumenInterno = signal<string | null>(null);

  // Filtros aplicados
  private readonly tipoInterno = signal<TipoMovimiento | null>(null);
  private readonly busquedaInterno = signal<string>('');
  private readonly categoriaN1Interno = signal<number | null>(null);
  private readonly categoriaN2Interno = signal<number | null>(null);
  private readonly categoriaN3Interno = signal<number | null>(null);
  private readonly desdeInterno = signal<string | null>(null);
  private readonly hastaInterno = signal<string | null>(null);

  /** Identifica la consulta de lista vigente; las respuestas de otra generación se descartan (EM-031). */
  private generacionLista = 0;
  /** Ídem para el resumen de indicadores (EM-031, EM-032). */
  private generacionResumen = 0;

  // Signals públicos de solo lectura (CONVENTIONS.md §7)
  readonly movimientos = this.movimientosInterno.asReadonly();
  readonly siguienteCursor = this.siguienteCursorInterno.asReadonly();
  readonly limite = this.limiteInterno.asReadonly();
  readonly cargando = this.cargandoInterno.asReadonly();
  readonly error = this.errorInterno.asReadonly();
  readonly errorSiguienteBloque = this.errorSiguienteBloqueInterno.asReadonly();

  readonly resumenMes = this.resumenMesInterno.asReadonly();
  readonly resumenAnio = this.resumenAnioInterno.asReadonly();
  readonly codMoneda = this.codMonedaInterno.asReadonly();
  readonly cargandoResumen = this.cargandoResumenInterno.asReadonly();
  readonly errorResumen = this.errorResumenInterno.asReadonly();

  // Selectores individuales de importes (RF-030, RF-036)
  readonly ingresosMes = computed(() => this.resumenMesInterno().ingresos);
  readonly gastosMes = computed(() => this.resumenMesInterno().gastos);
  readonly balanceMes = computed(() => this.resumenMesInterno().balance);
  readonly ingresosAnio = computed(() => this.resumenAnioInterno().ingresos);
  readonly gastosAnio = computed(() => this.resumenAnioInterno().gastos);
  readonly balanceAnio = computed(() => this.resumenAnioInterno().balance);
  readonly acumuladoMes = computed(() => this.resumenMesInterno().gastos);
  readonly acumuladoAnio = computed(() => this.resumenAnioInterno().gastos);

  readonly tipo = this.tipoInterno.asReadonly();
  readonly busqueda = this.busquedaInterno.asReadonly();
  readonly categoriaN1 = this.categoriaN1Interno.asReadonly();
  readonly categoriaN2 = this.categoriaN2Interno.asReadonly();
  readonly categoriaN3 = this.categoriaN3Interno.asReadonly();
  readonly desde = this.desdeInterno.asReadonly();
  readonly hasta = this.hastaInterno.asReadonly();

  // Estados derivados
  readonly tieneMas = computed(() => this.siguienteCursorInterno() !== null);

  readonly tieneFiltrosActivos = computed(() => {
    return (
      this.tipoInterno() !== null ||
      this.busquedaInterno().trim().length > 0 ||
      this.categoriaN1Interno() !== null ||
      this.categoriaN2Interno() !== null ||
      this.categoriaN3Interno() !== null ||
      this.desdeInterno() !== null ||
      this.hastaInterno() !== null
    );
  });

  readonly estaVacio = computed(() => {
    return (
      !this.cargandoInterno() &&
      this.movimientosInterno().length === 0 &&
      !this.tieneFiltrosActivos() &&
      !this.errorInterno()
    );
  });

  /**
   * Carga el resumen de ingresos, gastos y balance para el mes y el año en curso (RF-030, RF-033, RF-036, RN-003, D-24).
   * Realiza dos peticiones independientes con agrupar=total usando las fechas locales del dispositivo.
   * La base de datos calcula los totales y el balance en SQL (Principio III, D-24).
   * Si la llamada falla, expone el error en errorResumen sin falsear los indicadores con 0.00 (H-01).
   */
  async cargarResumen(): Promise<void> {
    const generacion = ++this.generacionResumen;
    this.cargandoResumenInterno.set(true);
    this.errorResumenInterno.set(null);

    const hoyLocal = obtenerFechaHoy();
    const anio = hoyLocal.slice(0, 4);
    const primerDiaAnio = `${anio}-01-01`;
    const mes = hoyLocal.slice(0, 7);
    const primerDiaMes = `${mes}-01`;

    try {
      const peticionMes = firstValueFrom(
        this.http.get<Resumen>(`${this.apiBaseUrl}/movimientos/resumen`, {
          params: new HttpParams()
            .set('desde', primerDiaMes)
            .set('hasta', hoyLocal)
            .set('agrupar', 'total'),
        }),
      );

      const peticionAnio = firstValueFrom(
        this.http.get<Resumen>(`${this.apiBaseUrl}/movimientos/resumen`, {
          params: new HttpParams()
            .set('desde', primerDiaAnio)
            .set('hasta', hoyLocal)
            .set('agrupar', 'total'),
        }),
      );

      const [resMes, resAnio] = await Promise.all([peticionMes, peticionAnio]);

      if (generacion !== this.generacionResumen) return;

      const periodoMes = resMes.periodos[0];
      if (periodoMes) {
        this.resumenMesInterno.set({
          ingresos: periodoMes.ingresos,
          gastos: periodoMes.gastos,
          balance: periodoMes.balance,
        });
      }

      const periodoAnio = resAnio.periodos[0];
      if (periodoAnio) {
        this.resumenAnioInterno.set({
          ingresos: periodoAnio.ingresos,
          gastos: periodoAnio.gastos,
          balance: periodoAnio.balance,
        });
      }

      this.codMonedaInterno.set(resMes.codMoneda || 'EUR');
    } catch {
      if (generacion !== this.generacionResumen) return;
      this.errorResumenInterno.set('No se han podido cargar los indicadores.');
    } finally {
      if (generacion === this.generacionResumen) {
        this.cargandoResumenInterno.set(false);
      }
    }
  }

  reintentarResumen(): Promise<void> {
    return this.cargarResumen();
  }

  /**
   * Carga el primer bloque de 20 movimientos aplicando los filtros activos (RF-050, RF-052).
   * Abre una nueva generación: descarta cualquier respuesta previa en vuelo (EM-031).
   */
  async cargarPrimerBloque(): Promise<void> {
    const generacion = ++this.generacionLista;
    this.cargandoInterno.set(true);
    this.errorInterno.set(null);
    this.errorSiguienteBloqueInterno.set(null);

    try {
      const params = this.construirParamsConsulta(null);
      const respuesta = await firstValueFrom(
        this.http.get<ListaMovimientos>(`${this.apiBaseUrl}/movimientos`, { params }),
      );

      if (generacion !== this.generacionLista) return;

      this.movimientosInterno.set(respuesta.datos);
      this.siguienteCursorInterno.set(respuesta.siguienteCursor);
    } catch {
      if (generacion !== this.generacionLista) return;
      this.errorInterno.set('No se han podido cargar los movimientos.');
    } finally {
      if (generacion === this.generacionLista) {
        this.cargandoInterno.set(false);
      }
    }
  }

  /**
   * Permite reintentar la carga del primer bloque de movimientos tras un fallo de red o del servidor.
   */
  reintentarPrimerBloque(): Promise<void> {
    return this.cargarPrimerBloque();
  }

  /**
   * Carga el siguiente bloque de 20 movimientos anexándolo a la lista actual (RF-053).
   * NO abre generación nueva (EM-031), pero descarta la respuesta si la generación cambió mientras estaba en vuelo.
   */
  async cargarSiguienteBloque(): Promise<void> {
    const cursor = this.siguienteCursorInterno();
    if (this.cargandoInterno() || !this.tieneMas() || !cursor) {
      return;
    }

    const generacion = this.generacionLista;
    this.cargandoInterno.set(true);
    this.errorSiguienteBloqueInterno.set(null);

    try {
      const params = this.construirParamsConsulta(cursor);
      const respuesta = await firstValueFrom(
        this.http.get<ListaMovimientos>(`${this.apiBaseUrl}/movimientos`, { params }),
      );

      if (generacion !== this.generacionLista) return;

      this.movimientosInterno.update((actuales) => [...actuales, ...respuesta.datos]);
      this.siguienteCursorInterno.set(respuesta.siguienteCursor);
    } catch {
      if (generacion !== this.generacionLista) return;
      this.errorSiguienteBloqueInterno.set('No se ha podido cargar el siguiente bloque.');
    } finally {
      if (generacion === this.generacionLista) {
        this.cargandoInterno.set(false);
      }
    }
  }

  /**
   * Permite reintentar la carga del siguiente bloque conservando los movimientos ya cargados (H-03, RF-053).
   */
  reintentarSiguienteBloque(): Promise<void> {
    return this.cargarSiguienteBloque();
  }

  /**
   * Registra un nuevo movimiento y recalcula de inmediato los indicadores y la lista (RF-033, RF-066).
   */
  async crearMovimiento(entrada: MovimientoEntrada): Promise<Movimiento> {
    const generacionResumenInicial = this.generacionResumen;
    const generacionInicial = this.generacionLista;
    let generacionRecarga: number | null = null;
    this.cargandoInterno.set(true);
    try {
      const nuevo = await firstValueFrom(
        this.http.post<Movimiento>(`${this.apiBaseUrl}/movimientos`, entrada),
      );

      if (generacionResumenInicial === this.generacionResumen) {
        generacionRecarga = this.generacionLista + 1;
        await this.reiniciarListaEIndicadores();
      }

      return nuevo;
    } finally {
      const generacionVigente = generacionRecarga ?? generacionInicial;
      if (generacionVigente === this.generacionLista) {
        this.cargandoInterno.set(false);
      }
    }
  }

  /**
   * Obtiene el detalle de un movimiento por su código público desde la API (RF-090, RF-136).
   */
  async obtenerMovimientoPorCodPublico(codPublico: string): Promise<Movimiento> {
    return firstValueFrom(
      this.http.get<Movimiento>(`${this.apiBaseUrl}/movimientos/${codPublico}`),
    );
  }

  /**
   * Actualiza un movimiento existente y recalcula de inmediato los indicadores y la lista (RF-033, RF-066, RF-091, RF-092, RF-136).
   */
  async actualizarMovimiento(codPublico: string, cambios: MovimientoActualizacion): Promise<Movimiento> {
    const generacionResumenInicial = this.generacionResumen;
    const generacionInicial = this.generacionLista;
    let generacionRecarga: number | null = null;
    this.cargandoInterno.set(true);
    try {
      const actualizado = await firstValueFrom(
        this.http.patch<Movimiento>(`${this.apiBaseUrl}/movimientos/${codPublico}`, cambios),
      );

      if (generacionResumenInicial === this.generacionResumen) {
        generacionRecarga = this.generacionLista + 1;
        await this.reiniciarListaEIndicadores();
      }

      return actualizado;
    } finally {
      const generacionVigente = generacionRecarga ?? generacionInicial;
      if (generacionVigente === this.generacionLista) {
        this.cargandoInterno.set(false);
      }
    }
  }

  /**
   * Elimina un movimiento existente y recalcula de inmediato los indicadores y la lista (RF-066, RF-094 a RF-096, RF-136).
   */
  async eliminarMovimiento(codPublico: string): Promise<void> {
    const generacionResumenInicial = this.generacionResumen;
    const generacionInicial = this.generacionLista;
    let generacionRecarga: number | null = null;
    this.cargandoInterno.set(true);
    try {
      await firstValueFrom(
        this.http.delete<void>(`${this.apiBaseUrl}/movimientos/${codPublico}`),
      );

      if (generacionResumenInicial === this.generacionResumen) {
        generacionRecarga = this.generacionLista + 1;
        await this.reiniciarListaEIndicadores();
      }
    } finally {
      const generacionVigente = generacionRecarga ?? generacionInicial;
      if (generacionVigente === this.generacionLista) {
        this.cargandoInterno.set(false);
      }
    }
  }

  /**
   * Duplica un movimiento registrando una copia de inmediato con la fecha proporcionada (RF-140, RF-141).
   * Tras duplicar, la lista vuelve al primer bloque CONSERVANDO búsqueda y filtros activos, y los indicadores se recalculan (RF-142).
   */
  async duplicarMovimiento(codPublico: string, fechaMovimiento: string): Promise<Movimiento> {
    const generacionResumenInicial = this.generacionResumen;
    const generacionInicial = this.generacionLista;
    let generacionRecarga: number | null = null;
    this.cargandoInterno.set(true);
    try {
      const duplicado = await firstValueFrom(
        this.http.post<Movimiento>(
          `${this.apiBaseUrl}/movimientos/${codPublico}/duplicado`,
          { fechaMovimiento },
        ),
      );

      if (generacionResumenInicial === this.generacionResumen) {
        generacionRecarga = this.generacionLista + 1;
        // Conserva los filtros y búsqueda vigentes, vuelve al primer bloque y recalcula indicadores (RF-142)
        await Promise.all([this.cargarResumen(), this.cargarPrimerBloque()]);
      }

      return duplicado;
    } finally {
      const generacionVigente = generacionRecarga ?? generacionInicial;
      if (generacionVigente === this.generacionLista) {
        this.cargandoInterno.set(false);
      }
    }
  }

  /**
   * Restablece el estado completo del store al valor inicial e invalida peticiones en curso (EM-032).
   */
  reiniciar(): void {
    ++this.generacionLista;
    ++this.generacionResumen;

    this.movimientosInterno.set([]);
    this.siguienteCursorInterno.set(null);
    this.cargandoInterno.set(false);
    this.errorInterno.set(null);
    this.errorSiguienteBloqueInterno.set(null);

    this.resumenMesInterno.set(RESUMEN_TOTALES_VACIO);
    this.resumenAnioInterno.set(RESUMEN_TOTALES_VACIO);
    this.codMonedaInterno.set('EUR');
    this.cargandoResumenInterno.set(false);
    this.errorResumenInterno.set(null);

    this.tipoInterno.set(null);
    this.busquedaInterno.set('');
    this.categoriaN1Interno.set(null);
    this.categoriaN2Interno.set(null);
    this.categoriaN3Interno.set(null);
    this.desdeInterno.set(null);
    this.hastaInterno.set(null);
  }

  private async reiniciarListaEIndicadores(): Promise<void> {
    this.tipoInterno.set(null);
    this.busquedaInterno.set('');
    this.categoriaN1Interno.set(null);
    this.categoriaN2Interno.set(null);
    this.categoriaN3Interno.set(null);
    this.desdeInterno.set(null);
    this.hastaInterno.set(null);

    await Promise.all([this.cargarResumen(), this.cargarPrimerBloque()]);
  }

  /**
   * Actualiza el filtro de tipo y recarga el primer bloque (RF-045, RF-055).
   */
  establecerTipo(tipo: TipoMovimiento | null): Promise<void> {
    this.tipoInterno.set(tipo);
    return this.cargarPrimerBloque();
  }

  /**
   * Actualiza los filtros activos y reinicia la paginación al primer bloque (RF-057).
   */
  establecerFiltros(filtros: MovimientosFiltrosEntrada): Promise<void> {
    if (filtros.tipo !== undefined) {
      this.tipoInterno.set(filtros.tipo ?? null);
    }
    if (filtros.busqueda !== undefined) {
      this.busquedaInterno.set(filtros.busqueda ?? '');
    }
    if (filtros.categoria_n1 !== undefined) {
      this.categoriaN1Interno.set(filtros.categoria_n1 ?? null);
    }
    if (filtros.categoria_n2 !== undefined) {
      this.categoriaN2Interno.set(filtros.categoria_n2 ?? null);
    }
    if (filtros.categoria_n3 !== undefined) {
      this.categoriaN3Interno.set(filtros.categoria_n3 ?? null);
    }
    if (filtros.desde !== undefined) {
      this.desdeInterno.set(filtros.desde ?? null);
    }
    if (filtros.hasta !== undefined) {
      this.hastaInterno.set(filtros.hasta ?? null);
    }

    return this.cargarPrimerBloque();
  }

  /**
   * Limpia los filtros activos y recarga el primer bloque (RF-059).
   */
  limpiarFiltros(): Promise<void> {
    this.tipoInterno.set(null);
    this.busquedaInterno.set('');
    this.categoriaN1Interno.set(null);
    this.categoriaN2Interno.set(null);
    this.categoriaN3Interno.set(null);
    this.desdeInterno.set(null);
    this.hastaInterno.set(null);

    return this.cargarPrimerBloque();
  }

  private construirParamsConsulta(cursor?: string | null): HttpParams {
    let params = new HttpParams().set('limite', this.limiteInterno().toString());

    if (cursor) {
      params = params.set('cursor', cursor);
    }
    if (this.tipoInterno() !== null) {
      params = params.set('tipo', this.tipoInterno()!);
    }
    if (this.busquedaInterno().trim().length > 0) {
      params = params.set('busqueda', this.busquedaInterno().trim());
    }
    if (this.categoriaN1Interno() !== null) {
      params = params.set('categoria_n1', this.categoriaN1Interno()!.toString());
    }
    if (this.categoriaN2Interno() !== null) {
      params = params.set('categoria_n2', this.categoriaN2Interno()!.toString());
    }
    if (this.categoriaN3Interno() !== null) {
      params = params.set('categoria_n3', this.categoriaN3Interno()!.toString());
    }
    if (this.desdeInterno() !== null) {
      params = params.set('desde', this.desdeInterno()!);
    }
    if (this.hastaInterno() !== null) {
      params = params.set('hasta', this.hastaInterno()!);
    }

    return params;
  }
}

/**
 * Devuelve la fecha actual en formato local YYYY-MM-DD del dispositivo (RN-003, RF-076).
 */
function obtenerFechaHoy(): string {
  const d = new Date();
  const anio = d.getFullYear();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}
