import { ComponentRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach, vi } from 'vitest';

import type { CategoriaPropia } from '@gastos/shared';

import { CategoriasService } from '../../../core/categorias.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { CategoriaReactivarModalComponent } from './categoria-reactivar-modal.component';

const CATEGORIA_DESACTIVADA_MOCK: CategoriaPropia = {
  codCategoria: 10000003,
  codPadre: 10100,
  tipoMovimiento: 'gasto',
  nivel: 3,
  dscCategoria: 'Alquiler vacacional',
  orden: 1000,
  codIcono: null,
  activo: false,
  tieneMovimientosEnRama: true,
  tieneRecurrentesEnRama: false,
};

describe('CategoriaReactivarModalComponent (T173, RF-173, RN-016)', () => {
  let fixture: ComponentFixture<CategoriaReactivarModalComponent>;
  let component: CategoriaReactivarModalComponent;
  let componentRef: ComponentRef<CategoriaReactivarModalComponent>;

  const mockCategoriasService = {
    reactivar: vi.fn(),
  };

  const mockNotificacionService = {
    mostrarExito: vi.fn(),
    mostrarError: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [CategoriaReactivarModalComponent],
      providers: [
        { provide: CategoriasService, useValue: mockCategoriasService },
        { provide: NotificacionService, useValue: mockNotificacionService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoriaReactivarModalComponent);
    component = fixture.componentInstance;
    componentRef = fixture.componentRef;
    componentRef.setInput('categoria', CATEGORIA_DESACTIVADA_MOCK);
    fixture.detectChanges();
  });

  it('muestra la explicación del nombre repetido y el campo para el nuevo nombre', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Ya existe una categoría hermana activa');
    const input = el.querySelector('[data-testid="input-nombre-reactivar"]') as HTMLInputElement;
    expect(input).toBeTruthy();
  });

  it('cancela y emite cerrar al pulsar Cancelar', () => {
    const cerrarSpy = vi.fn();
    component.cerrar.subscribe(cerrarSpy);

    const btnCancelar = fixture.nativeElement.querySelector('[data-testid="btn-cancelar-reactivar"] button') as HTMLButtonElement;
    btnCancelar.click();

    expect(cerrarSpy).toHaveBeenCalled();
  });

  it('reactiva con nuevo nombre, notifica éxito y emite reactivado y cerrar', async () => {
    mockCategoriasService.reactivar.mockResolvedValueOnce([]);

    const cerrarSpy = vi.fn();
    const reactivadoSpy = vi.fn();
    component.cerrar.subscribe(cerrarSpy);
    component.reactivado.subscribe(reactivadoSpy);

    component.form.controls.dscCategoria.setValue('Alquiler de verano');
    fixture.detectChanges();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(mockCategoriasService.reactivar).toHaveBeenCalledWith(10000003, 'Alquiler de verano');
    expect(mockNotificacionService.mostrarExito).toHaveBeenCalledWith('Categoría reactivada con nuevo nombre.');
    expect(reactivadoSpy).toHaveBeenCalled();
    expect(cerrarSpy).toHaveBeenCalled();
  });

  it('permite nombres de hasta 60 caracteres y rechaza nombres de solo espacios (H-04, revisión F12)', () => {
    const nombre60 = 'A'.repeat(60);
    component.form.controls.dscCategoria.setValue(nombre60);
    expect(component.form.controls.dscCategoria.valid).toBe(true);

    component.form.controls.dscCategoria.setValue('   ');
    expect(component.form.controls.dscCategoria.valid).toBe(false);

    const nombre61 = 'A'.repeat(61);
    component.form.controls.dscCategoria.setValue(nombre61);
    expect(component.form.controls.dscCategoria.valid).toBe(false);
  });

  it('cierra el modal y detiene la propagación de Escape (H-02)', () => {
    let cerrado = false;
    component.cerrar.subscribe(() => (cerrado = true));

    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    window.dispatchEvent(event);

    expect(cerrado).toBe(true);
    expect(event.defaultPrevented).toBe(true);
  });

  it('asigna enterkeyhint go al campo de nombre en móvil (T370, RF-243)', () => {
    const input = (fixture.nativeElement as HTMLElement).querySelector('[data-testid="input-nombre-reactivar"]');
    expect(input?.getAttribute('enterkeyhint')).toBe('go');
  });
});
