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

  it('usa tamaño compacto en móvil sin px-3 base para que no se recorte el año en los selectores', () => {
    const desde = element.querySelector('#periodo-desde') as HTMLElement;
    const hasta = element.querySelector('#periodo-hasta') as HTMLElement;
    expect(desde.className).toContain('px-2');
    expect(desde.className).not.toMatch(/(^|\s)px-3(\s|$)/);
    expect(desde.className).toContain('text-body-sm');
    expect(hasta.className).toContain('px-2');
    expect(hasta.className).not.toMatch(/(^|\s)px-3(\s|$)/);
    expect(hasta.className).toContain('text-body-sm');
  });
});
