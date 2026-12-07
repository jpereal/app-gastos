import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  PanelPeriodoComponent,
  type PeriodoAplicado,
} from './panel-periodo.component';

describe('PanelPeriodoComponent (T322, RF-219 a RF-222, DESIGN.md §8.25, §11.4)', () => {
  let fixture: ComponentFixture<PanelPeriodoComponent>;
  let component: PanelPeriodoComponent;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PanelPeriodoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PanelPeriodoComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('temporalidadInicial', 'mensual');
    fixture.componentRef.setInput('periodoInicial', {
      desde: '2026-01',
      hasta: '2026-12',
    });
    fixture.componentRef.setInput('fechaMasAntigua', '2024-01-15');
    fixture.componentRef.setInput('diaDispositivo', '2026-12-06');
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
  });

  it('muestra la temporalidad, Desde, Hasta y la ayuda inicial', () => {
    expect(element.querySelector('#panel-periodo-titulo')?.textContent?.trim()).toBe('Periodo');
    const ayuda = element.querySelector('[data-testid="ayuda-periodo"]');
    expect(ayuda?.textContent?.trim()).toBe('12 meses. Puedes ver hasta 12.');
  });

  it('emite alAplicar al pulsar Aplicar con un periodo válido', () => {
    const spyAplicar = vi.fn<(p: PeriodoAplicado) => void>();
    component.alAplicar.subscribe(spyAplicar);

    component.controlDesde.setValue('2026-03');
    component.controlHasta.setValue('2026-06');
    fixture.detectChanges();

    expect(element.querySelector('[data-testid="ayuda-periodo"]')?.textContent?.trim()).toBe(
      '4 meses. Puedes ver hasta 12.',
    );

    const btnAplicar = element.querySelector(
      '[data-testid="btn-aplicar-periodo"]',
    ) as HTMLButtonElement;
    btnAplicar.click();

    expect(spyAplicar).toHaveBeenCalledWith({
      temporalidad: 'mensual',
      desde: '2026-03',
      hasta: '2026-06',
    });
  });

  it('cerrar por botón, velo o Escape descarta sin aplicar', () => {
    const spyCerrar = vi.fn();
    const spyAplicar = vi.fn();
    component.alCerrar.subscribe(spyCerrar);
    component.alAplicar.subscribe(spyAplicar);

    component.controlDesde.setValue('2026-05');
    fixture.detectChanges();

    (element.querySelector('[data-testid="btn-cerrar-periodo"]') as HTMLButtonElement).click();
    (element.querySelector('[data-testid="backdrop-periodo"]') as HTMLButtonElement).click();
    component.alPulsarEscape();

    expect(spyCerrar).toHaveBeenCalledTimes(3);
    expect(spyAplicar).not.toHaveBeenCalled();
  });

  it('Escape con un desplegable abierto no cierra el panel entero (revisión F36, H-01)', () => {
    const spyCerrar = vi.fn();
    component.alCerrar.subscribe(spyCerrar);

    const triggerDesde = element.querySelector('#periodo-desde') as HTMLButtonElement;
    triggerDesde.click();
    fixture.detectChanges();

    expect(document.querySelector('[role="listbox"]')).not.toBeNull();

    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();

    expect(spyCerrar).not.toHaveBeenCalled();
  });

  it('cambiar de temporalidad y Restablecer proponen el periodo por defecto', () => {
    component.seleccionarTemporalidad('trimestral');
    fixture.detectChanges();

    expect(component.temporalidadBorrador()).toBe('trimestral');
    expect(component.controlDesde.value).toBe('2025-T3');
    expect(component.controlHasta.value).toBe('2026-T4');
    expect(element.querySelector('[data-testid="ayuda-periodo"]')?.textContent?.trim()).toBe(
      '6 trimestres. Puedes ver hasta 8.',
    );

    component.controlDesde.setValue('2026-T1');
    component.controlHasta.setValue('2026-T2');
    fixture.detectChanges();

    (element.querySelector('[data-testid="btn-restablecer-periodo"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(component.controlDesde.value).toBe('2025-T3');
    expect(component.controlHasta.value).toBe('2026-T4');
  });

  it('muestra error de máximo y de orden, no aplica y lleva el foco al campo con error', () => {
    const spyAplicar = vi.fn();
    component.alAplicar.subscribe(spyAplicar);

    // Máximo superado (13 meses)
    component.controlDesde.setValue('2025-12');
    component.controlHasta.setValue('2026-12');
    fixture.detectChanges();

    expect(element.querySelector('[data-testid="error-periodo"]')?.textContent?.trim()).toBe(
      'Puedes ver hasta 12 meses.',
    );
    expect(element.querySelector('[data-testid="ayuda-periodo"]')).toBeNull();

    const btnAplicar = element.querySelector(
      '[data-testid="btn-aplicar-periodo"]',
    ) as HTMLButtonElement;
    btnAplicar.click();
    expect(spyAplicar).not.toHaveBeenCalled();

    const campoHasta = element.querySelector('#periodo-hasta') as HTMLElement;
    expect(document.activeElement).toBe(campoHasta);

    // Orden invertido
    component.controlDesde.setValue('2026-08');
    component.controlHasta.setValue('2026-05');
    fixture.detectChanges();

    expect(element.querySelector('[data-testid="error-periodo"]')?.textContent?.trim()).toBe(
      '«Hasta» no puede ser anterior a «Desde».',
    );
    btnAplicar.click();
    expect(spyAplicar).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(campoHasta);
  });

  it('muestra mes abreviado en móvil, completo en escritorio y accesible, y sin cambios en trimestral', () => {
    component.controlDesde.setValue('2026-09');
    component.controlHasta.setValue('2026-01');
    fixture.detectChanges();

    const desde = element.querySelector('#periodo-desde') as HTMLElement;
    const hasta = element.querySelector('#periodo-hasta') as HTMLElement;

    const cortaDesde = desde.querySelector('span[aria-hidden="true"]') as HTMLElement;
    const cortaHasta = hasta.querySelector('span[aria-hidden="true"]') as HTMLElement;
    expect(cortaDesde.textContent?.trim()).toBe('sep 2026');
    expect(cortaDesde.className).toContain('lg:hidden');
    expect(cortaHasta.textContent?.trim()).toBe('ene 2026');
    expect(cortaHasta.className).toContain('lg:hidden');

    const completoDesde = desde.querySelector('[brnselectvalue]') as HTMLElement;
    const completoHasta = hasta.querySelector('[brnselectvalue]') as HTMLElement;
    expect(completoDesde.textContent?.trim()).toBe('Septiembre 2026');
    expect(completoDesde.className).toContain('sr-only');
    expect(completoDesde.className).toContain('lg:not-sr-only');
    expect(completoHasta.textContent?.trim()).toBe('Enero 2026');

    // En trimestral no hay etiqueta abreviada
    (
      element.querySelector(
        '[data-testid="chip-temporalidad-trimestral"] button',
      ) as HTMLElement
    ).click();
    fixture.detectChanges();
    expect(desde.querySelector('span[aria-hidden="true"]')).toBeNull();
    expect(hasta.querySelector('span[aria-hidden="true"]')).toBeNull();
  });
});
