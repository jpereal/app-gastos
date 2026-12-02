import { ComponentRef, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach, vi } from 'vitest';

import type { Categoria, CategoriaPropia } from '@gastos/shared';

import { CategoriasService } from '../../../core/categorias.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { CategoriaEliminarModalComponent } from './categoria-eliminar-modal.component';

const SISTEMA_MOCK: Categoria[] = [
  {
    codCategoria: 10000,
    codPadre: null,
    tipoMovimiento: 'gasto',
    nivel: 1,
    dscCategoria: 'Hogar',
    orden: 1,
    codIcono: 1,
  },
  {
    codCategoria: 10100,
    codPadre: 10000,
    tipoMovimiento: 'gasto',
    nivel: 2,
    dscCategoria: 'Vivienda',
    orden: 1,
    codIcono: null,
  },
];

const CAT_SIN_MOVIMIENTOS: CategoriaPropia = {
  codCategoria: 10000001,
  codPadre: null,
  tipoMovimiento: 'gasto',
  nivel: 1,
  dscCategoria: 'Sin Gastos',
  orden: 1000,
  codIcono: 41,
  activo: true,
  tieneMovimientosEnRama: false,
  tieneRecurrentesEnRama: false,
};

const CAT_CON_MOVIMIENTOS: CategoriaPropia = {
  codCategoria: 10000002,
  codPadre: null,
  tipoMovimiento: 'gasto',
  nivel: 1,
  dscCategoria: 'Tiendas Con Movimientos',
  orden: 1000,
  codIcono: 42,
  activo: true,
  tieneMovimientosEnRama: true,
  tieneRecurrentesEnRama: false,
};

describe('CategoriaEliminarModalComponent (T172, RF-165 a RF-169, DESIGN.md §12.11)', () => {
  let fixture: ComponentFixture<CategoriaEliminarModalComponent>;
  let component: CategoriaEliminarModalComponent;
  let componentRef: ComponentRef<CategoriaEliminarModalComponent>;

  const mockCategoriasService = {
    todas: signal([
      ...SISTEMA_MOCK.map((s) => ({ ...s, activo: true, esPropia: false, tieneMovimientosEnRama: true })),
      { ...CAT_SIN_MOVIMIENTOS, esPropia: true },
      { ...CAT_CON_MOVIMIENTOS, esPropia: true },
    ]),
    categoriasPropias: signal([CAT_SIN_MOVIMIENTOS, CAT_CON_MOVIMIENTOS]),
    obtenerRutaCategoria: (cod: number | null) => {
      if (cod === 10000) return 'Hogar';
      if (cod === 10100) return 'Hogar › Vivienda';
      if (cod === 10000001) return 'Sin Gastos';
      if (cod === 10000002) return 'Tiendas Con Movimientos';
      return '';
    },
    eliminar: vi.fn(),
  };

  const mockNotificacionService = {
    mostrarExito: vi.fn(),
    mostrarError: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [CategoriaEliminarModalComponent],
      providers: [
        { provide: CategoriasService, useValue: mockCategoriasService },
        { provide: NotificacionService, useValue: mockNotificacionService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoriaEliminarModalComponent);
    component = fixture.componentInstance;
    componentRef = fixture.componentRef;
  });

  describe('1. Sin movimientos en la rama (RF-166)', () => {
    beforeEach(() => {
      componentRef.setInput('categoria', CAT_SIN_MOVIMIENTOS);
      fixture.detectChanges();
    });

    it('muestra diálogo normal de confirmación de 2 botones', () => {
      const el = fixture.nativeElement as HTMLElement;
      expect(component.paso()).toBe('confirmacion-simple');
      expect(el.textContent).toContain('¿Seguro que quieres eliminar esta categoría y todo lo que contiene?');
      expect(el.querySelector('[data-testid="btn-cancelar-eliminar"]')).toBeTruthy();
      expect(el.querySelector('[data-testid="btn-confirmar-eliminar-simple"]')).toBeTruthy();
    });

    it('al confirmar elimina la categoría, muestra aviso de borrada y emite eventos', async () => {
      mockCategoriasService.eliminar.mockResolvedValueOnce({
        resultado: 'borrada',
        movimientosRecategorizados: 0,
      });

      const cerradoSpy = vi.fn();
      const eliminadoSpy = vi.fn();
      component.cerrar.subscribe(cerradoSpy);
      component.eliminado.subscribe(eliminadoSpy);

      const btnEliminar = fixture.nativeElement.querySelector('[data-testid="btn-confirmar-eliminar-simple"] button') as HTMLButtonElement;
      btnEliminar.click();
      await fixture.whenStable();

      expect(mockCategoriasService.eliminar).toHaveBeenCalledWith(10000001);
      expect(mockNotificacionService.mostrarExito).toHaveBeenCalledWith('Categoría eliminada.');
      expect(eliminadoSpy).toHaveBeenCalledWith({ resultado: 'borrada', movimientosRecategorizados: 0 });
      expect(cerradoSpy).toHaveBeenCalled();
    });

    it('si el servidor responde desactivada por movimientos concurrentes, muestra el aviso de desactivada (H-02, revisión F12)', async () => {
      mockCategoriasService.eliminar.mockResolvedValueOnce({
        resultado: 'desactivada',
        movimientosRecategorizados: 0,
      });

      const btnEliminar = fixture.nativeElement.querySelector('[data-testid="btn-confirmar-eliminar-simple"] button') as HTMLButtonElement;
      btnEliminar.click();
      await fixture.whenStable();

      expect(mockNotificacionService.mostrarExito).toHaveBeenCalledWith('Categoría desactivada.');
    });
  });

  describe('2. Con movimientos en la rama (RF-167, RF-168, DESIGN.md §12.11)', () => {
    beforeEach(() => {
      componentRef.setInput('categoria', CAT_CON_MOVIMIENTOS);
      fixture.detectChanges();
    });

    it('inicia en el primer diálogo explicando opciones y ofreciendo «Desactivar y conservar» o «Pasar a otra categoría»', () => {
      const el = fixture.nativeElement as HTMLElement;
      expect(component.paso()).toBe('eleccion-con-movimientos');
      expect(el.textContent).toContain('Esta categoría o alguna de las que contiene tiene movimientos');

      const btnDesactivar = el.querySelector('[data-testid="btn-desactivar-conservar"]');
      const btnPasar = el.querySelector('[data-testid="btn-pasar-otra"]');
      expect(btnDesactivar).toBeTruthy();
      expect(btnPasar).toBeTruthy();
    });

    it('el cierre con × en la cabecera actúa como cancelar', () => {
      const cerradoSpy = vi.fn();
      component.cerrar.subscribe(cerradoSpy);

      const btnX = fixture.nativeElement.querySelector('[data-testid="btn-cerrar-x"]') as HTMLButtonElement;
      btnX.click();

      expect(cerradoSpy).toHaveBeenCalled();
    });

    it('si elige «Desactivar y conservar», desactiva la rama y notifica que ha sido desactivada', async () => {
      mockCategoriasService.eliminar.mockResolvedValueOnce({
        resultado: 'desactivada',
        movimientosRecategorizados: 0,
      });

      const eliminadoSpy = vi.fn();
      component.eliminado.subscribe(eliminadoSpy);

      const btnDesactivar = fixture.nativeElement.querySelector('[data-testid="btn-desactivar-conservar"] button') as HTMLButtonElement;
      btnDesactivar.click();
      await fixture.whenStable();

      expect(mockCategoriasService.eliminar).toHaveBeenCalledWith(10000002);
      expect(mockNotificacionService.mostrarExito).toHaveBeenCalledWith('Categoría desactivada.');
      expect(eliminadoSpy).toHaveBeenCalledWith({ resultado: 'desactivada', movimientosRecategorizados: 0 });
    });

    it('si elige «Pasar a otra categoría», avanza al segundo diálogo con «Pasar y eliminar» deshabilitado hasta elegir destino', async () => {
      const el = fixture.nativeElement as HTMLElement;
      const btnPasarOtra = el.querySelector('[data-testid="btn-pasar-otra"] button') as HTMLButtonElement;
      btnPasarOtra.click();
      fixture.detectChanges();

      expect(component.paso()).toBe('recategorizar');

      const select = el.querySelector('[data-testid="select-destino-recategorizar"]') as HTMLSelectElement;
      const btnPasarEliminar = el.querySelector('[data-testid="btn-pasar-eliminar"] button') as HTMLButtonElement;

      expect(select).toBeTruthy();
      expect(select.tagName.toLowerCase()).toBe('app-selector');
      // Destructivo deshabilitado mientras no haya destino
      expect(btnPasarEliminar.disabled).toBe(true);

      // Seleccionar categoría Hogar (10000)
      component.seleccionarDestino(10000);
      fixture.detectChanges();
      expect(btnPasarEliminar.disabled).toBe(false);

      mockCategoriasService.eliminar.mockResolvedValueOnce({
        resultado: 'borrada',
        movimientosRecategorizados: 5,
      });

      const eliminadoSpy = vi.fn();
      component.eliminado.subscribe(eliminadoSpy);

      btnPasarEliminar.click();
      await fixture.whenStable();

      expect(mockCategoriasService.eliminar).toHaveBeenCalledWith(10000002, 10000);
      expect(mockNotificacionService.mostrarExito).toHaveBeenCalledWith('Categoría eliminada y movimientos transferidos.');
      expect(eliminadoSpy).toHaveBeenCalledWith({ resultado: 'borrada', movimientosRecategorizados: 5 });
    });

    it('cierra el modal y detiene la propagación de Escape (H-02)', () => {
      let cerrado = false;
      component.cerrar.subscribe(() => (cerrado = true));

      const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      window.dispatchEvent(event);

      expect(cerrado).toBe(true);
      expect(event.defaultPrevented).toBe(true);
    });
  });

  describe('Combinaciones de movimientos y recurrentes en rama (T303, RF-166 a RF-168, DESIGN.md §11.1)', () => {
    it('sin movimientos ni recurrentes no terminados abre confirmación simple directamente', () => {
      componentRef.setInput('categoria', {
        ...CAT_SIN_MOVIMIENTOS,
        tieneMovimientosEnRama: false,
        tieneRecurrentesEnRama: false,
      });
      component.ngOnInit();
      fixture.detectChanges();

      expect(component.paso()).toBe('confirmacion-simple');
      const el = fixture.nativeElement as HTMLElement;
      expect(el.textContent).toContain('¿Seguro que quieres eliminar esta categoría y todo lo que contiene?');
    });

    it('solo movimientos muestra texto de movimientos sin aviso de pausa y etiqueta «Pasar los movimientos a»', () => {
      componentRef.setInput('categoria', {
        ...CAT_CON_MOVIMIENTOS,
        tieneMovimientosEnRama: true,
        tieneRecurrentesEnRama: false,
      });
      component.ngOnInit();
      fixture.detectChanges();

      expect(component.paso()).toBe('eleccion-con-movimientos');
      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="texto-paso-1-eliminar"]')?.textContent).toContain(
        'Esta categoría o alguna de las que contiene tiene movimientos registrados.',
      );
      expect(el.querySelector('[data-testid="aviso-pausa-recurrentes"]')).toBeNull();

      component.irARecategorizar();
      fixture.detectChanges();
      expect(el.textContent).toContain('Pasar los movimientos a');
    });

    it('solo recurrentes muestra texto de recurrente, aviso de pausa y etiqueta «Pasar los recurrentes a»', () => {
      componentRef.setInput('categoria', {
        ...CAT_SIN_MOVIMIENTOS,
        tieneMovimientosEnRama: false,
        tieneRecurrentesEnRama: true,
      });
      component.ngOnInit();
      fixture.detectChanges();

      expect(component.paso()).toBe('eleccion-con-movimientos');
      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="texto-paso-1-eliminar"]')?.textContent).toContain(
        'Esta categoría o alguna de las que contiene la usa un recurrente.',
      );
      expect(el.querySelector('[data-testid="aviso-pausa-recurrentes"]')?.textContent).toContain(
        'Si la desactivas, sus recurrentes se pondrán en pausa.',
      );

      component.irARecategorizar();
      fixture.detectChanges();
      expect(el.textContent).toContain('Pasar los recurrentes a');
    });

    it('movimientos y recurrentes muestra texto combinado, aviso de pausa y etiqueta «Pasar los movimientos y recurrentes a»', () => {
      componentRef.setInput('categoria', {
        ...CAT_CON_MOVIMIENTOS,
        tieneMovimientosEnRama: true,
        tieneRecurrentesEnRama: true,
      });
      component.ngOnInit();
      fixture.detectChanges();

      expect(component.paso()).toBe('eleccion-con-movimientos');
      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="texto-paso-1-eliminar"]')?.textContent).toContain(
        'Esta categoría o alguna de las que contiene la usan movimientos registrados y recurrentes.',
      );
      expect(el.querySelector('[data-testid="aviso-pausa-recurrentes"]')?.textContent).toContain(
        'Si la desactivas, sus recurrentes se pondrán en pausa.',
      );

      component.irARecategorizar();
      fixture.detectChanges();
      expect(el.textContent).toContain('Pasar los movimientos y recurrentes a');
    });
  });
});
