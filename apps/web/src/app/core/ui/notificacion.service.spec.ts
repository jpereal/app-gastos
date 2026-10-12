import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { NotificacionService } from './notificacion.service';

describe('NotificacionService (T053)', () => {
  let service: NotificacionService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificacionService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('expone una notificación de éxito y la limpia automáticamente tras el tiempo configurado', () => {
    service.mostrarExito('Gasto guardado correctamente', 2000);

    expect(service.notificacionActual()).toEqual({
      tipo: 'exito',
      texto: 'Gasto guardado correctamente',
    });

    vi.advanceTimersByTime(2000);
    expect(service.notificacionActual()).toBeNull();
  });

  it('expone una notificación de error y permite limpiarla manualmente', () => {
    service.mostrarError('Ha ocurrido un error');

    expect(service.notificacionActual()).toEqual({
      tipo: 'error',
      texto: 'Ha ocurrido un error',
    });

    service.limpiar();
    expect(service.notificacionActual()).toBeNull();
  });

  it('reemplaza la notificación previa cuando llega una nueva', () => {
    service.mostrarExito('Primera notificación', 3000);
    service.mostrarError('Segunda notificación', 3000);

    expect(service.notificacionActual()).toEqual({
      tipo: 'error',
      texto: 'Segunda notificación',
    });
  });
});
