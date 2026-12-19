import { HttpErrorResponse } from '@angular/common/http';
import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

import type { CategoriaPropiaEntrada } from '@gastos/shared';

import {
  CategoriaElemento,
  CategoriasService,
} from '../../../core/categorias.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { VentanaComponent } from '../../../shared/ventana';
import { CategoriaFormularioComponent } from './categoria-formulario.component';

@Component({
  standalone: true,
  imports: [CategoriaFormularioComponent, VentanaComponent],
  template: '<app-ventana titulo="Nueva categoría"><app-categoria-formulario /></app-ventana>',
})
class HostCategoriaFormularioTestComponent {
  readonly formulario = viewChild.required(CategoriaFormularioComponent);
}

describe('CategoriaFormularioComponent (T169, RF-155 a RF-159, DESIGN.md §10, §12.11)', () => {
  let fixture: ComponentFixture<HostCategoriaFormularioTestComponent>;
  let component: CategoriaFormularioComponent;
  let router: Router;

  const mockCategoriasActivas = signal<CategoriaElemento[]>([
    // Gastos nivel 1
    {
      codCategoria: 10000,
      codPadre: null,
      tipoMovimiento: 'gasto',
      nivel: 1,
      dscCategoria: 'Hogar',
      orden: 1,
      codIcono: 1,
      activo: true,
      esPropia: false,
      tieneMovimientosEnRama: true,
    },
    // Gastos nivel 2
    {
      codCategoria: 10100,
      codPadre: 10000,
      tipoMovimiento: 'gasto',
      nivel: 2,
      dscCategoria: 'Vivienda',
      orden: 1,
      codIcono: null,
      activo: true,
      esPropia: false,
      tieneMovimientosEnRama: true,
    },
    // Gastos nivel 3
    {
      codCategoria: 10101,
      codPadre: 10100,
      tipoMovimiento: 'gasto',
      nivel: 3,
      dscCategoria: 'Alquiler',
      orden: 1,
      codIcono: null,
      activo: true,
      esPropia: false,
      tieneMovimientosEnRama: true,
    },
    // Gastos nivel 1 - Alimentación (HU-6 Escenario 9)
    {
      codCategoria: 20000,
      codPadre: null,
      tipoMovimiento: 'gasto',
      nivel: 1,
      dscCategoria: 'Alimentación',
      orden: 2,
      codIcono: 2,
      activo: true,
      esPropia: false,
      tieneMovimientosEnRama: true,
    },
    // Gastos nivel 2 - Supermercado (HU-6 Escenario 9)
    {
      codCategoria: 20100,
      codPadre: 20000,
      tipoMovimiento: 'gasto',
      nivel: 2,
      dscCategoria: 'Supermercado',
      orden: 1,
      codIcono: null,
      activo: true,
      esPropia: false,
      tieneMovimientosEnRama: true,
    },
    // Ingresos nivel 1
    {
      codCategoria: 500000,
      codPadre: null,
      tipoMovimiento: 'ingreso',
      nivel: 1,
      dscCategoria: 'Trabajo',
      orden: 1,
      codIcono: 21,
      activo: true,
      esPropia: false,
      tieneMovimientosEnRama: true,
    },
  ]);

  const mockCategoriasService = {
    categoriasActivas: mockCategoriasActivas.asReadonly(),
    categoriasAltaEdicionGastos: signal(
      mockCategoriasActivas().filter((c) => c.tipoMovimiento === 'gasto'),
    ).asReadonly(),
    categoriasAltaEdicionIngresos: signal(
      mockCategoriasActivas().filter((c) => c.tipoMovimiento === 'ingreso'),
    ).asReadonly(),
    obtenerRutaCategoria: (cod: number | null) => {
      if (!cod) return '';
      const c = mockCategoriasActivas().find((x) => x.codCategoria === cod);
      if (!c) return '';
      if (c.codPadre) {
        const p = mockCategoriasActivas().find((x) => x.codCategoria === c.codPadre);
        return `${p?.dscCategoria} › ${c.dscCategoria}`;
      }
      return c.dscCategoria;
    },
    crear: vi.fn(),
  };

  const mockNotificacionService = {
    mostrarExito: vi.fn(),
    mostrarError: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [HostCategoriaFormularioTestComponent, CategoriaFormularioComponent, VentanaComponent],
      providers: [
        provideRouter([]),
        { provide: CategoriasService, useValue: mockCategoriasService },
        { provide: NotificacionService, useValue: mockNotificacionService },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(HostCategoriaFormularioTestComponent);
    fixture.detectChanges();
    component = fixture.componentInstance.formulario();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('pide tipo, nombre, madre opcional e icono por ese orden en el DOM (RF-155)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const form = el.querySelector('form');
    expect(form).toBeTruthy();

    const chipTipo = el.querySelector('[data-testid="chip-tipo-gasto"]');
    const inputNombre = el.querySelector('[data-testid="input-nombre"]');
    const selectMadre = el.querySelector('[data-testid="select-madre"]');
    const seccionIconos = el.querySelector('[data-testid="seccion-iconos"]');

    expect(chipTipo).toBeTruthy();
    expect(inputNombre).toBeTruthy();
    expect(selectMadre).toBeTruthy();
    expect(seccionIconos).toBeTruthy();

    // Comprobar orden relativo en el DOM
    const orden = [chipTipo, inputNombre, selectMadre, seccionIconos];
    for (let i = 0; i < orden.length - 1; i++) {
      const posicion = orden[i]!.compareDocumentPosition(orden[i + 1]!);
      // Node.DOCUMENT_POSITION_FOLLOWING es 4
      expect(posicion & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  describe('Rejilla de 34 iconos (RN-018, DESIGN.md §10, §12.11)', () => {
    it('muestra los 34 iconos en dos grupos («Del sistema» y «Genéricos») si la raíz queda en nivel 1', () => {
      const el = fixture.nativeElement as HTMLElement;
      const seccion = el.querySelector('[data-testid="seccion-iconos"]');
      expect(seccion).toBeTruthy();

      // Cabeceras de los dos grupos
      const titulos = Array.from(seccion!.querySelectorAll('h2')).map((h) =>
        h.textContent?.trim(),
      );
      expect(titulos).toContain('Del sistema');
      expect(titulos).toContain('Genéricos');

      // 34 botones de icono
      const botonesIconos = seccion!.querySelectorAll('button[data-testid^="btn-icono-"]');
      expect(botonesIconos.length).toBe(34);

      // Cada botón tiene aria-label y tamaño táctil mínimo 44x44
      botonesIconos.forEach((btn) => {
        expect(btn.getAttribute('aria-label')).toBeTruthy();
        expect(btn.classList.contains('min-w-11') || btn.classList.contains('min-w-[44px]')).toBe(true);
        expect(btn.classList.contains('min-h-11') || btn.classList.contains('min-h-[44px]')).toBe(true);
      });
    });

    it('la rejilla de iconos se oculta si la raíz queda en nivel 2 o 3 (con madre seleccionada)', () => {
      // Seleccionar una madre de nivel 1
      component.seleccionarMadre(10000);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(component.esNivel1()).toBe(false);
      expect(el.querySelector('[data-testid="seccion-iconos"]')).toBeNull();
    });

    it('permite seleccionar un icono y actualiza el estado', () => {
      component.seleccionarIcono(6); // Autobús
      fixture.detectChanges();

      expect(component.codIconoSeleccionado()).toBe(6);
      expect(component.form.controls.codIcono.value).toBe(6);

      const el = fixture.nativeElement as HTMLElement;
      const btnAutobus = el.querySelector('[data-testid="btn-icono-6"]');
      expect(btnAutobus?.classList.contains('border-tinta')).toBe(true);
    });
  });

  describe('Subcategorías y niveles jerárquicos (RF-156, RF-157, DESIGN.md §13.7)', () => {
    it('raíz en nivel 1 (Grupo) sigue los textos y placeholders de DESIGN.md §13.7', () => {
      expect(component.nivelRaiz()).toBe(1);
      expect(component.puedeAnadirSubcategoria()).toBe(true);
      expect(component.puedeAnadirNieta()).toBe(true);
      expect(component.tituloSeccionHijas()).toBe('Categorías');
      expect(component.textoBotonAnadirHija()).toBe('+ Añadir categoría');

      const el = fixture.nativeElement as HTMLElement;
      const seccion = el.querySelector('[data-testid="seccion-subcategorias"]');
      expect(seccion).toBeTruthy();
      expect(seccion?.getAttribute('aria-label')).toBe('Categorías');

      const btnAnadir = el.querySelector('[data-testid="btn-anadir-subcategoria"]');
      expect(btnAnadir?.textContent?.trim()).toBe('+ Añadir categoría');

      // Añadir categoría hija (nivel 2)
      component.anadirSubcategoria();
      fixture.detectChanges();
      expect(component.subcategorias.length).toBe(1);

      const inputHija = el.querySelector('[data-testid="input-subcategoria-0"]') as HTMLInputElement;
      expect(inputHija.placeholder).toBe('Nombre de la categoría');

      const btnQuitarHija = el.querySelector('[data-testid="btn-eliminar-subcategoria-0"]');
      expect(btnQuitarHija?.getAttribute('aria-label')).toBe('Quitar categoría');

      const btnAnadirNieta = el.querySelector('[data-testid="btn-anadir-nieta-0"]');
      expect(btnAnadirNieta).toBeTruthy();
      expect(btnAnadirNieta?.textContent?.trim()).toContain('+ Añadir subcategoría a');

      // Añadir subcategoría nieta (nivel 3)
      component.anadirSubcategoriaNieta(0);
      fixture.detectChanges();
      const subsHijo = component.subcategorias.at(0).controls.subcategorias;
      expect(subsHijo.length).toBe(1);

      const inputNieta = el.querySelector('[data-testid="input-nieta-0-0"]') as HTMLInputElement;
      expect(inputNieta.placeholder).toBe('Nombre de la subcategoría');

      const btnQuitarNieta = el.querySelector('[data-testid="btn-eliminar-nieta-0-0"]');
      expect(btnQuitarNieta?.getAttribute('aria-label')).toBe('Quitar subcategoría');

      // La nieta (nivel 3) NO tiene botón para añadir más subcategorías
      expect(el.querySelector('[data-testid="btn-anadir-nieta-0-0"]')).toBeNull();
    });

    it('raíz en nivel 2 (Categoría) sigue los textos de DESIGN.md §13.7 y NO permite nietas', () => {
      // Madre nivel 1 (10000 Hogar) -> raíz nivel 2
      component.seleccionarMadre(10000);
      fixture.detectChanges();

      expect(component.nivelRaiz()).toBe(2);
      expect(component.puedeAnadirSubcategoria()).toBe(true);
      expect(component.puedeAnadirNieta()).toBe(false);
      expect(component.tituloSeccionHijas()).toBe('Subcategorías');
      expect(component.textoBotonAnadirHija()).toBe('+ Añadir subcategoría');

      const el = fixture.nativeElement as HTMLElement;
      const seccion = el.querySelector('[data-testid="seccion-subcategorias"]');
      expect(seccion?.getAttribute('aria-label')).toBe('Subcategorías');

      const btnAnadir = el.querySelector('[data-testid="btn-anadir-subcategoria"]');
      expect(btnAnadir?.textContent?.trim()).toBe('+ Añadir subcategoría');

      component.anadirSubcategoria();
      fixture.detectChanges();

      const inputHija = el.querySelector('[data-testid="input-subcategoria-0"]') as HTMLInputElement;
      expect(inputHija.placeholder).toBe('Nombre de la subcategoría');

      const btnQuitarHija = el.querySelector('[data-testid="btn-eliminar-subcategoria-0"]');
      expect(btnQuitarHija?.getAttribute('aria-label')).toBe('Quitar subcategoría');

      // No se ofrecen nietas
      expect(el.querySelector('[data-testid="btn-anadir-nieta-0"]')).toBeNull();
    });

    it('raíz en nivel 3 (Subcategoría) muestra el aviso de DESIGN.md §13.7 y no tiene sección', () => {
      // Madre nivel 2 (10100 Vivienda) -> raíz nivel 3
      component.seleccionarMadre(10100);
      fixture.detectChanges();

      expect(component.nivelRaiz()).toBe(3);
      expect(component.puedeAnadirSubcategoria()).toBe(false);

      const el = fixture.nativeElement as HTMLElement;
      // No hay sección de subcategorías
      expect(el.querySelector('[data-testid="seccion-subcategorias"]')).toBeNull();
      expect(el.querySelector('[data-testid="btn-anadir-subcategoria"]')).toBeNull();

      // En su lugar, aviso exacto de DESIGN.md §13.7
      const aviso = el.querySelector('[data-testid="aviso-subcategoria-sin-hijas"]');
      expect(aviso).toBeTruthy();
      expect(aviso?.textContent?.trim()).toBe('Una subcategoría no admite más niveles.');
    });

    it('al seleccionar madre nivel 1 o nivel 2 descarta nietas o hijas incompatibles', () => {
      // Empezar en nivel 1 y añadir hija con nieta
      component.anadirSubcategoria();
      component.anadirSubcategoriaNieta(0);
      expect(component.subcategorias.at(0).controls.subcategorias.length).toBe(1);

      // Pasar a nivel 2 (madre nivel 1): las nietas se eliminan
      component.seleccionarMadre(10000);
      expect(component.nivelRaiz()).toBe(2);
      expect(component.subcategorias.at(0).controls.subcategorias.length).toBe(0);

      // Pasar a nivel 3 (madre nivel 2): todas las hijas se vacían
      component.seleccionarMadre(10100);
      expect(component.nivelRaiz()).toBe(3);
      expect(component.subcategorias.length).toBe(0);
    });

    it('permite quitar subcategorías directas y nietas', () => {
      component.anadirSubcategoria();
      component.anadirSubcategoriaNieta(0);
      expect(component.subcategorias.length).toBe(1);
      expect(component.subcategorias.at(0).controls.subcategorias.length).toBe(1);

      // Eliminar nieta
      component.eliminarSubcategoriaNieta(0, 0);
      expect(component.subcategorias.at(0).controls.subcategorias.length).toBe(0);

      // Eliminar subcategoría
      component.eliminarSubcategoria(0);
      expect(component.subcategorias.length).toBe(0);
    });
  });

  describe('Gestión de errores del servidor sin perder lo escrito (RF-158, RF-159)', () => {
    it('muestra NOMBRE_REPETIDO bajo el campo de nombre raíz sin perder los datos introducidos', async () => {
      component.form.controls.dscCategoria.setValue('Restaurantes');
      component.anadirSubcategoria();
      component.subcategorias.at(0).controls.dscCategoria.setValue('Comida rápida');

      const errorHttp = new HttpErrorResponse({
        status: 409,
        error: {
          codigo: 'NOMBRE_REPETIDO',
          mensaje: 'Ya existe una categoría «Restaurantes» en ese mismo lugar',
        },
      });
      mockCategoriasService.crear.mockRejectedValueOnce(errorHttp);

      await component.guardar();
      fixture.detectChanges();

      // Error mostrado bajo el nombre raíz
      const el = fixture.nativeElement as HTMLElement;
      const errorEl = el.querySelector('[data-testid="error-nombre"]');
      expect(errorEl?.textContent).toContain('Ya existe una categoría «Restaurantes»');

      // Lo escrito se conserva intacto
      expect(component.form.controls.dscCategoria.value).toBe('Restaurantes');
      expect(component.subcategorias.at(0).controls.dscCategoria.value).toBe('Comida rápida');
    });

    it('muestra NOMBRE_REPETIDO bajo el campo de la subcategoría específica sin perder lo escrito', async () => {
      component.form.controls.dscCategoria.setValue('Ocio propio');
      component.anadirSubcategoria();
      component.subcategorias.at(0).controls.dscCategoria.setValue('Cine');

      const errorHttp = new HttpErrorResponse({
        status: 409,
        error: {
          codigo: 'NOMBRE_REPETIDO',
          mensaje: 'Ya existe una categoría «Cine» en ese mismo lugar (posición 1)',
        },
      });
      mockCategoriasService.crear.mockRejectedValueOnce(errorHttp);

      await component.guardar();
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const errorSub = el.querySelector('[data-testid="error-subcategoria-0"]');
      expect(errorSub?.textContent).toContain('Ya existe una categoría «Cine»');

      // No se borra nada del formulario
      expect(component.form.controls.dscCategoria.value).toBe('Ocio propio');
      expect(component.subcategorias.at(0).controls.dscCategoria.value).toBe('Cine');
    });

    it('asigna el conflicto a la posición indicada aunque haya nombres iguales en otros niveles', async () => {
      component.form.controls.dscCategoria.setValue('Ocio');
      component.anadirSubcategoria();
      component.subcategorias.at(0).controls.dscCategoria.setValue('Cine');
      component.anadirSubcategoriaNieta(0);
      component.anadirSubcategoriaNieta(0);
      component.subcategorias.at(0).controls.subcategorias.at(0).controls.dscCategoria.setValue('Cine');
      component.subcategorias.at(0).controls.subcategorias.at(1).controls.dscCategoria.setValue('cine');

      mockCategoriasService.crear.mockRejectedValueOnce(
        new HttpErrorResponse({
          status: 409,
          error: {
            codigo: 'NOMBRE_REPETIDO',
            mensaje: 'Ya existe una categoría «cine» en ese mismo lugar (posición 1.2)',
          },
        }),
      );

      await component.guardar();
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="error-subcategoria-0"]')).toBeNull();
      expect(el.querySelector('[data-testid="error-nieta-0-0"]')).toBeNull();
      expect(el.querySelector('[data-testid="error-nieta-0-1"]')?.textContent).toContain(
        'posición 1.2',
      );
    });

    it('muestra LIMITE_CATEGORIAS bajo el tipo de categoría sin perder lo escrito', async () => {
      component.form.controls.dscCategoria.setValue('Nueva categoría');
      component.anadirSubcategoria();
      component.subcategorias.at(0).controls.dscCategoria.setValue('Subcategoría 1');

      const errorHttp = new HttpErrorResponse({
        status: 409,
        error: {
          codigo: 'LIMITE_CATEGORIAS',
          mensaje: 'Has alcanzado el máximo de 100 categorías propias de gasto',
        },
      });
      mockCategoriasService.crear.mockRejectedValueOnce(errorHttp);

      await component.guardar();
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const errorLimiteEl = el.querySelector('[data-testid="error-limite"]');
      expect(errorLimiteEl?.textContent).toContain('Has alcanzado el máximo de 100 categorías');

      // Lo escrito se mantiene
      expect(component.form.controls.dscCategoria.value).toBe('Nueva categoría');
      expect(component.subcategorias.at(0).controls.dscCategoria.value).toBe('Subcategoría 1');
    });
  });

  describe('Envío correcto y navegación', () => {
    it('crea la categoría con sus subcategorías, notifica éxito y navega a /categorias con su id en state (T218, RF-184)', async () => {
      const navigateSpy = vi.spyOn(router, 'navigate');
      mockCategoriasService.crear.mockResolvedValueOnce([
        {
          codCategoria: 10000020,
          codPadre: null,
          tipoMovimiento: 'gasto',
          nivel: 1,
          dscCategoria: 'Mascotas especiales',
          orden: 1000,
          codIcono: 12,
          activo: true,
          tieneMovimientosEnRama: false,
        },
      ]);

      component.form.controls.dscCategoria.setValue('Mascotas especiales');
      component.seleccionarIcono(12); // Huella
      component.anadirSubcategoria();
      component.subcategorias.at(0).controls.dscCategoria.setValue('Perros');

      await component.guardar();

      expect(mockCategoriasService.crear).toHaveBeenCalledWith({
        tipoMovimiento: 'gasto',
        dscCategoria: 'Mascotas especiales',
        codIcono: 12,
        subcategorias: [{ dscCategoria: 'Perros' }],
      } satisfies CategoriaPropiaEntrada);

      expect(mockNotificacionService.mostrarExito).toHaveBeenCalledWith(
        'Categoría creada correctamente',
      );
      expect(navigateSpy).toHaveBeenCalledWith(['/categorias'], {
        state: { codCategoriaCreada: 10000020 },
      });
    });

    it('crear una categoría dentro de «Alimentación › Supermercado» la deja en nivel 3 colgando de «Supermercado» (HU-6 Escenario 9, RF-155, RF-187)', async () => {
      const navigateSpy = vi.spyOn(router, 'navigate');
      mockCategoriasService.crear.mockResolvedValueOnce([
        {
          codCategoria: 10000030,
          codPadre: 20100,
          tipoMovimiento: 'gasto',
          nivel: 3,
          dscCategoria: 'Panadería artesanal',
          orden: 1000,
          codIcono: null,
          activo: true,
          tieneMovimientosEnRama: false,
        },
      ]);

      const el = fixture.nativeElement as HTMLElement;

      // 1. Elegir grupo Alimentación (Nivel 1)
      component.seleccionarMadre(20000);
      fixture.detectChanges();

      // 2. Elegir categoría Supermercado (Nivel 2)
      component.seleccionarMadre(20100);
      fixture.detectChanges();

      // Al ser nivel 3, no se pide icono
      expect(component.esNivel1()).toBe(false);
      expect(el.querySelector('[data-testid="seccion-iconos"]')).toBeNull();

      // 3. Introducir nombre
      component.form.controls.dscCategoria.setValue('Panadería artesanal');

      await component.guardar();

      expect(mockCategoriasService.crear).toHaveBeenCalledWith({
        tipoMovimiento: 'gasto',
        dscCategoria: 'Panadería artesanal',
        codPadre: 20100,
      } satisfies CategoriaPropiaEntrada);

      expect(mockNotificacionService.mostrarExito).toHaveBeenCalledWith(
        'Categoría creada correctamente',
      );
      expect(navigateSpy).toHaveBeenCalledWith(['/categorias'], {
        state: { codCategoriaCreada: 10000030 },
      });
    });

    it('cambiar el tipo de categoría resetea la categoría madre seleccionada', () => {
      component.seleccionarMadre(10000);
      expect(component.codPadreSeleccionado()).toBe(10000);

      component.seleccionarTipo('ingreso');
      expect(component.tipoSeleccionado()).toBe('ingreso');
      expect(component.codPadreSeleccionado()).toBeNull();
    });

    it('muestra el título de la pantalla y el contenedor principal (T215, T257, RF-194)', () => {
      const el = fixture.nativeElement as HTMLElement;
      expect(component.titulo()).toBe('Nueva categoría');
      const main = el.querySelector('main');
      expect(main).toBeTruthy();
    });
  });

  describe('tieneCambiosSinGuardar y RN-024 (T244, RF-196)', () => {
    it('recién abierto sin tocar devuelve false', () => {
      expect(component.tieneCambiosSinGuardar()).toBe(false);
    });

    it('detecta cambios en nombre y los descarta si se devuelve a vacío', () => {
      component.form.controls.dscCategoria.setValue('Restaurantes');
      expect(component.tieneCambiosSinGuardar()).toBe(true);

      component.form.controls.dscCategoria.setValue('');
      expect(component.tieneCambiosSinGuardar()).toBe(false);

      component.form.controls.dscCategoria.setValue('   ');
      expect(component.tieneCambiosSinGuardar()).toBe(false);
    });

    it('detecta cambio de tipo y lo descarta al volver a gasto', () => {
      component.seleccionarTipo('ingreso');
      expect(component.tieneCambiosSinGuardar()).toBe(true);

      component.seleccionarTipo('gasto');
      expect(component.tieneCambiosSinGuardar()).toBe(false);
    });

    it('detecta cambio de icono y lo descarta al volver al icono 1', () => {
      component.seleccionarIcono(7);
      expect(component.tieneCambiosSinGuardar()).toBe(true);

      component.seleccionarIcono(1);
      expect(component.tieneCambiosSinGuardar()).toBe(false);
    });

    it('detecta selección de madre y la descarta al deseleccionar', () => {
      component.seleccionarMadre(20000);
      expect(component.tieneCambiosSinGuardar()).toBe(true);

      component.seleccionarMadre(null);
      expect(component.tieneCambiosSinGuardar()).toBe(false);
    });

    it('detecta adición de subcategorías y la descarta al eliminarlas', () => {
      component.anadirSubcategoria();
      expect(component.tieneCambiosSinGuardar()).toBe(true);

      component.eliminarSubcategoria(0);
      expect(component.tieneCambiosSinGuardar()).toBe(false);
    });

    it('tras guardar con éxito marca guardadoExitoso y tieneCambiosSinGuardar devuelve false', async () => {
      mockCategoriasService.crear.mockResolvedValueOnce([
        {
          codCategoria: 99,
          codPadre: null,
          tipoMovimiento: 'gasto',
          nivel: 1,
          dscCategoria: 'Prueba',
          orden: 1,
          codIcono: 1,
          activo: true,
          tieneMovimientosEnRama: false,
        },
      ]);

      component.form.controls.dscCategoria.setValue('Prueba');
      expect(component.tieneCambiosSinGuardar()).toBe(true);

      await component.guardar();

      expect(component.guardadoExitoso()).toBe(true);
      expect(component.tieneCambiosSinGuardar()).toBe(false);
    });
  });

  describe('T257: ventana de formulario de categoría (DESIGN.md §8.14)', () => {
    it('dispone el formulario en rejilla responsive con 2 columnas en escritorio', () => {
      const el = fixture.nativeElement as HTMLElement;
      const rejilla = el.querySelector('.grid.grid-cols-1.lg\\:grid-cols-2');
      expect(rejilla).toBeTruthy();
    });

    it('los iconos tienen aria-pressed dinámico y borde de selección', () => {
      const el = fixture.nativeElement as HTMLElement;
      const icono1 = el.querySelector('[data-testid="btn-icono-1"]');
      expect(icono1?.getAttribute('aria-pressed')).toBe('true');
      expect(icono1?.classList.contains('border-tinta')).toBe(true);

      component.seleccionarIcono(2);
      fixture.detectChanges();
      const icono2 = el.querySelector('[data-testid="btn-icono-2"]');
      expect(icono2?.getAttribute('aria-pressed')).toBe('true');
      expect(icono1?.getAttribute('aria-pressed')).toBe('false');
    });

    it('en móvil el botón de eliminar subcategoría dispone de zona táctil de 48px', () => {
      component.anadirSubcategoria();
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const btnEliminar = el.querySelector('[data-testid="btn-eliminar-subcategoria-0"]');
      expect(btnEliminar).toBeTruthy();
      expect(btnEliminar?.classList.contains('min-w-12') || btnEliminar?.classList.contains('min-w-[48px]')).toBe(true);
      expect(btnEliminar?.classList.contains('min-h-12') || btnEliminar?.classList.contains('min-h-[48px]')).toBe(true);
    });

    it('muestra los botones de pie Cancelar (secundario) y Crear (primario) según DESIGN.md §8.8 y §8.14 (M-37)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const btnCancelar = el.querySelector('[data-testid="btn-cancelar"]');
      const btnCrear = el.querySelector('[data-testid="btn-crear"]');

      expect(btnCancelar?.textContent?.trim()).toBe('Cancelar');
      expect(btnCancelar?.classList.contains('border-tinta')).toBe(true);
      expect(btnCancelar?.classList.contains('bg-tarjeta')).toBe(true);
      expect(btnCrear?.textContent?.trim()).toBe('Crear');
    });

    it('los chips de tipo de movimiento usan el chip compartido según DESIGN.md §8.11 (M-37)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const chipGasto = el.querySelector('[data-testid="chip-tipo-gasto"]');
      const chipIngreso = el.querySelector('[data-testid="chip-tipo-ingreso"]');
      expect(chipGasto).toBeTruthy();
      expect(chipIngreso).toBeTruthy();
      const botonGasto = chipGasto?.querySelector('button');
      expect(botonGasto?.getAttribute('aria-pressed')).toBe('true');
      expect(botonGasto?.classList.contains('bg-tinta')).toBe(true);
    });

    it('la rejilla de iconos tiene 6 columnas en móvil y 8 en escritorio con iconos de 18px según DESIGN.md §8.14 (M-39)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const rejillas = el.querySelectorAll('.grid.grid-cols-6.lg\\:grid-cols-8');
      expect(rejillas.length).toBe(2);
      const primerIcono = el.querySelector('[data-testid="btn-icono-1"] svg');
      expect(primerIcono?.classList.contains('w-4.5')).toBe(true);
      expect(primerIcono?.classList.contains('h-4.5')).toBe(true);
    });

    it('pulsar el botón Crear envía el formulario e invoca crear una sola vez (H-17)', async () => {
      mockCategoriasService.crear.mockClear();
      mockCategoriasService.crear.mockResolvedValueOnce([
        {
          codCategoria: 99,
          tipoMovimiento: 'gasto',
          codPadre: null,
          nivel: 1,
          dscCategoria: 'Categoría Única',
          icono: null,
          color: null,
          orden: 1,
          activo: true,
          esPropia: true,
        },
      ]);

      component.form.controls.dscCategoria.setValue('Categoría Única');
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const btnCrear = el.querySelector('[data-testid="btn-crear"]') as HTMLButtonElement;
      expect(btnCrear).toBeTruthy();

      btnCrear.click();
      await fixture.whenStable();

      expect(mockCategoriasService.crear).toHaveBeenCalledTimes(1);
    });

    it('actualiza enterkeyhint en el último campo de texto al añadir y quitar subcategorías (T370, RF-243)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const inputRaiz = el.querySelector('[data-testid="input-nombre"]') as HTMLInputElement;
      expect(inputRaiz.getAttribute('enterkeyhint')).toBe('done');

      component.anadirSubcategoria();
      fixture.detectChanges();
      const inputSub0 = el.querySelector('[data-testid="input-subcategoria-0"]') as HTMLInputElement;
      expect(inputRaiz.getAttribute('enterkeyhint')).toBe('next');
      expect(inputSub0.getAttribute('enterkeyhint')).toBe('done');

      component.anadirSubcategoriaNieta(0);
      fixture.detectChanges();
      const inputNieta0 = el.querySelector('[data-testid="input-nieta-0-0"]') as HTMLInputElement;
      expect(inputSub0.getAttribute('enterkeyhint')).toBe('next');
      expect(inputNieta0.getAttribute('enterkeyhint')).toBe('done');
    });
  });
});
