import { signal } from '@angular/core';
import { ComponentFixture, DeferBlockState, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideEchartsCore } from 'ngx-echarts';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BalancePorPeriodo, RepartoPorGrupo, TipoMovimiento } from '@gastos/shared';

import { VistaService } from '../../../core/ui/vista.service';
import { AnalisisStore } from '../analisis.store';
import { MovimientosStore } from '../movimientos.store';
import {
  AnalisisMovimientosComponent,
  formatearEtiquetaXBalance,
  obtenerTituloFlotanteBalance,
} from './analisis-movimientos.component';

const BALANCE_MOCK: BalancePorPeriodo = {
  codMoneda: 'EUR',
  agrupar: 'mes',
  periodos: [
    {
      periodo: '2025-12',
      inicio: '2025-12-01',
      ingresos: '1500.00',
      gastos: '1100.00',
    },
    {
      periodo: '2026-01',
      inicio: '2026-01-01',
      ingresos: '1200.00',
      gastos: '900.00',
    },
    {
      periodo: '2026-11',
      inicio: '2026-11-01',
      ingresos: '1300.00',
      gastos: '920.00',
    },
  ],
};

const REPARTO_MOCK: RepartoPorGrupo = {
  codMoneda: 'EUR',
  tipoMovimiento: 'gasto',
  total: '2450.00',
  grupos: [
    {
      codCategoria: 10000,
      dscCategoria: 'Hogar',
      propia: false,
      orden: 1,
      importe: '1200.00',
      porcentaje: '48.98',
    },
    {
      codCategoria: 20000,
      dscCategoria: 'Alimentación',
      propia: false,
      orden: 2,
      importe: '600.00',
      porcentaje: '24.49',
    },
    {
      codCategoria: 30000,
      dscCategoria: 'Ocio y cultura',
      propia: false,
      orden: 3,
      importe: '300.00',
      porcentaje: '12.24',
    },
    {
      codCategoria: 40000,
      dscCategoria: 'Compras y servicios digitales',
      propia: false,
      orden: 4,
      importe: '150.00',
      porcentaje: '6.12',
    },
    {
      codCategoria: 50000,
      dscCategoria: 'Finanzas y seguros',
      propia: false,
      orden: 5,
      importe: '100.00',
      porcentaje: '4.08',
    },
    {
      codCategoria: 60000,
      dscCategoria: 'Transporte',
      propia: false,
      orden: 6,
      importe: '80.00',
      porcentaje: '3.27',
    },
    {
      codCategoria: 70000,
      dscCategoria: 'Cuidado personal',
      propia: false,
      orden: 7,
      importe: '20.00',
      porcentaje: '0.82',
    },
  ],
  resto: {
    importe: '20.00',
    porcentaje: '0.82',
    numeroGrupos: 1,
  },
};

describe('AnalisisMovimientosComponent (T294, T295, RF-189, RF-201, RF-202, RF-203, RF-204, RF-205)', () => {
  let fixture: ComponentFixture<AnalisisMovimientosComponent>;
  let component: AnalisisMovimientosComponent;
  let element: HTMLElement;

  const mockBalance = signal<BalancePorPeriodo | null>(BALANCE_MOCK);
  const mockReparto = signal<RepartoPorGrupo | null>(REPARTO_MOCK);
  const mockCargandoBalance = signal<boolean>(false);
  const mockErrorBalance = signal<string | null>(null);
  const mockCargandoReparto = signal<boolean>(false);
  const mockErrorReparto = signal<string | null>(null);
  const mockTemporalidad = signal<'trimestral' | 'mensual' | 'diaria'>('mensual');
  const mockPeriodo = signal<{ desde: string; hasta: string }>({
    desde: '2026-01',
    hasta: '2026-12',
  });
  const mockFechaMasAntigua = signal<string | null>('2025-01-01');
  const mockTipo = signal<TipoMovimiento>('gasto');
  const mockGraficoActivo = signal<'balance' | 'grupos'>('balance');
  const mockSetGraficoActivo = vi.fn().mockImplementation((g: 'balance' | 'grupos') => {
    mockGraficoActivo.set(g);
  });
  const mockSetTemporalidad = vi.fn().mockResolvedValue(undefined);
  const mockSetPeriodo = vi.fn().mockResolvedValue(undefined);
  const mockSetTipo = vi.fn().mockImplementation((nuevoTipo: TipoMovimiento) => {
    mockTipo.set(nuevoTipo);
    return Promise.resolve();
  });
  const mockCargarBalance = vi.fn().mockResolvedValue(undefined);
  const mockCargarReparto = vi.fn().mockResolvedValue(undefined);
  const mockCodMoneda = signal<string>('EUR');
  const mockEstaVacio = signal<boolean>(false);
  const mockListaCargada = signal<boolean>(true);
  const mockCargandoLista = signal<boolean>(false);
  const mockEsEscritorio = signal<boolean>(false);

  beforeEach(async () => {
    mockBalance.set(BALANCE_MOCK);
    mockReparto.set(REPARTO_MOCK);
    mockCargandoBalance.set(false);
    mockErrorBalance.set(null);
    mockCargandoReparto.set(false);
    mockErrorReparto.set(null);
    mockTemporalidad.set('mensual');
    mockPeriodo.set({ desde: '2026-01', hasta: '2026-12' });
    mockFechaMasAntigua.set('2025-01-01');
    mockTipo.set('gasto');
    mockGraficoActivo.set('balance');
    mockCodMoneda.set('EUR');
    mockEstaVacio.set(false);
    mockListaCargada.set(true);
    mockCargandoLista.set(false);
    mockEsEscritorio.set(false);
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [AnalisisMovimientosComponent],
      providers: [
        {
          provide: AnalisisStore,
          useValue: {
            balance: mockBalance,
            reparto: mockReparto,
            cargandoBalance: mockCargandoBalance,
            errorBalance: mockErrorBalance,
            cargandoReparto: mockCargandoReparto,
            errorReparto: mockErrorReparto,
            temporalidad: mockTemporalidad,
            periodo: mockPeriodo,
            fechaMasAntigua: mockFechaMasAntigua,
            tipo: mockTipo,
            graficoActivo: mockGraficoActivo,
            setGraficoActivo: mockSetGraficoActivo,
            setTemporalidad: mockSetTemporalidad,
            setPeriodo: mockSetPeriodo,
            setTipo: mockSetTipo,
            cargarBalance: mockCargarBalance,
            cargarReparto: mockCargarReparto,
          },
        },
        {
          provide: MovimientosStore,
          useValue: {
            codMoneda: mockCodMoneda,
            estaVacio: mockEstaVacio,
            listaCargada: mockListaCargada,
            cargando: mockCargandoLista,
          },
        },
        {
          provide: VistaService,
          useValue: {
            esEscritorio: mockEsEscritorio,
          },
        },
        provideRouter([]),
        provideEchartsCore({
          echarts: () =>
            import('echarts/core').then(async (echarts) => {
              const [
                { BarChart, PieChart },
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
                GridComponent,
                TooltipComponent,
                SVGRenderer,
              ]);
              return echarts;
            }),
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AnalisisMovimientosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const deferBlocks = await fixture.getDeferBlocks();
    if (deferBlocks.length > 0) {
      await deferBlocks[0].render(DeferBlockState.Complete);
    }
    fixture.detectChanges();
    await fixture.whenStable();
    element = fixture.nativeElement;
  });

  describe('Valores iniciales y estructura (RF-189, DESIGN.md §8.6, §11.3)', () => {
    it('renderiza el marcador de posición mientras el bloque @defer no se ha cargado', async () => {
      const fixtureDefer = TestBed.createComponent(AnalisisMovimientosComponent);
      fixtureDefer.detectChanges();
      const deferBlocks = await fixtureDefer.getDeferBlocks();
      expect(deferBlocks.length).toBe(1);
      const marcador = fixtureDefer.nativeElement.querySelector('[data-testid="marcador-grafico"]');
      expect(marcador).not.toBeNull();
    });

    it('al entrar tiene seleccionado «Balance de movimientos» y «Mensual» con botón de periodo (§8.25, §11.4)', () => {
      expect(component.graficoActivo()).toBe('balance');
      expect(component.temporalidad()).toBe('mensual');

      // Selector de gráfico con aria-label Gráfico
      const selector = element.querySelector('[data-testid="selector-tipo-grafico"]');
      expect(selector).not.toBeNull();
      const trigger = selector?.querySelector('button');
      expect(trigger?.getAttribute('aria-label')).toBe('Gráfico');
      expect(trigger?.textContent).toContain('Balance de movimientos');

      // Los chips de temporalidad salen de la cabecera y en su lugar está el botón de periodo
      expect(element.querySelector('[data-testid="grupo-temporalidad"]')).toBeNull();
      const btnPeriodo = element.querySelector('[data-testid="btn-periodo-analisis"]') as HTMLButtonElement;
      expect(btnPeriodo).not.toBeNull();
      expect(btnPeriodo.getAttribute('aria-haspopup')).toBe('dialog');
      expect(btnPeriodo.textContent).toContain('Mensual · ene – dic 2026');
      expect(btnPeriodo.getAttribute('aria-label')).toBe(
        'Periodo: mensual, de enero a diciembre de 2026. Cambiar periodo',
      );
    });

    it('muestra la leyenda de balance con «↙ Ingresos» y «↗ Gastos»', () => {
      const leyenda = element.querySelector('[data-testid="leyenda-balance"]');
      expect(leyenda).not.toBeNull();
      expect(leyenda?.textContent).toContain('Ingresos');
      expect(leyenda?.textContent).toContain('Gastos');
    });
  });

  describe('Panel de periodo y selectores (RF-189, RF-219)', () => {
    it('al pulsar el botón de periodo abre el panel y solo aplica al pulsar «Aplicar»', () => {
      const btnPeriodo = element.querySelector(
        '[data-testid="btn-periodo-analisis"]',
      ) as HTMLButtonElement;
      btnPeriodo.click();
      fixture.detectChanges();

      expect(element.querySelector('[data-testid="panel-periodo"]')).not.toBeNull();
      expect(mockSetPeriodo).not.toHaveBeenCalled();

      // Cerrar sin aplicar descarta
      const btnCerrar = element.querySelector(
        '[data-testid="btn-cerrar-periodo"]',
      ) as HTMLButtonElement;
      btnCerrar.click();
      fixture.detectChanges();
      expect(element.querySelector('[data-testid="panel-periodo"]')).toBeNull();
      expect(mockSetPeriodo).not.toHaveBeenCalled();
    });

    it('al aplicar un periodo llama a store.setPeriodo y cierra el panel', () => {
      component.alAplicarPeriodo({
        temporalidad: 'trimestral',
        desde: '2025-T3',
        hasta: '2026-T2',
      });
      expect(mockSetPeriodo).toHaveBeenCalledWith('trimestral', '2025-T3', '2026-T2');
    });

    it('al cambiar de gráfico conserva la temporalidad vigente', () => {
      component.alCambiarGrafico('grupos');
      fixture.detectChanges();

      expect(component.graficoActivo()).toBe('grupos');
      expect(component.temporalidad()).toBe('mensual');

      // En vista grupos no se muestra la leyenda de balance
      expect(element.querySelector('[data-testid="leyenda-balance"]')).toBeNull();
      expect(element.querySelector('[data-testid="panel-analisis-grupos"]')).not.toBeNull();
    });
  });

  describe('Tabla oculta accesible (RF-205, DESIGN.md §8.6, §11.3)', () => {
    it('genera el caption accesible según la temporalidad seleccionada', () => {
      mockTemporalidad.set('mensual');
      fixture.detectChanges();
      expect(component.captionTablaBalance()).toBe('Ingresos y gastos por mes');

      mockTemporalidad.set('trimestral');
      fixture.detectChanges();
      expect(component.captionTablaBalance()).toBe('Ingresos y gastos por trimestre');

      mockTemporalidad.set('diaria');
      fixture.detectChanges();
      expect(component.captionTablaBalance()).toBe('Ingresos y gastos por día');
    });

    it('renderiza la tabla oculta con los datos del periodo sin convertir importes en JS', () => {
      const contenedorOculto = element.querySelector('app-tabla-oculta .sr-only');
      const tabla = contenedorOculto?.querySelector('table');
      expect(tabla).not.toBeNull();

      const filas = element.querySelectorAll('app-tabla-oculta tbody tr');
      expect(filas.length).toBe(3);

      // Primera fila: 2025-12 -> Diciembre 2025
      const celdasFila1 = filas[0].querySelectorAll('th, td');
      expect(celdasFila1[0].textContent?.trim()).toBe('Diciembre 2025');
      expect(celdasFila1[1].textContent?.trim()).toContain('1.500,00');
      expect(celdasFila1[2].textContent?.trim()).toContain('1.100,00');
    });
  });

  describe('Formateadores puros de etiquetas y periodos (DESIGN.md §8.6, §11.3)', () => {
    it('formatearEtiquetaXBalance en trimestral muestra año solo en T1 y en el primer trimestre de la ventana', () => {
      const ventanaT3 = [
        { periodo: '2025-T3', inicio: '2025-07-01', ingresos: '0', gastos: '0' },
        { periodo: '2025-T4', inicio: '2025-10-01', ingresos: '0', gastos: '0' },
        { periodo: '2026-T1', inicio: '2026-01-01', ingresos: '0', gastos: '0' },
        { periodo: '2026-T2', inicio: '2026-04-01', ingresos: '0', gastos: '0' },
        { periodo: '2026-T3', inicio: '2026-07-01', ingresos: '0', gastos: '0' },
        { periodo: '2026-T4', inicio: '2026-10-01', ingresos: '0', gastos: '0' },
      ];
      expect(
        ventanaT3.map((p, i) => formatearEtiquetaXBalance(p, i, 6, 'trimestre')),
      ).toEqual(['T3\n2025', 'T4', 'T1\n2026', 'T2', 'T3', 'T4']);

      const ventanaT1 = [
        { periodo: '2025-T1', inicio: '2025-01-01', ingresos: '0', gastos: '0' },
        { periodo: '2025-T2', inicio: '2025-04-01', ingresos: '0', gastos: '0' },
        { periodo: '2025-T3', inicio: '2025-07-01', ingresos: '0', gastos: '0' },
        { periodo: '2025-T4', inicio: '2025-10-01', ingresos: '0', gastos: '0' },
        { periodo: '2026-T1', inicio: '2026-01-01', ingresos: '0', gastos: '0' },
        { periodo: '2026-T2', inicio: '2026-04-01', ingresos: '0', gastos: '0' },
      ];
      expect(
        ventanaT1.map((p, i) => formatearEtiquetaXBalance(p, i, 6, 'trimestre')),
      ).toEqual(['T1\n2025', 'T2', 'T3', 'T4', 'T1\n2026', 'T2']);
    });

    it('formatearEtiquetaXBalance en mensual muestra año solo en enero y primer mes de la ventana', () => {
      const p1 = { periodo: '2025-12', inicio: '2025-12-01', ingresos: '0', gastos: '0' };
      const p2 = { periodo: '2026-01', inicio: '2026-01-01', ingresos: '0', gastos: '0' };
      const p3 = { periodo: '2026-02', inicio: '2026-02-01', ingresos: '0', gastos: '0' };

      // Primer mes de la ventana (index 0): lleva año
      expect(formatearEtiquetaXBalance(p1, 0, 12, 'mes')).toBe('dic\n2025');
      // Enero (mes 1): lleva año
      expect(formatearEtiquetaXBalance(p2, 1, 12, 'mes')).toBe('ene\n2026');
      // Otro mes: solo abreviatura
      expect(formatearEtiquetaXBalance(p3, 2, 12, 'mes')).toBe('feb');
    });

    it('formatearEtiquetaXBalance en diario muestra etiquetas cada siete días hacia atrás y día 1', () => {
      // 30 días, index 29 es hoy (24 nov)
      const pHoy = { periodo: '2026-11-24', inicio: '2026-11-24', ingresos: '0', gastos: '0' };
      // index 29: diasDesdeFin = 0 -> 24
      expect(formatearEtiquetaXBalance(pHoy, 29, 30, 'dia')).toBe('24');

      // index 28: diasDesdeFin = 1 -> vacío
      const pAyer = { periodo: '2026-11-23', inicio: '2026-11-23', ingresos: '0', gastos: '0' };
      expect(formatearEtiquetaXBalance(pAyer, 28, 30, 'dia')).toBe('');

      // día 1 de mes: incluye mes
      const pDia1 = { periodo: '2026-11-01', inicio: '2026-11-01', ingresos: '0', gastos: '0' };
      expect(formatearEtiquetaXBalance(pDia1, 6, 30, 'dia')).toBe('1\nnov');
    });

    it('obtenerTituloFlotanteBalance produce los textos de DESIGN.md §11.3', () => {
      expect(
        obtenerTituloFlotanteBalance(
          { periodo: '2026-T3', inicio: '2026-07-01', ingresos: '0', gastos: '0' },
          'trimestre',
        ),
      ).toBe('T3 2026');

      expect(
        obtenerTituloFlotanteBalance(
          { periodo: '2026-11', inicio: '2026-11-01', ingresos: '0', gastos: '0' },
          'mes',
        ),
      ).toBe('Noviembre 2026');

      expect(
        obtenerTituloFlotanteBalance(
          { periodo: '2026-11-24', inicio: '2026-11-24', ingresos: '0', gastos: '0' },
          'dia',
        ),
      ).toBe('24 nov 2026');
    });

    it('falla sin inventar año ni mes por defecto ante un periodo mal formado (M-22)', () => {
      const invalido = { periodo: '', inicio: '', ingresos: '0', gastos: '0' };
      expect(() => formatearEtiquetaXBalance(invalido, 0, 6, 'trimestre')).toThrow();
      expect(() => formatearEtiquetaXBalance(invalido, 0, 12, 'mes')).toThrow();
      expect(() => obtenerTituloFlotanteBalance(invalido, 'trimestre')).toThrow();
      expect(() => obtenerTituloFlotanteBalance(invalido, 'mes')).toThrow();
      expect(() => obtenerTituloFlotanteBalance(invalido, 'dia')).toThrow();
    });

    it('opcionesBalance desactiva el puntero de sombra en el eje para no mostrar franja gris (M-28)', () => {
      const opciones = component.opcionesBalance() as {
        tooltip?: { axisPointer?: { type?: string } };
      };
      expect(opciones.tooltip?.axisPointer?.type).toBe('none');
    });
  });

  describe('«Análisis por grupo» (T295, RF-202, RF-203, RF-204, RF-205, DESIGN.md §8.6, §11.3)', () => {
    beforeEach(async () => {
      component.alCambiarGrafico('grupos');
      fixture.detectChanges();

      const deferBlocks = await fixture.getDeferBlocks();
      if (deferBlocks.length > 0) {
        await deferBlocks[0].render(DeferBlockState.Complete);
      }
      fixture.detectChanges();
      await fixture.whenStable();
    });

    it('muestra los chips «↗ Gastos» y «↙ Ingresos» en radiogroup con Gastos seleccionado al entrar', () => {
      const radiogroupTipo = element.querySelector('[data-testid="grupo-tipo-reparto"]');
      expect(radiogroupTipo).not.toBeNull();
      expect(radiogroupTipo?.getAttribute('role')).toBe('radiogroup');
      expect(radiogroupTipo?.getAttribute('aria-label')).toBe('Tipo de movimiento');

      const chipGasto = element.querySelector('[data-testid="chip-tipo-gasto"] button');
      expect(chipGasto?.getAttribute('role')).toBe('radio');
      expect(chipGasto?.getAttribute('aria-checked')).toBe('true');
      expect(chipGasto?.textContent).toContain('Gastos');

      const chipIngreso = element.querySelector('[data-testid="chip-tipo-ingreso"] button');
      expect(chipIngreso?.getAttribute('role')).toBe('radio');
      expect(chipIngreso?.getAttribute('aria-checked')).toBe('false');
      expect(chipIngreso?.textContent).toContain('Ingresos');
    });

    it('pulsar en el chip de Ingresos llama a store.setTipo(ingreso)', () => {
      const chipIngreso = element.querySelector(
        '[data-testid="chip-tipo-ingreso"] button',
      ) as HTMLButtonElement;
      chipIngreso.click();

      expect(mockSetTipo).toHaveBeenCalledWith('ingreso');
    });

    it('resuelve los sectores del gráfico circular con hasta 6 principales y sector Resto (RF-202, RF-203)', () => {
      const sectores = component.sectoresReparto();
      // 6 principales + 1 Resto = 7 sectores
      expect(sectores.length).toBe(7);

      expect(sectores[0].nombre).toBe('Hogar');
      expect(sectores[0].token).toBe('grupo-1');
      expect(sectores[0].color).toBe('var(--color-grupo-1)');

      expect(sectores[1].nombre).toBe('Alimentación');
      expect(sectores[1].token).toBe('grupo-2');

      expect(sectores[5].nombre).toBe('Transporte');
      expect(sectores[5].token).toBe('grupo-6');

      // Sector 7 es Resto
      expect(sectores[6].codCategoria).toBe(-1);
      expect(sectores[6].nombre).toBe('Resto');
      expect(sectores[6].token).toBe('grupo-resto');
      expect(sectores[6].color).toBe('var(--color-grupo-resto)');
      expect(sectores[6].importe).toBe('20.00');
      expect(sectores[6].porcentaje).toBe('0.82');
    });

    it('configura ECharts con tipo pie, relleno, inicio arriba (startAngle 90), separación 2px y opacidad 60% en blur', () => {
      const opciones = component.opcionesGrupos();
      expect(opciones['animation']).toBe(false);

      const series = (opciones['series'] as Array<Record<string, unknown>>)[0];
      expect(series['type']).toBe('pie');
      expect(series['radius']).toEqual(['0%', '100%']);
      expect(series['startAngle']).toBe(90);
      expect(series['clockwise']).toBe(true);

      const itemStyle = series['itemStyle'] as Record<string, unknown>;
      expect(itemStyle['borderColor']).toBe('var(--color-tarjeta)');
      expect(itemStyle['borderWidth']).toBe(2);

      const emphasis = series['emphasis'] as Record<string, unknown>;
      expect(emphasis['scale']).toBe(false);
      expect(emphasis['focus']).toBe('self');
      expect(emphasis['blurScope']).toBe('coordinateSystem');

      const blur = series['blur'] as Record<string, unknown>;
      const blurItemStyle = blur['itemStyle'] as Record<string, unknown>;
      expect(blurItemStyle['opacity']).toBe(0.6);

      const data = series['data'] as Array<Record<string, unknown>>;
      expect(data.length).toBe(7);
      expect(data[0]['name']).toBe('Hogar');
      expect(data[6]['name']).toBe('Resto');
    });

    it('renderiza la leyenda con muestra de 12 px, nombre, porcentaje (<1 % si <1) e importe (DESIGN.md §8.6, §11.3)', () => {
      const leyenda = element.querySelector('[data-testid="leyenda-grupos"]');
      expect(leyenda).not.toBeNull();

      const filas = leyenda?.querySelectorAll('[data-testid^="fila-leyenda-"]');
      expect(filas?.length).toBe(7);

      // Fila 0: Hogar
      const filaHogar = filas?.[0];
      expect(filaHogar?.textContent).toContain('Hogar');
      expect(filaHogar?.textContent).toContain('49\u00A0%');
      expect(filaHogar?.textContent).toContain('1.200,00');

      // Fila Resto: 0.82 % -> <1 %
      const filaResto = element.querySelector('[data-testid="fila-leyenda-resto"]');
      expect(filaResto).not.toBeNull();
      expect(filaResto?.textContent).toContain('Resto');
      expect(filaResto?.textContent).toContain('<1\u00A0%');
      expect(filaResto?.textContent).toContain('20,00');
    });

    it('adapta diámetro del gráfico (220/176/232/280 px), centra conjunto en escritorio y adapta la leyenda en dos líneas (1024–1279 px) y en una (≥1280 px) sin importe en escritorio (AJ-24, DESIGN.md §8.6)', () => {
      const contenedorDatos = element.querySelector('[data-testid="contenedor-datos-grupos"]');
      expect(contenedorDatos?.className).toContain('lg:gap-4');
      expect(contenedorDatos?.className).toContain('lg:justify-center');

      const contenedorGrafico = element.querySelector('[data-testid="contenedor-grafico-grupos"]');
      expect(contenedorGrafico?.className).toContain('w-55');
      expect(contenedorGrafico?.className).toContain('h-55');
      expect(contenedorGrafico?.className).toContain('lg:w-44');
      expect(contenedorGrafico?.className).toContain('lg:h-44');
      expect(contenedorGrafico?.className).toContain('xl:w-58');
      expect(contenedorGrafico?.className).toContain('xl:h-58');
      expect(contenedorGrafico?.className).toContain('2xl:w-70');
      expect(contenedorGrafico?.className).toContain('2xl:h-70');

      const leyenda = element.querySelector('[data-testid="leyenda-grupos"]');
      expect(leyenda?.className).toContain('lg:flex-initial');
      expect(leyenda?.className).toContain('lg:w-auto');
      expect(leyenda?.className).toContain('min-w-0');
      expect(leyenda?.className).toContain('lg:max-h-full');
      expect(leyenda?.className).toContain('lg:overflow-y-auto');

      const filas = leyenda?.querySelectorAll('[data-testid^="fila-leyenda-"]') ?? [];
      expect(filas.length).toBe(7);

      const filaHogar = element.querySelector('[data-testid="fila-leyenda-10000"]');
      expect(filaHogar?.querySelector('.lg\\:flex-col')).not.toBeNull();
      expect(filaHogar?.querySelector('.xl\\:flex-row')).not.toBeNull();

      for (const fila of Array.from(filas)) {
        const spans = Array.from(fila.querySelectorAll('span'));
        const spanNombre = spans.find((s) => s.classList.contains('truncate'));
        const spanPorcentaje = spans.find((s) => s.classList.contains('text-texto-2'));
        const spanImporte = spans.find((s) => s.classList.contains('text-numeric-md'));

        expect(spanNombre?.classList.contains('lg:hidden')).toBe(false);
        expect(spanPorcentaje?.classList.contains('lg:hidden')).toBe(false);
        expect(spanImporte?.classList.contains('lg:hidden')).toBe(true);
      }
    });

    it('la tabla oculta accesible incluye TODOS los grupos (RF-205), no solo los 6 principales', () => {
      const filasTabla = component.filasTablaGrupos();
      // REPARTO_MOCK tiene 7 grupos en su array grupos
      expect(filasTabla.length).toBe(7);
      expect(filasTabla[6].grupo).toBe('Cuidado personal');
      expect(filasTabla[6].importe).toBe('20.00');

      const caption = component.captionTablaGrupos();
      expect(caption).toBe('Gastos por grupo de enero a diciembre de 2026');
    });

    it('coloca la tabla oculta fuera de contenedor-datos-grupos para no añadir un tercer hijo con gap al flex (AJ-24)', () => {
      const contenedorDatos = element.querySelector('[data-testid="contenedor-datos-grupos"]');
      expect(contenedorDatos).not.toBeNull();
      expect(contenedorDatos?.children.length).toBe(2);
      expect(contenedorDatos?.children[0]?.getAttribute('data-testid')).toBe('contenedor-grafico-grupos');
      expect(contenedorDatos?.children[1]?.getAttribute('data-testid')).toBe('leyenda-grupos');

      const panelGrupos = element.querySelector('[data-testid="panel-analisis-grupos"]');
      const tablaOculta = panelGrupos?.querySelector('app-tabla-oculta');
      expect(tablaOculta).not.toBeNull();
      expect(contenedorDatos?.querySelector('app-tabla-oculta')).toBeNull();
    });

    it('captionTablaGrupos genera el texto exacto según tipo y periodo (DESIGN.md §11.4)', () => {
      mockTipo.set('gasto');
      mockTemporalidad.set('mensual');
      mockPeriodo.set({ desde: '2026-01', hasta: '2026-06' });
      fixture.detectChanges();
      expect(component.captionTablaGrupos()).toBe('Gastos por grupo de enero a junio de 2026');

      mockTemporalidad.set('trimestral');
      mockPeriodo.set({ desde: '2025-T3', hasta: '2026-T4' });
      fixture.detectChanges();
      expect(component.captionTablaGrupos()).toBe(
        'Gastos por grupo del tercer trimestre de 2025 al cuarto de 2026',
      );

      mockTemporalidad.set('diaria');
      mockPeriodo.set({ desde: '2026-11-05', hasta: '2026-12-04' });
      fixture.detectChanges();
      expect(component.captionTablaGrupos()).toBe(
        'Gastos por grupo del 5 de noviembre al 4 de diciembre de 2026',
      );

      mockTipo.set('ingreso');
      mockTemporalidad.set('mensual');
      mockPeriodo.set({ desde: '2026-01', hasta: '2026-12' });
      fixture.detectChanges();
      expect(component.captionTablaGrupos()).toBe('Ingresos por grupo de enero a diciembre de 2026');
    });

    it('muestra el estado sin datos con icono reparto-sin-datos y texto de §11.3 cuando no hay movimientos en la ventana', () => {
      mockReparto.set({
        codMoneda: 'EUR',
        tipoMovimiento: 'gasto',
        total: '0.00',
        grupos: [],
        resto: null,
      });
      mockTipo.set('gasto');
      fixture.detectChanges();

      const estadoVacio = element.querySelector('[data-testid="estado-sin-datos-grupos"]');
      expect(estadoVacio).not.toBeNull();
      expect(estadoVacio?.textContent).toContain('No hay gastos en este periodo.');

      const icono = estadoVacio?.querySelector('app-icono[nombre="reparto-sin-datos"]');
      expect(icono).not.toBeNull();

      // Los chips siguen activos
      const radiogroupTipo = element.querySelector('[data-testid="grupo-tipo-reparto"]');
      expect(radiogroupTipo).not.toBeNull();

      // Cambiar a ingreso muestra texto de ingreso
      mockTipo.set('ingreso');
      fixture.detectChanges();
      expect(estadoVacio?.textContent).toContain('No hay ingresos en este periodo.');
    });

    it('cambiar de gráfico conserva la temporalidad y el tipo vigentes (RF-189)', () => {
      mockTipo.set('ingreso');
      mockTemporalidad.set('trimestral');
      fixture.detectChanges();

      // Cambiar a balance
      component.alCambiarGrafico('balance');
      fixture.detectChanges();
      expect(component.graficoActivo()).toBe('balance');
      expect(component.temporalidad()).toBe('trimestral');
      expect(component.tipo()).toBe('ingreso');

      // Volver a grupos
      component.alCambiarGrafico('grupos');
      fixture.detectChanges();
      expect(component.graficoActivo()).toBe('grupos');
      expect(component.temporalidad()).toBe('trimestral');
      expect(component.tipo()).toBe('ingreso');
    });

    it('cruzar los 1024 px (móvil <-> escritorio) conserva la temporalidad y el tipo', () => {
      mockTipo.set('ingreso');
      mockTemporalidad.set('diaria');
      mockEsEscritorio.set(false);
      fixture.detectChanges();

      expect(component.temporalidad()).toBe('diaria');
      expect(component.tipo()).toBe('ingreso');

      mockEsEscritorio.set(true);
      fixture.detectChanges();

      expect(component.temporalidad()).toBe('diaria');
      expect(component.tipo()).toBe('ingreso');
    });

    it('distingue carga, error y sin datos en balance y reparto (M-23)', () => {
      // Carga de balance: muestra marcador en lienzo
      component.alCambiarGrafico('balance');
      mockCargandoBalance.set(true);
      fixture.detectChanges();
      expect(element.querySelector('[data-testid="marcador-grafico"]')).not.toBeNull();
      expect(element.querySelector('[data-testid="contenedor-grafico-balance"]')).toBeNull();

      // Error de balance: muestra el mensaje y permite reintentar
      mockCargandoBalance.set(false);
      mockErrorBalance.set('No se ha podido cargar el balance de movimientos.');
      fixture.detectChanges();
      const errorBalanceEl = element.querySelector('[data-testid="error-balance"]');
      expect(errorBalanceEl).not.toBeNull();
      expect(errorBalanceEl?.textContent).toContain('No se ha podido cargar el balance de movimientos.');
      (errorBalanceEl?.querySelector('button') as HTMLButtonElement).click();
      expect(mockCargarBalance).toHaveBeenCalledTimes(1);

      // Carga de reparto: muestra marcador, no el texto de vacío
      component.alCambiarGrafico('grupos');
      mockReparto.set(null);
      mockCargandoReparto.set(true);
      fixture.detectChanges();
      expect(element.querySelector('[data-testid="marcador-grafico-grupos"]')).not.toBeNull();
      expect(element.querySelector('[data-testid="estado-sin-datos-grupos"]')).toBeNull();

      // Error de reparto: muestra error con reintento, no «No hay gastos en este periodo.»
      mockCargandoReparto.set(false);
      mockErrorReparto.set('No se ha podido cargar el análisis por grupo.');
      fixture.detectChanges();
      const errorGruposEl = element.querySelector('[data-testid="error-grupos"]');
      expect(errorGruposEl).not.toBeNull();
      expect(errorGruposEl?.textContent).toContain('No se ha podido cargar el análisis por grupo.');
      expect(element.querySelector('[data-testid="estado-sin-datos-grupos"]')).toBeNull();
      (errorGruposEl?.querySelector('button') as HTMLButtonElement).click();
      expect(mockCargarReparto).toHaveBeenCalledTimes(1);
    });
  });

  describe('Estado sin ningún movimiento (AJ-17, RF-041, DP-114, DESIGN.md §8.6, §8.18, §11.3)', () => {
    it('vacío con «Balance de movimientos»: controles deshabilitados, textos exactos y sin gráfico, leyenda ni tabla oculta', () => {
      component.alCambiarGrafico('balance');
      mockEstaVacio.set(true);
      fixture.detectChanges();

      const selectorBtn = element.querySelector(
        '[data-testid="selector-tipo-grafico"] button',
      ) as HTMLButtonElement;
      expect(selectorBtn.disabled).toBe(true);
      expect(selectorBtn.textContent).toContain('Balance de movimientos');

      const btnPeriodo = element.querySelector(
        '[data-testid="btn-periodo-analisis"]',
      ) as HTMLButtonElement;
      expect(btnPeriodo.disabled).toBe(true);

      const vacioEl = element.querySelector('[data-testid="estado-vacio-analisis"]');
      expect(vacioEl).not.toBeNull();
      expect(vacioEl?.querySelector('h3')?.textContent?.trim()).toBe('Aún no hay datos');
      expect(vacioEl?.querySelector('p')?.textContent?.trim()).toBe(
        'Cuando registres tu primer movimiento, aquí verás los gráficos de tus ingresos y gastos.',
      );

      expect(element.querySelector('[data-testid="leyenda-balance"]')).toBeNull();
      expect(element.querySelector('[data-testid="grupo-tipo-reparto"]')).toBeNull();
      expect(element.querySelector('[data-testid="contenedor-grafico-balance"]')).toBeNull();
      expect(element.querySelector('app-grafico')).toBeNull();
      expect(element.querySelector('app-tabla-oculta')).toBeNull();
    });

    it('vacío con «Análisis por grupo»: controles deshabilitados, textos exactos y sin gráfico, chips de tipo ni tabla oculta', () => {
      component.alCambiarGrafico('grupos');
      fixture.detectChanges();
      mockEstaVacio.set(true);
      fixture.detectChanges();

      const selectorBtn = element.querySelector(
        '[data-testid="selector-tipo-grafico"] button',
      ) as HTMLButtonElement;
      expect(selectorBtn.disabled).toBe(true);
      expect(selectorBtn.textContent).toContain('Análisis por grupo');

      const btnPeriodo = element.querySelector(
        '[data-testid="btn-periodo-analisis"]',
      ) as HTMLButtonElement;
      expect(btnPeriodo.disabled).toBe(true);

      const vacioEl = element.querySelector('[data-testid="estado-vacio-analisis"]');
      expect(vacioEl).not.toBeNull();
      expect(vacioEl?.querySelector('h3')?.textContent?.trim()).toBe('Aún no hay datos');
      expect(vacioEl?.querySelector('p')?.textContent?.trim()).toBe(
        'Cuando registres tu primer movimiento, aquí verás los gráficos de tus ingresos y gastos.',
      );

      expect(element.querySelector('[data-testid="grupo-tipo-reparto"]')).toBeNull();
      expect(element.querySelector('[data-testid="leyenda-grupos"]')).toBeNull();
      expect(element.querySelector('[data-testid="contenedor-grafico-grupos"]')).toBeNull();
      expect(element.querySelector('app-grafico')).toBeNull();
      expect(element.querySelector('app-tabla-oculta')).toBeNull();
    });

    it('vacío con error del análisis: se ve el mensaje, no el error', () => {
      mockEstaVacio.set(true);
      mockErrorBalance.set('No se ha podido cargar el balance de movimientos.');
      fixture.detectChanges();

      expect(element.querySelector('[data-testid="estado-vacio-analisis"]')).not.toBeNull();
      expect(element.querySelector('[data-testid="error-balance"]')).toBeNull();

      component.graficoActivo.set('grupos');
      mockErrorReparto.set('No se ha podido cargar el análisis por grupo.');
      fixture.detectChanges();

      expect(element.querySelector('[data-testid="estado-vacio-analisis"]')).not.toBeNull();
      expect(element.querySelector('[data-testid="error-grupos"]')).toBeNull();
    });

    it('de vacío a con datos, y al revés: cambia sin recargar y conserva las opciones elegidas', async () => {
      component.alCambiarGrafico('grupos');
      mockTemporalidad.set('trimestral');
      component.alCambiarTipo('ingreso');
      fixture.detectChanges();

      mockEstaVacio.set(true);
      fixture.detectChanges();
      expect(element.querySelector('[data-testid="estado-vacio-analisis"]')).not.toBeNull();
      expect(component.graficoActivo()).toBe('grupos');
      expect(component.temporalidad()).toBe('trimestral');
      expect(component.tipo()).toBe('ingreso');

      mockEstaVacio.set(false);
      fixture.detectChanges();
      const deferBlocks = await fixture.getDeferBlocks();
      if (deferBlocks.length > 0) {
        await deferBlocks[0].render(DeferBlockState.Complete);
      }
      fixture.detectChanges();

      expect(element.querySelector('[data-testid="estado-vacio-analisis"]')).toBeNull();
      expect(element.querySelector('[data-testid="panel-analisis-grupos"]')).not.toBeNull();
      expect(component.graficoActivo()).toBe('grupos');
      expect(component.temporalidad()).toBe('trimestral');
      expect(component.tipo()).toBe('ingreso');

      const selectorBtn = element.querySelector(
        '[data-testid="selector-tipo-grafico"] button',
      ) as HTMLButtonElement;
      expect(selectorBtn.disabled).toBe(false);

      mockEstaVacio.set(true);
      fixture.detectChanges();
      expect(element.querySelector('[data-testid="estado-vacio-analisis"]')).not.toBeNull();
      expect(element.querySelector('[data-testid="panel-analisis-grupos"]')).toBeNull();
    });

    it('con movimientos fuera de la ventana: controles activos y sin el mensaje nuevo', async () => {
      mockEstaVacio.set(false);
      mockReparto.set({
        codMoneda: 'EUR',
        tipoMovimiento: 'gasto',
        total: '0.00',
        grupos: [],
        resto: null,
      });
      component.alCambiarGrafico('grupos');
      fixture.detectChanges();

      const selectorBtn = element.querySelector(
        '[data-testid="selector-tipo-grafico"] button',
      ) as HTMLButtonElement;
      expect(selectorBtn.disabled).toBe(false);

      expect(element.querySelector('[data-testid="estado-vacio-analisis"]')).toBeNull();
      expect(element.querySelector('[data-testid="estado-sin-datos-grupos"]')).not.toBeNull();
      expect(element.querySelector('[data-testid="estado-sin-datos-grupos"]')?.textContent).toContain(
        'No hay gastos en este periodo.',
      );
    });

    it('primera carga de la lista: se ve el marcador, no el gráfico a cero', () => {
      mockListaCargada.set(false);
      mockEstaVacio.set(false);
      mockCargandoBalance.set(false);
      mockBalance.set({
        codMoneda: 'EUR',
        agrupar: 'mes',
        periodos: [
          { periodo: '2026-11', inicio: '2026-11-01', ingresos: '0.00', gastos: '0.00' },
        ],
      });
      fixture.detectChanges();

      expect(element.querySelector('[data-testid="marcador-grafico"]')).not.toBeNull();
      expect(element.querySelector('[data-testid="contenedor-grafico-balance"]')).toBeNull();
      expect(element.querySelector('[data-testid="estado-vacio-analisis"]')).toBeNull();
      expect(element.querySelector('app-grafico')).toBeNull();
    });

    it('recarga de la lista por un filtro: el gráfico sigue en pantalla', () => {
      mockListaCargada.set(true);
      mockEstaVacio.set(false);
      fixture.detectChanges();

      expect(element.querySelector('[data-testid="contenedor-grafico-balance"]')).not.toBeNull();

      mockCargandoLista.set(true);
      fixture.detectChanges();

      expect(element.querySelector('[data-testid="contenedor-grafico-balance"]')).not.toBeNull();
      expect(element.querySelector('[data-testid="marcador-grafico"]')).toBeNull();
    });
  });

  describe('Espacio entre bloques (AJ-20, AJ-25, DESIGN.md §8.6)', () => {
    it('aplica los márgenes de móvil (20/24/24/20 px) y escritorio (12/16/20 px) en cabecera, balance, grupos, vacío y marcador inicial', () => {
      // Cabecera de controles: gap-5 (20 px) en móvil y lg:gap-3 (12 px) en escritorio
      const cabecera = element.querySelector('[data-testid="cabecera-controles-analisis"]');
      expect(cabecera?.classList.contains('gap-5')).toBe(true);
      expect(cabecera?.classList.contains('lg:gap-3')).toBe(true);

      // Balance: mt-6 lg:mt-4 en la leyenda (sin mb-1) y mt-5 en el área del gráfico
      const leyendaBalance = element.querySelector('[data-testid="leyenda-balance"]');
      expect(leyendaBalance?.classList.contains('mt-6')).toBe(true);
      expect(leyendaBalance?.classList.contains('lg:mt-4')).toBe(true);
      expect(leyendaBalance?.classList.contains('mb-1')).toBe(false);

      const areaBalance = element.querySelector('[data-testid="area-grafico-balance"]');
      expect(areaBalance?.classList.contains('mt-5')).toBe(true);

      // Análisis por grupo: mt-6 lg:mt-4 en el panel y mb-6 lg:mb-5 en los chips de tipo
      component.alCambiarGrafico('grupos');
      fixture.detectChanges();

      const panelGrupos = element.querySelector('[data-testid="panel-analisis-grupos"]');
      expect(panelGrupos?.classList.contains('mt-6')).toBe(true);
      expect(panelGrupos?.classList.contains('lg:mt-4')).toBe(true);

      const grupoTipo = element.querySelector('[data-testid="grupo-tipo-reparto"]');
      expect(grupoTipo?.classList.contains('mb-6')).toBe(true);
      expect(grupoTipo?.classList.contains('lg:mb-5')).toBe(true);

      // Contenedor del estado vacío: mt-6 lg:mt-4
      mockEstaVacio.set(true);
      fixture.detectChanges();

      const contenedorVacio = element.querySelector('[data-testid="contenedor-vacio-analisis"]');
      expect(contenedorVacio?.classList.contains('mt-6')).toBe(true);
      expect(contenedorVacio?.classList.contains('lg:mt-4')).toBe(true);

      // Marcador de primera carga de la lista: mt-6 lg:mt-4
      mockEstaVacio.set(false);
      mockListaCargada.set(false);
      fixture.detectChanges();

      const marcadorInicial = element.querySelector('[data-testid="marcador-grafico"]');
      expect(marcadorInicial?.classList.contains('mt-6')).toBe(true);
      expect(marcadorInicial?.classList.contains('lg:mt-4')).toBe(true);
    });
  });

  describe('Eje vertical del balance (AJ-21, DESIGN.md §8.6)', () => {
    it('fija minInterval en 1 y formatea miles con punto siempre («0 €», «5.000 €», «25.000 €»)', () => {
      const opciones = component.opcionesBalance() as {
        yAxis?: {
          minInterval?: number;
          axisLabel?: { formatter?: (val: number) => string };
        };
      };

      expect(opciones.yAxis?.minInterval).toBe(1);
      const formatter = opciones.yAxis?.axisLabel?.formatter;
      expect(formatter).toBeDefined();
      expect(formatter!(0)).toBe('0 €');
      expect(formatter!(5000)).toBe('5.000 €');
      expect(formatter!(25000)).toBe('25.000 €');
    });
  });

  describe('Barras pegadas en el balance (AJ-22, DESIGN.md §8.6)', () => {
    it('fija barGap en "0%" en las tres temporalidades', () => {
      for (const temp of ['trimestral', 'mensual', 'diaria'] as const) {
        mockTemporalidad.set(temp);
        fixture.detectChanges();

        const opciones = component.opcionesBalance() as {
          series?: Array<{ barGap?: string }>;
        };
        expect(opciones.series?.[0]?.barGap).toBe('0%');
      }
    });
  });

  describe('Botón «Ver detalle» en «Análisis por grupo» (T325, RF-223)', () => {
    it('se muestra con datos y navega a /analisis/detalle con tipo, temporalidad y periodo', async () => {
      component.alCambiarGrafico('grupos');
      fixture.detectChanges();
      const deferBlocks = await fixture.getDeferBlocks();
      if (deferBlocks.length > 0) {
        await deferBlocks[0].render(DeferBlockState.Complete);
      }
      fixture.detectChanges();

      const router = TestBed.inject(Router);
      const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

      const btnEscritorio = element.querySelector(
        '[data-testid="btn-ver-detalle-escritorio"] button',
      ) as HTMLButtonElement;
      expect(btnEscritorio).not.toBeNull();
      expect(btnEscritorio.textContent?.trim()).toBe('Ver detalle');
      expect(btnEscritorio.classList.contains('hidden')).toBe(false);
      const envoltorioEscritorio = element.querySelector(
        '[data-testid="btn-ver-detalle-escritorio"]',
      )?.parentElement;
      expect(envoltorioEscritorio?.classList.contains('hidden')).toBe(true);
      expect(envoltorioEscritorio?.classList.contains('lg:block')).toBe(true);

      btnEscritorio.click();
      expect(navigateSpy).toHaveBeenCalledWith(['/analisis/detalle'], {
        queryParams: {
          tipo: 'gasto',
          temporalidad: 'mensual',
          desde: '2026-01',
          hasta: '2026-12',
        },
      });
    });

    it('se oculta cuando no hay datos del tipo elegido en el periodo', () => {
      mockReparto.set({
        codMoneda: 'EUR',
        tipoMovimiento: 'gasto',
        total: '0.00',
        grupos: [],
        resto: null,
      });
      component.alCambiarGrafico('grupos');
      fixture.detectChanges();

      expect(
        element.querySelector('[data-testid="btn-ver-detalle-escritorio"]'),
      ).toBeNull();
      expect(
        element.querySelector('[data-testid="btn-ver-detalle-movil"]'),
      ).toBeNull();
    });
  });
});
