import {
  Component,
  ElementRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import type { ECharts, EChartsCoreOption } from 'echarts/core';
import { NgxEchartsDirective } from 'ngx-echarts';

import { CatalogosService } from '../../core/catalogos.service';
import {
  construirEtiquetaFlotanteHtml,
  convertirSeriesAGeometria,
} from './conversor-geometria';
import {
  TokensGrafico,
  leerTokensGrafico,
  resolverVariablesEnObjeto,
} from './tokens-tema';

/**
 * Envoltorio reutilizable de ngx-echarts según D-44, DESIGN.md §8.6 y plan.md §4.1.
 *
 * Características:
 * - Solo Grafico convierte las cadenas a número, y exclusivamente para la geometría (D-44, revisión D-24).
 *   Las pantallas pasan las cadenas de la API tal como llegan, sin operar con importes.
 * - Renderizado en SVG (más nítido y accesible en pruebas).
 * - Colores leídos de las variables CSS de DESIGN.md (ninguno en TypeScript).
 * - Tipografía institucional (Plus Jakarta Sans).
 * - animation: false en toda la configuración.
 * - Etiqueta flotante según §8.6 que formatea los importes a partir de las cadenas originales de la API.
 * - Lienzo de ECharts con aria-hidden="true" (la accesibilidad de los datos la da TablaOculta, RF-205);
 *   cuando recibe foco por teclado, el contenedor expuesto tiene nombre accesible sin estar dentro de aria-hidden.
 * - Recorrido por teclado con flechas que despacha highlight y showTip.
 * - autoResize activo para cambios de anchura responsive.
 * - Basado íntegramente en señales sin Zone.js.
 */
@Component({
  selector: 'app-grafico',
  standalone: true,
  imports: [NgxEchartsDirective],
  template: `
    <div
      class="grafico-contenedor w-full h-full focus:outline-none focus-visible:outline-2 focus-visible:outline-tinta focus-visible:outline-offset-2 rounded-sm"
      [attr.tabindex]="conFoco() ? 0 : null"
      [attr.role]="conFoco() ? 'region' : null"
      [attr.aria-label]="conFoco() ? etiquetaAccesible() : null"
      (keydown)="manejarTeclado($event)"
      (blur)="alPerderFoco()"
    >
      <div
        echarts
        aria-hidden="true"
        [options]="opcionesResueltas()"
        [initOpts]="initOpts"
        [autoResize]="autoResize()"
        (chartInit)="alInicializar($event)"
        class="w-full h-full"
      ></div>
    </div>
  `,
  host: {
    class: 'block w-full h-full',
    '[attr.aria-hidden]': 'conFoco() ? null : "true"',
    '(window:resize)': 'alRedimensionar()',
  },
})
export class GraficoComponent {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly catalogosService = inject(CatalogosService, { optional: true });

  readonly opciones = input.required<EChartsCoreOption>();
  readonly autoResize = input<boolean>(true);
  readonly conFoco = input<boolean>(true);
  readonly etiquetaAccesible = input<string>(
    'Gráfico. Los datos están en la tabla siguiente.',
  );
  readonly totalElementos = input<number | null>(null);
  readonly moneda = input<string>('EUR');

  readonly chartInit = output<ECharts>();
  readonly seleccionCambiada = output<number>();

  readonly tokens: TokensGrafico = leerTokensGrafico(this.elementRef.nativeElement);

  readonly initOpts = {
    renderer: 'svg' as const,
  };

  private instanciaEcharts: ECharts | null = null;
  private readonly indiceActualSignal = signal<number | null>(null);
  readonly indiceActual = this.indiceActualSignal.asReadonly();

  readonly opcionesResueltas = computed<EChartsCoreOption>(() => {
    const opsRaw = this.opciones();
    const ops = resolverVariablesEnObjeto(opsRaw, this.elementRef.nativeElement);
    const fontFamily = this.tokens.fontSans || undefined;

    // Conversión exclusiva para la geometría (D-44, plan.md §4.1)
    const seriesConvertidas = convertirSeriesAGeometria(ops['series']);

    const tooltipOriginal = ops['tooltip'];
    const tooltipObj =
      typeof tooltipOriginal === 'object' && tooltipOriginal !== null
        ? (tooltipOriginal as Record<string, unknown>)
        : null;
    const tooltipHabilitado =
      tooltipOriginal !== false && tooltipObj?.['show'] !== false;

    let baseTooltip: Record<string, unknown> | false = false;
    if (tooltipHabilitado) {
      const objetoConfig = tooltipObj ?? {};
      const tieneFormatter =
        typeof objetoConfig['formatter'] === 'function' ||
        typeof objetoConfig['formatter'] === 'string';

      baseTooltip = {
        renderMode: 'html' as const,
        confine: true,
        className: 'grafico-tooltip',
        backgroundColor: this.tokens.tarjeta || undefined,
        borderColor: this.tokens.divisor || undefined,
        borderWidth: 1,
        padding: [8, 10],
        textStyle: {
          fontFamily,
          color: this.tokens.tinta || undefined,
        },
        ...objetoConfig,
        // Si no se aporta un formateador propio, usar el formateador oficial de §8.6 basado en cadenas
        formatter: tieneFormatter
          ? objetoConfig['formatter']
          : (params: unknown) =>
              construirEtiquetaFlotanteHtml(
                params,
                this.moneda(),
                this.tokens,
                this.catalogosService?.monedas() ?? [],
              ),
      };
    }

    return {
      ...ops,
      series: seriesConvertidas as EChartsCoreOption['series'],
      animation: false,
      textStyle: {
        fontFamily,
        ...(ops['textStyle'] ?? {}),
      },
      tooltip: baseTooltip,
    };
  });

  alInicializar(chart: ECharts): void {
    this.instanciaEcharts = chart;
    this.chartInit.emit(chart);
  }

  obtenerInstancia(): ECharts | null {
    return this.instanciaEcharts;
  }

  private obtenerTotal(): number {
    const totalExplicit = this.totalElementos();
    if (totalExplicit !== null && totalExplicit >= 0) {
      return totalExplicit;
    }
    const ops = this.opciones();
    if (!ops) {
      return 0;
    }
    const xAxisVal = ops['xAxis'];
    if (xAxisVal) {
      const xAxis = Array.isArray(xAxisVal) ? xAxisVal[0] : xAxisVal;
      if (
        xAxis &&
        typeof xAxis === 'object' &&
        'data' in xAxis &&
        Array.isArray(xAxis['data'])
      ) {
        return xAxis['data'].length;
      }
    }
    const seriesVal = ops['series'];
    if (seriesVal && Array.isArray(seriesVal) && seriesVal.length > 0) {
      const firstSeries = seriesVal[0];
      if (
        firstSeries &&
        typeof firstSeries === 'object' &&
        'data' in firstSeries &&
        Array.isArray(firstSeries['data'])
      ) {
        return firstSeries['data'].length;
      }
    }
    return 0;
  }

  manejarTeclado(event: KeyboardEvent): void {
    if (!this.instanciaEcharts) {
      return;
    }
    const total = this.obtenerTotal();
    if (total <= 0) {
      return;
    }

    const actual = this.indiceActualSignal();
    let nuevo: number | null = null;

    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault();
        nuevo = actual === null ? 0 : (actual + 1) % total;
        break;
      case 'ArrowLeft':
        event.preventDefault();
        nuevo = actual === null ? total - 1 : (actual - 1 + total) % total;
        break;
      case 'Escape':
        if (actual !== null) {
          event.preventDefault();
        }
        this.limpiarSeleccion();
        return;
      default:
        return;
    }

    if (nuevo !== null) {
      this.seleccionarElemento(nuevo);
    }
  }

  alPerderFoco(): void {
    this.limpiarSeleccion();
  }

  alRedimensionar(): void {
    this.limpiarSeleccion();
  }

  private limpiarSeleccion(): void {
    if (
      this.instanciaEcharts &&
      typeof this.instanciaEcharts.dispatchAction === 'function'
    ) {
      this.instanciaEcharts.dispatchAction({ type: 'downplay' });
      this.instanciaEcharts.dispatchAction({ type: 'hideTip' });
    }
    this.indiceActualSignal.set(null);
  }

  seleccionarElemento(indice: number): void {
    if (
      !this.instanciaEcharts ||
      typeof this.instanciaEcharts.dispatchAction !== 'function'
    ) {
      return;
    }
    const ops = this.opciones();
    const seriesVal = ops['series'];
    const seriesCount = Array.isArray(seriesVal) ? seriesVal.length : 1;

    this.instanciaEcharts.dispatchAction({
      type: 'downplay',
    });

    for (let s = 0; s < seriesCount; s++) {
      this.instanciaEcharts.dispatchAction({
        type: 'highlight',
        seriesIndex: s,
        dataIndex: indice,
      });
    }

    this.instanciaEcharts.dispatchAction({
      type: 'showTip',
      seriesIndex: 0,
      dataIndex: indice,
    });

    this.indiceActualSignal.set(indice);
    this.seleccionCambiada.emit(indice);
  }
}
