import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Categoria } from '@gastos/shared';

import { CatalogosService } from '../../../core/catalogos.service';
import { CategoriaSelectorComponent } from './categoria-selector.component';

const CATEGORIAS_PRUEBA: Categoria[] = [
  // Nivel 1
  {
    codCategoria: 10000,
    codPadre: null,
    nivel: 1,
    dscCategoria: 'Hogar',
    orden: 1,
    tipoMovimiento: 'gasto',
    codIcono: 1,
  },
  {
    codCategoria: 20000,
    codPadre: null,
    nivel: 1,
    dscCategoria: 'Alimentación',
    orden: 2,
    tipoMovimiento: 'gasto',
    codIcono: 2,
  },
  // Nivel 2 (de Alimentación)
  {
    codCategoria: 20100,
    codPadre: 20000,
    nivel: 2,
    dscCategoria: 'Supermercado',
    orden: 1,
    tipoMovimiento: 'gasto',
    codIcono: null,
  },
  {
    codCategoria: 20200,
    codPadre: 20000,
    nivel: 2,
    dscCategoria: 'Restauración',
    orden: 2,
    tipoMovimiento: 'gasto',
    codIcono: null,
  },
  // Nivel 3 (de Supermercado)
  {
    codCategoria: 20101,
    codPadre: 20100,
    nivel: 3,
    dscCategoria: 'Fruta y verdura',
    orden: 1,
    tipoMovimiento: 'gasto',
    codIcono: null,
  },
  {
    codCategoria: 20102,
    codPadre: 20100,
    nivel: 3,
    dscCategoria: 'Panadería',
    orden: 2,
    tipoMovimiento: 'gasto',
    codIcono: null,
  },
];

describe('CategoriaSelectorComponent (T073, RF-071, RF-072, RF-073)', () => {
  let fixture: ComponentFixture<CategoriaSelectorComponent>;
  let component: CategoriaSelectorComponent;

  const mockCategorias = signal<readonly Categoria[]>(CATEGORIAS_PRUEBA);

  beforeEach(async () => {
    mockCategorias.set(CATEGORIAS_PRUEBA);

    await TestBed.configureTestingModule({
      imports: [CategoriaSelectorComponent],
      providers: [
        {
          provide: CatalogosService,
          useValue: {
            categorias: mockCategorias,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoriaSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('muestra solo categorías de nivel 1 activas mientras nivel 2 y 3 permanecen deshabilitados (RF-071, RF-072)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;
    const selectN2 = el.querySelector('[data-testid="select-categoria-n2"]') as HTMLSelectElement;
    const selectN3 = el.querySelector('[data-testid="select-categoria-n3"]') as HTMLSelectElement;

    expect(selectN1.disabled).toBe(false);
    expect(selectN2.disabled).toBe(true);
    expect(selectN3.disabled).toBe(true);

    // Opciones en N1: 2 categorías más la opción en blanco
    expect(selectN1.options.length).toBe(3);
    expect(selectN1.options[1].text).toBe('Hogar');
    expect(selectN1.options[2].text).toBe('Alimentación');
  });

  it('habilita nivel 2 con las subcategorías correspondientes al elegir nivel 1 (RF-072)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;

    selectN1.value = '20000';
    selectN1.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const selectN2 = el.querySelector('[data-testid="select-categoria-n2"]') as HTMLSelectElement;
    expect(selectN2.disabled).toBe(false);
    expect(selectN2.options.length).toBe(3); // placeholder + 2 subcategorías
    expect(selectN2.options[1].text).toBe('Supermercado');
    expect(selectN2.options[2].text).toBe('Restauración');
  });

  it('habilita nivel 3 al elegir nivel 2 y descarta nivel 3 si cambia nivel 2 (RF-072, RF-073)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;
    const selectN2 = el.querySelector('[data-testid="select-categoria-n2"]') as HTMLSelectElement;

    // Seleccionar nivel 1: Alimentación
    selectN1.value = '20000';
    selectN1.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    // Seleccionar nivel 2: Supermercado
    selectN2.value = '20100';
    selectN2.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const selectN3 = el.querySelector('[data-testid="select-categoria-n3"]') as HTMLSelectElement;
    expect(selectN3.disabled).toBe(false);
    expect(selectN3.options.length).toBe(3);
    expect(selectN3.options[1].text).toBe('Fruta y verdura');

    // Seleccionar nivel 3: Fruta y verdura
    selectN3.value = '20101';
    selectN3.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(component.codN3()).toBe(20101);

    // Cambiar nivel 2 a Restauración (que no tiene hijos de nivel 3 en prueba)
    selectN2.value = '20200';
    selectN2.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    // Comprobar descarte de nivel 3 (RF-073)
    expect(component.codN3()).toBeNull();
  });

  it('cambiar nivel 1 descarta las selecciones de nivel 2 y nivel 3 (RF-073)', () => {
    // Configurar estado inicial con los tres niveles
    component.writeValue(20101);
    fixture.detectChanges();

    expect(component.codN1()).toBe(20000);
    expect(component.codN2()).toBe(20100);
    expect(component.codN3()).toBe(20101);

    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;

    // Cambiar nivel 1 a Hogar (10000)
    selectN1.value = '10000';
    selectN1.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    // Verificar descarte completo de inferiores (RF-073)
    expect(component.codN1()).toBe(10000);
    expect(component.codN2()).toBeNull();
    expect(component.codN3()).toBeNull();
  });

  it('writeValue reconstruye la cascada completa a partir del código de categoría (CVA)', () => {
    component.writeValue(20101);
    fixture.detectChanges();

    expect(component.codN1()).toBe(20000);
    expect(component.codN2()).toBe(20100);
    expect(component.codN3()).toBe(20101);

    // Nivel 2 directo
    component.writeValue(20200);
    fixture.detectChanges();

    expect(component.codN1()).toBe(20000);
    expect(component.codN2()).toBe(20200);
    expect(component.codN3()).toBeNull();
  });

  it('notifica cambios a través de onChange para integración con formularios reactivos', () => {
    const fnCambio = vi.fn();
    component.registerOnChange(fnCambio);

    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;

    selectN1.value = '20000';
    selectN1.dispatchEvent(new Event('change'));

    expect(fnCambio).toHaveBeenCalledWith(20000);
  });

  it('deshabilita los selectores cuando el formulario reactivo llama a setDisabledState (CVA)', () => {
    component.setDisabledState(true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;
    expect(selectN1.disabled).toBe(true);
    expect(component.estaDeshabilitado()).toBe(true);
  });

  it('muestra en cada selector la categoría guardada al cargar un valor (BU-002)', () => {
    component.writeValue(20101);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const textoElegido = (nivel: number) => {
      const select = el.querySelector(`[data-testid="select-categoria-n${nivel}"]`) as HTMLSelectElement;
      return select.selectedOptions[0]?.text.trim();
    };

    expect(textoElegido(1)).toBe('Alimentación');
    expect(textoElegido(2)).toBe('Supermercado');
    expect(textoElegido(3)).toBe('Fruta y verdura');
  });

  it('vuelve a la opción de relleno al vaciar el valor (BU-002)', () => {
    component.writeValue(20101);
    fixture.detectChanges();
    component.writeValue(null);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const selectN1 = el.querySelector('[data-testid="select-categoria-n1"]') as HTMLSelectElement;
    expect(selectN1.value).toBe('');
  });

  describe('modo consulta (BU-003)', () => {
    const el = () => fixture.nativeElement as HTMLElement;
    const selector = (nivel: number) =>
      el().querySelector(`[data-testid="select-categoria-n${nivel}"]`);
    const etiquetasOpcional = () =>
      Array.from(el().querySelectorAll('span')).filter((s) => s.textContent?.trim() === 'opcional');

    it('con solo nivel 1 guardado muestra únicamente ese selector y ninguna etiqueta «opcional»', () => {
      component.writeValue(20000);
      fixture.componentRef.setInput('soloConsulta', true);
      fixture.detectChanges();

      expect(selector(1)).toBeTruthy();
      expect(selector(2)).toBeNull();
      expect(selector(3)).toBeNull();
      expect(etiquetasOpcional()).toHaveLength(0);
    });

    it('con niveles 1 y 2 guardados muestra esos dos selectores', () => {
      component.writeValue(20100);
      fixture.componentRef.setInput('soloConsulta', true);
      fixture.detectChanges();

      expect(selector(1)).toBeTruthy();
      expect(selector(2)).toBeTruthy();
      expect(selector(3)).toBeNull();
      expect(etiquetasOpcional()).toHaveLength(0);
    });

    it('con los tres niveles guardados muestra los tres selectores sin etiquetas «opcional»', () => {
      component.writeValue(20101);
      fixture.componentRef.setInput('soloConsulta', true);
      fixture.detectChanges();

      expect(selector(1)).toBeTruthy();
      expect(selector(2)).toBeTruthy();
      expect(selector(3)).toBeTruthy();
      expect(etiquetasOpcional()).toHaveLength(0);
    });

    it('fuera de consulta (alta y edición) muestra siempre los tres selectores con «opcional»', () => {
      component.writeValue(20000);
      fixture.detectChanges();

      expect(selector(1)).toBeTruthy();
      expect(selector(2)).toBeTruthy();
      expect(selector(3)).toBeTruthy();
      expect(etiquetasOpcional()).toHaveLength(2);
    });
  });
});
