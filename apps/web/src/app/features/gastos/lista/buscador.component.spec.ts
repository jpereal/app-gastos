import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GastosStore } from '../gastos.store';
import { BuscadorComponent } from './buscador.component';

describe('BuscadorComponent (T089, RF-054)', () => {
  let fixture: ComponentFixture<BuscadorComponent>;
  let component: BuscadorComponent;

  const mockTotal = signal<number>(2);
  const mockBusqueda = signal<string>('');
  const mockEstablecerFiltros = vi.fn().mockResolvedValue(undefined);

  beforeEach(async () => {
    mockTotal.set(2);
    mockBusqueda.set('');
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [BuscadorComponent],
      providers: [
        {
          provide: GastosStore,
          useValue: {
            total: mockTotal,
            busqueda: mockBusqueda,
            establecerFiltros: mockEstablecerFiltros,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BuscadorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('aplica retardo (debounce de 300ms) antes de consultar para no saturar con una llamada por tecla (T089 criterio ✓, RF-054)', () => {
    vi.useFakeTimers();
    try {
      // Escribir caracteres rápidamente simulando tecleo continuo
      component.controlBusqueda.setValue('c');
      vi.advanceTimersByTime(50);
      component.controlBusqueda.setValue('ca');
      vi.advanceTimersByTime(50);
      component.controlBusqueda.setValue('caf');
      vi.advanceTimersByTime(50);
      component.controlBusqueda.setValue('cafe');
      vi.advanceTimersByTime(100);

      // Todavía no han pasado 300ms desde la última tecla: no debe haberse llamado a establecerFiltros
      expect(mockEstablecerFiltros).not.toHaveBeenCalled();

      // Avanzar los 200ms restantes para completar los 300ms de retardo
      vi.advanceTimersByTime(200);

      // Debe haberse llamado exactamente una vez con el valor final
      expect(mockEstablecerFiltros).toHaveBeenCalledTimes(1);
      expect(mockEstablecerFiltros).toHaveBeenCalledWith({
        busqueda: 'cafe',
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it('muestra el botón de limpiar solo cuando hay texto y al pulsarlo restablece la búsqueda', () => {
    const el = fixture.nativeElement as HTMLElement;

    // Inicialmente vacío: no hay botón de limpiar
    expect(el.querySelector('[data-testid="btn-limpiar-busqueda"]')).toBeNull();

    // Escribir texto
    component.controlBusqueda.setValue('supermercado');
    fixture.detectChanges();

    const btnLimpiar = el.querySelector('[data-testid="btn-limpiar-busqueda"]') as HTMLButtonElement;
    expect(btnLimpiar).toBeTruthy();

    btnLimpiar.click();
    fixture.detectChanges();

    expect(component.controlBusqueda.value).toBe('');
    expect(mockEstablecerFiltros).toHaveBeenCalledWith({ busqueda: '' });
  });

  it('al pulsar cancelar cierra el buscador y resetea la búsqueda activa', () => {
    const alCerrarSpy = vi.fn();
    component.alCerrar.subscribe(alCerrarSpy);

    component.controlBusqueda.setValue('restaurante');
    mockBusqueda.set('restaurante');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const btnCerrar = el.querySelector('[data-testid="btn-cerrar-buscador"]') as HTMLButtonElement;
    btnCerrar.click();

    expect(component.controlBusqueda.value).toBe('');
    expect(mockEstablecerFiltros).toHaveBeenCalledWith({ busqueda: '' });
    expect(alCerrarSpy).toHaveBeenCalledTimes(1);
  });

  it('muestra el resumen de coincidencias encontradas cuando hay búsqueda activa', () => {
    mockBusqueda.set('cafe');
    mockTotal.set(2);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const resumen = el.querySelector('[data-testid="resumen-coincidencias-busqueda"]');
    expect(resumen).toBeTruthy();
    expect(resumen?.textContent).toContain('2 coincidencias para «cafe»');

    mockTotal.set(1);
    fixture.detectChanges();
    expect(resumen?.textContent).toContain('1 coincidencia para «cafe»');
  });
});
