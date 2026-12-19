import { HttpErrorResponse } from '@angular/common/http';
import { ComponentRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach, vi } from 'vitest';

import type { CategoriaPropia } from '@gastos/shared';

import { CategoriasService } from '../../../core/categorias.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { CategoriaRenombrarModalComponent } from './categoria-renombrar-modal.component';

const CATEGORIA_MOCK: CategoriaPropia = {
  codCategoria: 10000001,
  codPadre: null,
  tipoMovimiento: 'gasto',
  nivel: 1,
  dscCategoria: 'Tiendas',
  orden: 1000,
  codIcono: 41,
  activo: true,
  tieneMovimientosEnRama: true,
  tieneRecurrentesEnRama: false,
};

describe('CategoriaRenombrarModalComponent (T170, RF-160, RN-016)', () => {
  let fixture: ComponentFixture<CategoriaRenombrarModalComponent>;
  let component: CategoriaRenombrarModalComponent;
  let componentRef: ComponentRef<CategoriaRenombrarModalComponent>;

  const mockCategoriasService = {
    renombrar: vi.fn(),
  };

  const mockNotificacionService = {
    mostrarExito: vi.fn(),
    mostrarError: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [CategoriaRenombrarModalComponent],
      providers: [
        { provide: CategoriasService, useValue: mockCategoriasService },
        { provide: NotificacionService, useValue: mockNotificacionService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoriaRenombrarModalComponent);
    component = fixture.componentInstance;
    componentRef = fixture.componentRef;
    componentRef.setInput('categoria', CATEGORIA_MOCK);
    fixture.detectChanges();
  });

  it('muestra el nombre actual de la categoría en el campo de entrada', () => {
    const input = fixture.nativeElement.querySelector('[data-testid="input-nombre-renombrar"]') as HTMLInputElement;
    expect(input).toBeTruthy();
    expect(input.value).toBe('Tiendas');
  });

  it('emite cerrar al pulsar el botón Cancelar', () => {
    const cerrarSpy = vi.fn();
    component.cerrar.subscribe(cerrarSpy);

    const btnCancelar = fixture.nativeElement.querySelector('[data-testid="btn-cancelar-renombrar"] button') as HTMLButtonElement;
    btnCancelar.click();

    expect(cerrarSpy).toHaveBeenCalled();
  });

  it('si el nombre no cambia, al pulsar Guardar se cierra sin llamar al servicio', async () => {
    const cerrarSpy = vi.fn();
    component.cerrar.subscribe(cerrarSpy);

    const btnGuardar = fixture.nativeElement.querySelector('[data-testid="btn-guardar-renombrar"] button') as HTMLButtonElement;
    btnGuardar.click();
    await fixture.whenStable();

    expect(mockCategoriasService.renombrar).not.toHaveBeenCalled();
    expect(cerrarSpy).toHaveBeenCalled();
  });

  it('guarda el nuevo nombre, muestra notificación de éxito y emite cerrar y renombrado', async () => {
    const cerrarSpy = vi.fn();
    const renombradoSpy = vi.fn();
    component.cerrar.subscribe(cerrarSpy);
    component.renombrado.subscribe(renombradoSpy);

    mockCategoriasService.renombrar.mockResolvedValueOnce([{ ...CATEGORIA_MOCK, dscCategoria: 'Comercios' }]);

    component.form.controls.dscCategoria.setValue('Comercios');
    fixture.detectChanges();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(mockCategoriasService.renombrar).toHaveBeenCalledWith(10000001, 'Comercios');
    expect(mockNotificacionService.mostrarExito).toHaveBeenCalledWith('Categoría renombrada.');
    expect(renombradoSpy).toHaveBeenCalled();
    expect(cerrarSpy).toHaveBeenCalled();
  });

  it('muestra el error de nombre repetido dentro del propio diálogo ante NOMBRE_REPETIDO', async () => {
    const cerrarSpy = vi.fn();
    component.cerrar.subscribe(cerrarSpy);

    const errorHttp = new HttpErrorResponse({
      status: 409,
      error: {
        codigo: 'NOMBRE_REPETIDO',
        mensaje: 'Ya existe una categoría hermana con ese nombre.',
      },
    });
    mockCategoriasService.renombrar.mockRejectedValueOnce(errorHttp);

    component.form.controls.dscCategoria.setValue('Perfumería');
    fixture.detectChanges();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(mockCategoriasService.renombrar).toHaveBeenCalledWith(10000001, 'Perfumería');
    expect(cerrarSpy).not.toHaveBeenCalled();

    const mensajeError = fixture.nativeElement.querySelector('[data-testid="error-renombrar"]');
    expect(mensajeError).toBeTruthy();
    expect(mensajeError.textContent).toContain('Ya existe una categoría hermana con ese nombre.');

    // El campo no ha perdido lo escrito
    const input = fixture.nativeElement.querySelector('[data-testid="input-nombre-renombrar"]') as HTMLInputElement;
    expect(input.value).toBe('Perfumería');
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
    const input = (fixture.nativeElement as HTMLElement).querySelector('[data-testid="input-nombre-renombrar"]');
    expect(input?.getAttribute('enterkeyhint')).toBe('go');
  });
});
