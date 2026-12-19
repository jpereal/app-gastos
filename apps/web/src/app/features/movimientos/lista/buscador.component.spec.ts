import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MovimientosStore } from '../movimientos.store';
import { BuscadorComponent } from './buscador.component';

describe('BuscadorComponent (T089, RF-054, T208, RF-179)', () => {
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
          provide: MovimientosStore,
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

  it('muestra el botón de limpiar solo cuando hay texto y al pulsarlo restablece la búsqueda sin petición redundante (H-12)', () => {
    vi.useFakeTimers();
    try {
      const el = fixture.nativeElement as HTMLElement;

      // Inicialmente vacío: no hay botón de limpiar
      expect(el.querySelector('[data-testid="btn-limpiar-busqueda"]')).toBeNull();

      // Escribir texto y esperar a que venza el debounce inicial
      component.controlBusqueda.setValue('supermercado');
      fixture.detectChanges();
      vi.advanceTimersByTime(300);
      expect(mockEstablecerFiltros).toHaveBeenCalledWith({ busqueda: 'supermercado' });

      const btnLimpiar = el.querySelector('[data-testid="btn-limpiar-busqueda"]') as HTMLButtonElement;
      expect(btnLimpiar).toBeTruthy();

      mockEstablecerFiltros.mockClear();

      btnLimpiar.click();
      fixture.detectChanges();

      expect(component.controlBusqueda.value).toBe('');
      expect(mockEstablecerFiltros).toHaveBeenCalledTimes(1);
      expect(mockEstablecerFiltros).toHaveBeenCalledWith({ busqueda: '' });

      // Avanzar 300ms para confirmar que NO hay una segunda llamada redundante por valueChanges (H-12)
      vi.advanceTimersByTime(300);
      expect(mockEstablecerFiltros).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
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

  it('limita la entrada de texto a un máximo de 120 caracteres según el contrato (H-13, RF-064)', () => {
    const input = fixture.nativeElement.querySelector('[data-testid="input-buscador"]') as HTMLInputElement;
    expect(input).toBeTruthy();
    expect(input.getAttribute('maxlength')).toBe('120');
  });

  it('sincroniza el campo de texto cuando la búsqueda se resetea externamente en el store (H-03, RF-066)', () => {
    // Simular que el store tiene búsqueda activa
    component.controlBusqueda.setValue('gasto previo');
    mockBusqueda.set('gasto previo');
    fixture.detectChanges();

    expect(component.controlBusqueda.value).toBe('gasto previo');

    // Ahora se limpian los filtros en el store (por ejemplo desde ListaComponent)
    mockBusqueda.set('');
    fixture.detectChanges();

    expect(component.controlBusqueda.value).toBe('');
    expect(component.textoBusqueda()).toBe('');
  });

  it('no muestra el contador no especificado de coincidencias para cumplir Principio VIII (H-05)', () => {
    mockBusqueda.set('cafe');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const resumen = el.querySelector('[data-testid="resumen-coincidencias-busqueda"]');
    expect(resumen).toBeNull();
  });

  it('el campo conserva el type="search" para invocar el teclado de búsqueda móvil (T208, RF-179, DP-69)', () => {
    const input = fixture.nativeElement.querySelector(
      '[data-testid="input-buscador"]',
    ) as HTMLInputElement;
    expect(input).toBeTruthy();
    expect(input.type).toBe('search');
  });
  it('lleva el foco en la barra redondeada, no en la caja de texto (AJ-09, DESIGN.md §8.12, §10.2)', () => {
    const input = fixture.nativeElement.querySelector('[data-testid="input-buscador"]') as HTMLInputElement;
    const barra = input.closest('.campo-compuesto');
    expect(barra).not.toBeNull();
    expect(barra?.className).toContain('rounded-full');
    expect(barra?.className).toContain('focus-within:border-tinta');
  });

  it('usa body-lg en móvil y body-md desde lg: para evitar ampliación en iOS (T369, RF-244)', () => {
    const input = fixture.nativeElement.querySelector('[data-testid="input-buscador"]') as HTMLInputElement;
    expect(input.className).toContain('text-body-lg lg:text-body-md');
    expect(input.getAttribute('enterkeyhint')).toBe('search');
  });

});
