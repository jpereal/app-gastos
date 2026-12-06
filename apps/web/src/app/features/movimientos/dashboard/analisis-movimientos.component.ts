import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import type { EChartsCoreOption } from 'echarts/core';
import type {
  Agrupacion,
  PeriodoBalance,
  TipoMovimiento,
} from '@gastos/shared';

import { VistaService } from '../../../core/ui/vista.service';
import { BotonComponent } from '../../../shared/boton/boton.component';
import { ChipComponent } from '../../../shared/chip/chip.component';
import {
  asignarColoresGrupos,
  TokenColorGrupo,
} from '../../../shared/colores-grupo';
import {
  formatearImporteCadena,
  formatearPorcentaje,
  resolverSimboloMoneda,
} from '../../../shared/grafico/conversor-geometria';
import { GraficoComponent } from '../../../shared/grafico/grafico.component';
import { IconoComponent } from '../../../shared/iconos';
import { MESES_ABREVIADOS, obtenerNombreMes } from '../../../shared/fechas';
import {
  OpcionSelector,
  SelectorComponent,
} from '../../../shared/selector/selector.component';
import {
  ColumnaTablaOculta,
  TablaOcultaComponent,
} from '../../../shared/tabla-oculta/tabla-oculta.component';
import {
  escribirParametrosTablon,
  formatearAriaLabelBotonPeriodo,
  formatearEtiquetaBotonPeriodo,
  formatearPeriodoCompleto,
} from '../../../shared/ventanas-analisis';
import { AnalisisStore } from '../analisis.store';
import { VacioComponent } from '../lista/vacio.component';
import { MovimientosStore } from '../movimientos.store';
import {
  PanelPeriodoComponent,
  type PeriodoAplicado,
} from './periodo/panel-periodo.component';

/**
 * Representación de un sector para el gráfico circular y la leyenda (RF-202, RF-203, DESIGN.md §8.6).
 */
export interface SectorReparto {
  codCategoria: number;
  nombre: string;
  importe: string;
  porcentaje: string;
  token: TokenColorGrupo;
  color: string;
}

/**
 * Tipos de gráfico seleccionables en el desplegable de análisis (RF-189, DESIGN.md §8.6).
 */
export type TipoGraficoAnalisis = 'balance' | 'grupos';

type PeriodoBalanceParseado =
  | { agrupar: 'trimestre'; anio: string; trimestre: string }
  | { agrupar: 'mes'; anio: string; mesNum: number }
  | { agrupar: 'dia'; anio: string; mesNum: number; diaNum: number };

function parsearPeriodoBalance(
  periodo: string,
  agrupar: Agrupacion,
): PeriodoBalanceParseado {
  if (agrupar === 'trimestre') {
    const match = /^(\d{4})-(T[1-4])$/.exec(periodo);
    if (!match) {
      throw new Error(`Periodo trimestral no válido: ${periodo}`);
    }
    return { agrupar, anio: match[1], trimestre: match[2] };
  }

  if (agrupar === 'mes') {
    const match = /^(\d{4})-(\d{2})$/.exec(periodo);
    const mesNum = match ? Number(match[2]) : NaN;
    if (!match || mesNum < 1 || mesNum > 12) {
      throw new Error(`Periodo mensual no válido: ${periodo}`);
    }
    return { agrupar, anio: match[1], mesNum };
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(periodo);
  const mesNum = match ? Number(match[2]) : NaN;
  const diaNum = match ? Number(match[3]) : NaN;
  if (!match || mesNum < 1 || mesNum > 12 || diaNum < 1 || diaNum > 31) {
    throw new Error(`Periodo diario no válido: ${periodo}`);
  }
  return { agrupar, anio: match[1], mesNum, diaNum };
}

/**
 * Formatea la etiqueta visible en el eje horizontal según DESIGN.md §8.6.
 * - Trimestral: «T1», «T2»…, con el año debajo solo en cada T1 y en el primer trimestre de la ventana.
 * - Mensual: mes abreviado en minúsculas («ene», «feb»…), con el año debajo solo en enero y en el primer mes de la ventana.
 * - Diario: número del día en uno de cada siete hacia atrás, y mes abreviado en el primero de la ventana y cada día 1.
 */
export function formatearEtiquetaXBalance(
  periodo: PeriodoBalance,
  index: number,
  total: number,
  agrupar: Agrupacion,
): string {
  const parsed = parsearPeriodoBalance(periodo.periodo, agrupar);

  if (parsed.agrupar === 'trimestre') {
    if (index === 0 || parsed.trimestre === 'T1') {
      return `${parsed.trimestre}\n${parsed.anio}`;
    }
    return parsed.trimestre;
  }

  if (parsed.agrupar === 'mes') {
    const mesAbrev = MESES_ABREVIADOS[parsed.mesNum - 1];
    if (index === 0 || parsed.mesNum === 1) {
      return `${mesAbrev}\n${parsed.anio}`;
    }
    return mesAbrev;
  }

  const mesAbrev = MESES_ABREVIADOS[parsed.mesNum - 1];
  const diasDesdeFin = total - 1 - index;

  if (index === 0 || parsed.diaNum === 1) {
    return `${parsed.diaNum}\n${mesAbrev}`;
  }
  if (diasDesdeFin % 7 === 0) {
    return `${parsed.diaNum}`;
  }
  return '';
}

/**
 * Formatea el título del periodo para la etiqueta flotante y tabla oculta según DESIGN.md §11.3:
 * «T3 2026» · «Noviembre 2026» · «24 nov 2026»
 */
export function obtenerTituloFlotanteBalance(
  periodo: PeriodoBalance,
  agrupar: Agrupacion,
): string {
  const parsed = parsearPeriodoBalance(periodo.periodo, agrupar);

  if (parsed.agrupar === 'trimestre') {
    return `${parsed.trimestre} ${parsed.anio}`;
  }

  if (parsed.agrupar === 'mes') {
    const nombreMes = obtenerNombreMes(
      `${parsed.anio}-${String(parsed.mesNum).padStart(2, '0')}-01`,
    );
    return `${nombreMes} ${parsed.anio}`;
  }

  const mesAbrev = MESES_ABREVIADOS[parsed.mesNum - 1];
  return `${parsed.diaNum} ${mesAbrev} ${parsed.anio}`;
}

/**
 * Componente de la sección «Análisis de movimientos» (T294, RF-189, RF-201, RF-204, RF-205, DESIGN.md §8.6).
 * Incluye cabecera con Selector de gráfico y Chips de temporalidad, y visualización del «Balance de movimientos».
 */
@Component({
  selector: 'app-analisis-movimientos',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    BotonComponent,
    ChipComponent,
    GraficoComponent,
    IconoComponent,
    PanelPeriodoComponent,
    SelectorComponent,
    TablaOcultaComponent,
    VacioComponent,
  ],
  template: `
    <div class="flex-1 flex flex-col min-h-0 w-full" data-testid="seccion-analisis">
      <!-- Cabecera de controles de análisis: salta a dos líneas si no cabe (DESIGN.md §8.6, §8.25) -->
      <div
        class="flex flex-col lg:flex-row lg:flex-wrap lg:items-center lg:justify-between gap-5 lg:gap-3 shrink-0"
        data-testid="cabecera-controles-analisis"
      >
        <!-- Selector de gráfico: hasta 260px en escritorio, ancho completo en móvil (§8.6) -->
        <div class="w-full lg:w-65 lg:max-w-65" data-testid="selector-tipo-grafico">
          <app-selector
            [opciones]="opcionesGrafico"
            [valor]="graficoActivo()"
            [estaDeshabilitado]="estaVacio()"
            (valorCambiado)="alCambiarGrafico($event)"
            ariaLabel="Gráfico"
            [anchoCompleto]="true"
          />
        </div>

        <!-- Botón del filtro de periodo (§8.6, §8.25, §11.4, RF-221, RF-041) -->
        <button
          type="button"
          [disabled]="estaVacio()"
          [attr.aria-label]="ariaLabelBotonPeriodo()"
          aria-haspopup="dialog"
          (click)="abrirPanelPeriodo()"
          class="min-h-11 w-full lg:w-auto inline-flex items-center justify-center lg:justify-start gap-2 px-3.5 rounded-full border border-borde bg-tarjeta text-label-md font-medium text-tinta hover:bg-melocoton-suave focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none"
          data-testid="btn-periodo-analisis"
        >
          <app-icono nombre="filtros" clase="size-4.5 text-tinta shrink-0" />
          <span>{{ etiquetaBotonPeriodo() }}</span>
        </button>
      </div>

      @if (panelPeriodoAbierto()) {
        <app-panel-periodo
          [temporalidadInicial]="temporalidad()"
          [periodoInicial]="periodo()"
          [fechaMasAntigua]="analisisStore.fechaMasAntigua()"
          (alCerrar)="cerrarPanelPeriodo()"
          (alAplicar)="alAplicarPeriodo($event)"
        />
      }

      <!-- Primera carga de la lista: marcador para evitar mostrar un gráfico a cero antes de saber si hay movimientos (AJ-17) -->
      @if (!listaCargada()) {
        <div
          class="h-60 lg:h-full lg:flex-1 w-full min-h-60 bg-lienzo rounded-md border border-divisor/30 mt-6 lg:mt-4"
          data-testid="marcador-grafico"
        ></div>
      } @else if (estaVacio()) {
        <!-- Estado vacío sin ningún movimiento (RF-041, AJ-17, DESIGN.md §8.6, §8.18, §11.3) -->
        <div class="mt-6 lg:mt-4 flex-1 flex flex-col justify-center min-h-0" data-testid="contenedor-vacio-analisis">
          <app-movimientos-vacio
            icono="reparto-sin-datos"
            titulo="Aún no hay datos"
            mensaje="Cuando registres tu primer movimiento, aquí verás los gráficos de tus ingresos y gastos."
            dataTestId="estado-vacio-analisis"
          />
        </div>
      } @else if (graficoActivo() === 'balance') {
        <!-- Leyenda encima del gráfico (§8.6, §11.3) -->
        <div
          class="flex items-center gap-4 mt-6 lg:mt-4 shrink-0"
          data-testid="leyenda-balance"
        >
          <span class="inline-flex items-center gap-1 text-label-sm text-texto-2 font-semibold">
            <app-icono nombre="ingreso" clase="size-3.5 text-ingreso shrink-0" />
            Ingresos
          </span>
          <span class="inline-flex items-center gap-1 text-label-sm text-texto-2 font-semibold">
            <app-icono nombre="gasto" clase="size-3.5 text-gasto shrink-0" />
            Gastos
          </span>
        </div>

        <!-- Área de gráfico con @defer (on viewport) y marcador de carga (§8.6, plan.md §4.1) -->
        <div class="flex-1 flex flex-col min-h-60 w-full relative mt-5" data-testid="area-grafico-balance">
          @if (analisisStore.cargandoBalance()) {
            <div
              class="h-60 lg:h-full lg:flex-1 w-full min-h-60 bg-lienzo rounded-md border border-divisor/30"
              data-testid="marcador-grafico"
            ></div>
          } @else if (analisisStore.errorBalance(); as error) {
            <div
              class="flex-1 flex flex-col items-center justify-center py-12 px-4 text-center gap-2"
              data-testid="error-balance"
            >
              <p class="text-body-sm text-texto-2">{{ error }}</p>
              <button
                type="button"
                (click)="reintentarBalance()"
                class="min-h-11 min-w-11 inline-flex items-center justify-center px-4 text-label-md text-tinta underline focus-visible:outline-2 focus-visible:outline-tinta cursor-pointer"
              >
                Reintentar
              </button>
            </div>
          } @else {
            @defer (on viewport) {
              <div class="h-60 lg:h-full lg:flex-1 w-full min-h-60 relative" data-testid="contenedor-grafico-balance">
                <app-grafico
                  [opciones]="opcionesBalance()"
                  [moneda]="moneda()"
                />

                <!-- Tabla oculta para lectores de pantalla (RF-205, DESIGN.md §8.6, §11.3) -->
                <app-tabla-oculta
                  [caption]="captionTablaBalance()"
                  [columnas]="columnasTablaBalance"
                  [filas]="filasTablaBalance()"
                  [moneda]="moneda()"
                />
              </div>
            } @placeholder {
              <!-- Marcador sin animación según DESIGN.md §8.6 y plan.md §4.1 -->
              <div
                class="h-60 lg:h-full lg:flex-1 w-full min-h-60 bg-lienzo rounded-md border border-divisor/30"
                data-testid="marcador-grafico"
              ></div>
            }
          }
        </div>
      } @else {
        <!-- Vista: «Análisis por grupo» (T295, RF-202, RF-203, RF-205, DESIGN.md §8.6, §11.3) -->
        <div data-testid="panel-analisis-grupos" class="flex-1 flex flex-col min-h-0 w-full mt-6 lg:mt-4">
          <!-- Chips de tipo encima del gráfico y botón «Ver detalle» en escritorio (§8.6, §8.11, §11.3, §11.4) -->
          <div class="flex items-start justify-between gap-2 shrink-0">
            <div
              role="radiogroup"
              aria-label="Tipo de movimiento"
              class="flex items-center gap-2 flex-wrap mb-6 lg:mb-5"
              data-testid="grupo-tipo-reparto"
            >
              <app-chip
                rol="radio"
                tipo="gasto"
                [seleccionado]="tipo() === 'gasto'"
                (pulsado)="alCambiarTipo('gasto')"
                data-testid="chip-tipo-gasto"
              >
                Gastos
              </app-chip>
              <app-chip
                rol="radio"
                tipo="ingreso"
                [seleccionado]="tipo() === 'ingreso'"
                (pulsado)="alCambiarTipo('ingreso')"
                data-testid="chip-tipo-ingreso"
              >
                Ingresos
              </app-chip>
            </div>

            @if (tieneDatosGrupos()) {
              <div class="hidden lg:block shrink-0">
                <app-boton
                  variante="secundario"
                  [anchoCompleto]="false"
                  (pulsado)="abrirDetalleGrupo()"
                  data-testid="btn-ver-detalle-escritorio"
                >
                  Ver detalle
                </app-boton>
              </div>
            }
          </div>

          <!-- Estado de carga, error, con datos o sin datos (§8.6) -->
          @if (analisisStore.cargandoReparto()) {
            <div
              class="h-60 lg:h-full lg:flex-1 w-full min-h-60 bg-lienzo rounded-md border border-divisor/30"
              data-testid="marcador-grafico-grupos"
            ></div>
          } @else if (analisisStore.errorReparto(); as error) {
            <div
              class="flex-1 flex flex-col items-center justify-center py-12 px-4 text-center gap-2"
              data-testid="error-grupos"
            >
              <p class="text-body-sm text-texto-2">{{ error }}</p>
              <button
                type="button"
                (click)="reintentarReparto()"
                class="min-h-11 min-w-11 inline-flex items-center justify-center px-4 text-label-md text-tinta underline focus-visible:outline-2 focus-visible:outline-tinta cursor-pointer"
              >
                Reintentar
              </button>
            </div>
          } @else if (tieneDatosGrupos()) {
            <!-- Área de gráfico circular y leyenda: apilados en móvil, lado a lado en escritorio -->
            <div class="flex-1 flex flex-col min-h-60 lg:min-h-0 w-full relative">
              @defer (on viewport) {
                <div
                  class="flex-1 flex flex-col lg:flex-row lg:items-center lg:justify-center lg:gap-4 w-full min-h-0"
                  data-testid="contenedor-datos-grupos"
                >
                  <!-- Gráfico circular (220 px móvil, 176 px en 1024–1279 px, 232 px en 1280–1535 px, 280 px desde 1536 px) -->
                  <div
                    class="w-55 h-55 lg:w-44 lg:h-44 xl:w-58 xl:h-58 2xl:w-70 2xl:h-70 shrink-0 mx-auto lg:mx-0 relative flex items-center justify-center"
                    data-testid="contenedor-grafico-grupos"
                  >
                    <app-grafico
                      [opciones]="opcionesGrupos()"
                      [moneda]="moneda()"
                      [totalElementos]="totalSectores()"
                    />
                  </div>

                  <!-- Leyenda: una fila por sector (§8.6, §11.3) -->
                  <div
                    class="flex-1 lg:flex-initial flex flex-col gap-2.5 w-full lg:w-auto mt-4 lg:mt-0 min-w-0 lg:max-h-full lg:overflow-y-auto"
                    data-testid="leyenda-grupos"
                  >
                    @for (sector of sectoresReparto(); track sector.codCategoria) {
                      <div
                        class="flex items-center lg:items-start xl:items-center gap-2 w-full text-left"
                        [attr.data-testid]="'fila-leyenda-' + (sector.codCategoria === -1 ? 'resto' : sector.codCategoria)"
                      >
                        <!-- Muestra de 12 px; rounded-[3px]: radio de 3 px exigido por DESIGN.md §8.6 sin token equivalente en la escala -->
                        <span
                          class="w-3 h-3 rounded-[3px] shrink-0 lg:mt-1 xl:mt-0"
                          [style.background-color]="sector.color"
                          aria-hidden="true"
                        ></span>
                        <!-- 1 línea en móvil (porcentaje e importe a la derecha); 2 líneas entre 1024 y 1279 px (sin importe); 1 línea desde 1280 px (sin importe) -->
                        <div class="flex-1 min-w-0 flex items-center gap-2 lg:flex-col lg:items-start lg:gap-0.5 xl:flex-row xl:items-center xl:gap-3">
                          <!-- Nombre en body-sm y tinta recortado en una línea -->
                          <span class="text-body-sm text-tinta truncate flex-1 min-w-0 lg:flex-none lg:w-full xl:flex-1 xl:w-auto font-normal">
                            {{ sector.nombre }}
                          </span>
                          <!-- Porcentaje e importe (importe solo en móvil): nunca se recortan -->
                          <div class="flex items-center gap-3 shrink-0 lg:gap-2">
                            <span class="text-body-sm text-texto-2 tabular-nums shrink-0 font-normal">
                              {{ formatearPorcentajeVista(sector.porcentaje) }}
                            </span>
                            <span class="text-numeric-md text-tinta tabular-nums font-semibold shrink-0 whitespace-nowrap lg:hidden">
                              {{ formatearImporteVista(sector.importe) }}
                            </span>
                          </div>
                        </div>
                      </div>
                    }
                  </div>
                </div>

                <!-- Botón «Ver detalle» en móvil: debajo de la leyenda, a todo el ancho y a 16 px (§8.6, §11.4) -->
                <div class="mt-4 lg:hidden w-full">
                  <app-boton
                    variante="secundario"
                    [anchoCompleto]="true"
                    (pulsado)="abrirDetalleGrupo()"
                    data-testid="btn-ver-detalle-movil"
                  >
                    Ver detalle
                  </app-boton>
                </div>

                <!-- Tabla oculta para lectores de pantalla con TODOS los grupos (RF-205) -->
                <app-tabla-oculta
                  [caption]="captionTablaGrupos()"
                  [columnas]="columnasTablaGrupos"
                  [filas]="filasTablaGrupos()"
                  [moneda]="moneda()"
                />
              } @placeholder {
                <div
                  class="h-60 lg:h-full lg:flex-1 w-full min-h-60 bg-lienzo rounded-md border border-divisor/30"
                  data-testid="marcador-grafico-grupos"
                ></div>
              }
            </div>
          } @else {
            <!-- Estado sin datos en la ventana (RF-202, DESIGN.md §8.6, §11.3) -->
            <div
              class="flex-1 flex flex-col items-center justify-center py-12 px-4 text-center"
              data-testid="estado-sin-datos-grupos"
            >
              <app-icono
                nombre="reparto-sin-datos"
                clase="size-7.5 text-borde mb-3"
              />
              <p class="text-body-sm text-texto-2 max-w-sm">
                {{ textoSinDatosGrupos() }}
              </p>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class AnalisisMovimientosComponent {
  protected readonly analisisStore = inject(AnalisisStore);
  protected readonly movimientosStore = inject(MovimientosStore);
  protected readonly vistaService = inject(VistaService);
  private readonly router = inject(Router);

  // Gráfico actualmente visible ('balance' al entrar, RF-189)
  readonly graficoActivo = signal<TipoGraficoAnalisis>('balance');
  readonly panelPeriodoAbierto = signal<boolean>(false);

  constructor() {
    effect(() => {
      const grafico = this.analisisStore.graficoActivo?.();
      if (grafico) {
        this.graficoActivo.set(grafico);
      }
    });
  }

  // Selectores de store
  readonly temporalidad = this.analisisStore.temporalidad;
  readonly periodo = this.analisisStore.periodo;
  readonly tipo = this.analisisStore.tipo;
  readonly moneda = this.movimientosStore.codMoneda;
  readonly estaVacio = this.movimientosStore.estaVacio;
  readonly listaCargada = this.movimientosStore.listaCargada;

  readonly etiquetaBotonPeriodo = computed<string>(() => {
    const p = this.periodo();
    return formatearEtiquetaBotonPeriodo(this.temporalidad(), p.desde, p.hasta);
  });

  readonly ariaLabelBotonPeriodo = computed<string>(() => {
    const p = this.periodo();
    return formatearAriaLabelBotonPeriodo(this.temporalidad(), p.desde, p.hasta);
  });

  // Opciones para el Selector propio de gráfico (DESIGN.md §8.6, §11.3)
  readonly opcionesGrafico: readonly OpcionSelector<TipoGraficoAnalisis>[] = [
    { valor: 'balance', etiqueta: 'Balance de movimientos' },
    { valor: 'grupos', etiqueta: 'Análisis por grupo' },
  ];

  // Columnas para la tabla oculta accesible de balance (RF-205)
  readonly columnasTablaBalance: readonly ColumnaTablaOculta[] = [
    { clave: 'periodo', cabecera: 'Periodo', tipo: 'texto' },
    { clave: 'ingresos', cabecera: 'Ingresos', tipo: 'importe' },
    { clave: 'gastos', cabecera: 'Gastos', tipo: 'importe' },
  ];

  // Columnas para la tabla oculta accesible de grupos (RF-205)
  readonly columnasTablaGrupos: readonly ColumnaTablaOculta[] = [
    { clave: 'grupo', cabecera: 'Grupo', tipo: 'texto' },
    { clave: 'importe', cabecera: 'Importe', tipo: 'importe' },
    { clave: 'porcentaje', cabecera: 'Porcentaje', tipo: 'porcentaje' },
  ];

  /**
   * Título accesible para la tabla oculta de balance según la temporalidad (DESIGN.md §11.3).
   */
  readonly captionTablaBalance = computed<string>(() => {
    const temp = this.temporalidad();
    if (temp === 'trimestral') {
      return 'Ingresos y gastos por trimestre';
    }
    if (temp === 'diaria') {
      return 'Ingresos y gastos por día';
    }
    return 'Ingresos y gastos por mes';
  });

  /**
   * Filas para la tabla oculta accesible de balance (RF-205).
   */
  readonly filasTablaBalance = computed(() => {
    const balance = this.analisisStore.balance();
    const periodos = balance?.periodos ?? [];
    const agrupar = balance?.agrupar ?? 'mes';
    return periodos.map((p) => ({
      periodo: obtenerTituloFlotanteBalance(p, agrupar),
      ingresos: p.ingresos,
      gastos: p.gastos,
    }));
  });

  /**
   * Comprueba si el análisis por grupo tiene movimientos en la ventana (RF-202).
   */
  readonly tieneDatosGrupos = computed<boolean>(() => {
    const rep = this.analisisStore.reparto();
    return (rep?.grupos?.length ?? 0) > 0;
  });

  /**
   * Texto para el estado sin datos según el tipo elegido (RF-202, DESIGN.md §11.3).
   */
  readonly textoSinDatosGrupos = computed<string>(() => {
    return this.tipo() === 'ingreso'
      ? 'No hay ingresos en este periodo.'
      : 'No hay gastos en este periodo.';
  });

  /**
   * Título accesible para la tabla oculta de grupos según el tipo y periodo (DESIGN.md §11.3, §11.4).
   */
  readonly captionTablaGrupos = computed<string>(() => {
    const tipoTexto = this.tipo() === 'ingreso' ? 'Ingresos por grupo' : 'Gastos por grupo';
    const p = this.periodo();
    const periodoTexto = formatearPeriodoCompleto(this.temporalidad(), p.desde, p.hasta);
    return `${tipoTexto} ${periodoTexto}`;
  });

  /**
   * Filas para la tabla oculta de grupos: incluye TODOS los grupos con importe (RF-205).
   */
  readonly filasTablaGrupos = computed(() => {
    const rep = this.analisisStore.reparto();
    const grupos = rep?.grupos ?? [];
    return grupos.map((g) => ({
      grupo: g.dscCategoria,
      importe: g.importe,
      porcentaje: g.porcentaje,
    }));
  });

  /**
   * Sectores visibles en el gráfico circular y en la leyenda (RF-202, RF-203, DESIGN.md §8.6).
   * Hasta 6 grupos principales con colores resueltos y sector «Resto» si hay más grupos.
   */
  readonly sectoresReparto = computed<readonly SectorReparto[]>(() => {
    const rep = this.analisisStore.reparto();
    if (!rep || rep.grupos.length === 0) {
      return [];
    }
    const tipoActual = this.tipo();
    const gruposPrincipales = rep.grupos.slice(0, 6);
    const mapaColores = asignarColoresGrupos(gruposPrincipales, tipoActual);

    const sectores: SectorReparto[] = gruposPrincipales.map((g) => {
      const token = mapaColores.get(g.codCategoria) ?? 'grupo-resto';
      return {
        codCategoria: g.codCategoria,
        nombre: g.dscCategoria,
        importe: g.importe,
        porcentaje: g.porcentaje,
        token,
        color: `var(--color-${token})`,
      };
    });

    if (rep.resto) {
      sectores.push({
        codCategoria: -1,
        nombre: 'Resto',
        importe: rep.resto.importe,
        porcentaje: rep.resto.porcentaje,
        token: 'grupo-resto',
        color: 'var(--color-grupo-resto)',
      });
    }

    return sectores;
  });

  readonly totalSectores = computed<number>(() => this.sectoresReparto().length);

  /**
   * Configuración de ECharts para el gráfico circular relleno del reparto (D-44, RF-202, RF-203, DESIGN.md §8.6).
   */
  readonly opcionesGrupos = computed<EChartsCoreOption>(() => {
    const sectores = this.sectoresReparto();
    const tipoActual = this.tipo();

    const datosSectores = sectores.map((s) => ({
      name: s.nombre,
      value: s.importe, // GraficoComponent lo convierte a number para la geometría
      porcentaje: s.porcentaje,
      itemStyle: {
        color: s.color,
      },
    }));

    return {
      animation: false,
      tooltip: {
        trigger: 'item',
      },
      series: [
        {
          name: tipoActual === 'ingreso' ? 'Ingresos' : 'Gastos',
          type: 'pie',
          radius: ['0%', '100%'],
          center: ['50%', '50%'],
          startAngle: 90,
          clockwise: true,
          avoidLabelOverlap: false,
          label: { show: false },
          labelLine: { show: false },
          itemStyle: {
            borderColor: 'var(--color-tarjeta)',
            borderWidth: 2,
          },
          emphasis: {
            scale: false,
            focus: 'self',
            blurScope: 'coordinateSystem',
            itemStyle: {
              shadowBlur: 0,
            },
          },
          blur: {
            itemStyle: {
              opacity: 0.6,
            },
          },
          data: datosSectores,
        },
      ],
    };
  });

  /**
   * Formatea un porcentaje para la vista (DESIGN.md §8.6, §11.3).
   */
  formatearPorcentajeVista(porcentaje: string | null | undefined): string {
    return formatearPorcentaje(porcentaje);
  }

  /**
   * Formatea un importe para la vista con la moneda activa sin convertir a float (Principio III).
   */
  formatearImporteVista(importe: string | null | undefined): string {
    return formatearImporteCadena(importe, this.moneda());
  }

  /**
   * Configuración de ECharts para el gráfico de barras agrupadas del balance (D-44, RF-201, DESIGN.md §8.6).
   */
  readonly opcionesBalance = computed<EChartsCoreOption>(() => {
    const balance = this.analisisStore.balance();
    const periodos = balance?.periodos ?? [];
    const agrupar = balance?.agrupar ?? 'mes';
    const total = periodos.length;
    const monedaActual = this.moneda();

    const etiquetasX = periodos.map((p, i) =>
      formatearEtiquetaXBalance(p, i, total, agrupar),
    );

    const datosIngresos = periodos.map((p) => ({
      value: p.ingresos,
      importeOriginal: p.ingresos,
      tituloPeriodo: obtenerTituloFlotanteBalance(p, agrupar),
    }));

    const datosGastos = periodos.map((p) => ({
      value: p.gastos,
      importeOriginal: p.gastos,
      tituloPeriodo: obtenerTituloFlotanteBalance(p, agrupar),
    }));

    // Anchura de barra según §8.6
    const barMaxWidth = 14;
    const barMinWidth = agrupar === 'dia' ? 3 : undefined;

    return {
      animation: false,
      grid: {
        top: 16,
        bottom: 28,
        left: 8,
        right: 8,
        containLabel: true,
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'none',
        },
      },
      xAxis: {
        type: 'category',
        data: etiquetasX,
        axisTick: { show: false },
        axisLine: {
          lineStyle: {
            color: 'var(--color-divisor)',
            width: 1,
          },
        },
        axisLabel: {
          interval: 0,
          fontSize: 11,
          color: 'var(--color-texto-2)',
          lineHeight: 14,
        },
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        splitNumber: 4,
        splitLine: {
          lineStyle: {
            color: 'var(--color-divisor)',
            width: 1,
          },
        },
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          fontSize: 11,
          color: 'var(--color-texto-2)',
          formatter: (val: number) => {
            const redondeado = Math.round(val);
            if (redondeado === 0) return `0 ${resolverSimboloMoneda(monedaActual)}`;
            const entero = String(redondeado).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
            return `${entero} ${resolverSimboloMoneda(monedaActual)}`;
          },
        },
      },
      series: [
        {
          name: 'Ingresos',
          type: 'bar',
          barGap: '0%',
          barMaxWidth,
          ...(barMinWidth ? { barMinWidth } : {}),
          itemStyle: {
            color: 'var(--color-ingreso)',
            borderRadius: [3, 3, 0, 0],
          },
          data: datosIngresos,
        },
        {
          name: 'Gastos',
          type: 'bar',
          barMaxWidth,
          ...(barMinWidth ? { barMinWidth } : {}),
          itemStyle: {
            color: 'var(--color-gasto)',
            borderRadius: [3, 3, 0, 0],
          },
          data: datosGastos,
        },
      ],
    };
  });

  /**
   * Cambia el tipo de gráfico mostrado. Conserva la temporalidad y tipo vigentes (RF-189).
   */
  alCambiarGrafico(nuevo: TipoGraficoAnalisis | null): void {
    if (this.estaVacio()) return;
    if (nuevo) {
      this.graficoActivo.set(nuevo);
      this.analisisStore.setGraficoActivo?.(nuevo);
    }
  }

  abrirDetalleGrupo(): void {
    const p = this.periodo();
    void this.router.navigate(['/analisis/detalle'], {
      queryParams: escribirParametrosTablon({
        tipo: this.tipo(),
        temporalidad: this.temporalidad(),
        desde: p.desde,
        hasta: p.hasta,
      }),
    });
  }

  abrirPanelPeriodo(): void {
    if (this.estaVacio()) return;
    this.panelPeriodoAbierto.set(true);
  }

  cerrarPanelPeriodo(): void {
    this.panelPeriodoAbierto.set(false);
  }

  alAplicarPeriodo(aplicado: PeriodoAplicado): void {
    this.panelPeriodoAbierto.set(false);
    void this.analisisStore.setPeriodo(
      aplicado.temporalidad,
      aplicado.desde,
      aplicado.hasta,
    );
  }

  /**
   * Cambia el tipo de movimiento activo para el análisis por grupo (RF-202).
   */
  alCambiarTipo(tipo: TipoMovimiento): void {
    void this.analisisStore.setTipo(tipo);
  }

  reintentarBalance(): void {
    void this.analisisStore.cargarBalance(this.temporalidad(), this.periodo());
  }

  reintentarReparto(): void {
    void this.analisisStore.cargarReparto(
      this.temporalidad(),
      this.tipo(),
      this.periodo(),
    );
  }
}
