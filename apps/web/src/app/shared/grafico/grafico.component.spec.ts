import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { ECharts, EChartsCoreOption } from 'echarts/core';
import { provideEchartsCore } from 'ngx-echarts';
import { beforeEach, describe, expect, it, vi } from 'vitest';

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
      (chartInit)="alInicializar($event)"
      (seleccionCambiada)="alCambiarSeleccion($event)"
    />
  `,
})
class ComponentePrueba {
  opciones: EChartsCoreOption = {
    xAxis: {
      data: ['T1 2026', 'T2 2026', 'T3 2026'],
    },
    yAxis: {},
    series: [
      {
        type: 'bar',
        data: [100, 200, 300],
      },
      {
        type: 'bar',
        data: [150, 250, 350],
      },
    ],
  };
  conFoco = true;
  totalElementos: number | null = null;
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

    it('el contenedor tiene aria-hidden="true" para que los lectores de pantalla usen la tabla oculta (RF-205)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const contenedor = el.querySelector('.grafico-contenedor');
      expect(contenedor).not.toBeNull();
      expect(contenedor?.getAttribute('aria-hidden')).toBe('true');
    });

    it('tiene tabindex="0" si conFoco es true y null si conFoco es false (DESIGN.md §8.6, §8.22)', async () => {
      const el = fixture.nativeElement as HTMLElement;
      const contenedor = el.querySelector('.grafico-contenedor');
      expect(contenedor?.getAttribute('tabindex')).toBe('0');

      fixture.componentInstance.conFoco = false;
      fixture.changeDetectorRef.markForCheck();
      await fixture.whenStable();

      expect(contenedor?.getAttribute('tabindex')).toBeNull();
    });

    it('aplica render SVG, animation: false y la tipografía de DESIGN.md §4 en opcionesResueltas (D-44)', () => {
      const graficoCmp = fixture.debugElement.children[0].componentInstance as GraficoComponent;
      expect(graficoCmp.initOpts.renderer).toBe('svg');

      const opcionesResueltas = graficoCmp.opcionesResueltas();
      expect(opcionesResueltas.animation).toBe(false);
      const textStyle = opcionesResueltas['textStyle'] as Record<string, unknown> | undefined;
      expect(textStyle?.['fontFamily']).toBe("'Plus Jakarta Sans', system-ui, sans-serif");
    });

    it('configura la etiqueta flotante con renderMode html y la clase grafico-tooltip (DESIGN.md §8.6)', () => {
      const graficoCmp = fixture.debugElement.children[0].componentInstance as GraficoComponent;
      const opcionesResueltas = graficoCmp.opcionesResueltas();
      const tooltip = opcionesResueltas['tooltip'] as Record<string, unknown>;

      expect(tooltip).toBeDefined();
      expect(tooltip['renderMode']).toBe('html');
      expect(tooltip['className']).toBe('grafico-tooltip');
      expect(tooltip['padding']).toEqual([8, 10]);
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
        series: [{ type: 'bar', data: [10, 20, 30, 40] }],
      });
      await fixture.whenStable();

      graficoCmp = fixture.componentInstance;
      mockEcharts = { dispatchAction: vi.fn() };
      graficoCmp.alInicializar(mockEcharts as unknown as ECharts);
    });

    it('ArrowRight y ArrowDown avanzan secuencialmente y despachan highlight y showTip', () => {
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

      // Pulsación con ArrowDown: avanza al índice 2
      const eventoAbajo = new KeyboardEvent('keydown', { key: 'ArrowDown' });
      graficoCmp.manejarTeclado(eventoAbajo);
      expect(graficoCmp.indiceActual()).toBe(2);
    });

    it('ArrowLeft y ArrowUp retroceden con ciclo continuo', () => {
      // Desde el inicio sin selección previa, ArrowLeft va al último índice (3)
      const eventoIzq = new KeyboardEvent('keydown', { key: 'ArrowLeft' });
      graficoCmp.manejarTeclado(eventoIzq);
      expect(graficoCmp.indiceActual()).toBe(3);

      // ArrowUp retrocede al índice 2
      const eventoArriba = new KeyboardEvent('keydown', { key: 'ArrowUp' });
      graficoCmp.manejarTeclado(eventoArriba);
      expect(graficoCmp.indiceActual()).toBe(2);
    });

    it('Escape cancela la selección y oculta el tooltip', () => {
      // Seleccionar primer elemento
      graficoCmp.seleccionarElemento(1);
      expect(graficoCmp.indiceActual()).toBe(1);

      const eventoEsc = new KeyboardEvent('keydown', { key: 'Escape' });
      graficoCmp.manejarTeclado(eventoEsc);

      expect(graficoCmp.indiceActual()).toBeNull();
      expect(mockEcharts.dispatchAction).toHaveBeenCalledWith({ type: 'downplay' });
      expect(mockEcharts.dispatchAction).toHaveBeenCalledWith({ type: 'hideTip' });
    });

    it('Home y End van al primer y último elemento respectivamente', () => {
      const eventoEnd = new KeyboardEvent('keydown', { key: 'End' });
      graficoCmp.manejarTeclado(eventoEnd);
      expect(graficoCmp.indiceActual()).toBe(3);

      const eventoHome = new KeyboardEvent('keydown', { key: 'Home' });
      graficoCmp.manejarTeclado(eventoHome);
      expect(graficoCmp.indiceActual()).toBe(0);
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
          { type: 'bar', data: [10, 20] },
          { type: 'bar', data: [15, 25] },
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
