import { ComponentRef, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach, vi } from 'vitest';

import type { Categoria, CategoriaPropia } from '@gastos/shared';

import { CategoriasService } from '../../../core/categorias.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { CategoriaMoverModalComponent } from './categoria-mover-modal.component';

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
  {
    codCategoria: 10101,
    codPadre: 10100,
    tipoMovimiento: 'gasto',
    nivel: 3,
    dscCategoria: 'Alquiler',
    orden: 1,
    codIcono: null,
  },
  {
    codCategoria: 500000,
    codPadre: null,
    tipoMovimiento: 'ingreso',
    nivel: 1,
    dscCategoria: 'Nómina',
    orden: 1,
    codIcono: 21,
  },
];

const PROPIAS_MOCK: CategoriaPropia[] = [
  // Raíz propia N1 con hijas
  {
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
  },
  // Hija N2 de Tiendas (no tiene hijas)
  {
    codCategoria: 10000002,
    codPadre: 10000001,
    tipoMovimiento: 'gasto',
    nivel: 2,
    dscCategoria: 'Perfumería',
    orden: 1000,
    codIcono: null,
    activo: true,
    tieneMovimientosEnRama: false,
    tieneRecurrentesEnRama: false,
  },
  // Categoría propia desactivada
  {
    codCategoria: 10000003,
    codPadre: 10000,
    tipoMovimiento: 'gasto',
    nivel: 2,
    dscCategoria: 'Jardinería vieja',
    orden: 1000,
    codIcono: null,
    activo: false,
    tieneMovimientosEnRama: false,
    tieneRecurrentesEnRama: false,
  },
];

describe('CategoriaMoverModalComponent (T171, RF-161, RN-018, RN-019)', () => {
  let fixture: ComponentFixture<CategoriaMoverModalComponent>;
  let component: CategoriaMoverModalComponent;
  let componentRef: ComponentRef<CategoriaMoverModalComponent>;

  const mockCategoriasService = {
    todas: signal([
      ...SISTEMA_MOCK.map((s) => ({ ...s, activo: true, esPropia: false, tieneMovimientosEnRama: true })),
      ...PROPIAS_MOCK.map((p) => ({ ...p, esPropia: true })),
    ]),
    categoriasPropias: signal(PROPIAS_MOCK),
    obtenerRutaCategoria: (cod: number | null) => {
      if (cod === 10000) return 'Hogar';
      if (cod === 10100) return 'Hogar › Vivienda';
      if (cod === 10101) return 'Hogar › Vivienda › Alquiler';
      if (cod === 10000001) return 'Tiendas';
      if (cod === 10000002) return 'Tiendas › Perfumería';
      if (cod === 500000) return 'Nómina';
      return '';
    },
    mover: vi.fn(),
  };

  const mockNotificacionService = {
    mostrarExito: vi.fn(),
    mostrarError: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [CategoriaMoverModalComponent],
      providers: [
        { provide: CategoriasService, useValue: mockCategoriasService },
        { provide: NotificacionService, useValue: mockNotificacionService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoriaMoverModalComponent);
    component = fixture.componentInstance;
    componentRef = fixture.componentRef;
  });

  describe('Mover categoría N1 (Tiendas, con hijas)', () => {
    beforeEach(() => {
      componentRef.setInput('categoria', PROPIAS_MOCK[0]);
      fixture.detectChanges();
    });

    it('solo ofrece destinos válidos respetando altura máxima 3 y excluyendo subrama y desactivadas', () => {
      // Tiendas tiene alturaSubarbol = 1 (su hija Perfumería).
      // Por tanto, dest.nivel + 1 + 1 <= 3 => dest.nivel <= 1.
      // Destinos posibles: solo categorías nivel 1 ('Hogar' 10000).
      // Excluye: 'Vivienda' (nivel 2), 'Alquiler' (nivel 3), 'Nómina' (ingreso),
      // 'Tiendas' (sí misma), 'Perfumería' (hija), 'Jardinería vieja' (inactiva).
      const destinos = component.destinosValidos();
      expect(destinos.map((d) => d.codCategoria)).toEqual([10000]);
    });

    it('avisa de que su icono se descarta si deja de ser de nivel 1 al seleccionar una madre', () => {
      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="aviso-descarta-icono"]')).toBeNull();

      component.seleccionarMadre(10000); // Mueve Tiendas bajo Hogar
      fixture.detectChanges();

      const aviso = el.querySelector('[data-testid="aviso-descarta-icono"]');
      expect(aviso).toBeTruthy();
      expect(aviso?.textContent).toContain('Al dejar de ser un grupo, su icono se descartará');
    });

    it('ejecuta mover correctamente descartando icono al pasar a nivel 2', async () => {
      mockCategoriasService.mover.mockResolvedValueOnce([]);
      component.seleccionarMadre(10000);
      fixture.detectChanges();

      await component.guardar();

      expect(mockCategoriasService.mover).toHaveBeenCalledWith(10000001, 10000, undefined);
      expect(mockNotificacionService.mostrarExito).toHaveBeenCalledWith('Categoría movida correctamente.');
    });

    it('usa el selector de madre en dos pasos en modo mover (T214, RF-187, DESIGN.md §13.6)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const selector = el.querySelector('app-categoria-madre-selector[data-testid="selector-madre-mover"]');
      expect(selector).toBeTruthy();

      // En modo mover el texto de ayuda empieza por «La categoría pasará a ser...»
      const ayuda = el.querySelector('[data-testid="texto-ayuda-madre"]');
      expect(ayuda?.textContent?.trim()).toContain('La categoría pasará a ser');
    });
  });

  describe('Mover categoría N2 a N1 (Perfumería, sin hijas)', () => {
    beforeEach(() => {
      componentRef.setInput('categoria', PROPIAS_MOCK[1]);
      fixture.detectChanges();
    });

    it('pide icono obligatorio cuando pasa a nivel 1', () => {
      const el = fixture.nativeElement as HTMLElement;
      // Actualmente codPadre = 10000001 (N2)
      expect(component.pasaANivel1()).toBe(false);
      expect(el.querySelector('[data-testid="seccion-iconos-mover"]')).toBeNull();

      // Selecciona "Ninguna (nivel 1)"
      component.seleccionarMadre(null);
      fixture.detectChanges();

      expect(component.pasaANivel1()).toBe(true);
      const seccionIconos = el.querySelector('[data-testid="seccion-iconos-mover"]');
      expect(seccionIconos).toBeTruthy();
      expect(seccionIconos?.getAttribute('aria-label')).toBe('Seleccionar icono del grupo');
      expect(seccionIconos?.textContent).toContain('Elige un icono (obligatorio para un grupo)');
      expect(component.codIconoSeleccionado()).toBeNull();
      expect(
        (el.querySelector('[data-testid="btn-guardar-mover"] button') as HTMLButtonElement).disabled,
      ).toBe(true);

      component.seleccionarIcono(5);
      fixture.detectChanges();

      expect(
        (el.querySelector('[data-testid="btn-guardar-mover"] button') as HTMLButtonElement).disabled,
      ).toBe(false);
    });

    it('envía el icono seleccionado al guardar cuando pasa a nivel 1', async () => {
      mockCategoriasService.mover.mockResolvedValueOnce([]);
      component.seleccionarMadre(null);
      component.seleccionarIcono(5);
      fixture.detectChanges();

      await component.guardar();

      expect(mockCategoriasService.mover).toHaveBeenCalledWith(10000002, null, 5);
      expect(mockNotificacionService.mostrarExito).toHaveBeenCalledWith('Categoría movida correctamente.');
    });

    it('permite mover bajo una categoría de nivel 2 usando los dos pasos (RF-187)', async () => {
      mockCategoriasService.mover.mockResolvedValueOnce([]);
      // Perfumería sin hijas (altura 0) puede moverse a N3 bajo Vivienda (10100)
      component.seleccionarMadre(10100);
      fixture.detectChanges();

      expect(component.codPadreSeleccionado()).toBe(10100);
      expect(component.pasaANivel1()).toBe(false);
      expect(component.dejaNivel1()).toBe(false);

      await component.guardar();
      expect(mockCategoriasService.mover).toHaveBeenCalledWith(10000002, 10100, undefined);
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
});
