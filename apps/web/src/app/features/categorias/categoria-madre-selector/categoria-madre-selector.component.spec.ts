import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach, vi } from 'vitest';

import type { Categoria } from '@gastos/shared';

import { CategoriaMadreSelectorComponent } from './categoria-madre-selector.component';

const CATEGORIAS_TEST: Categoria[] = [
  // Grupos (Nivel 1)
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
    codCategoria: 20000,
    codPadre: null,
    tipoMovimiento: 'gasto',
    nivel: 1,
    dscCategoria: 'Alimentación',
    orden: 2,
    codIcono: 2,
  },
  {
    codCategoria: 30000,
    codPadre: null,
    tipoMovimiento: 'gasto',
    nivel: 1,
    dscCategoria: 'Transporte',
    orden: 3,
    codIcono: 3,
  },
  // Categorías (Nivel 2) bajo Alimentación (20000)
  {
    codCategoria: 20100,
    codPadre: 20000,
    tipoMovimiento: 'gasto',
    nivel: 2,
    dscCategoria: 'Supermercado',
    orden: 1,
    codIcono: null,
  },
  {
    codCategoria: 20200,
    codPadre: 20000,
    tipoMovimiento: 'gasto',
    nivel: 2,
    dscCategoria: 'Restauración',
    orden: 2,
    codIcono: null,
  },
  // Categoría (Nivel 2) bajo Hogar (10000)
  {
    codCategoria: 10100,
    codPadre: 10000,
    tipoMovimiento: 'gasto',
    nivel: 2,
    dscCategoria: 'Vivienda',
    orden: 1,
    codIcono: null,
  },
  // Subcategoría (Nivel 3) bajo Supermercado (20100)
  {
    codCategoria: 20101,
    codPadre: 20100,
    tipoMovimiento: 'gasto',
    nivel: 3,
    dscCategoria: 'Fruta y verdura',
    orden: 1,
    codIcono: null,
  },
];

describe('CategoriaMadreSelectorComponent (T212, RF-187, RF-156, DP-66, DESIGN.md §13.6)', () => {
  let fixture: ComponentFixture<CategoriaMadreSelectorComponent>;
  let component: CategoriaMadreSelectorComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoriaMadreSelectorComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoriaMadreSelectorComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('categorias', CATEGORIAS_TEST);
    fixture.detectChanges();
  });

  it('«Grupo padre» ofrece solo categorías de nivel 1 con la primera opción «Ninguno (será un grupo)»', () => {
    const el = fixture.nativeElement as HTMLElement;
    const selectGrupo = el.querySelector('[data-testid="select-padre-n1"]');

    expect(selectGrupo).toBeTruthy();
    const opciones = component.opcionesN1().map((o) => o.etiqueta.trim());

    expect(opciones).toContain('Hogar');
    expect(opciones).toContain('Alimentación');
    expect(opciones).toContain('Transporte');
    // No debe contener niveles 2 ni 3
    expect(opciones).not.toContain('Supermercado');
    expect(opciones).not.toContain('Vivienda');
    expect(opciones).not.toContain('Fruta y verdura');
  });

  it('«Categoría padre» no aparece en el DOM mientras no haya grupo elegido (DP-66)', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="select-padre-n2"]')).toBeNull();

    // Texto de ayuda inicial en modo alta
    const ayuda = el.querySelector('[data-testid="texto-ayuda-madre"]');
    expect(ayuda?.textContent?.trim()).toBe('La nueva categoría será un grupo.');
  });

  it('al elegir un grupo aparece «Categoría padre» con su primera opción y ofrece solo las N2 de ese grupo', () => {
    const spyCambio = vi.fn();
    component.alCambiar.subscribe(spyCambio);

    // Seleccionar Alimentación (20000)
    component.seleccionarN1(20000);
    fixture.detectChanges();

    // Emite el id del grupo
    expect(spyCambio).toHaveBeenCalledWith(20000);

    const el = fixture.nativeElement as HTMLElement;
    const selectCat = el.querySelector('[data-testid="select-padre-n2"]');
    expect(selectCat).toBeTruthy();

    const opcionesCat = component.opcionesN2().map((o) => o.etiqueta.trim());
    expect(opcionesCat).toContain('Supermercado');
    expect(opcionesCat).toContain('Restauración');
    // No debe contener N2 de otros grupos ni N3
    expect(opcionesCat).not.toContain('Vivienda');
    expect(opcionesCat).not.toContain('Fruta y verdura');

    // Texto de ayuda para solo grupo
    const ayuda = el.querySelector('[data-testid="texto-ayuda-madre"]');
    expect(ayuda?.textContent?.trim()).toBe('La nueva categoría será una categoría dentro de «Alimentación».');
  });

  it('al elegir una categoría N2 emite su código y actualiza el texto de ayuda con la ruta completa', () => {
    component.seleccionarN1(20000);
    fixture.detectChanges();

    const spyCambio = vi.fn();
    component.alCambiar.subscribe(spyCambio);

    component.seleccionarN2(20100); // Supermercado
    fixture.detectChanges();

    expect(spyCambio).toHaveBeenCalledWith(20100);

    const el = fixture.nativeElement as HTMLElement;
    const ayuda = el.querySelector('[data-testid="texto-ayuda-madre"]');
    expect(ayuda?.textContent?.trim()).toBe(
      'La nueva categoría será una subcategoría dentro de «Alimentación › Supermercado».',
    );
  });

  it('cambiar el grupo vacía el segundo selector y emite el nuevo grupo padre', () => {
    // Primero elegir Alimentación y Supermercado
    component.seleccionarN1(20000);
    component.seleccionarN2(20100);
    fixture.detectChanges();

    expect(component.nivel2Seleccionado()).toBe(20100);

    const spyCambio = vi.fn();
    component.alCambiar.subscribe(spyCambio);

    // Cambiar a Hogar (10000)
    component.seleccionarN1(10000);
    fixture.detectChanges();

    // El segundo selector se vacía a null
    expect(component.nivel2Seleccionado()).toBeNull();
    expect(spyCambio).toHaveBeenCalledWith(10000);

    const opcionesNuevas = component.opcionesN2().map((o) => o.etiqueta.trim());
    expect(opcionesNuevas).toContain('Vivienda');
    expect(opcionesNuevas).not.toContain('Supermercado');

    const el = fixture.nativeElement as HTMLElement;
    const ayuda = el.querySelector('[data-testid="texto-ayuda-madre"]');
    expect(ayuda?.textContent?.trim()).toBe('La nueva categoría será una categoría dentro de «Hogar».');
  });

  it('quitar el grupo (seleccionar Ninguno) oculta el segundo selector y emite null', () => {
    component.seleccionarN1(20000);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="select-padre-n2"]')).toBeTruthy();

    const spyCambio = vi.fn();
    component.alCambiar.subscribe(spyCambio);

    // Quitar grupo
    component.seleccionarN1(null);
    fixture.detectChanges();

    expect(component.nivel1Seleccionado()).toBeNull();
    expect(component.nivel2Seleccionado()).toBeNull();
    expect(spyCambio).toHaveBeenCalledWith(null);

    expect(el.querySelector('[data-testid="select-padre-n2"]')).toBeNull();

    const ayuda = el.querySelector('[data-testid="texto-ayuda-madre"]');
    expect(ayuda?.textContent?.trim()).toBe('La nueva categoría será un grupo.');
  });

  it('en modo mover los textos de ayuda inician con «La categoría pasará a ser…» (DESIGN.md §13.6)', () => {
    fixture.componentRef.setInput('modo', 'mover');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const ayuda = el.querySelector('[data-testid="texto-ayuda-madre"]');
    expect(ayuda?.textContent?.trim()).toBe('La categoría pasará a ser un grupo.');

    component.seleccionarN1(20000);
    fixture.detectChanges();

    expect(ayuda?.textContent?.trim()).toBe('La categoría pasará a ser una categoría dentro de «Alimentación».');

    component.seleccionarN2(20100);
    fixture.detectChanges();

    expect(ayuda?.textContent?.trim()).toBe(
      'La categoría pasará a ser una subcategoría dentro de «Alimentación › Supermercado».',
    );
  });

  it('excluye las categorías de nivel 2 cuando no admitirían la rama (alturaRama > 0) y muestra solo la primera opción', () => {
    // Si la rama tiene altura 1 (por ejemplo, tiene subcategorías), ninguna N2 puede ser madre (RF-187, RN-019)
    fixture.componentRef.setInput('alturaRama', 1);
    fixture.detectChanges();

    component.seleccionarN1(20000); // Alimentación (tiene 2 hijas N2 en CATEGORIAS_TEST)
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const selectCat = el.querySelector('[data-testid="select-padre-n2"]');
    expect(selectCat).toBeTruthy();

    expect(component.categoriasN2DeNivel1()).toHaveLength(0);
    expect(component.opcionesN2()).toHaveLength(1);
    expect(component.opcionesN2()[0].etiqueta.trim()).toBe('Ninguna (será una categoría de «Alimentación»)');
  });

  it('excluye los grupos (nivel 1) cuando la rama tiene altura 2 (nietas) para no superar nivel 3 (H-01, RF-156, RN-019)', () => {
    // Si la rama tiene altura 2 (nietas), ningún nivel 1 puede ser madre porque dejaría la rama en nivel 4
    fixture.componentRef.setInput('alturaRama', 2);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(component.categoriasN1()).toHaveLength(0);
    expect(component.opcionesN1()).toHaveLength(1);
    expect(component.opcionesN1()[0].etiqueta.trim()).toBe('Ninguno (será un grupo)');

    // No hay grupo elegido, por lo que el segundo selector no se renderiza
    expect(el.querySelector('[data-testid="select-padre-n2"]')).toBeNull();

    const ayuda = el.querySelector('[data-testid="texto-ayuda-madre"]');
    expect(ayuda?.textContent?.trim()).toBe('La nueva categoría será un grupo.');
  });

  it('admite filtro adicional permiteCategoria para excluir tanto N1 como N2 específicas (H-01)', () => {
    // Excluir Hogar (10000) en N1 y Restauración (20200) en N2
    fixture.componentRef.setInput(
      'permiteCategoria',
      (cat: Categoria) => cat.codCategoria !== 10000 && cat.codCategoria !== 20200,
    );
    fixture.detectChanges();

    const opcionesGrupo = component.opcionesN1().map((o) => o.etiqueta.trim());

    // N1 no debe contener Hogar
    expect(opcionesGrupo).not.toContain('Hogar');
    expect(opcionesGrupo).toContain('Alimentación');
    expect(opcionesGrupo).toContain('Transporte');

    component.seleccionarN1(20000);
    fixture.detectChanges();

    const opcionesCat = component.opcionesN2().map((o) => o.etiqueta.trim());

    expect(opcionesCat).toContain('Supermercado');
    expect(opcionesCat).not.toContain('Restauración');
  });

  it('un grupo sin categorías de nivel 2 muestra el segundo selector con solo su primera opción', () => {
    const el = fixture.nativeElement as HTMLElement;

    // Transporte (30000) no tiene hijas N2
    component.seleccionarN1(30000);
    fixture.detectChanges();

    const selectCat = el.querySelector('[data-testid="select-padre-n2"]');
    expect(selectCat).toBeTruthy();
    expect(component.categoriasN2DeNivel1()).toHaveLength(0);
    expect(component.opcionesN2()).toHaveLength(1);
    expect(component.opcionesN2()[0].etiqueta.trim()).toBe('Ninguna (será una categoría de «Transporte»)');
  });

  describe('Integración con ControlValueAccessor (writeValue)', () => {
    it('writeValue(null) deja ambos selectores vacíos', () => {
      component.writeValue(null);
      fixture.detectChanges();

      expect(component.nivel1Seleccionado()).toBeNull();
      expect(component.nivel2Seleccionado()).toBeNull();
    });

    it('writeValue(codNivel1) selecciona el grupo y deja la categoría en null', () => {
      component.writeValue(20000); // Alimentación
      fixture.detectChanges();

      expect(component.nivel1Seleccionado()).toBe(20000);
      expect(component.nivel2Seleccionado()).toBeNull();
    });

    it('writeValue(codNivel2) selecciona el grupo correspondiente y la categoría N2', () => {
      component.writeValue(20100); // Supermercado (hija de Alimentación 20000)
      fixture.detectChanges();

      expect(component.nivel1Seleccionado()).toBe(20000);
      expect(component.nivel2Seleccionado()).toBe(20100);
    });

    it('setDisabledState deshabilita los selectores', () => {
      component.setDisabledState(true);
      fixture.detectChanges();

      expect(component.estaDeshabilitado()).toBe(true);
    });
  });
});
