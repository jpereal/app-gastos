import { signal } from '@angular/core';
import { ComponentFixture, DeferBlockState, TestBed } from '@angular/core/testing';
import { provideEchartsCore } from 'ngx-echarts';
import { describe, expect, it, vi } from 'vitest';
import type { BalancePorPeriodo } from '@gastos/shared';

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
  acumulado: false,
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

describe('AnalisisMovimientosComponent (T294, RF-189, RF-201, RF-204, RF-205)', () => {
  let fixture: ComponentFixture<AnalisisMovimientosComponent>;
  let component: AnalisisMovimientosComponent;
  let element: HTMLElement;

  const mockBalance = signal<BalancePorPeriodo | null>(BALANCE_MOCK);
  const mockTemporalidad = signal<'trimestral' | 'mensual' | 'diaria'>('mensual');
  const mockSetTemporalidad = vi.fn().mockResolvedValue(undefined);
  const mockCodMoneda = signal<string>('EUR');
  const mockEsEscritorio = signal<boolean>(false);

  beforeEach(async () => {
    mockBalance.set(BALANCE_MOCK);
    mockTemporalidad.set('mensual');
    mockCodMoneda.set('EUR');
    mockEsEscritorio.set(false);
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [AnalisisMovimientosComponent],
      providers: [
        {
          provide: AnalisisStore,
          useValue: {
            balance: mockBalance,
            temporalidad: mockTemporalidad,
            setTemporalidad: mockSetTemporalidad,
          },
        },
        {
          provide: MovimientosStore,
          useValue: {
            codMoneda: mockCodMoneda,
          },
        },
        {
          provide: VistaService,
          useValue: {
            esEscritorio: mockEsEscritorio,
          },
        },
        provideEchartsCore({
          echarts: () => import('echarts/core'),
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

    it('al entrar tiene seleccionado «Balance de movimientos» y «Mensual»', () => {
      expect(component.graficoActivo()).toBe('balance');
      expect(component.temporalidad()).toBe('mensual');

      // Selector de gráfico con aria-label Gráfico
      const selector = element.querySelector('[data-testid="selector-tipo-grafico"]');
      expect(selector).not.toBeNull();
      const trigger = selector?.querySelector('button');
      expect(trigger?.getAttribute('aria-label')).toBe('Gráfico');
      expect(trigger?.textContent).toContain('Balance de movimientos');

      // Chips de temporalidad en radiogroup con aria-label Temporalidad
      const radiogroup = element.querySelector('[data-testid="grupo-temporalidad"]');
      expect(radiogroup).not.toBeNull();
      expect(radiogroup?.getAttribute('role')).toBe('radiogroup');
      expect(radiogroup?.getAttribute('aria-label')).toBe('Temporalidad');

      const chipMensual = element.querySelector('[data-testid="chip-temporalidad-mensual"] button');
      expect(chipMensual?.getAttribute('role')).toBe('radio');
      expect(chipMensual?.getAttribute('aria-checked')).toBe('true');
      expect(chipMensual?.textContent?.trim()).toBe('Mensual');
    });

    it('muestra la leyenda de balance con «↙ Ingresos» y «↗ Gastos»', () => {
      const leyenda = element.querySelector('[data-testid="leyenda-balance"]');
      expect(leyenda).not.toBeNull();
      expect(leyenda?.textContent).toContain('Ingresos');
      expect(leyenda?.textContent).toContain('Gastos');
    });
  });

  describe('Cambio de temporalidad y selectores (RF-189)', () => {
    it('al pulsar un chip de temporalidad llama a store.setTemporalidad', () => {
      const chipTrimestral = element.querySelector(
        '[data-testid="chip-temporalidad-trimestral"] button',
      ) as HTMLButtonElement;
      chipTrimestral.click();

      expect(mockSetTemporalidad).toHaveBeenCalledWith('trimestral');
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
      const tabla = element.querySelector('app-tabla-oculta table');
      expect(tabla).not.toBeNull();
      expect(tabla?.className).toContain('sr-only');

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
    it('formatearEtiquetaXBalance formatea trimestre como «T1 2026»', () => {
      const p = { periodo: '2026-T2', inicio: '2026-04-01', ingresos: '0', gastos: '0' };
      expect(formatearEtiquetaXBalance(p, 1, 6, 'trimestre')).toBe('T2 2026');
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
  });
});
