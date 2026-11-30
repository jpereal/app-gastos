import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import type { EChartsCoreOption } from 'echarts/core';
import type { Agrupacion, PeriodoBalance } from '@gastos/shared';

import { VistaService } from '../../../core/ui/vista.service';
import { ChipComponent } from '../../../shared/chip/chip.component';
import {
  escaparHtml,
  formatearImporteCadena,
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
import { type Temporalidad } from '../../../shared/ventanas-analisis';
import { AnalisisStore } from '../analisis.store';
import { MovimientosStore } from '../movimientos.store';

/**
 * Tipos de gráfico seleccionables en el desplegable de análisis (RF-189, DESIGN.md §8.6).
 */
export type TipoGraficoAnalisis = 'balance' | 'grupos';

/**
 * Formatea la etiqueta visible en el eje horizontal según DESIGN.md §8.6.
 * - Trimestral: «T1 2026», en los seis.
 * - Mensual: mes abreviado en minúsculas («ene», «feb»…), con el año debajo solo en enero y en el primer mes de la ventana.
 * - Diario: número del día en uno de cada siete hacia atrás, y mes abreviado en el primero de la ventana y cada día 1.
 */
export function formatearEtiquetaXBalance(
  periodo: PeriodoBalance,
  index: number,
  total: number,
  agrupar: Agrupacion,
): string {
  if (agrupar === 'trimestre') {
    const partes = periodo.periodo.split('-');
    const anio = partes[0] || '2026';
    const tStr = partes[1] || 'T1';
    return `${tStr} ${anio}`;
  }

  if (agrupar === 'mes') {
    const partes = periodo.periodo.split('-');
    const anio = partes[0] || '2026';
    const mesNum = parseInt(partes[1] || '1', 10);
    const mesAbrev = MESES_ABREVIADOS[mesNum - 1] || '';
    if (index === 0 || mesNum === 1) {
      return `${mesAbrev}\n${anio}`;
    }
    return mesAbrev;
  }

  // agrupar === 'dia'
  const partes = periodo.periodo.split('-');
  const diaNum = parseInt(partes[2] || '1', 10);
  const mesNum = parseInt(partes[1] || '1', 10);
  const mesAbrev = MESES_ABREVIADOS[mesNum - 1] || '';
  const diasDesdeFin = total - 1 - index;

  if (index === 0 || diaNum === 1) {
    return `${diaNum}\n${mesAbrev}`;
  }
  if (diasDesdeFin % 7 === 0) {
    return `${diaNum}`;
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
  if (agrupar === 'trimestre') {
    const partes = periodo.periodo.split('-');
    const anio = partes[0] || '2026';
    const tStr = partes[1] || 'T1';
    return `${tStr} ${anio}`;
  }

  if (agrupar === 'mes') {
    const partes = periodo.periodo.split('-');
    const anio = partes[0] || '2026';
    const mesNum = parseInt(partes[1] || '1', 10);
    const nombreMes = obtenerNombreMes(
      `${anio}-${String(mesNum).padStart(2, '0')}-01`,
    );
    return `${nombreMes} ${anio}`;
  }

  const partes = periodo.periodo.split('-');
  const anio = partes[0] || '2026';
  const mesNum = parseInt(partes[1] || '1', 10);
  const diaNum = parseInt(partes[2] || '1', 10);
  const mesAbrev = MESES_ABREVIADOS[mesNum - 1] || '';
  return `${diaNum} ${mesAbrev} ${anio}`;
}

/**
 * Construye el contenido HTML de la etiqueta flotante del balance (DESIGN.md §8.6, §11.3).
 */
export function construirTooltipBalanceHtml(
  titulo: string,
  params: unknown[],
  moneda: string,
): string {
  const filas = params
    .map((pRaw) => {
      const p = pRaw as Record<string, unknown>;
      const dataObj = p['data'] as Record<string, unknown> | undefined;
      const importeStr = (dataObj?.['importeOriginal'] ?? p['value'] ?? '0') as string;
      const importeFmt = formatearImporteCadena(String(importeStr), moneda);
      const nombreSerie = (p['seriesName'] ?? '') as string;
      const esIngreso = nombreSerie.toLowerCase().includes('ingreso');
      const flecha = esIngreso ? '↙' : '↗';
      const colorFlecha = esIngreso
        ? 'var(--color-ingreso, #1E6B52)'
        : 'var(--color-gasto, #B23A48)';

      return `
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 16px;">
          <span style="display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600; color: var(--color-texto-2, #4D5E63);">
            <span style="color: ${colorFlecha};">${flecha}</span>
            <span>${escaparHtml(nombreSerie)}</span>
          </span>
          <span style="font-size: 15px; font-weight: 600; color: var(--color-tinta, #0E3F4A); font-variant-numeric: tabular-nums;">
            ${importeFmt}
          </span>
        </div>
      `;
    })
    .join('');

  return `
    <div style="display: flex; flex-direction: column; gap: 6px; font-family: var(--font-sans, 'Plus Jakarta Sans', sans-serif);">
      <div style="font-size: 12px; font-weight: 600; color: var(--color-texto-2, #4D5E63); line-height: 16px;">
        ${escaparHtml(titulo)}
      </div>
      <div style="display: flex; flex-direction: column; gap: 4px;">
        ${filas}
      </div>
    </div>
  `;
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
    ChipComponent,
    GraficoComponent,
    IconoComponent,
    SelectorComponent,
    TablaOcultaComponent,
  ],
  template: `
    <div class="flex-1 flex flex-col min-h-0 w-full" data-testid="seccion-analisis">
      <!-- Cabecera de controles de análisis (DESIGN.md §8.6) -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0">
        <!-- Selector de gráfico: 260px en escritorio, ancho completo en móvil (§8.6) -->
        <div class="w-full sm:max-w-65" data-testid="selector-tipo-grafico">
          <app-selector
            [opciones]="opcionesGrafico"
            [valor]="graficoActivo()"
            (valorCambiado)="alCambiarGrafico($event)"
            ariaLabel="Gráfico"
            [anchoCompleto]="true"
          />
        </div>

        <!-- Chips de temporalidad en radiogroup (§8.6, §8.11, §11.3) -->
        <div
          role="radiogroup"
          aria-label="Temporalidad"
          class="flex items-center gap-2 overflow-x-auto shrink-0"
          data-testid="grupo-temporalidad"
        >
          <app-chip
            rol="radio"
            [seleccionado]="temporalidad() === 'trimestral'"
            (pulsado)="alCambiarTemporalidad('trimestral')"
            data-testid="chip-temporalidad-trimestral"
          >
            Trimestral
          </app-chip>
          <app-chip
            rol="radio"
            [seleccionado]="temporalidad() === 'mensual'"
            (pulsado)="alCambiarTemporalidad('mensual')"
            data-testid="chip-temporalidad-mensual"
          >
            Mensual
          </app-chip>
          <app-chip
            rol="radio"
            [seleccionado]="temporalidad() === 'diaria'"
            (pulsado)="alCambiarTemporalidad('diaria')"
            data-testid="chip-temporalidad-diaria"
          >
            Diario
          </app-chip>
        </div>
      </div>

      <!-- Vista: Balance de movimientos (RF-201) -->
      @if (graficoActivo() === 'balance') {
        <!-- Leyenda encima del gráfico (§8.6, §11.3) -->
        <div
          class="flex items-center gap-4 mt-3 mb-1 shrink-0"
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
        <div class="flex-1 flex flex-col min-h-60 w-full relative mt-1">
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
        </div>
      } @else {
        <!-- Espacio reservado para «Análisis por grupo» (T295) -->
        <div data-testid="panel-analisis-grupos" class="flex-1 flex flex-col min-h-0 mt-3">
          <!-- T295 implementará el gráfico circular de grupos -->
        </div>
      }
    </div>
  `,
})
export class AnalisisMovimientosComponent {
  protected readonly analisisStore = inject(AnalisisStore);
  protected readonly movimientosStore = inject(MovimientosStore);
  protected readonly vistaService = inject(VistaService);

  // Gráfico actualmente visible ('balance' al entrar, RF-189)
  readonly graficoActivo = signal<TipoGraficoAnalisis>('balance');

  // Selectores de store
  readonly temporalidad = this.analisisStore.temporalidad;
  readonly moneda = this.movimientosStore.codMoneda;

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

  /**
   * Título accesible para la tabla oculta según la temporalidad (DESIGN.md §11.3).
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
    }));

    const datosGastos = periodos.map((p) => ({
      value: p.gastos,
      importeOriginal: p.gastos,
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
          type: 'shadow',
          shadowStyle: {
            color: 'rgba(14, 63, 74, 0.06)',
          },
        },
        formatter: (params: unknown) => {
          if (!Array.isArray(params) || params.length === 0) return '';
          const primer = params[0] as Record<string, unknown>;
          const idx = primer['dataIndex'] as number;
          const p = periodos[idx];
          const tituloPeriodo = p ? obtenerTituloFlotanteBalance(p, agrupar) : '';
          return construirTooltipBalanceHtml(tituloPeriodo, params, monedaActual);
        },
      },
      xAxis: {
        type: 'category',
        data: etiquetasX,
        axisTick: { show: false },
        axisLine: {
          lineStyle: {
            color: 'var(--color-divisor, #E4EAEB)',
            width: 1,
          },
        },
        axisLabel: {
          interval: 0,
          fontSize: 11,
          color: 'var(--color-texto-2, #4D5E63)',
          lineHeight: 14,
        },
      },
      yAxis: {
        type: 'value',
        splitNumber: 4,
        splitLine: {
          lineStyle: {
            color: 'var(--color-divisor, #E4EAEB)',
            width: 1,
          },
        },
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          fontSize: 11,
          color: 'var(--color-texto-2, #4D5E63)',
          formatter: (val: number) => {
            if (val === 0) return `0 ${resolverSimboloMoneda(monedaActual)}`;
            const entero = Math.round(val).toLocaleString('es-ES');
            return `${entero} ${resolverSimboloMoneda(monedaActual)}`;
          },
        },
      },
      series: [
        {
          name: 'Ingresos',
          type: 'bar',
          barGap: '2px',
          barMaxWidth,
          ...(barMinWidth ? { barMinWidth } : {}),
          itemStyle: {
            color: 'var(--color-ingreso, #1E6B52)',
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
            color: 'var(--color-gasto, #B23A48)',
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
    if (nuevo) {
      this.graficoActivo.set(nuevo);
    }
  }

  /**
   * Cambia la temporalidad activa y recarga los datos correspondientes (RF-189).
   */
  alCambiarTemporalidad(temporalidad: Temporalidad): void {
    void this.analisisStore.setTemporalidad(temporalidad);
  }
}
