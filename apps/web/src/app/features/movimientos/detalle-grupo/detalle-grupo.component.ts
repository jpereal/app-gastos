import { HttpClient, HttpParams } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import type { DesglosePorCategoria, LineaDesglose } from '@gastos/shared';
import { firstValueFrom, Subscription } from 'rxjs';

import { API_BASE_URL, AuthService } from '../../../core/auth/auth.service';
import { DescargasService } from '../../../core/descargas.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { VistaService } from '../../../core/ui/vista.service';
import { BotonComponent } from '../../../shared/boton/boton.component';
import { obtenerFechaHoy } from '../../../shared/fechas';
import {
  formatearImporteCadena,
  formatearPorcentaje,
} from '../../../shared/grafico/conversor-geometria';
import { IconoComponent } from '../../../shared/iconos';
import { ImportePipe } from '../../../shared/importe.pipe';
import { VentanaPieDirective } from '../../../shared/ventana/ventana-pie.directive';
import {
  calcularVentanaParaPeriodo,
  type EstadoTablonParametros,
  formatearPeriodoCorto,
  leerParametrosTablon,
} from '../../../shared/ventanas-analisis';
import { AnalisisStore } from '../analisis.store';
import { MovimientosStore } from '../movimientos.store';

/**
 * Tablón de detalle de «Análisis por grupo» (T325, RF-223 a RF-225, RN-032, DESIGN.md §8.26, §11.4).
 * Muestra el desglose en Grupo, Categoría y Subcategoría mediante una lista anidada plegable.
 * Todos los importes y porcentajes proceden de las cadenas de la API sin cálculos en el cliente.
 */
@Component({
  selector: 'app-detalle-grupo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BotonComponent, IconoComponent, ImportePipe, VentanaPieDirective],
  template: `
    <div data-testid="tablon-detalle-grupo">
      <!-- Cabecera del cuerpo (DESIGN.md §8.26, §11.4) -->
      @if (estadoTablon(); as estado) {
        <div
          class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-0.5 lg:gap-4 mb-3"
          data-testid="cabecera-detalle-grupo"
        >
          <p class="inline-flex items-center gap-1.5 text-body-sm text-texto-2">
            <app-icono
              [nombre]="estado.tipo"
              [clase]="
                estado.tipo === 'ingreso'
                  ? 'size-3.5 text-ingreso shrink-0'
                  : 'size-3.5 text-gasto shrink-0'
              "
            />
            <span>
              {{ estado.tipo === 'ingreso' ? 'Ingresos' : 'Gastos' }} ·
              {{ periodoCorto() }}
            </span>
          </p>

          @if (desglose(); as datos) {
            <span
              class="text-numeric-lg font-bold text-tinta tabular-nums"
              [attr.aria-label]="'Total: ' + formatearImporteAria(datos.total)"
              data-testid="total-detalle-grupo"
            >
              {{ datos.total | importe: moneda() }}
            </span>
          }
        </div>
      }

      <!-- Estados: carga, error o lista anidada (DESIGN.md §8.26, §11.4) -->
      @if (cargando()) {
        <div
          class="h-60 w-full bg-lienzo rounded-lg border border-divisor/30"
          data-testid="marcador-detalle-grupo"
        ></div>
      } @else if (error(); as mensajeError) {
        <div
          class="flex flex-col items-center justify-center py-12 px-4 text-center gap-2"
          data-testid="error-detalle-grupo"
        >
          <p class="text-body-sm text-texto-2">{{ mensajeError }}</p>
          <button
            type="button"
            (click)="reintentar()"
            class="min-h-11 min-w-11 inline-flex items-center justify-center px-4 text-label-md text-tinta underline focus-visible:outline-2 focus-visible:outline-tinta cursor-pointer"
          >
            Reintentar
          </button>
        </div>
      } @else if (desglose(); as datos) {
        @if (datos.grupos.length === 0) {
          <div
            class="flex flex-col items-center justify-center py-12 px-4 text-center"
            data-testid="vacio-detalle-grupo"
          >
            <app-icono
              nombre="reparto-sin-datos"
              clase="size-7.5 text-borde mb-3"
            />
            <p class="text-body-sm text-texto-2">
              {{
                datos.tipoMovimiento === 'ingreso'
                  ? 'No hay ingresos en este periodo.'
                  : 'No hay gastos en este periodo.'
              }}
            </p>
          </div>
        } @else {
          <ul
            class="rounded-lg border border-divisor bg-tarjeta overflow-hidden divide-y divide-divisor"
            data-testid="lista-desglose-grupos"
          >
            @for (grupo of datos.grupos; track grupo.codCategoria) {
              <li>
                @if (grupo.hijos.length > 0) {
                  <button
                    type="button"
                    (click)="alternarDespliegue(grupo.codCategoria)"
                    [attr.aria-expanded]="estaDesplegada(grupo.codCategoria)"
                    [attr.aria-label]="etiquetaFila(grupo)"
                    class="w-full min-h-12 py-1.5 px-3.5 flex items-center justify-between gap-3 text-left hover:bg-melocoton-suave/50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-tinta focus-visible:-outline-offset-2"
                    [attr.data-testid]="'fila-desglose-' + grupo.codCategoria"
                  >
                    <span class="flex items-center gap-2 min-w-0 flex-1">
                      <app-icono
                        [nombre]="
                          estaDesplegada(grupo.codCategoria)
                            ? 'desplegar'
                            : 'ir-a'
                        "
                        clase="size-4 text-texto-2 shrink-0"
                      />
                      <span class="text-body-md font-semibold text-tinta truncate">
                        {{ grupo.dscCategoria }}
                      </span>
                    </span>
                    <span
                      class="flex flex-col items-end lg:flex-row lg:items-center shrink-0"
                    >
                      <span
                        class="text-numeric-md font-semibold text-tinta tabular-nums lg:w-30 lg:text-right"
                      >
                        {{ grupo.importe | importe: moneda() }}
                      </span>
                      <span
                        class="text-caption lg:text-body-sm text-texto-2 tabular-nums lg:w-16 lg:text-right"
                      >
                        {{ formatearPorcentajeVista(grupo.porcentaje) }}
                      </span>
                    </span>
                  </button>

                  @if (estaDesplegada(grupo.codCategoria)) {
                    <ul class="border-t border-divisor divide-y divide-divisor">
                      @for (cat of grupo.hijos; track cat.codCategoria) {
                        <li>
                          @if (cat.hijos.length > 0) {
                            <button
                              type="button"
                              (click)="alternarDespliegue(cat.codCategoria)"
                              [attr.aria-expanded]="
                                estaDesplegada(cat.codCategoria)
                              "
                              [attr.aria-label]="etiquetaFila(cat)"
                              class="w-full min-h-12 py-1.5 pl-7 lg:pl-9.5 pr-3.5 flex items-center justify-between gap-3 text-left hover:bg-melocoton-suave/50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-tinta focus-visible:-outline-offset-2"
                              [attr.data-testid]="
                                'fila-desglose-' + cat.codCategoria
                              "
                            >
                              <span
                                class="flex items-center gap-2 min-w-0 flex-1"
                              >
                                <app-icono
                                  [nombre]="
                                    estaDesplegada(cat.codCategoria)
                                      ? 'desplegar'
                                      : 'ir-a'
                                  "
                                  clase="size-4 text-texto-2 shrink-0"
                                />
                                <span
                                  class="text-body-md font-normal text-tinta truncate"
                                >
                                  {{ cat.dscCategoria }}
                                </span>
                              </span>
                              <span
                                class="flex flex-col items-end lg:flex-row lg:items-center shrink-0"
                              >
                                <span
                                  class="text-numeric-md font-semibold text-tinta tabular-nums lg:w-30 lg:text-right"
                                >
                                  {{ cat.importe | importe: moneda() }}
                                </span>
                                <span
                                  class="text-caption lg:text-body-sm text-texto-2 tabular-nums lg:w-16 lg:text-right"
                                >
                                  {{
                                    formatearPorcentajeVista(cat.porcentaje)
                                  }}
                                </span>
                              </span>
                            </button>

                            @if (estaDesplegada(cat.codCategoria)) {
                              <ul
                                class="border-t border-divisor divide-y divide-divisor bg-lienzo"
                              >
                                @for (
                                  sub of cat.hijos;
                                  track sub.codCategoria
                                ) {
                                  <li
                                    class="min-h-12 py-1.5 pl-10.5 lg:pl-15.5 pr-3.5 flex items-center justify-between gap-3"
                                    [attr.data-testid]="
                                      'fila-desglose-' + sub.codCategoria
                                    "
                                  >
                                    <span
                                      class="flex items-center gap-2 min-w-0 flex-1"
                                    >
                                      <span
                                        class="size-4 shrink-0"
                                        aria-hidden="true"
                                      ></span>
                                      <span
                                        class="text-body-md font-normal text-tinta truncate"
                                      >
                                        {{ sub.dscCategoria }}
                                      </span>
                                    </span>
                                    <span
                                      class="flex flex-col items-end lg:flex-row lg:items-center shrink-0"
                                    >
                                      <span
                                        class="text-numeric-md font-semibold text-tinta tabular-nums lg:w-30 lg:text-right"
                                      >
                                        {{ sub.importe | importe: moneda() }}
                                      </span>
                                      <span
                                        class="text-caption lg:text-body-sm text-texto-2 tabular-nums lg:w-16 lg:text-right"
                                      >
                                        {{
                                          formatearPorcentajeVista(
                                            sub.porcentaje
                                          )
                                        }}
                                      </span>
                                    </span>
                                  </li>
                                }

                                @if (cat.directo; as directoSub) {
                                  <li
                                    class="min-h-12 py-1.5 pl-10.5 lg:pl-15.5 pr-3.5 flex items-center justify-between gap-3"
                                    [attr.data-testid]="
                                      'fila-directo-' + cat.codCategoria
                                    "
                                  >
                                    <span
                                      class="flex items-center gap-2 min-w-0 flex-1"
                                    >
                                      <span
                                        class="size-4 shrink-0"
                                        aria-hidden="true"
                                      ></span>
                                      <span
                                        class="text-body-md font-normal text-texto-2 truncate"
                                      >
                                        Sin subcategoría
                                      </span>
                                    </span>
                                    <span
                                      class="flex flex-col items-end lg:flex-row lg:items-center shrink-0"
                                    >
                                      <span
                                        class="text-numeric-md font-semibold text-tinta tabular-nums lg:w-30 lg:text-right"
                                      >
                                        {{
                                          directoSub.importe | importe: moneda()
                                        }}
                                      </span>
                                      <span
                                        class="text-caption lg:text-body-sm text-texto-2 tabular-nums lg:w-16 lg:text-right"
                                      >
                                        {{
                                          formatearPorcentajeVista(
                                            directoSub.porcentaje
                                          )
                                        }}
                                      </span>
                                    </span>
                                  </li>
                                }
                              </ul>
                            }
                          } @else {
                            <div
                              class="w-full min-h-12 py-1.5 pl-7 lg:pl-9.5 pr-3.5 flex items-center justify-between gap-3"
                              [attr.data-testid]="
                                'fila-desglose-' + cat.codCategoria
                              "
                            >
                              <span
                                class="flex items-center gap-2 min-w-0 flex-1"
                              >
                                <span
                                  class="size-4 shrink-0"
                                  aria-hidden="true"
                                ></span>
                                <span
                                  class="text-body-md font-normal text-tinta truncate"
                                >
                                  {{ cat.dscCategoria }}
                                </span>
                              </span>
                              <span
                                class="flex flex-col items-end lg:flex-row lg:items-center shrink-0"
                              >
                                <span
                                  class="text-numeric-md font-semibold text-tinta tabular-nums lg:w-30 lg:text-right"
                                >
                                  {{ cat.importe | importe: moneda() }}
                                </span>
                                <span
                                  class="text-caption lg:text-body-sm text-texto-2 tabular-nums lg:w-16 lg:text-right"
                                >
                                  {{
                                    formatearPorcentajeVista(cat.porcentaje)
                                  }}
                                </span>
                              </span>
                            </div>
                          }
                        </li>
                      }

                      @if (grupo.directo; as directoCat) {
                        <li
                          class="min-h-12 py-1.5 pl-7 lg:pl-9.5 pr-3.5 flex items-center justify-between gap-3"
                          [attr.data-testid]="
                            'fila-directo-' + grupo.codCategoria
                          "
                        >
                          <span class="flex items-center gap-2 min-w-0 flex-1">
                            <span
                              class="size-4 shrink-0"
                              aria-hidden="true"
                            ></span>
                            <span
                              class="text-body-md font-normal text-texto-2 truncate"
                            >
                              Sin categoría
                            </span>
                          </span>
                          <span
                            class="flex flex-col items-end lg:flex-row lg:items-center shrink-0"
                          >
                            <span
                              class="text-numeric-md font-semibold text-tinta tabular-nums lg:w-30 lg:text-right"
                            >
                              {{ directoCat.importe | importe: moneda() }}
                            </span>
                            <span
                              class="text-caption lg:text-body-sm text-texto-2 tabular-nums lg:w-16 lg:text-right"
                            >
                              {{
                                formatearPorcentajeVista(directoCat.porcentaje)
                              }}
                            </span>
                          </span>
                        </li>
                      }
                    </ul>
                  }
                } @else {
                  <div
                    class="w-full min-h-12 py-1.5 px-3.5 flex items-center justify-between gap-3"
                    [attr.data-testid]="'fila-desglose-' + grupo.codCategoria"
                  >
                    <span class="flex items-center gap-2 min-w-0 flex-1">
                      <span
                        class="size-4 shrink-0"
                        aria-hidden="true"
                      ></span>
                      <span class="text-body-md font-semibold text-tinta truncate">
                        {{ grupo.dscCategoria }}
                      </span>
                    </span>
                    <span
                      class="flex flex-col items-end lg:flex-row lg:items-center shrink-0"
                    >
                      <span
                        class="text-numeric-md font-semibold text-tinta tabular-nums lg:w-30 lg:text-right"
                      >
                        {{ grupo.importe | importe: moneda() }}
                      </span>
                      <span
                        class="text-caption lg:text-body-sm text-texto-2 tabular-nums lg:w-16 lg:text-right"
                      >
                        {{ formatearPorcentajeVista(grupo.porcentaje) }}
                      </span>
                    </span>
                  </div>
                }
              </li>
            }
          </ul>
        }
      }

      <!-- Pie fijo de la ventana (DESIGN.md §8.26, §11.4, RF-229, RF-232) -->
      <ng-template appVentanaPie>
        <app-boton
          variante="secundario"
          icono="descargar"
          [anchoCompleto]="!vistaService.esEscritorio()"
          [class.w-full]="!vistaService.esEscritorio()"
          [enCurso]="exportando()"
          textoEnCurso="Exportando…"
          [estaDeshabilitado]="cargando() || !estadoTablon()"
          (pulsado)="exportar()"
          data-testid="btn-exportar-detalle"
        >
          Exportar a Excel
        </app-boton>
      </ng-template>
    </div>
  `,
})
export class DetalleGrupoComponent implements OnInit, OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  private readonly descargasService = inject(DescargasService);
  private readonly notificacionService = inject(NotificacionService);
  protected readonly vistaService = inject(VistaService);
  private readonly analisisStore = inject(AnalisisStore);
  private readonly movimientosStore = inject(MovimientosStore);

  readonly titulo = signal('Detalle por grupo');
  readonly estadoTablon = signal<EstadoTablonParametros | null>(null);
  readonly desglose = signal<DesglosePorCategoria | null>(null);
  readonly cargando = signal<boolean>(true);
  readonly exportando = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly desplegados = signal<Set<number>>(new Set());

  readonly moneda = computed(
    () =>
      this.desglose()?.codMoneda ??
      this.authService.usuarioActual()?.codMoneda ??
      this.movimientosStore.codMoneda(),
  );

  readonly periodoCorto = computed(() => {
    const estado = this.estadoTablon();
    if (!estado) return '';
    return formatearPeriodoCorto(
      estado.temporalidad,
      estado.desde,
      estado.hasta,
    );
  });

  private generacion = 0;
  private subscripcionQueryParams: Subscription | null = null;

  ngOnInit(): void {
    this.subscripcionQueryParams = this.route.queryParams.subscribe(
      (params) => {
        void this.inicializarDesdeParametros(
          params as Record<string, string | null | undefined>,
        );
      },
    );
  }

  ngOnDestroy(): void {
    this.subscripcionQueryParams?.unsubscribe();
  }

  private async inicializarDesdeParametros(
    params: Record<string, string | null | undefined>,
  ): Promise<void> {
    const gen = ++this.generacion;
    this.cargando.set(true);
    this.error.set(null);
    this.desplegados.set(new Set());

    if (this.analisisStore.fechaMasAntigua() === null) {
      await this.analisisStore.cargarFechaMasAntigua();
      if (gen !== this.generacion) return;
    }

    const diaDispositivo = obtenerFechaHoy();
    const estado = leerParametrosTablon(
      params,
      this.analisisStore.fechaMasAntigua(),
      diaDispositivo,
    );
    this.estadoTablon.set(estado);
    void this.analisisStore.aplicarEstadoTablon(estado, diaDispositivo);

    await this.cargarDesglose(estado, diaDispositivo, gen);
  }

  private async cargarDesglose(
    estado: EstadoTablonParametros,
    diaDispositivo: string,
    gen: number,
  ): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);

    const ventana = calcularVentanaParaPeriodo(
      estado.temporalidad,
      estado.desde,
      estado.hasta,
      diaDispositivo,
    );
    const params = new HttpParams()
      .set('tipo', estado.tipo)
      .set('desde', ventana.desde)
      .set('hasta', ventana.hasta);

    try {
      const respuesta = await firstValueFrom(
        this.http.get<DesglosePorCategoria>(
          `${this.apiBaseUrl}/analisis/desglose`,
          { params },
        ),
      );
      if (gen !== this.generacion) return;
      this.desglose.set(respuesta);
    } catch {
      if (gen !== this.generacion) return;
      this.error.set('No se ha podido cargar el detalle.');
    } finally {
      if (gen === this.generacion) {
        this.cargando.set(false);
      }
    }
  }

  reintentar(): void {
    const estado = this.estadoTablon();
    if (!estado) return;
    const gen = ++this.generacion;
    void this.cargarDesglose(estado, obtenerFechaHoy(), gen);
  }

  async exportar(): Promise<void> {
    const estado = this.estadoTablon();
    if (!estado || this.exportando()) return;

    this.exportando.set(true);
    try {
      const ventana = calcularVentanaParaPeriodo(
        estado.temporalidad,
        estado.desde,
        estado.hasta,
      );
      const params = new HttpParams()
        .set('tipo', estado.tipo)
        .set('desde', ventana.desde)
        .set('hasta', ventana.hasta);

      const prefijo =
        estado.tipo === 'ingreso' ? 'detalle-ingresos' : 'detalle-gastos';
      const resultado = await this.descargasService.descargar(
        '/analisis/desglose/exportacion',
        params,
        `${prefijo}_${ventana.desde}_${ventana.hasta}.xlsx`,
      );

      if (resultado.estado === 'sin_datos') {
        this.notificacionService.mostrarError(
          'No hay movimientos que exportar en este periodo.',
        );
      } else if (resultado.estado === 'error') {
        this.notificacionService.mostrarError(
          'No se ha podido exportar. Inténtalo de nuevo.',
        );
      }
    } finally {
      this.exportando.set(false);
    }
  }

  estaDesplegada(codCategoria: number): boolean {
    return this.desplegados().has(codCategoria);
  }

  alternarDespliegue(codCategoria: number): void {
    const siguiente = new Set(this.desplegados());
    if (siguiente.has(codCategoria)) {
      siguiente.delete(codCategoria);
    } else {
      siguiente.add(codCategoria);
    }
    this.desplegados.set(siguiente);
  }

  formatearPorcentajeVista(porcentaje: string): string {
    return formatearPorcentaje(porcentaje);
  }

  formatearImporteAria(importe: string): string {
    return formatearImporteCadena(importe, this.moneda());
  }

  etiquetaFila(linea: LineaDesglose): string {
    const importe = this.formatearImporteAria(linea.importe);
    const pct = this.formatearPorcentajeVista(linea.porcentaje);
    return `${linea.dscCategoria}, ${importe}, ${pct}`;
  }
}
