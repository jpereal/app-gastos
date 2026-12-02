import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { ECharts, EChartsCoreOption } from 'echarts/core';
import { provideEchartsCore } from 'ngx-echarts';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  construirEtiquetaFlotanteHtml,
  convertirSeriesAGeometria,
  formatearPorcentaje,
} from './conversor-geometria';
import { GraficoComponent } from './grafico.component';
import { leerTokensGrafico, leerVariableCss } from './tokens-tema';

@Component({
  standalone: true,
  imports: [GraficoComponent],
  template: `
    <app-grafico
      [opciones]="opciones"
      [conFoco]="conFoco"
      [totalElementos]="totalElementos"
      [moneda]="moneda"
      (chartInit)="alInicializar($event)"
      (seleccionCambiada)="alCambiarSeleccion($event)"
    />
  `,
})
class ComponentePrueba {
  // Las pantallas pasan las cadenas de la API tal como llegan (D-44, plan.md §4.1)
  opciones: EChartsCoreOption = {
    xAxis: {
      data: ['T1 2026', 'T2 2026', 'T3 2026'],
    },
    yAxis: {},
    series: [
      {
        name: 'Ingresos',
        type: 'bar',
        data: ['100.50', '200.00', '300.75'],
      },
      {
        name: 'Gastos',
        type: 'bar',
        data: ['150.25', '250.00', '350.50'],
      },
    ],
  };
  conFoco = true;
  totalElementos: number | null = null;
  moneda = 'EUR';
  instanciaRecibida: ECharts | null = null;
  seleccionRecibida: number | null = null;

  alInicializar(chart: ECharts): void {
    this.instanciaRecibida = chart;
  }

  alCambiarSeleccion(indice: number): void {
    this.seleccionRecibida = indice;
  }
}

describe('GraficoComponent (T287, D-44, RF-204, DESIGN.md §8.6)', () => {
  beforeEach(() => {
    // Definir variables CSS del tema en el elemento raíz para simular el tema de Tailwind 4
    document.documentElement.style.setProperty('--color-tinta', '#0E3F4A');
    document.documentElement.style.setProperty('--color-texto-2', '#4D5E63');
    document.documentElement.style.setProperty('--color-divisor', '#E4EAEB');
    document.documentElement.style.setProperty('--color-tarjeta', '#FFFFFF');
    document.documentElement.style.setProperty('--color-ingreso', '#1E6B52');
    document.documentElement.style.setProperty('--color-gasto', '#B23A48');
    document.documentElement.style.setProperty('--color-borde', '#7F8E92');
    document.documentElement.style.setProperty(
      '--font-sans',
      "'Plus Jakarta Sans', system-ui, sans-serif",
    );
  });

  it('lee los tokens de color y tipografía de las variables CSS del tema sin colores en TS (D-44)', () => {
    const tokens = leerTokensGrafico();
    expect(tokens.tinta).toBe('#0E3F4A');
    expect(tokens.texto2).toBe('#4D5E63');
    expect(tokens.divisor).toBe('#E4EAEB');
    expect(tokens.tarjeta).toBe('#FFFFFF');
    expect(tokens.ingreso).toBe('#1E6B52');
    expect(tokens.gasto).toBe('#B23A48');
    expect(tokens.fontSans).toBe("'Plus Jakarta Sans', system-ui, sans-serif");

    // Comprobar también el helper genérico leerVariableCss
    expect(leerVariableCss('--color-borde')).toBe('#7F8E92');
  });

  describe('Conversión de importes exclusiva en Grafico (D-44, plan.md §4.1, H-01)', () => {
    it('convierte cadenas de importe a número únicamente para la geometría y preserva la cadena original', () => {
      const seriesEntrada = [
        {
          name: 'Gastos',
          type: 'bar',
          data: ['1234.56', '0.00', '98.50'],
        },
        {
          name: 'Reparto',
          type: 'pie',
          data: [
            { name: 'Alimentación', value: '450.20', porcentaje: '35' },
            { name: 'Hogar', value: '800.00', porcentaje: '65' },
          ],
        },
      ];

      const res = convertirSeriesAGeometria(seriesEntrada) as Array<Record<string, unknown>>;
      expect(res).toHaveLength(2);

      // Primera serie (barras): valores convertidos a number para geometría
      const dataBarras = res[0]!['data'] as Array<Record<string, unknown>>;
      expect(dataBarras[0]!['value']).toBe(1234.56);
      expect(dataBarras[0]!['importeOriginal']).toBe('1234.56');
      expect(dataBarras[1]!['value']).toBe(0);
      expect(dataBarras[1]!['importeOriginal']).toBe('0.00');

      // Segunda serie (circular): objetos con value convertido a number
      const dataCircular = res[1]!['data'] as Array<Record<string, unknown>>;
      expect(dataCircular[0]!['value']).toBe(450.2);
      expect(dataCircular[0]!['importeOriginal']).toBe('450.20');
      expect(dataCircular[1]!['value']).toBe(800);
      expect(dataCircular[1]!['importeOriginal']).toBe('800.00');
    });

    it('construirEtiquetaFlotanteHtml formatea los importes desde la cadena original y nunca desde number', () => {
      const tokens = leerTokensGrafico();

      // Formato para balance (array de parámetros con axis tooltip)
      const paramsBalance = [
        {
          axisValueLabel: 'Noviembre 2026',
          seriesName: 'Ingresos',
          data: { value: 1250, importeOriginal: '1250.00' },
        },
        {
          axisValueLabel: 'Noviembre 2026',
          seriesName: 'Gastos',
          data: { value: 980.5, importeOriginal: '980.50' },
        },
      ];

      const htmlBalance = construirEtiquetaFlotanteHtml(paramsBalance, 'EUR', tokens);
      expect(htmlBalance).toContain('Noviembre 2026');
      expect(htmlBalance).toContain('1.250,00\u00A0€');
      expect(htmlBalance).toContain('980,50\u00A0€');
      expect(htmlBalance).toContain('↙');
      expect(htmlBalance).toContain('↗');

      // Formato para reparto por grupo (objeto de parámetro con item tooltip)
      const paramReparto = {
        name: 'Alimentación',
        color: '#008C9E',
        data: { value: 450.2, importeOriginal: '450.20', porcentaje: '38.20' },
      };

      const htmlReparto = construirEtiquetaFlotanteHtml(paramReparto, 'EUR', tokens);
      expect(htmlReparto).toContain('Alimentación');
      expect(htmlReparto).toContain('450,20\u00A0€');
      expect(htmlReparto).toContain('38\u00A0%');
    });

    it('resuelve el símbolo de moneda desde el catálogo como ImportePipe (M-16)', () => {
      const tokens = leerTokensGrafico();
      const catalogo = [
        { codMoneda: 'EUR', simbolo: '€' },
        { codMoneda: 'JPY', simbolo: '¥' },
      ];
      const param = {
        name: 'Ocio',
        color: '#70318A',
        data: { value: 1200, importeOriginal: '1200.00', porcentaje: '50.00' },
      };

      const html = construirEtiquetaFlotanteHtml(param, 'JPY', tokens, catalogo);
      expect(html).toContain('1.200,00\u00A0¥');
    });

    it('formatea el porcentaje según DESIGN.md §8.6 y no recurre a percent de ECharts (H-06)', () => {
      expect(formatearPorcentaje('38.20')).toBe('38\u00A0%');
      expect(formatearPorcentaje('0.45')).toBe('<1\u00A0%');
      expect(formatearPorcentaje('0.01')).toBe('<1\u00A0%');
      expect(formatearPorcentaje('99.80')).toBe('100\u00A0%');
      expect(formatearPorcentaje('0.00')).toBe('<1\u00A0%');
      expect(formatearPorcentaje(undefined)).toBe('');

      // Verificar que si el dato no trae porcentaje de la API, la etiqueta NO muestra porcentaje ni usa percent
      const tokens = leerTokensGrafico();
      const paramSinPorcentaje = {
        name: 'Hogar',
        color: '#008C9E',
        percent: 42.5, // ECharts percent calculado a partir de números
        data: { value: 100, importeOriginal: '100.00' }, // Sin propiedad porcentaje de la API
      };

      const html = construirEtiquetaFlotanteHtml(paramSinPorcentaje, 'EUR', tokens);
      expect(html).not.toContain('%');
      expect(html).not.toContain('42.5');
      expect(html).not.toContain('43');
    });

    it('escapa caracteres especiales de HTML en nombres y títulos de la etiqueta flotante (H-05)', () => {
      const tokens = leerTokensGrafico();

      const paramConHtml = {
        name: '<script>alert("xss")</script> & "Ocio"',
        color: '#008C9E',
        data: { value: 100, importeOriginal: '100.00', porcentaje: '10' },
      };

      const html = construirEtiquetaFlotanteHtml(paramConHtml, 'EUR', tokens);
      expect(html).not.toContain('<script>');
      expect(html).toContain('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &quot;Ocio&quot;');

      const paramsBalanceConHtml = [
        {
          axisValueLabel: '<b>T1 2026</b>',
          seriesName: '<Ingresos & Extras>',
          data: { value: 100, importeOriginal: '100.00' },
        },
      ];

      const htmlBalance = construirEtiquetaFlotanteHtml(paramsBalanceConHtml, 'EUR', tokens);
      expect(htmlBalance).not.toContain('<b>');
      expect(htmlBalance).toContain('&lt;b&gt;T1 2026&lt;/b&gt;');
      expect(htmlBalance).toContain('&lt;Ingresos &amp; Extras&gt;');
    });
  });

  describe('Configuración y accesibilidad', () => {
    let fixture: ComponentFixture<ComponentePrueba>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [ComponentePrueba],
        providers: [
          provideEchartsCore({
            echarts: () =>
              import('echarts/core').then(async (echarts) => {
                const [
                  { BarChart, LineChart, PieChart },
                  { GridComponent, TooltipComponent },
                  { SVGRenderer },
                ] = await Promise.all([
                  import('echarts/charts'),
                  import('echarts/components'),
                  import('echarts/renderers'),
                ]);
                echarts.use([
                  BarChart,
                  PieChart,
                  LineChart,
                  GridComponent,
                  TooltipComponent,
                  SVGRenderer,
                ]);
                return echarts;
              }),
          }),
        ],
      }).compileComponents();

      fixture = TestBed.createComponent(ComponentePrueba);
      await fixture.whenStable();
    });

    it('el lienzo de ECharts tiene aria-hidden="true" y ningún elemento con foco queda dentro de aria-hidden (RF-205, M-14)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const host = el.querySelector('app-grafico');
      const contenedor = el.querySelector('.grafico-contenedor');
      const lienzo = el.querySelector('[echarts]');

      expect(host?.getAttribute('aria-hidden')).toBeNull();
      expect(contenedor).not.toBeNull();
      expect(contenedor?.getAttribute('aria-hidden')).toBeNull();
      expect(contenedor?.getAttribute('role')).toBe('region');
      expect(contenedor?.getAttribute('aria-label')).toBe(
        'Gráfico. Los datos están en la tabla siguiente.',
      );
      expect(lienzo?.getAttribute('aria-hidden')).toBe('true');
      expect(el.querySelector('[aria-hidden="true"] [tabindex="0"]')).toBeNull();
    });

    it('tiene tabindex="0" si conFoco es true y null con aria-hidden en el anfitrión si conFoco es false (DESIGN.md §8.6, §8.22, M-14)', async () => {
      const el = fixture.nativeElement as HTMLElement;
      const host = el.querySelector('app-grafico');
      const contenedor = el.querySelector('.grafico-contenedor');
      expect(contenedor?.getAttribute('tabindex')).toBe('0');
      expect(host?.getAttribute('aria-hidden')).toBeNull();

      fixture.componentInstance.conFoco = false;
      fixture.changeDetectorRef.markForCheck();
      await fixture.whenStable();

      expect(contenedor?.getAttribute('tabindex')).toBeNull();
      expect(contenedor?.getAttribute('role')).toBeNull();
      expect(contenedor?.getAttribute('aria-label')).toBeNull();
      expect(host?.getAttribute('aria-hidden')).toBe('true');
    });

    it('aplica render SVG, animation: false y la tipografía de DESIGN.md §4 en opcionesResueltas (D-44)', () => {
      const graficoCmp = fixture.debugElement.children[0].componentInstance as GraficoComponent;
      expect(graficoCmp.initOpts.renderer).toBe('svg');

      const opcionesResueltas = graficoCmp.opcionesResueltas();
      expect(opcionesResueltas.animation).toBe(false);
      const textStyle = opcionesResueltas['textStyle'] as Record<string, unknown> | undefined;
      expect(textStyle?.['fontFamily']).toBe("'Plus Jakarta Sans', system-ui, sans-serif");

      // Comprobar que las series fueron convertidas a number en opcionesResueltas
      const seriesRes = opcionesResueltas['series'] as Array<Record<string, unknown>>;
      const primerDato = (seriesRes[0]!['data'] as Array<Record<string, unknown>>)[0]!;
      expect(primerDato['value']).toBe(100.5);
      expect(primerDato['importeOriginal']).toBe('100.50');
    });

    it('configura la etiqueta flotante con renderMode html y la clase grafico-tooltip (DESIGN.md §8.6)', () => {
      const graficoCmp = fixture.debugElement.children[0].componentInstance as GraficoComponent;
      const opcionesResueltas = graficoCmp.opcionesResueltas();
      const tooltip = opcionesResueltas['tooltip'] as Record<string, unknown>;

      expect(tooltip).toBeDefined();
      expect(tooltip['renderMode']).toBe('html');
      expect(tooltip['confine']).toBe(true);
      expect(tooltip['className']).toBe('grafico-tooltip');
      expect(tooltip['padding']).toEqual([8, 10]);
      expect(typeof tooltip['formatter']).toBe('function');
    });

    it('no genera etiqueta flotante cuando tooltip es false o { show: false } (H-05)', async () => {
      const gFixture = TestBed.createComponent(GraficoComponent);
      gFixture.componentRef.setInput('opciones', {
        xAxis: { data: ['A', 'B'] },
        yAxis: {},
        series: [{ type: 'line', data: ['10', '20'] }],
        tooltip: false,
      });
      await gFixture.whenStable();
      expect(gFixture.componentInstance.opcionesResueltas()['tooltip']).toBe(false);

      gFixture.componentRef.setInput('opciones', {
        xAxis: { data: ['A', 'B'] },
        yAxis: {},
        series: [{ type: 'line', data: ['10', '20'] }],
        tooltip: { show: false },
      });
      await gFixture.whenStable();
      expect(gFixture.componentInstance.opcionesResueltas()['tooltip']).toBe(false);
    });
  });

  describe('Navegación por teclado (DESIGN.md §8.6)', () => {
    let graficoCmp: GraficoComponent;
    let mockEcharts: { dispatchAction: ReturnType<typeof vi.fn> };

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [GraficoComponent],
        providers: [
          provideEchartsCore({
            echarts: () => import('echarts/core'),
          }),
        ],
      }).compileComponents();

      const fixture = TestBed.createComponent(GraficoComponent);
      fixture.componentRef.setInput('opciones', {
        xAxis: { data: ['Ene', 'Feb', 'Mar', 'Abr'] },
        yAxis: {},
        series: [{ type: 'bar', data: ['10.00', '20.00', '30.00', '40.00'] }],
      });
      await fixture.whenStable();

      graficoCmp = fixture.componentInstance;
      mockEcharts = { dispatchAction: vi.fn() };
      graficoCmp.alInicializar(mockEcharts as unknown as ECharts);
    });

    it('ArrowRight avanza secuencialmente y despacha highlight y showTip', () => {
      const eventoDer = new KeyboardEvent('keydown', { key: 'ArrowRight' });
      graficoCmp.manejarTeclado(eventoDer);

      expect(graficoCmp.indiceActual()).toBe(0);
      expect(mockEcharts.dispatchAction).toHaveBeenCalledWith({ type: 'downplay' });
      expect(mockEcharts.dispatchAction).toHaveBeenCalledWith({
        type: 'highlight',
        seriesIndex: 0,
        dataIndex: 0,
      });
      expect(mockEcharts.dispatchAction).toHaveBeenCalledWith({
        type: 'showTip',
        seriesIndex: 0,
        dataIndex: 0,
      });

      // Segunda pulsación: avanza al índice 1
      graficoCmp.manejarTeclado(eventoDer);
      expect(graficoCmp.indiceActual()).toBe(1);
    });

    it('ArrowLeft retrocede con ciclo continuo', () => {
      // Desde el inicio sin selección previa, ArrowLeft va al último índice (3)
      const eventoIzq = new KeyboardEvent('keydown', { key: 'ArrowLeft' });
      graficoCmp.manejarTeclado(eventoIzq);
      expect(graficoCmp.indiceActual()).toBe(3);

      // Segunda pulsación: retrocede al índice 2
      graficoCmp.manejarTeclado(eventoIzq);
      expect(graficoCmp.indiceActual()).toBe(2);
    });

    it('no intercepta ArrowUp, ArrowDown, Home ni End (DESIGN.md §8.6, M-15)', () => {
      for (const key of ['ArrowUp', 'ArrowDown', 'Home', 'End']) {
        const evento = new KeyboardEvent('keydown', { key, cancelable: true });
        graficoCmp.manejarTeclado(evento);
        expect(evento.defaultPrevented).toBe(false);
      }
      expect(graficoCmp.indiceActual()).toBeNull();
      expect(mockEcharts.dispatchAction).not.toHaveBeenCalled();
    });

    it('Escape cierra la etiqueta, quita el resaltado y olvida la posición (M-15)', () => {
      graficoCmp.seleccionarElemento(1);
      expect(graficoCmp.indiceActual()).toBe(1);
      mockEcharts.dispatchAction.mockClear();

      const eventoEsc = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
      graficoCmp.manejarTeclado(eventoEsc);

      expect(eventoEsc.defaultPrevented).toBe(true);
      expect(graficoCmp.indiceActual()).toBeNull();
      expect(mockEcharts.dispatchAction).toHaveBeenCalledWith({ type: 'downplay' });
      expect(mockEcharts.dispatchAction).toHaveBeenCalledWith({ type: 'hideTip' });
    });

    it('al perder el foco cierra la etiqueta, quita el resaltado y olvida la posición (M-15)', () => {
      graficoCmp.seleccionarElemento(2);
      expect(graficoCmp.indiceActual()).toBe(2);
      mockEcharts.dispatchAction.mockClear();

      graficoCmp.alPerderFoco();

      expect(graficoCmp.indiceActual()).toBeNull();
      expect(mockEcharts.dispatchAction).toHaveBeenCalledWith({ type: 'downplay' });
      expect(mockEcharts.dispatchAction).toHaveBeenCalledWith({ type: 'hideTip' });
    });

    it('al redimensionar la ventana cierra la etiqueta y quita el resaltado (M-27)', () => {
      graficoCmp.seleccionarElemento(2);
      expect(graficoCmp.indiceActual()).toBe(2);
      mockEcharts.dispatchAction.mockClear();

      window.dispatchEvent(new Event('resize'));

      expect(graficoCmp.indiceActual()).toBeNull();
      expect(mockEcharts.dispatchAction).toHaveBeenCalledWith({ type: 'downplay' });
      expect(mockEcharts.dispatchAction).toHaveBeenCalledWith({ type: 'hideTip' });
    });

    it('resalta todas las series cuando el gráfico tiene múltiples series (balance de movimientos)', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [GraficoComponent],
        providers: [
          provideEchartsCore({
            echarts: () => import('echarts/core'),
          }),
        ],
      }).compileComponents();

      const fixture2 = TestBed.createComponent(GraficoComponent);
      fixture2.componentRef.setInput('opciones', {
        xAxis: { data: ['Ene', 'Feb'] },
        yAxis: {},
        series: [
          { type: 'bar', data: ['10.00', '20.00'] },
          { type: 'bar', data: ['15.00', '25.00'] },
        ],
      });
      await fixture2.whenStable();

      const cmp2 = fixture2.componentInstance;
      const mockEcharts2 = { dispatchAction: vi.fn() };
      cmp2.alInicializar(mockEcharts2 as unknown as ECharts);

      cmp2.seleccionarElemento(0);
      expect(mockEcharts2.dispatchAction).toHaveBeenCalledWith({
        type: 'highlight',
        seriesIndex: 0,
        dataIndex: 0,
      });
      expect(mockEcharts2.dispatchAction).toHaveBeenCalledWith({
        type: 'highlight',
        seriesIndex: 1,
        dataIndex: 0,
      });
    });
  });
});
