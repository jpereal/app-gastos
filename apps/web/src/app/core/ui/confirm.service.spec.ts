import { TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach } from 'vitest';

import { ConfirmService } from './confirm.service';

describe('ConfirmService (T079)', () => {
  let service: ConfirmService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ConfirmService);
  });

  it('inicia sin ningún diálogo activo', () => {
    expect(service.estadoActual()).toBeNull();
  });

  it('confirmar actualiza el estado y resuelve true cuando se llama a cerrar(true)', async () => {
    const promesa = service.confirmar({
      titulo: '¿Eliminar este gasto?',
      mensaje: 'No podrás recuperarlo.',
    });

    const estado = service.estadoActual();
    expect(estado).not.toBeNull();
    expect(estado?.titulo).toBe('¿Eliminar este gasto?');
    expect(estado?.mensaje).toBe('No podrás recuperarlo.');
    expect(estado?.textoConfirmar).toBe('Eliminar');
    expect(estado?.textoCancelar).toBe('Cancelar');
    expect(estado?.tipo).toBe('destructivo');

    service.cerrar(true);

    const resultado = await promesa;
    expect(resultado).toBe(true);
    expect(service.estadoActual()).toBeNull();
  });

  it('confirmar actualiza el estado y resuelve false cuando se llama a cerrar(false)', async () => {
    const promesa = service.confirmar({
      titulo: '¿Descartar cambios?',
      mensaje: 'Se perderán las modificaciones.',
      textoConfirmar: 'Descartar',
      textoCancelar: 'Seguir editando',
      tipo: 'normal',
    });

    const estado = service.estadoActual();
    expect(estado?.textoConfirmar).toBe('Descartar');
    expect(estado?.textoCancelar).toBe('Seguir editando');
    expect(estado?.tipo).toBe('normal');

    service.cerrar(false);

    const resultado = await promesa;
    expect(resultado).toBe(false);
    expect(service.estadoActual()).toBeNull();
  });
});
