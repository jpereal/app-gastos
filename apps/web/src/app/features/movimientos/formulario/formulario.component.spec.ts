import { HttpErrorResponse } from '@angular/common/http';
import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, convertToParamMap, provideRouter, Router, RouterOutlet } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Categoria, Movimiento, Moneda, UsuarioPerfil } from '@gastos/shared';

import { AuthService } from '../../../core/auth/auth.service';
import { CatalogosService } from '../../../core/catalogos.service';
import { ConfirmService } from '../../../core/ui/confirm.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { MovimientosStore } from '../movimientos.store';
import { obtenerFechaHoy } from '../../../shared/fechas';
import { SelectorComponent } from '../../../shared/selector/selector.component';
import { VentanaComponent } from '../../../shared/ventana/ventana.component';
import {
  FormularioComponent,
  limpiarImporteAlSalir,
  motivoRechazoEntradaImporte,
  normalizarImporteCadena,
} from './formulario.component';

@Component({
  standalone: true,
  template: '<app-ventana titulo="Edición"><router-outlet></router-outlet></app-ventana>',
  imports: [RouterOutlet, VentanaComponent],
})
class HostEdicionComponent {}

@Component({
  standalone: true,
  imports: [FormularioComponent, VentanaComponent],
  template: '<app-ventana titulo="Movimiento"><app-movimiento-formulario /></app-ventana>',
})
class HostFormularioComponent {
  readonly formulario = viewChild.required(FormularioComponent);
}

@Component({
  standalone: true,
  template: '<div>pantalla destino</div>',
})
class DummyDestinoComponent {}

const PERFIL_PRUEBA: UsuarioPerfil = {
  email: 'marta@ejemplo.com',
  nombre: 'Marta',
  apellidos: 'López',
  codPais: 'ES',
  codMoneda: 'EUR',
  fechaRegistro: '2026-10-01T10:00:00.000Z',
};

const CATEGORIAS_PRUEBA: Categoria[] = [
  {
    codCategoria: 20000,
    codPadre: null,
    nivel: 1,
    dscCategoria: 'Alimentación',
    orden: 1,
    tipoMovimiento: 'gasto',
    codIcono: 1,
  },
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
    codCategoria: 20101,
    codPadre: 20100,
    nivel: 3,
    dscCategoria: 'Fruta y verdura',
    orden: 1,
    tipoMovimiento: 'gasto',
    codIcono: null,
  },
  {
    codCategoria: 500000,
    codPadre: null,
    nivel: 1,
    dscCategoria: 'Nómina',
    orden: 1,
    tipoMovimiento: 'ingreso',
    codIcono: 20,
  },
];

describe('FormularioComponent (T074, T075, RF-070 a RF-080)', () => {
  let fixture: ComponentFixture<HostFormularioComponent>;
  let component: FormularioComponent;
  let router: Router;

  const mockUsuarioActual = signal<UsuarioPerfil | null>(PERFIL_PRUEBA);
  const mockCodMonedaStore = signal<string>('EUR');
  const mockCategorias = signal<readonly Categoria[]>(CATEGORIAS_PRUEBA);
  const mockCrearMovimiento = vi.fn().mockResolvedValue({
    codPublico: '11111111-1111-4111-8111-111111111111',
    tipoMovimiento: 'gasto',
    dscMovimiento: 'Panadería',
    valueMovimiento: '3.50',
    codMoneda: 'EUR',
    fechaMovimiento: obtenerFechaHoy(),
    codCategoria: 20000,
    categoria: {
      codN1: 20000,
      dscN1: 'Alimentación',
      codN2: null,
      dscN2: null,
      codN3: null,
      dscN3: null,
      codIcono: 1,
      activa: true,
    },
    createdAt: '2026-10-01T10:00:00.000Z',
    updatedAt: '2026-10-01T10:00:00.000Z',
  });
  const mockCargarCatalogos = vi.fn().mockResolvedValue(undefined);
  const mockMostrarExito = vi.fn();
  const mockMostrarError = vi.fn();

  beforeEach(async () => {
    mockUsuarioActual.set(PERFIL_PRUEBA);
    mockCodMonedaStore.set('EUR');
    mockCategorias.set(CATEGORIAS_PRUEBA);
    vi.clearAllMocks();
    mockCrearMovimiento.mockResolvedValue({
      codPublico: '11111111-1111-4111-8111-111111111111',
      tipoMovimiento: 'gasto',
      dscMovimiento: 'Panadería',
      valueMovimiento: '3.50',
      codMoneda: 'EUR',
      fechaMovimiento: obtenerFechaHoy(),
      codCategoria: 20000,
      categoria: {
        codN1: 20000,
        dscN1: 'Alimentación',
        codN2: null,
        dscN2: null,
        codN3: null,
        dscN3: null,
        codIcono: 1,
        activa: true,
      },
      createdAt: '2026-10-01T10:00:00.000Z',
      updatedAt: '2026-10-01T10:00:00.000Z',
    });

    await TestBed.configureTestingModule({
      imports: [HostFormularioComponent, FormularioComponent, VentanaComponent],
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        {
          provide: AuthService,
          useValue: {
            usuarioActual: mockUsuarioActual,
          },
        },
        {
          provide: MovimientosStore,
          useValue: {
            codMoneda: mockCodMonedaStore,
            crearMovimiento: mockCrearMovimiento,
          },
        },
        {
          provide: CatalogosService,
          useValue: {
            categorias: mockCategorias,
            monedas: signal<Moneda[]>([
              { codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' },
            ]),
            cargarCatalogos: mockCargarCatalogos,
          },
        },
        {
          provide: NotificacionService,
          useValue: {
            mostrarExito: mockMostrarExito,
            mostrarError: mockMostrarError,
          },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(HostFormularioComponent);
    fixture.detectChanges();
    component = fixture.componentInstance.formulario();
  });

  describe('T074 · Formulario de gasto en modo alta', () => {
    it('propone la fecha de hoy por defecto y establece atributo max en el selector (RF-076, RF-077)', () => {
      const hoy = obtenerFechaHoy();
      expect(component.form.get('fechaMovimiento')?.value).toBe(hoy);
      expect(component.fechaHoy).toBe(hoy);
    });

    it('no permite elegir fechas futuras marcando error en el formulario (RF-077)', () => {
      const fechaFutura = '2099-12-31';
      component.form.patchValue({ fechaMovimiento: fechaFutura });
      component.form.get('fechaMovimiento')?.markAsTouched();
      fixture.detectChanges();

      expect(component.form.get('fechaMovimiento')?.invalid).toBe(true);
      expect(component.form.get('fechaMovimiento')?.errors?.['fechaFutura']).toBe(true);

      const el = fixture.nativeElement as HTMLElement;
      const errorEl = el.querySelector('[data-testid="error-fecha"]');
      expect(errorEl?.textContent).toContain('posterior a hoy');
    });

    it('cancelar vuelve al panel sin guardar nada (RF-079)', () => {
      const navigateSpy = vi.spyOn(router, 'navigate');
      const el = fixture.nativeElement as HTMLElement;
      const btnCancelar = el.querySelector('[data-testid="btn-cancelar"]') as HTMLButtonElement;

      btnCancelar.click();

      expect(mockCrearMovimiento).not.toHaveBeenCalled();
      expect(navigateSpy).toHaveBeenCalledWith(['/movimientos']);
    });

    it('guarda el gasto correctamente y navega al panel principal (RF-080)', async () => {
      const navigateSpy = vi.spyOn(router, 'navigate');

      component.form.setValue({
        importe: '15,80',
        dscMovimiento: 'Cena con amigos',
        fechaMovimiento: obtenerFechaHoy(),
        codCategoria: 20000,
      });

      await component.guardar();

      expect(mockCrearMovimiento).toHaveBeenCalledWith({
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Cena con amigos',
        valueMovimiento: '15.80',
        fechaMovimiento: obtenerFechaHoy(),
        codCategoria: 20000,
      });
      expect(mockMostrarExito).toHaveBeenCalled();
      expect(navigateSpy).toHaveBeenCalledWith(['/movimientos']);
    });

    it('hereda la moneda del perfil sin mostrar selector de moneda (RF-078)', () => {
      const el = fixture.nativeElement as HTMLElement;
      expect(el.textContent).toContain('€');

      // Comprobar que no existe ningún select de moneda en el formulario
      const selects = Array.from(el.querySelectorAll('select'));
      const selectMoneda = selects.find((s) => s.id.includes('moneda'));
      expect(selectMoneda).toBeUndefined();
    });

    it('resuelve el símbolo del catálogo o devuelve el código si no existe (M1, RF-078)', () => {
      mockUsuarioActual.set({ ...PERFIL_PRUEBA, codMoneda: 'GBP' });
      fixture.detectChanges();
      expect(component.simboloMoneda()).toBe('GBP');
    });

    it('muestra «Nuevo gasto» con flecha ↗ en gasto y el tipo fijado (T143, T255, RF-070, RF-081, RF-082)', () => {
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      expect(component.tituloVista()).toBe('Nuevo gasto');
      expect(component.tipoMovimiento()).toBe('gasto');

      const btnGuardar = el.querySelector('[data-testid="btn-guardar-gasto"]');
      expect(btnGuardar?.textContent?.trim()).toBe('Guardar gasto');

      // No hay opción de crear categorías (RF-082)
      expect(el.textContent).not.toContain('Crear categoría');
    });

    it('con queryParam tipo=ingreso muestra «Nuevo ingreso» con flecha ↙ en ingreso y guarda con tipo ingreso (T143, T255, RF-070, RF-080, RF-081)', async () => {
      component.tipoMovimiento.set('ingreso');
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(component.tituloVista()).toBe('Nuevo ingreso');
      expect(component.tipoMovimiento()).toBe('ingreso');

      const btnGuardar = el.querySelector('[data-testid="btn-guardar-gasto"]');
      expect(btnGuardar?.textContent?.trim()).toBe('Guardar ingreso');

      component.form.setValue({
        importe: '1200,00',
        dscMovimiento: 'Nómina mensual',
        fechaMovimiento: obtenerFechaHoy(),
        codCategoria: 20000,
      });

      await component.guardar();

      expect(mockCrearMovimiento).toHaveBeenCalledWith({
        tipoMovimiento: 'ingreso',
        dscMovimiento: 'Nómina mensual',
        valueMovimiento: '1200.00',
        fechaMovimiento: obtenerFechaHoy(),
        codCategoria: 20000,
      });
      expect(mockMostrarExito).toHaveBeenCalledWith('Ingreso guardado correctamente');
    });
  });

  describe('AJ-09 · Foco de los campos compuestos en el contenedor (DESIGN.md §8.12, §10.2)', () => {
    const el = () => fixture.nativeElement as HTMLElement;

    it('el importe y la descripción llevan el foco en su contenedor, no en la caja de texto', () => {
      for (const id of ['input-importe', 'input-descripcion']) {
        const input = el().querySelector(`[data-testid="${id}"]`) as HTMLInputElement;
        const contenedor = input.closest('.campo-compuesto');
        expect(contenedor).not.toBeNull();
        expect(contenedor?.className).toContain('focus-within:border-2');
        expect(contenedor?.className).toContain('focus-within:border-tinta');
        expect(input.className).not.toContain('campo-compuesto');
      }
    });
  });

  describe('BU-006 · Entrada del campo de importe', () => {
    const el = () => fixture.nativeElement as HTMLElement;
    const campo = () => el().querySelector('[data-testid="input-importe"]') as HTMLInputElement;
    const aviso = () => el().querySelector('[data-testid="aviso-importe"]')?.textContent?.trim();
    const error = () => el().querySelector('[data-testid="error-importe"]')?.textContent?.trim();

    const escribir = (texto: string) => {
      const evento = new InputEvent('beforeinput', {
        data: texto,
        inputType: 'insertText',
        cancelable: true,
        bubbles: true,
      });
      campo().dispatchEvent(evento);
      fixture.detectChanges();
      return evento;
    };
    const pegar = (texto: string) => {
      const evento = new Event('paste', { cancelable: true, bubbles: true });
      Object.defineProperty(evento, 'clipboardData', { value: { getData: () => texto } });
      campo().dispatchEvent(evento);
      fixture.detectChanges();
      return evento;
    };
    const fijar = (valor: string) => {
      campo().value = valor;
      campo().dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges();
    };
    const entrar = () => {
      campo().dispatchEvent(new Event('focus'));
      fixture.detectChanges();
    };
    const salir = () => {
      campo().dispatchEvent(new Event('blur'));
      fixture.detectChanges();
    };

    it('descarta al instante cualquier carácter que no sea cifra o coma, y avisa', () => {
      for (const caracter of ['a', '.', ' ', '+', 'e']) {
        const evento = escribir(caracter);
        expect(evento.defaultPrevented, caracter).toBe(true);
        expect(aviso(), caracter).toBe('Solo se admiten cifras y coma.');
      }
    });

    it('descarta el signo menos y avisa de que el importe debe ser mayor que cero', () => {
      const evento = escribir('-');
      expect(evento.defaultPrevented).toBe(true);
      expect(aviso()).toBe('El importe debe ser mayor que cero.');
    });

    it('admite cifras y una coma, y quita el aviso al escribir algo válido', () => {
      escribir('a');
      expect(aviso()).toBeDefined();

      const evento = escribir('5');
      expect(evento.defaultPrevented).toBe(false);
      expect(aviso()).toBeUndefined();

      fijar('12');
      expect(escribir(',').defaultPrevented).toBe(false);
    });

    it('descarta una segunda coma con su aviso', () => {
      fijar('12,5');
      const evento = escribir(',');
      expect(evento.defaultPrevented).toBe(true);
      expect(aviso()).toBe('Usa una sola coma.');
    });

    it('descarta lo que pase de 10 cifras enteras o de 6 decimales, con su aviso', () => {
      fijar('1234567890');
      expect(escribir('1').defaultPrevented).toBe(true);
      expect(aviso()).toBe('Se permiten números hasta 10 cifras enteras y 6 decimales.');

      fijar('1,123456');
      expect(escribir('7').defaultPrevented).toBe(true);
      expect(aviso()).toBe('Se permiten números hasta 10 cifras enteras y 6 decimales.');
    });

    it('al pegar rechaza el signo menos, los puntos y otros caracteres, y acepta cifras y coma', () => {
      const negativo = pegar('-5');
      expect(negativo.defaultPrevented).toBe(true);
      expect(aviso()).toBe('El importe debe ser mayor que cero.');

      const conPuntos = pegar('1.234,56');
      expect(conPuntos.defaultPrevented).toBe(true);
      expect(aviso()).toBe('Solo se admiten cifras y coma.');

      const valido = pegar('12,5');
      expect(valido.defaultPrevented).toBe(false);
      expect(aviso()).toBeUndefined();
    });

    it('si algo se cuela sin pasar por beforeinput (teclados con composición) lo filtra al escribir', () => {
      fijar('12a');
      expect(campo().value).toBe('12');
      expect(component.form.controls['importe'].value).toBe('12');
      expect(aviso()).toBe('Solo se admiten cifras y coma.');

      fijar('12-');
      expect(campo().value).toBe('12');
      expect(aviso()).toBe('El importe debe ser mayor que cero.');
    });

    it('no marca error mientras se escribe «12,» y al salir quita la coma sobrante', () => {
      fijar('12,');
      expect(error()).toBeUndefined();

      salir();
      expect(component.form.controls['importe'].value).toBe('12');
      expect(error()).toBeUndefined();
    });

    it('el error de importe cero solo aparece al salir del campo', () => {
      fijar('0');
      expect(error()).toBeUndefined();

      salir();
      expect(error()).toBe('El importe debe ser mayor que cero.');
    });

    it('al salir agrupa los millares y al entrar los quita', () => {
      fijar('1234,5');
      salir();
      expect(component.form.controls['importe'].value).toBe('1.234,5');

      entrar();
      expect(component.form.controls['importe'].value).toBe('1234,5');
    });

    it('al salir con miles y sin coma añade «,00» para no confundirlo con un decimal', () => {
      fijar('1234');
      salir();
      expect(component.form.controls['importe'].value).toBe('1.234,00');
      expect(normalizarImporteCadena('1.234,00')).toBe('1234.00');
    });

    it('guardar limpia el importe incompleto antes de validar y envía el valor correcto', async () => {
      component.form.setValue({
        importe: '12,',
        dscMovimiento: 'Cena',
        fechaMovimiento: obtenerFechaHoy(),
        codCategoria: 20000,
      });

      await component.guardar();

      expect(mockCrearMovimiento).toHaveBeenCalledWith({
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Cena',
        valueMovimiento: '12',
        fechaMovimiento: obtenerFechaHoy(),
        codCategoria: 20000,
      });
    });

    it('funciones puras: motivo de rechazo y limpieza al salir', () => {
      expect(motivoRechazoEntradaImporte('5', '12', 2, 2)).toBeNull();
      expect(motivoRechazoEntradaImporte(',', '12', 2, 2)).toBeNull();
      expect(motivoRechazoEntradaImporte(',', '12,5', 4, 4)).toBe('Usa una sola coma.');
      expect(motivoRechazoEntradaImporte('9', '12345678', 8, 8)).toBeNull();
      expect(motivoRechazoEntradaImporte('x', '12', 2, 2)).toBe('Solo se admiten cifras y coma.');
      expect(motivoRechazoEntradaImporte('-', '', 0, 0)).toBe('El importe debe ser mayor que cero.');
      // Reemplazar la selección no suma longitud
      expect(motivoRechazoEntradaImporte('5', '1234567890', 0, 10)).toBeNull();

      expect(limpiarImporteAlSalir('12,')).toBe('12');
      expect(limpiarImporteAlSalir('1234,')).toBe('1.234,00');
      expect(limpiarImporteAlSalir('1.234,')).toBe('1.234,00');
      expect(limpiarImporteAlSalir('1234,5')).toBe('1.234,5');
      expect(limpiarImporteAlSalir('1.234,56')).toBe('1.234,56');
      expect(limpiarImporteAlSalir('999')).toBe('999');
      expect(limpiarImporteAlSalir('12,345678')).toBe('12,345678');
      expect(limpiarImporteAlSalir('')).toBe('');
    });
  });

  describe('BU-009 · Botón de guardar inactivo mientras el gasto no sea válido (alta)', () => {
    const el = () => fixture.nativeElement as HTMLElement;
    const boton = () => el().querySelector('[data-testid="btn-guardar-gasto"]') as HTMLButtonElement;
    const estaInactivo = () =>
      boton().getAttribute('aria-disabled') === 'true' &&
      boton().classList.contains('opacity-50');
    const valido = () => ({
      importe: '15,80',
      dscMovimiento: 'Cena',
      fechaMovimiento: obtenerFechaHoy(),
      codCategoria: 20000 as number | null,
    });
    const rellenar = (cambios: Partial<ReturnType<typeof valido>> = {}) => {
      component.form.setValue({ ...valido(), ...cambios });
      fixture.detectChanges();
    };

    it('nace inactivo con el formulario vacío y se activa al completar los campos necesarios', () => {
      expect(estaInactivo()).toBe(true);
      expect(boton().classList.contains('cursor-not-allowed')).toBe(true);

      rellenar();
      expect(estaInactivo()).toBe(false);
      expect(boton().hasAttribute('aria-disabled')).toBe(false);
    });

    it('se inactiva si falta el importe, la descripción o la categoría, o si la fecha es futura', () => {
      const casos: [string, Partial<ReturnType<typeof valido>>][] = [
        ['importe vacío', { importe: '' }],
        ['importe cero', { importe: '0' }],
        ['descripción vacía', { dscMovimiento: '' }],
        ['sin categoría', { codCategoria: null }],
        ['fecha futura', { fechaMovimiento: '2099-12-31' }],
      ];
      for (const [nombre, cambios] of casos) {
        rellenar(cambios);
        expect(estaInactivo(), nombre).toBe(true);
      }
    });

    it('sigue activo con el importe a medias («12,»), porque guardar lo limpia', () => {
      rellenar({ importe: '12,' });
      expect(estaInactivo()).toBe(false);
    });

    it('pulsarlo estando inactivo no guarda pero marca los errores para enseñar qué falta', () => {
      rellenar({ importe: '', dscMovimiento: '' });
      expect(component.form.controls['importe'].touched).toBe(false);

      boton().click();
      fixture.detectChanges();

      expect(mockCrearMovimiento).not.toHaveBeenCalled();
      expect(component.form.controls['importe'].touched).toBe(true);
      expect(component.form.controls['dscMovimiento'].touched).toBe(true);
      expect(el().querySelector('[data-testid="error-importe"]')).toBeTruthy();
    });
  });

  describe('BU-010 · Cuándo se muestran los errores del gasto', () => {
    const el = () => fixture.nativeElement as HTMLElement;
    const campo = (testid: string) =>
      el().querySelector(`[data-testid="${testid}"]`) as HTMLInputElement;
    const salir = (testid: string) => {
      campo(testid).dispatchEvent(new Event('blur'));
      fixture.detectChanges();
    };

    it('pasar por la descripción y el importe vacíos no muestra error', () => {
      salir('input-descripcion');
      salir('input-importe');

      expect(component.descripcionTocadaYConError()).toBe(false);
      expect(component.importeTocadoYConError()).toBe(false);
      expect(el().querySelector('[data-testid="error-importe"]')).toBeNull();
    });

    it('una descripción demasiado larga muestra el error al salir del campo', () => {
      campo('input-descripcion').value = 'a'.repeat(121);
      campo('input-descripcion').dispatchEvent(new Event('input'));
      salir('input-descripcion');

      expect(component.descripcionTocadaYConError()).toBe(true);
    });

    it('al intentar guardar se muestran los errores de los campos vacíos', async () => {
      await component.guardar();
      fixture.detectChanges();

      expect(component.descripcionTocadaYConError()).toBe(true);
      expect(component.importeTocadoYConError()).toBe(true);
      expect(component.categoriaTocadaYConError()).toBe(true);
      expect(el().querySelector('[data-testid="error-importe"]')).toBeTruthy();
    });
  });

  describe('T075 · Validaciones del formulario de gasto', () => {
    it('exige importe estrictamente mayor que cero sin coerción float (Principio III, RF-074, B2)', () => {
      const controlImporte = component.form.get('importe');

      controlImporte?.setValue('0');
      expect(controlImporte?.invalid).toBe(true);

      controlImporte?.setValue('0.00');
      expect(controlImporte?.invalid).toBe(true);

      controlImporte?.setValue('-5.00');
      expect(controlImporte?.invalid).toBe(true);

      controlImporte?.setValue('');
      expect(controlImporte?.invalid).toBe(true);

      controlImporte?.setValue('1e5');
      expect(controlImporte?.invalid).toBe(true);

      controlImporte?.setValue('12,34,56');
      expect(controlImporte?.invalid).toBe(true);

      controlImporte?.setValue('0.01');
      expect(controlImporte?.valid).toBe(true);

      controlImporte?.setValue('2.999');
      expect(controlImporte?.valid).toBe(true);

      controlImporte?.setValue('10.996');
      expect(controlImporte?.valid).toBe(true);
    });

    it('normaliza coma a punto y descarta espacios sin alterar decimales para redondeo en servidor (RF-075, RN-012, B1)', () => {
      expect(normalizarImporteCadena('12.345')).toBe('12.345');
      expect(normalizarImporteCadena('2,999')).toBe('2.999');
      expect(normalizarImporteCadena(' 10,996 ')).toBe('10.996');
      expect(normalizarImporteCadena('0,999')).toBe('0.999');
      expect(normalizarImporteCadena('5,5')).toBe('5.5');
      expect(normalizarImporteCadena('7')).toBe('7');
    });

    it('admite el punto de millares solo junto a una coma decimal (BU-005)', () => {
      const controlImporte = component.form.get('importe');

      for (const valido of ['1.234,56', '12.345,6', '1.234.567,89', '999.999.999,99', '1234,56']) {
        controlImporte?.setValue(valido);
        expect(controlImporte?.valid, valido).toBe(true);
      }

      for (const invalido of ['1.23,45', '12.34,56', '1.234.56', '1.234,', '.234,56', '01.234,56', '1.234,5678901']) {
        controlImporte?.setValue(invalido);
        expect(controlImporte?.invalid, invalido).toBe(true);
      }
    });

    it('con punto y sin coma el punto sigue siendo decimal, nunca millares (BU-005)', () => {
      expect(normalizarImporteCadena('1.234')).toBe('1.234');
      expect(normalizarImporteCadena('12.345')).toBe('12.345');
    });

    it('quita los puntos de millares y convierte la coma decimal en punto (BU-005)', () => {
      expect(normalizarImporteCadena('1.234,56')).toBe('1234.56');
      expect(normalizarImporteCadena(' 1.234.567,5 ')).toBe('1234567.5');
      expect(normalizarImporteCadena('999.999.999,99')).toBe('999999999.99');
    });

    it('exige categoría de primer nivel obligatoria (RF-071)', () => {
      const controlCat = component.form.get('codCategoria');

      controlCat?.setValue(null);
      expect(controlCat?.invalid).toBe(true);

      controlCat?.setValue(20000);
      expect(controlCat?.valid).toBe(true);
    });

    it('exige descripción no vacía y de máximo 120 caracteres', () => {
      const controlDesc = component.form.get('dscMovimiento');

      controlDesc?.setValue('');
      expect(controlDesc?.invalid).toBe(true);

      controlDesc?.setValue('   ');
      expect(controlDesc?.invalid).toBe(true);

      controlDesc?.setValue('a'.repeat(121));
      expect(controlDesc?.invalid).toBe(true);
      expect(controlDesc?.errors?.['maxlength']).toBeDefined();

      controlDesc?.setValue('Compra supermercado');
      expect(controlDesc?.valid).toBe(true);
    });

    it('marca controles como tocados y muestra mensajes de error en el DOM si se intenta guardar con formulario inválido', async () => {
      component.form.setValue({
        importe: '',
        dscMovimiento: '',
        fechaMovimiento: obtenerFechaHoy(),
        codCategoria: null,
      });

      await component.guardar();
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="error-importe"]')).toBeDefined();
      expect(el.querySelector('[data-testid="error-descripcion"]')).toBeDefined();
      const errorCat = el.querySelector('[data-testid="error-categoria"]');
      expect(errorCat).toBeDefined();
      expect(errorCat?.textContent?.trim()).toBe('Debes seleccionar al menos un grupo.');
      expect(mockCrearMovimiento).not.toHaveBeenCalled();
    });
  });

  describe('T080 · Formulario de gasto en modo detalle (RF-090, RF-097)', () => {
    let fixtureDetalle: ComponentFixture<HostFormularioComponent>;
    let componentDetalle: FormularioComponent;
    const mockObtenerMovimiento = vi.fn();
    const mockActualizarMovimiento = vi.fn();
    const mockEliminarMovimiento = vi.fn();
    const mockConfirmar = vi.fn();

    const MOVIMIENTO_PRUEBA: Movimiento = {
      codPublico: '11111111-1111-4111-8111-111111111111',
      tipoMovimiento: 'gasto',
      dscMovimiento: 'Supermercado semanal',
      valueMovimiento: '45.50',
      codMoneda: 'EUR',
      fechaMovimiento: '2026-10-10',
      codCategoria: 20100,
      generadoPorRecurrente: false,
      categoria: {
        codN1: 20000,
        dscN1: 'Alimentación',
        codN2: 20100,
        dscN2: 'Supermercado',
        codN3: null,
        dscN3: null,
        codIcono: 1,
        activa: true,
      },
      createdAt: '2026-10-10T12:00:00.000Z',
      updatedAt: '2026-10-10T12:00:00.000Z',
    };

    beforeEach(async () => {
      mockObtenerMovimiento.mockReset();
      mockObtenerMovimiento.mockResolvedValue(MOVIMIENTO_PRUEBA);
      mockActualizarMovimiento.mockReset();
      mockActualizarMovimiento.mockResolvedValue(MOVIMIENTO_PRUEBA);
      mockEliminarMovimiento.mockReset();
      mockEliminarMovimiento.mockResolvedValue(undefined);
      mockConfirmar.mockReset();
      mockConfirmar.mockResolvedValue(true);

      await TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [HostFormularioComponent, FormularioComponent, VentanaComponent],
        providers: [
          provideRouter([{ path: '**', children: [] }]),
          {
            provide: ActivatedRoute,
            useValue: {
              snapshot: {
                paramMap: convertToParamMap({ codPublico: '11111111-1111-4111-8111-111111111111' }),
              },
            },
          },
          {
            provide: AuthService,
            useValue: {
              usuarioActual: mockUsuarioActual,
            },
          },
          {
            provide: MovimientosStore,
            useValue: {
              codMoneda: mockCodMonedaStore,
              crearMovimiento: mockCrearMovimiento,
              obtenerMovimientoPorCodPublico: mockObtenerMovimiento,
              obtenerMovimiento: mockObtenerMovimiento,
              actualizarMovimiento: mockActualizarMovimiento,
              eliminarMovimiento: mockEliminarMovimiento,
            },
          },
          {
            provide: CatalogosService,
            useValue: {
              categorias: mockCategorias,
              monedas: signal<Moneda[]>([
                { codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' },
              ]),
              cargarCatalogos: mockCargarCatalogos,
            },
          },
          {
            provide: NotificacionService,
            useValue: {
              mostrarExito: mockMostrarExito,
              mostrarError: mockMostrarError,
            },
          },
          {
            provide: ConfirmService,
            useValue: {
              confirmar: mockConfirmar,
            },
          },
        ],
      }).compileComponents();

      fixtureDetalle = TestBed.createComponent(HostFormularioComponent);
      componentDetalle = fixtureDetalle.componentInstance.formulario();
    });

    it('carga por identificador y bloquea todos los campos impidiendo modificaciones accidentales (RF-090)', async () => {
      fixtureDetalle.detectChanges();
      await fixtureDetalle.whenStable();
      fixtureDetalle.detectChanges();

      expect(mockObtenerMovimiento).toHaveBeenCalledWith('11111111-1111-4111-8111-111111111111');
      expect(componentDetalle.modo()).toBe('consulta');
      expect(componentDetalle.form.disabled).toBe(true);
      expect(componentDetalle.form.getRawValue()).toEqual({
        importe: '45,50',
        dscMovimiento: 'Supermercado semanal',
        fechaMovimiento: '2026-10-10',
        codCategoria: 20100,
      });

      const el = fixtureDetalle.nativeElement as HTMLElement;
      const inputImporte = el.querySelector('[data-testid="input-importe"]') as HTMLInputElement;
      const inputDesc = el.querySelector('[data-testid="input-descripcion"]') as HTMLInputElement;

      expect(inputImporte.readOnly).toBe(true);
      expect(inputDesc.readOnly).toBe(true);
      expect(componentDetalle.form.controls['fechaMovimiento'].disabled).toBe(true);

      const btnEditar = el.querySelector('[data-testid="btn-activar-edicion"]');
      expect(btnEditar).toBeTruthy();
      expect(btnEditar?.textContent).toContain('Editar');
      expect(btnEditar?.querySelector('app-icono')?.getAttribute('nombre')).toBe('editar');

      const btnEliminar = el.querySelector('[data-testid="btn-eliminar-gasto"]');
      expect(btnEliminar).toBeTruthy();
      expect(btnEliminar?.textContent).toContain('Eliminar');
      expect(btnEliminar?.querySelector('app-icono')?.getAttribute('nombre')).toBe('eliminar');

      const btnGuardar = el.querySelector('[data-testid="btn-guardar-gasto"]');
      expect(btnGuardar).toBeNull();
    });

    it('en consulta oculta los niveles de categoría sin dato y la etiqueta «opcional» (BU-003)', async () => {
      fixtureDetalle.detectChanges();
      await fixtureDetalle.whenStable();
      fixtureDetalle.detectChanges();

      const el = fixtureDetalle.nativeElement as HTMLElement;
      const selector = (nivel: number) =>
        el.querySelector(`[data-testid="select-categoria-n${nivel}"]`);
      const opcionales = () =>
        Array.from(el.querySelectorAll('app-categoria-selector span')).filter(
          (s) => s.textContent?.trim() === 'opcional',
        );

      // El gasto de prueba tiene categoría de nivel 2 (20100): solo niveles 1 y 2
      expect(selector(1)).toBeTruthy();
      expect(selector(2)).toBeTruthy();
      expect(selector(3)).toBeNull();
      expect(opcionales()).toHaveLength(0);
    });

    it('en consulta de un ingreso se ven el tipo ingreso y todos los campos no modificables (RF-090, T177)', async () => {
      const INGRESO_PRUEBA: Movimiento = {
        codPublico: '11111111-1111-4111-8111-111111111111',
        tipoMovimiento: 'ingreso',
        dscMovimiento: 'Nómina mensual',
        valueMovimiento: '2500.00',
        codMoneda: 'EUR',
        fechaMovimiento: '2026-10-01',
        codCategoria: 500000,
        generadoPorRecurrente: false,
        categoria: {
          codN1: 500000,
          dscN1: 'Nómina',
          codN2: null,
          dscN2: null,
          codN3: null,
          dscN3: null,
          codIcono: 20,
          activa: true,
        },
        createdAt: '2026-10-01T10:00:00.000Z',
        updatedAt: '2026-10-01T10:00:00.000Z',
      };
      mockObtenerMovimiento.mockResolvedValue(INGRESO_PRUEBA);

      fixtureDetalle.detectChanges();
      await fixtureDetalle.whenStable();
      fixtureDetalle.detectChanges();

      expect(componentDetalle.modo()).toBe('consulta');
      expect(componentDetalle.tipoMovimiento()).toBe('ingreso');
      expect(componentDetalle.tituloVista()).toBe('Detalle de ingreso');
      expect(componentDetalle.form.disabled).toBe(true);

      const el = fixtureDetalle.nativeElement as HTMLElement;
      const inputImporte = el.querySelector('[data-testid="input-importe"]') as HTMLInputElement;
      const inputDesc = el.querySelector('[data-testid="input-descripcion"]') as HTMLInputElement;
      expect(inputImporte.readOnly).toBe(true);
      expect(inputDesc.readOnly).toBe(true);
      expect(componentDetalle.form.controls['fechaMovimiento'].disabled).toBe(true);
    });

    it('en consulta muestra solo el nivel 1 si el movimiento solo tiene asignado nivel 1 (RF-090, T177)', async () => {
      const MOVIMIENTO_N1: Movimiento = {
        ...MOVIMIENTO_PRUEBA,
        codCategoria: 20000,
        categoria: {
          codN1: 20000,
          dscN1: 'Alimentación',
          codN2: null,
          dscN2: null,
          codN3: null,
          dscN3: null,
          codIcono: 1,
          activa: true,
        },
      };
      mockObtenerMovimiento.mockResolvedValue(MOVIMIENTO_N1);

      fixtureDetalle.detectChanges();
      await fixtureDetalle.whenStable();
      fixtureDetalle.detectChanges();

      const el = fixtureDetalle.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="select-categoria-n1"]')).toBeTruthy();
      expect(el.querySelector('[data-testid="select-categoria-n2"]')).toBeNull();
      expect(el.querySelector('[data-testid="select-categoria-n3"]')).toBeNull();
    });

    it('en consulta muestra los tres niveles si el movimiento tiene asignado nivel 3 (RF-090, T177)', async () => {
      const MOVIMIENTO_N3: Movimiento = {
        ...MOVIMIENTO_PRUEBA,
        codCategoria: 20101,
        categoria: {
          codN1: 20000,
          dscN1: 'Alimentación',
          codN2: 20100,
          dscN2: 'Supermercado',
          codN3: 20101,
          dscN3: 'Fruta y verdura',
          codIcono: 1,
          activa: true,
        },
      };
      mockObtenerMovimiento.mockResolvedValue(MOVIMIENTO_N3);

      fixtureDetalle.detectChanges();
      await fixtureDetalle.whenStable();
      fixtureDetalle.detectChanges();

      const el = fixtureDetalle.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="select-categoria-n1"]')).toBeTruthy();
      expect(el.querySelector('[data-testid="select-categoria-n2"]')).toBeTruthy();
      expect(el.querySelector('[data-testid="select-categoria-n3"]')).toBeTruthy();
    });

    it('redirige y muestra notificación si el movimiento no existe o es ajeno (RF-097)', async () => {
      mockObtenerMovimiento.mockRejectedValue(new HttpErrorResponse({ status: 404 }));
      const routerLocal = TestBed.inject(Router);
      const navigateSpy = vi.spyOn(routerLocal, 'navigate').mockResolvedValue(true);

      fixtureDetalle.detectChanges();
      await fixtureDetalle.whenStable();

      expect(mockMostrarError).toHaveBeenCalledWith(
        'El movimiento solicitado no existe o no tienes acceso a él.',
      );
      expect(navigateSpy).toHaveBeenCalledWith(['/movimientos']);
    });

    it('el botón «Editar» del detalle navega a la ruta de edición con origen detalle (RF-181, T205)', async () => {
      fixtureDetalle.detectChanges();
      await fixtureDetalle.whenStable();
      fixtureDetalle.detectChanges();

      const routerLocal = TestBed.inject(Router);
      const navigateSpy = vi.spyOn(routerLocal, 'navigate').mockResolvedValue(true);

      const el = fixtureDetalle.nativeElement as HTMLElement;
      const btnEditar = el.querySelector('[data-testid="btn-activar-edicion"]') as HTMLButtonElement;
      btnEditar.click();

      expect(navigateSpy).toHaveBeenCalledWith(
        ['/movimientos', '11111111-1111-4111-8111-111111111111', 'editar'],
        { state: { origen: 'detalle' } },
      );
    });

    it('ofrece eliminar el gasto y solicita confirmación explícita (RF-094, RF-095)', async () => {
      fixtureDetalle.detectChanges();
      await fixtureDetalle.whenStable();
      fixtureDetalle.detectChanges();

      const el = fixtureDetalle.nativeElement as HTMLElement;
      const btnEliminar = el.querySelector('[data-testid="btn-eliminar-gasto"]') as HTMLButtonElement;
      expect(btnEliminar).toBeTruthy();

      const routerLocal = TestBed.inject(Router);
      const navigateSpy = vi.spyOn(routerLocal, 'navigate').mockResolvedValue(true);

      await componentDetalle.confirmarYEliminar();

      expect(mockConfirmar).toHaveBeenCalledWith(
        expect.objectContaining({
          titulo: '¿Eliminar este gasto?',
          textoConfirmar: 'Eliminar',
          tipo: 'destructivo',
        }),
      );
      expect(mockEliminarMovimiento).toHaveBeenCalledWith('11111111-1111-4111-8111-111111111111');
      expect(mockMostrarExito).toHaveBeenCalledWith('Gasto eliminado correctamente');
      expect(navigateSpy).toHaveBeenCalledWith(['/movimientos']);
    });

    it('no elimina el gasto si el usuario cancela en el diálogo de confirmación (RF-095)', async () => {
      mockConfirmar.mockResolvedValue(false);
      fixtureDetalle.detectChanges();
      await fixtureDetalle.whenStable();

      await componentDetalle.confirmarYEliminar();

      expect(mockConfirmar).toHaveBeenCalled();
      expect(mockEliminarMovimiento).not.toHaveBeenCalled();
    });

    it('cargarMovimiento() distingue 404 (no existe) de otros errores como 500 (fallo de carga) (EM-035)', async () => {
      const routerLocal = TestBed.inject(Router);
      const navigateSpy = vi.spyOn(routerLocal, 'navigate').mockResolvedValue(true);

      mockMostrarError.mockClear();
      mockObtenerMovimiento.mockRejectedValue(new HttpErrorResponse({ status: 404 }));

      await componentDetalle.cargarMovimiento('11111111-1111-4111-8111-111111111111');
      expect(mockMostrarError).toHaveBeenCalledWith(
        'El movimiento solicitado no existe o no tienes acceso a él.',
      );
      expect(navigateSpy).toHaveBeenCalledWith(['/movimientos']);

      mockMostrarError.mockClear();
      mockObtenerMovimiento.mockRejectedValue(new HttpErrorResponse({ status: 500 }));

      await componentDetalle.cargarMovimiento('11111111-1111-4111-8111-111111111111');
      expect(mockMostrarError).toHaveBeenCalledWith(
        'No se ha podido cargar el movimiento. Inténtalo de nuevo.',
      );
      expect(navigateSpy).toHaveBeenCalledWith(['/movimientos']);
    });
  });

  describe('Identificador de ruta no válido (RF-097)', () => {
    let fixInvalido: ComponentFixture<FormularioComponent>;

    beforeEach(async () => {
      await TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [HostFormularioComponent, FormularioComponent, VentanaComponent],
        providers: [
          provideRouter([{ path: '**', children: [] }]),
          {
            provide: ActivatedRoute,
            useValue: {
              snapshot: {
                paramMap: convertToParamMap({ codPublico: 'abc' }),
              },
            },
          },
          { provide: AuthService, useValue: { usuarioActual: mockUsuarioActual } },
          { provide: MovimientosStore, useValue: { codMoneda: mockCodMonedaStore } },
          {
            provide: CatalogosService,
            useValue: {
              categorias: mockCategorias,
              monedas: signal([]),
              cargarCatalogos: mockCargarCatalogos,
            },
          },
          {
            provide: NotificacionService,
            useValue: {
              mostrarExito: mockMostrarExito,
              mostrarError: mockMostrarError,
            },
          },
          { provide: ConfirmService, useValue: { confirmar: vi.fn() } },
        ],
      }).compileComponents();
      fixInvalido = TestBed.createComponent(FormularioComponent);
    });

    it('redirige y muestra notificación si el identificador de ruta no es un UUID válido (RF-097)', async () => {
      const routerLocal = TestBed.inject(Router);
      const navigateSpy = vi.spyOn(routerLocal, 'navigate').mockResolvedValue(true);

      fixInvalido.detectChanges();
      await fixInvalido.whenStable();

      expect(mockMostrarError).toHaveBeenCalledWith(
        'El movimiento solicitado no existe o no tienes acceso a él.',
      );
      expect(navigateSpy).toHaveBeenCalledWith(['/movimientos']);
    });
  });

  describe('Mensajes del servidor y robustez en formulario (EM-035)', () => {
    it('guardar() en alta muestra el mensaje del servidor cuando crearGasto rechaza con 400', async () => {
      mockCrearMovimiento.mockRejectedValue(
        new HttpErrorResponse({
          status: 400,
          error: {
            codigo: 'VALIDACION',
            mensaje: 'La categoría seleccionada no existe o no está activa',
          },
        }),
      );

      component.form.patchValue({
        importe: '12,50',
        dscMovimiento: 'Café',
        fechaMovimiento: '2026-10-10',
        codCategoria: 20100,
      });

      await component.guardar();

      expect(mockMostrarError).toHaveBeenCalledWith(
        'La categoría seleccionada no existe o no está activa',
      );
    });

    it('doble envío: dos guardar() seguidos sin esperar invocan a crearGasto una sola vez (spec.md §6)', async () => {
      let resolverCrear!: (g: Movimiento) => void;
      mockCrearMovimiento.mockImplementation(
        () =>
          new Promise((resolve) => {
            resolverCrear = resolve;
          }),
      );

      component.form.patchValue({
        importe: '12,50',
        dscMovimiento: 'Café',
        fechaMovimiento: '2026-10-10',
        codCategoria: 20100,
      });

      const p1 = component.guardar();
      const p2 = component.guardar();

      expect(mockCrearMovimiento).toHaveBeenCalledTimes(1);

      resolverCrear({
        codPublico: '11111111-1111-4111-8111-111111111111',
        tipoMovimiento: 'gasto',
        valueMovimiento: '12.50',
        codMoneda: 'EUR',
        fechaMovimiento: '2026-10-10',
        dscMovimiento: 'Café',
        codCategoria: 20100,
        generadoPorRecurrente: false,
        categoria: {
          codN1: 20000,
          dscN1: 'Alimentación',
          codN2: 20100,
          dscN2: 'Supermercado',
          codN3: null,
          dscN3: null,
          codIcono: 1,
          activa: true,
        },
        createdAt: '2026-10-10T10:00:00.000Z',
        updatedAt: '2026-10-10T10:00:00.000Z',
      });

      await Promise.all([p1, p2]);
      expect(mockCrearMovimiento).toHaveBeenCalledTimes(1);
    });
  });

  describe('T204 · Ruta de edición /movimientos/:codPublico/editar (RF-180, RF-136, RF-097)', () => {
    let fixtureEdicion: ComponentFixture<HostFormularioComponent>;
    let componentEdicion: FormularioComponent;
    const mockObtenerMovimiento = vi.fn();
    const mockActualizarMovimiento = vi.fn();
    const mockEliminarMovimiento = vi.fn();
    const mockConfirmar = vi.fn();

    const MOVIMIENTO_PRUEBA: Movimiento = {
      codPublico: '11111111-1111-4111-8111-111111111111',
      tipoMovimiento: 'gasto',
      dscMovimiento: 'Supermercado semanal',
      valueMovimiento: '45.50',
      codMoneda: 'EUR',
      fechaMovimiento: '2026-10-10',
      codCategoria: 20100,
      generadoPorRecurrente: false,
      categoria: {
        codN1: 20000,
        dscN1: 'Alimentación',
        codN2: 20100,
        dscN2: 'Supermercado',
        codN3: null,
        dscN3: null,
        codIcono: 1,
        activa: true,
      },
      createdAt: '2026-10-10T12:00:00.000Z',
      updatedAt: '2026-10-10T12:00:00.000Z',
    };

    const configurarModulo = async (
      paramMap: Record<string, string>,
      routeConfigPath = 'movimientos/:codPublico/editar',
      urlSegments = [
        { path: 'movimientos' },
        { path: '11111111-1111-4111-8111-111111111111' },
        { path: 'editar' },
      ],
    ) => {
      mockObtenerMovimiento.mockReset();
      mockObtenerMovimiento.mockResolvedValue(MOVIMIENTO_PRUEBA);
      mockActualizarMovimiento.mockReset();
      mockActualizarMovimiento.mockResolvedValue(MOVIMIENTO_PRUEBA);
      mockEliminarMovimiento.mockReset();
      mockEliminarMovimiento.mockResolvedValue(undefined);
      mockConfirmar.mockReset();
      mockConfirmar.mockResolvedValue(true);

      await TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [HostFormularioComponent, FormularioComponent, VentanaComponent],
        providers: [
          provideRouter([{ path: '**', children: [] }]),
          {
            provide: ActivatedRoute,
            useValue: {
              snapshot: {
                paramMap: convertToParamMap(paramMap),
                routeConfig: { path: routeConfigPath },
                url: urlSegments,
              },
            },
          },
          {
            provide: AuthService,
            useValue: {
              usuarioActual: mockUsuarioActual,
            },
          },
          {
            provide: MovimientosStore,
            useValue: {
              codMoneda: mockCodMonedaStore,
              crearMovimiento: mockCrearMovimiento,
              obtenerMovimientoPorCodPublico: mockObtenerMovimiento,
              obtenerMovimiento: mockObtenerMovimiento,
              actualizarMovimiento: mockActualizarMovimiento,
              eliminarMovimiento: mockEliminarMovimiento,
            },
          },
          {
            provide: CatalogosService,
            useValue: {
              categorias: mockCategorias,
              monedas: signal<Moneda[]>([
                { codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' },
              ]),
              cargarCatalogos: mockCargarCatalogos,
            },
          },
          {
            provide: NotificacionService,
            useValue: {
              mostrarExito: mockMostrarExito,
              mostrarError: mockMostrarError,
            },
          },
          {
            provide: ConfirmService,
            useValue: {
              confirmar: mockConfirmar,
            },
          },
        ],
      }).compileComponents();

      fixtureEdicion = TestBed.createComponent(HostFormularioComponent);
      componentEdicion = fixtureEdicion.componentInstance.formulario();
    };

    it('/movimientos/:codPublico/editar abre el formulario directamente en edición (RF-180)', async () => {
      await configurarModulo({ codPublico: '11111111-1111-4111-8111-111111111111' });
      fixtureEdicion.detectChanges();
      await fixtureEdicion.whenStable();
      fixtureEdicion.detectChanges();

      expect(componentEdicion.modo()).toBe('edicion');
      expect(componentEdicion.tituloVista()).toBe('Editar gasto');
      expect(componentEdicion.form.enabled).toBe(true);
      expect(componentEdicion.form.value.dscMovimiento).toBe('Supermercado semanal');
      expect(componentEdicion.form.value.importe).toBe('45,50');

      const el = fixtureEdicion.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="selector-tipo-edicion"]')).toBeTruthy();
      expect(el.querySelector('[data-testid="btn-guardar-edicion"]')).toBeTruthy();
      expect(el.querySelector('[data-testid="btn-activar-edicion"]')).toBeNull();
    });

    it('recargar la página sigue en edición del mismo movimiento (RF-180)', async () => {
      // Simula recarga de página: nueva inicialización en la misma ruta
      await configurarModulo({ codPublico: '11111111-1111-4111-8111-111111111111' });
      fixtureEdicion.detectChanges();
      await fixtureEdicion.whenStable();
      fixtureEdicion.detectChanges();

      expect(mockObtenerMovimiento).toHaveBeenCalledWith('11111111-1111-4111-8111-111111111111');
      expect(componentEdicion.codPublico()).toBe('11111111-1111-4111-8111-111111111111');
      expect(componentEdicion.modo()).toBe('edicion');
      expect(componentEdicion.form.enabled).toBe(true);
      expect(componentEdicion.form.value.dscMovimiento).toBe('Supermercado semanal');
    });

    it('con un movimiento inexistente o ajeno responde igual que el detalle (RF-097)', async () => {
      await configurarModulo({ codPublico: '11111111-1111-4111-8111-111111111111' });
      mockObtenerMovimiento.mockRejectedValue(new HttpErrorResponse({ status: 404 }));
      const routerLocal = TestBed.inject(Router);
      const navigateSpy = vi.spyOn(routerLocal, 'navigate').mockResolvedValue(true);

      fixtureEdicion.detectChanges();
      await fixtureEdicion.whenStable();

      expect(mockMostrarError).toHaveBeenCalledWith(
        'El movimiento solicitado no existe o no tienes acceso a él.',
      );
      expect(navigateSpy).toHaveBeenCalledWith(['/movimientos']);
    });

    it('con un identificador no UUID responde igual que el detalle y redirige (RF-097, RF-136)', async () => {
      await configurarModulo({ codPublico: 'no-es-un-uuid' });
      const routerLocal = TestBed.inject(Router);
      const navigateSpy = vi.spyOn(routerLocal, 'navigate').mockResolvedValue(true);

      fixtureEdicion.detectChanges();
      await fixtureEdicion.whenStable();

      expect(mockMostrarError).toHaveBeenCalledWith(
        'El movimiento solicitado no existe o no tienes acceso a él.',
      );
      expect(navigateSpy).toHaveBeenCalledWith(['/movimientos']);
      expect(mockObtenerMovimiento).not.toHaveBeenCalled();
    });
  });

  describe('T205 · Origen de la edición: detalle, guardar y cancelar (RF-181, RF-091 a RF-093, RF-098, RF-099, T205)', () => {
    let fixtureEdicion: ComponentFixture<HostFormularioComponent>;
    let componentEdicion: FormularioComponent;
    let routerEdicion: Router;
    const mockObtenerMovimiento = vi.fn();
    const mockActualizarMovimiento = vi.fn();
    const mockEliminarMovimiento = vi.fn();
    const mockConfirmar = vi.fn();

    const MOVIMIENTO_PRUEBA: Movimiento = {
      codPublico: '11111111-1111-4111-8111-111111111111',
      tipoMovimiento: 'gasto',
      dscMovimiento: 'Supermercado semanal',
      valueMovimiento: '45.50',
      codMoneda: 'EUR',
      fechaMovimiento: '2026-10-10',
      codCategoria: 20100,
      generadoPorRecurrente: false,
      categoria: {
        codN1: 20000,
        dscN1: 'Alimentación',
        codN2: 20100,
        dscN2: 'Supermercado',
        codN3: null,
        dscN3: null,
        codIcono: 1,
        activa: true,
      },
      createdAt: '2026-10-10T12:00:00.000Z',
      updatedAt: '2026-10-10T12:00:00.000Z',
    };

    const configurarEdicion = async (
      movimiento: Movimiento = MOVIMIENTO_PRUEBA,
      estadoNavegacion?: { origen?: string },
    ) => {
      mockObtenerMovimiento.mockReset();
      mockObtenerMovimiento.mockResolvedValue(movimiento);
      mockActualizarMovimiento.mockReset();
      mockActualizarMovimiento.mockResolvedValue(movimiento);
      mockEliminarMovimiento.mockReset();
      mockEliminarMovimiento.mockResolvedValue(undefined);
      mockConfirmar.mockReset();
      mockConfirmar.mockResolvedValue(true);

      await TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [HostFormularioComponent, FormularioComponent, VentanaComponent],
        providers: [
          provideRouter([{ path: '**', children: [] }]),
          {
            provide: ActivatedRoute,
            useValue: {
              snapshot: {
                paramMap: convertToParamMap({ codPublico: movimiento.codPublico }),
                routeConfig: { path: 'movimientos/:codPublico/editar' },
                url: [{ path: 'movimientos' }, { path: movimiento.codPublico }, { path: 'editar' }],
              },
            },
          },
          {
            provide: AuthService,
            useValue: {
              usuarioActual: mockUsuarioActual,
            },
          },
          {
            provide: MovimientosStore,
            useValue: {
              codMoneda: mockCodMonedaStore,
              crearMovimiento: mockCrearMovimiento,
              obtenerMovimientoPorCodPublico: mockObtenerMovimiento,
              obtenerMovimiento: mockObtenerMovimiento,
              actualizarMovimiento: mockActualizarMovimiento,
              eliminarMovimiento: mockEliminarMovimiento,
            },
          },
          {
            provide: CatalogosService,
            useValue: {
              categorias: mockCategorias,
              monedas: signal<Moneda[]>([
                { codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' },
              ]),
              cargarCatalogos: mockCargarCatalogos,
            },
          },
          {
            provide: NotificacionService,
            useValue: {
              mostrarExito: mockMostrarExito,
              mostrarError: mockMostrarError,
            },
          },
          {
            provide: ConfirmService,
            useValue: {
              confirmar: mockConfirmar,
            },
          },
        ],
      }).compileComponents();

      routerEdicion = TestBed.inject(Router);
      if (estadoNavegacion) {
        vi.spyOn(routerEdicion, 'getCurrentNavigation').mockReturnValue({
          extras: { state: estadoNavegacion },
        } as unknown as ReturnType<Router['getCurrentNavigation']>);
      }

      fixtureEdicion = TestBed.createComponent(HostFormularioComponent);
      componentEdicion = fixtureEdicion.componentInstance.formulario();
      fixtureEdicion.detectChanges();
      await fixtureEdicion.whenStable();
      fixtureEdicion.detectChanges();
    };

    it('en edición con importe de miles muestra el formato correcto y es válido (BU-005, RF-091)', async () => {
      await configurarEdicion({ ...MOVIMIENTO_PRUEBA, valueMovimiento: '1234.50' });
      const control = componentEdicion.form.controls['importe'];
      expect(control.value).toBe('1.234,50');
      expect(control.valid).toBe(true);
      expect(normalizarImporteCadena(control.value)).toBe('1234.50');
    });

    it('en edición muestra los 3 selectores de categoría y las etiquetas «opcional» (BU-003)', async () => {
      await configurarEdicion();
      const el = fixtureEdicion.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="select-categoria-n1"]')).toBeTruthy();
      expect(el.querySelector('[data-testid="select-categoria-n2"]')).toBeTruthy();
      expect(el.querySelector('[data-testid="select-categoria-n3"]')).toBeTruthy();
      const opcionales = Array.from(el.querySelectorAll('app-categoria-selector span')).filter(
        (s) => s.textContent?.trim() === 'opcional',
      );
      expect(opcionales).toHaveLength(2);
    });

    it('en edición el botón se inactiva si queda algún campo necesario vacío o con error (BU-009)', async () => {
      await configurarEdicion();
      const el = fixtureEdicion.nativeElement as HTMLElement;
      const boton = () =>
        el.querySelector('[data-testid="btn-guardar-edicion"]') as HTMLButtonElement;

      expect(boton().hasAttribute('aria-disabled')).toBe(false);

      componentEdicion.form.patchValue({ importe: '' });
      fixtureEdicion.detectChanges();
      expect(boton().getAttribute('aria-disabled')).toBe('true');
      expect(boton().classList.contains('opacity-50')).toBe(true);

      componentEdicion.form.patchValue({ importe: '45,50', dscMovimiento: '' });
      fixtureEdicion.detectChanges();
      expect(boton().getAttribute('aria-disabled')).toBe('true');

      componentEdicion.form.patchValue({ dscMovimiento: 'Supermercado semanal' });
      fixtureEdicion.detectChanges();
      expect(boton().hasAttribute('aria-disabled')).toBe(false);
    });

    it('«Guardar cambios» vuelve siempre a /movimientos (RF-181, RF-091, RF-092)', async () => {
      await configurarEdicion();
      componentEdicion.form.patchValue({
        importe: '52,30',
        dscMovimiento: 'Supermercado ampliado',
      });

      const navigateSpy = vi.spyOn(routerEdicion, 'navigate').mockResolvedValue(true);
      await componentEdicion.guardar();

      expect(mockActualizarMovimiento).toHaveBeenCalledWith('11111111-1111-4111-8111-111111111111', {
        dscMovimiento: 'Supermercado ampliado',
        valueMovimiento: '52.30',
        fechaMovimiento: '2026-10-10',
        codCategoria: 20100,
      });
      expect(mockMostrarExito).toHaveBeenCalledWith('Gasto modificado correctamente');
      expect(navigateSpy).toHaveBeenCalledWith(['/movimientos']);
    });

    it('guardado sin cambios reales no altera el identificador y vuelve a /movimientos (RF-093, RF-181)', async () => {
      await configurarEdicion();
      const navigateSpy = vi.spyOn(routerEdicion, 'navigate').mockResolvedValue(true);

      await componentEdicion.guardar();

      expect(mockActualizarMovimiento).toHaveBeenCalledWith('11111111-1111-4111-8111-111111111111', {
        dscMovimiento: 'Supermercado semanal',
        valueMovimiento: '45.50',
        fechaMovimiento: '2026-10-10',
        codCategoria: 20100,
      });
      expect(mockMostrarExito).toHaveBeenCalledWith('Gasto modificado correctamente');
      expect(navigateSpy).toHaveBeenCalledWith(['/movimientos']);
    });

    it('en edición muestra los chips de tipo, y cambiar el tipo vacía los selectores y pasa al árbol del otro tipo (RF-098, T178)', async () => {
      await configurarEdicion();
      const el = fixtureEdicion.nativeElement as HTMLElement;

      const chipGasto = el.querySelector('[data-testid="chip-tipo-gasto"]') as HTMLButtonElement;
      const chipIngreso = el.querySelector('[data-testid="chip-tipo-ingreso"]') as HTMLButtonElement;
      expect(chipGasto).toBeTruthy();
      expect(chipIngreso).toBeTruthy();

      chipIngreso.click();
      fixtureEdicion.detectChanges();

      expect(componentEdicion.tipoMovimiento()).toBe('ingreso');
      expect(componentEdicion.form.controls['codCategoria'].value).toBeNull();

      const selectN1 = fixtureEdicion.debugElement.query(By.css('[data-testid="select-categoria-n1"]'))
        ?.componentInstance as SelectorComponent;
      const opciones = selectN1.opciones().map((o) => o.etiqueta);
      expect(opciones).toContain('Nómina');
      expect(opciones).not.toContain('Alimentación');
    });

    it('en edición, al volver sin guardar al tipo con el que estaba guardado el movimiento, recupera la categoría guardada (RF-098, DP-71, HU-3 escenario 11, DESIGN.md §13.10)', async () => {
      await configurarEdicion();
      const el = fixtureEdicion.nativeElement as HTMLElement;

      // 1. Inicialmente es gasto con categoría 20100 (Supermercado)
      expect(componentEdicion.tipoMovimiento()).toBe('gasto');
      expect(componentEdicion.form.controls['codCategoria'].value).toBe(20100);

      // 2. Se cambia de categoría dentro de gasto (por ejemplo a 20000 Alimentación)
      componentEdicion.form.controls['codCategoria'].setValue(20000);
      fixtureEdicion.detectChanges();
      expect(componentEdicion.form.controls['codCategoria'].value).toBe(20000);

      // 3. Se pasa al otro tipo (ingreso)
      const chipIngreso = el.querySelector('[data-testid="chip-tipo-ingreso"]') as HTMLButtonElement;
      chipIngreso.click();
      fixtureEdicion.detectChanges();

      expect(componentEdicion.tipoMovimiento()).toBe('ingreso');
      expect(componentEdicion.form.controls['codCategoria'].value).toBeNull();

      // 4. Se elige opcionalmente una categoría de ingreso
      componentEdicion.form.controls['codCategoria'].setValue(500000);
      fixtureEdicion.detectChanges();
      expect(componentEdicion.form.controls['codCategoria'].value).toBe(500000);

      // 5. Sin guardar, se vuelve al tipo original (gasto)
      const chipGasto = el.querySelector('[data-testid="chip-tipo-gasto"]') as HTMLButtonElement;
      chipGasto.click();
      fixtureEdicion.detectChanges();

      // Se recupera la categoría guardada originalmente del movimiento (20100), no la modificada (20000) ni la de ingreso (500000)
      expect(componentEdicion.tipoMovimiento()).toBe('gasto');
      expect(componentEdicion.form.controls['codCategoria'].value).toBe(20100);
    });

    it('en edición con categoría guardada desactivada, al cambiar de tipo y volver se recupera y muestra la píldora «Desactivada» (RF-098, RF-099, DP-71, HU-3 escenario 11)', async () => {
      const movimientoDesactivado: Movimiento = {
        ...MOVIMIENTO_PRUEBA,
        codCategoria: 20100,
        categoria: {
          ...MOVIMIENTO_PRUEBA.categoria,
          activa: false,
        },
      };

      await configurarEdicion(movimientoDesactivado);
      const el = fixtureEdicion.nativeElement as HTMLElement;

      expect(el.querySelector('[data-testid="pildora-desactivada"]')).toBeTruthy();

      // Cambiar a ingreso
      const chipIngreso = el.querySelector('[data-testid="chip-tipo-ingreso"]') as HTMLButtonElement;
      chipIngreso.click();
      fixtureEdicion.detectChanges();

      expect(componentEdicion.tipoMovimiento()).toBe('ingreso');
      expect(componentEdicion.form.controls['codCategoria'].value).toBeNull();

      // Volver a gasto
      const chipGasto = el.querySelector('[data-testid="chip-tipo-gasto"]') as HTMLButtonElement;
      chipGasto.click();
      fixtureEdicion.detectChanges();

      expect(componentEdicion.tipoMovimiento()).toBe('gasto');
      expect(componentEdicion.form.controls['codCategoria'].value).toBe(20100);
      expect(el.querySelector('[data-testid="pildora-desactivada"]')).toBeTruthy();
    });

    it('en edición no se puede guardar tras cambiar el tipo sin haber seleccionado nueva categoría (RF-098, T178)', async () => {
      await configurarEdicion();
      const el = fixtureEdicion.nativeElement as HTMLElement;
      const chipIngreso = el.querySelector('[data-testid="chip-tipo-ingreso"]') as HTMLButtonElement;
      chipIngreso.click();
      fixtureEdicion.detectChanges();

      const btnGuardar = el.querySelector('[data-testid="btn-guardar-edicion"]') as HTMLButtonElement;
      expect(componentEdicion.puedeGuardar()).toBe(false);
      expect(btnGuardar.getAttribute('aria-disabled')).toBe('true');

      await componentEdicion.guardar();
      expect(mockActualizarMovimiento).not.toHaveBeenCalled();
    });

    it('al seleccionar categoría del nuevo árbol y guardar en edición, envía el tipo cambiado y vuelve a /movimientos (RF-098, RF-181)', async () => {
      await configurarEdicion();
      const el = fixtureEdicion.nativeElement as HTMLElement;
      const chipIngreso = el.querySelector('[data-testid="chip-tipo-ingreso"]') as HTMLButtonElement;
      chipIngreso.click();
      fixtureEdicion.detectChanges();

      componentEdicion.form.controls['codCategoria'].setValue(500000);
      fixtureEdicion.detectChanges();

      expect(componentEdicion.puedeGuardar()).toBe(true);

      const navigateSpy = vi.spyOn(routerEdicion, 'navigate').mockResolvedValue(true);
      await componentEdicion.guardar();

      expect(mockActualizarMovimiento).toHaveBeenCalledWith('11111111-1111-4111-8111-111111111111', {
        dscMovimiento: 'Supermercado semanal',
        valueMovimiento: '45.50',
        fechaMovimiento: '2026-10-10',
        codCategoria: 500000,
        tipoMovimiento: 'ingreso',
      });
      expect(mockMostrarExito).toHaveBeenCalledWith('Ingreso modificado correctamente');
      expect(navigateSpy).toHaveBeenCalledWith(['/movimientos']);
    });

    it('«Cancelar» con origen detalle vuelve a /movimientos/:codPublico sustituyendo la URL para no apilar la edición (RF-181, T205, H-02)', async () => {
      await configurarEdicion(MOVIMIENTO_PRUEBA, { origen: 'detalle' });
      const navigateSpy = vi.spyOn(routerEdicion, 'navigate').mockResolvedValue(true);

      componentEdicion.cancelar();

      expect(navigateSpy).toHaveBeenCalledWith(
        ['/movimientos', '11111111-1111-4111-8111-111111111111'],
        { replaceUrl: true },
      );
    });

    it('«Cancelar» con origen lista vuelve a /movimientos (RF-181, T205)', async () => {
      await configurarEdicion(MOVIMIENTO_PRUEBA, { origen: 'lista' });
      const navigateSpy = vi.spyOn(routerEdicion, 'navigate').mockResolvedValue(true);

      componentEdicion.cancelar();

      expect(navigateSpy).toHaveBeenCalledWith(['/movimientos']);
    });

    it('«Cancelar» sin origen (abierto directamente) vuelve a /movimientos (RF-181, T205)', async () => {
      await configurarEdicion(MOVIMIENTO_PRUEBA);
      const navigateSpy = vi.spyOn(routerEdicion, 'navigate').mockResolvedValue(true);

      componentEdicion.cancelar();

      expect(navigateSpy).toHaveBeenCalledWith(['/movimientos']);
    });

    it('«Cancelar» tras recarga de la página de edición en primera navegación vuelve a /movimientos con navegación real (RF-181, H-01)', async () => {
      const getEntriesSpy = vi.spyOn(performance, 'getEntriesByType').mockReturnValue([
        { type: 'reload' } as PerformanceNavigationTiming,
      ]);

      await TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [HostEdicionComponent, FormularioComponent, DummyDestinoComponent, VentanaComponent],
        providers: [
          provideRouter([
            { path: 'movimientos', component: DummyDestinoComponent },
            { path: 'movimientos/:codPublico/editar', component: FormularioComponent },
            { path: 'movimientos/:codPublico', component: DummyDestinoComponent },
          ]),
          { provide: AuthService, useValue: { usuarioActual: mockUsuarioActual } },
          {
            provide: MovimientosStore,
            useValue: {
              codMoneda: mockCodMonedaStore,
              crearMovimiento: mockCrearMovimiento,
              obtenerMovimientoPorCodPublico: mockObtenerMovimiento,
              obtenerMovimiento: mockObtenerMovimiento,
              actualizarMovimiento: mockActualizarMovimiento,
              eliminarMovimiento: mockEliminarMovimiento,
            },
          },
          {
            provide: CatalogosService,
            useValue: {
              categorias: mockCategorias,
              monedas: signal<Moneda[]>([{ codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' }]),
              cargarCatalogos: mockCargarCatalogos,
            },
          },
          {
            provide: NotificacionService,
            useValue: { mostrarExito: mockMostrarExito, mostrarError: mockMostrarError },
          },
          { provide: ConfirmService, useValue: { confirmar: mockConfirmar } },
        ],
      }).compileComponents();

      const routerReal = TestBed.inject(Router);
      const hostFixture = TestBed.createComponent(HostEdicionComponent);

      // Primera navegación hacia /movimientos/:codPublico/editar con origen detalle
      await routerReal.navigateByUrl(
        `/movimientos/${MOVIMIENTO_PRUEBA.codPublico}/editar`,
        { state: { origen: 'detalle' } },
      );
      await hostFixture.whenStable();
      hostFixture.detectChanges();

      const btnCancelar = hostFixture.nativeElement.querySelector(
        '[data-testid="btn-cancelar"]',
      ) as HTMLButtonElement;
      expect(btnCancelar).toBeTruthy();
      btnCancelar.click();
      await hostFixture.whenStable();

      expect(routerReal.url).toBe('/movimientos');
      getEntriesSpy.mockRestore();
    });

    it('tras recarga previa en otra pantalla y navegación interna a detalle y edición, «Cancelar» vuelve al detalle con navegación real (RF-181, H-01)', async () => {
      const getEntriesSpy = vi.spyOn(performance, 'getEntriesByType').mockReturnValue([
        { type: 'reload' } as PerformanceNavigationTiming,
      ]);

      await TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [HostEdicionComponent, FormularioComponent, DummyDestinoComponent, VentanaComponent],
        providers: [
          provideRouter([
            { path: 'movimientos', component: DummyDestinoComponent },
            { path: 'movimientos/:codPublico/editar', component: FormularioComponent },
            { path: 'movimientos/:codPublico', component: DummyDestinoComponent },
          ]),
          { provide: AuthService, useValue: { usuarioActual: mockUsuarioActual } },
          {
            provide: MovimientosStore,
            useValue: {
              codMoneda: mockCodMonedaStore,
              crearMovimiento: mockCrearMovimiento,
              obtenerMovimientoPorCodPublico: mockObtenerMovimiento,
              obtenerMovimiento: mockObtenerMovimiento,
              actualizarMovimiento: mockActualizarMovimiento,
              eliminarMovimiento: mockEliminarMovimiento,
            },
          },
          {
            provide: CatalogosService,
            useValue: {
              categorias: mockCategorias,
              monedas: signal<Moneda[]>([{ codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' }]),
              cargarCatalogos: mockCargarCatalogos,
            },
          },
          {
            provide: NotificacionService,
            useValue: { mostrarExito: mockMostrarExito, mostrarError: mockMostrarError },
          },
          { provide: ConfirmService, useValue: { confirmar: mockConfirmar } },
        ],
      }).compileComponents();

      const routerReal = TestBed.inject(Router);
      const hostFixture = TestBed.createComponent(HostEdicionComponent);

      // Primera navegación del documento a /movimientos (simulando recarga en lista)
      await routerReal.navigateByUrl('/movimientos');
      await hostFixture.whenStable();
      expect(routerReal.url).toBe('/movimientos');

      // Segunda navegación interna hacia la ruta de edición con origen detalle
      await routerReal.navigate(
        ['/movimientos', MOVIMIENTO_PRUEBA.codPublico, 'editar'],
        { state: { origen: 'detalle' } },
      );
      await hostFixture.whenStable();
      hostFixture.detectChanges();

      const btnCancelar = hostFixture.nativeElement.querySelector(
        '[data-testid="btn-cancelar"]',
      ) as HTMLButtonElement;
      expect(btnCancelar).toBeTruthy();
      btnCancelar.click();
      await hostFixture.whenStable();

      expect(routerReal.url).toBe(`/movimientos/${MOVIMIENTO_PRUEBA.codPublico}`);
      getEntriesSpy.mockRestore();
    });

    it('la edición aplica las mismas validaciones que el alta (RF-092)', async () => {
      await configurarEdicion();
      componentEdicion.form.patchValue({
        importe: '0',
        dscMovimiento: '',
      });

      await componentEdicion.guardar();

      expect(mockActualizarMovimiento).not.toHaveBeenCalled();
      expect(componentEdicion.form.invalid).toBe(true);
      expect(componentEdicion.form.get('importe')?.invalid).toBe(true);
      expect(componentEdicion.form.get('dscMovimiento')?.invalid).toBe(true);
    });

    it('en edición muestra la píldora «Desactivada» y conserva la categoría al guardar si no se toca (T179, RF-099, RF-171)', async () => {
      const movimientoDesactivado: Movimiento = {
        ...MOVIMIENTO_PRUEBA,
        codCategoria: 20100,
        categoria: {
          ...MOVIMIENTO_PRUEBA.categoria,
          activa: false,
        },
      };

      await configurarEdicion(movimientoDesactivado);
      const el = fixtureEdicion.nativeElement as HTMLElement;

      const pildora = el.querySelector('[data-testid="pildora-desactivada"]');
      expect(pildora).toBeTruthy();
      expect(pildora?.textContent?.trim()).toBe('Desactivada');

      componentEdicion.form.patchValue({
        dscMovimiento: 'Compra en tienda antigua',
      });

      await componentEdicion.guardar();

      expect(mockActualizarMovimiento).toHaveBeenCalledWith(
        '11111111-1111-4111-8111-111111111111',
        expect.objectContaining({
          dscMovimiento: 'Compra en tienda antigua',
          codCategoria: 20100,
        }),
      );
    });

    describe('tieneCambiosSinGuardar y RN-024 (T244, RF-196)', () => {
      it('en alta: recién abierto sin tocar devuelve false (fecha por defecto no cuenta)', () => {
        expect(component.tieneCambiosSinGuardar()).toBe(false);
      });

      it('en alta: detecta cambios en descripción y los descarta si se devuelve al valor inicial', () => {
        component.form.patchValue({ dscMovimiento: 'Mercadona' });
        expect(component.tieneCambiosSinGuardar()).toBe(true);

        component.form.patchValue({ dscMovimiento: '' });
        expect(component.tieneCambiosSinGuardar()).toBe(false);

        component.form.patchValue({ dscMovimiento: '   ' });
        expect(component.tieneCambiosSinGuardar()).toBe(false);
      });

      it('en alta: detecta cambios en importe y los descarta si se devuelve a vacío', () => {
        component.form.patchValue({ importe: '25,50' });
        expect(component.tieneCambiosSinGuardar()).toBe(true);

        component.form.patchValue({ importe: '' });
        expect(component.tieneCambiosSinGuardar()).toBe(false);
      });

      it('en alta: detecta cambios en fecha si difiere de la fecha por defecto de hoy', () => {
        component.form.patchValue({ fechaMovimiento: '2020-01-01' });
        expect(component.tieneCambiosSinGuardar()).toBe(true);

        component.form.patchValue({ fechaMovimiento: obtenerFechaHoy() });
        expect(component.tieneCambiosSinGuardar()).toBe(false);
      });

      it('en alta: detecta selección de categoría y la descarta si vuelve a null', () => {
        component.form.patchValue({ codCategoria: 20100 });
        expect(component.tieneCambiosSinGuardar()).toBe(true);

        component.form.patchValue({ codCategoria: null });
        expect(component.tieneCambiosSinGuardar()).toBe(false);
      });

      it('en edición: recién cargado devuelve false (valores guardados no cuentan)', async () => {
        await configurarEdicion();
        expect(componentEdicion.tieneCambiosSinGuardar()).toBe(false);
      });

      it('en edición: detecta cambios en descripción y los descarta al restaurar el valor original', async () => {
        await configurarEdicion();
        const original = MOVIMIENTO_PRUEBA.dscMovimiento;

        componentEdicion.form.patchValue({ dscMovimiento: 'Descripción modificada' });
        expect(componentEdicion.tieneCambiosSinGuardar()).toBe(true);

        componentEdicion.form.patchValue({ dscMovimiento: original });
        expect(componentEdicion.tieneCambiosSinGuardar()).toBe(false);
      });

      it('en edición: detecta cambios en importe y los descarta al restaurar el valor original', async () => {
        await configurarEdicion();

        componentEdicion.form.patchValue({ importe: '999,99' });
        expect(componentEdicion.tieneCambiosSinGuardar()).toBe(true);

        componentEdicion.form.patchValue({ importe: '45,50' });
        expect(componentEdicion.tieneCambiosSinGuardar()).toBe(false);
      });

      it('en edición: detecta cambios en fecha y los descarta al restaurar la original', async () => {
        await configurarEdicion();

        componentEdicion.form.patchValue({ fechaMovimiento: '2026-01-01' });
        expect(componentEdicion.tieneCambiosSinGuardar()).toBe(true);

        componentEdicion.form.patchValue({ fechaMovimiento: MOVIMIENTO_PRUEBA.fechaMovimiento });
        expect(componentEdicion.tieneCambiosSinGuardar()).toBe(false);
      });

      it('en edición: detecta cambio de tipo y lo descarta al volver al original', async () => {
        await configurarEdicion();

        componentEdicion.cambiarTipo('ingreso');
        expect(componentEdicion.tieneCambiosSinGuardar()).toBe(true);

        componentEdicion.cambiarTipo('gasto');
        expect(componentEdicion.tieneCambiosSinGuardar()).toBe(false);
      });

      it('tras guardar con éxito en alta marca guardadoExitoso y tieneCambiosSinGuardar devuelve false', async () => {
        component.form.patchValue({
          importe: '12,50',
          dscMovimiento: 'Panadería',
          fechaMovimiento: obtenerFechaHoy(),
          codCategoria: 20100,
        });
        expect(component.tieneCambiosSinGuardar()).toBe(true);

        await component.guardar();

        expect(component.guardadoExitoso()).toBe(true);
        expect(component.tieneCambiosSinGuardar()).toBe(false);
      });

      it('tras guardar con éxito en edición marca guardadoExitoso y tieneCambiosSinGuardar devuelve false', async () => {
        await configurarEdicion();
        componentEdicion.form.patchValue({ dscMovimiento: 'Cambio guardado' });
        expect(componentEdicion.tieneCambiosSinGuardar()).toBe(true);

        await componentEdicion.guardar();

        expect(componentEdicion.guardadoExitoso()).toBe(true);
        expect(componentEdicion.tieneCambiosSinGuardar()).toBe(false);
      });

      it('tras eliminar con éxito marca guardadoExitoso y tieneCambiosSinGuardar devuelve false', async () => {
        await configurarEdicion();
        const confirmService = TestBed.inject(ConfirmService);
        vi.spyOn(confirmService, 'confirmar').mockResolvedValue(true);

        await componentEdicion.confirmarYEliminar();

        expect(componentEdicion.guardadoExitoso()).toBe(true);
        expect(componentEdicion.tieneCambiosSinGuardar()).toBe(false);
      });
    });

    describe('T255 · Presentación en ventana según DESIGN.md §9.2', () => {
      it('organiza el formulario en cuadrícula responsive de 1 columna en móvil y 2 en escritorio', () => {
        fixture.detectChanges();
        const el = fixture.nativeElement as HTMLElement;
        const grid = el.querySelector('.grid');
        expect(grid).toBeTruthy();
        expect(grid?.classList.contains('grid-cols-1')).toBe(true);
        expect(grid?.className).toContain('lg:grid-cols-[260px_1fr]');
      });

      it('en alta el tipo no se puede cambiar y no muestra selector de tipo (RF-081)', () => {
        fixture.detectChanges();
        const el = fixture.nativeElement as HTMLElement;
        const selectorTipo = el.querySelector('[data-testid="selector-tipo-edicion"]');
        expect(selectorTipo).toBeNull();
        expect(component.marcaTipo()).toEqual({ tipo: 'gasto', texto: 'Gasto' });
      });

      it('en edición muestra chips de tipo con aria-pressed (§8.11, §9.2, RF-098)', async () => {
        await configurarEdicion();
        fixtureEdicion.detectChanges();
        const el = fixtureEdicion.nativeElement as HTMLElement;
        const selectorTipo = el.querySelector('[data-testid="selector-tipo-edicion"]');
        expect(selectorTipo).toBeTruthy();

        const chips = selectorTipo?.querySelectorAll('button[role="radio"], button') ?? [];
        expect(chips.length).toBe(2);

        const chipGasto = selectorTipo?.querySelector('[data-testid="chip-tipo-gasto"]');
        const chipIngreso = selectorTipo?.querySelector('[data-testid="chip-tipo-ingreso"]');
        expect(chipGasto?.getAttribute('aria-pressed')).toBe('true');
        expect(chipIngreso?.getAttribute('aria-pressed')).toBe('false');

        // Alternar a ingreso
        (chipIngreso as HTMLButtonElement).click();
        fixtureEdicion.detectChanges();
        expect(componentEdicion.tipoMovimiento()).toBe('ingreso');
        expect(chipGasto?.getAttribute('aria-pressed')).toBe('false');
        expect(chipIngreso?.getAttribute('aria-pressed')).toBe('true');
      });

      it('en consulta muestra botones de eliminar y editar en el pie (§9.2, RF-090)', () => {
        component.modo.set('consulta');
        fixture.detectChanges();

        const el = fixture.nativeElement as HTMLElement;
        const btnEliminar = el.querySelector('[data-testid="btn-eliminar-gasto"]');
        const btnEditar = el.querySelector('[data-testid="btn-activar-edicion"]');
        expect(btnEliminar).toBeTruthy();
        expect(btnEditar).toBeTruthy();
        expect(btnEliminar?.textContent).toContain('Eliminar');
        expect(btnEditar?.textContent).toContain('Editar');
      });

      it('el campo de fecha está implementado con app-campo-fecha (§8.13, RF-199)', () => {
        fixture.detectChanges();
        const el = fixture.nativeElement as HTMLElement;
        const campoFecha = el.querySelector('app-campo-fecha');
        expect(campoFecha).toBeTruthy();
        expect(campoFecha?.getAttribute('data-testid')).toBe('input-fecha');
      });
    });

    describe('«Repetir» en el alta de movimiento (T301, RF-208, RN-024, RN-030)', () => {
      it('muestra el interruptor apagado al abrir en alta y oculto en edición y consulta', () => {
        fixture.detectChanges();
        const el = fixture.nativeElement as HTMLElement;
        expect(el.querySelector('[data-testid="interruptor-repetir"]')).toBeTruthy();
        expect(component.repetirActivo()).toBe(false);
        expect(el.querySelector('[data-testid="campos-repetir"]')).toBeNull();

        component.modo.set('edicion');
        fixture.detectChanges();
        expect(el.querySelector('[data-testid="interruptor-repetir"]')).toBeNull();

        component.modo.set('consulta');
        fixture.detectChanges();
        expect(el.querySelector('[data-testid="interruptor-repetir"]')).toBeNull();
      });

      it('al encenderlo muestra periodicidad, fecha de fin y ayuda, y al apagarlo los oculta y descarta', () => {
        fixture.detectChanges();
        const el = fixture.nativeElement as HTMLElement;

        component.alCambiarRepetir(true);
        component.seleccionarPeriodicidadRepetir('semanal');
        component.fechaFinRepetirControl.setValue('2026-12-31');
        fixture.detectChanges();

        expect(el.querySelector('[data-testid="campos-repetir"]')).toBeTruthy();
        expect(el.querySelector('[data-testid="ayuda-repetir"]')?.textContent).toContain(
          'Se repetirá cada semana,',
        );
        expect(component.tieneCambiosSinGuardar()).toBe(true);

        component.alCambiarRepetir(false);
        fixture.detectChanges();

        expect(el.querySelector('[data-testid="campos-repetir"]')).toBeNull();
        expect(component.periodicidadRepetir()).toBe('mensual');
        expect(component.fechaFinRepetir()).toBeNull();
        expect(component.tieneCambiosSinGuardar()).toBe(false);
      });

      it('envía repetir al guardar y ante LIMITE_RECURRENTES muestra el aviso sin perder lo escrito', async () => {
        const store = TestBed.inject(MovimientosStore);
        const notificacion = TestBed.inject(NotificacionService);
        const spyCrear = vi
          .spyOn(store, 'crearMovimiento')
          .mockRejectedValueOnce(
            new HttpErrorResponse({
              status: 409,
              error: {
                codigo: 'LIMITE_RECURRENTES',
                mensaje: 'Has alcanzado el máximo de 50 recurrentes activos o en pausa.',
              },
            }),
          )
          .mockResolvedValueOnce({} as Movimiento);
        const spyError = vi.spyOn(notificacion, 'mostrarError');

        component.form.patchValue({
          importe: '15,00',
          dscMovimiento: 'Streaming',
          fechaMovimiento: '2026-04-01',
          codCategoria: 1,
        });
        component.alCambiarRepetir(true);
        fixture.detectChanges();

        await component.guardar();
        expect(spyCrear).toHaveBeenCalledWith(
          expect.objectContaining({
            dscMovimiento: 'Streaming',
            repetir: { periodicidad: 'mensual', fechaFin: null },
          }),
        );
        expect(spyError).toHaveBeenCalledWith(
          'Has alcanzado el máximo de 50 recurrentes activos o en pausa.',
        );
        expect(component.form.controls['dscMovimiento'].value).toBe('Streaming');
        expect(component.guardadoExitoso()).toBe(false);
      });
    });

    describe('Detalle de movimiento generado por recurrente (T302, RF-207, DESIGN.md §9.2)', () => {
      it('muestra la línea «Registrado por un recurrente» solo cuando generadoPorRecurrente es true en consulta', () => {
        component.modo.set('consulta');
        component.movimientoActual.set({
          codPublico: '11111111-1111-4111-8111-111111111111',
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Alquiler',
          valueMovimiento: '800.00',
          codMoneda: 'EUR',
          fechaMovimiento: '2026-04-01',
          codCategoria: 1,
          generadoPorRecurrente: true,
          categoria: {
            codN1: 1,
            dscN1: 'Hogar',
            codN2: null,
            dscN2: null,
            codN3: null,
            dscN3: null,
            codIcono: 1,
            activa: true,
          },
          createdAt: '2026-04-01T00:00:00.000Z',
          updatedAt: '2026-04-01T00:00:00.000Z',
        });
        fixture.detectChanges();

        const el = fixture.nativeElement as HTMLElement;
        const linea = el.querySelector('[data-testid="linea-registrado-por-recurrente"]');
        expect(linea).toBeTruthy();
        expect(linea?.textContent).toContain('Registrado por un recurrente');

        component.movimientoActual.set({
          ...component.movimientoActual()!,
          generadoPorRecurrente: false,
        });
        fixture.detectChanges();
        expect(el.querySelector('[data-testid="linea-registrado-por-recurrente"]')).toBeNull();
      });
    });

    describe('Teclado en periodicidad de «Repetir» (T323, RF-231)', () => {
      it('una sola parada de tabulador y las flechas pasan de una opción a otra y la eligen', () => {
        component.modo.set('alta');
        component.alCambiarRepetir(true);
        fixture.detectChanges();

        const el = fixture.nativeElement as HTMLElement;
        const btnMensual = el.querySelector(
          '[data-testid="chip-repetir-mensual"] button',
        ) as HTMLButtonElement;
        const btnSemanal = el.querySelector(
          '[data-testid="chip-repetir-semanal"] button',
        ) as HTMLButtonElement;

        expect(btnMensual.getAttribute('role')).toBe('radio');
        expect(btnMensual.getAttribute('tabindex')).toBe('0');
        expect(btnSemanal.getAttribute('tabindex')).toBe('-1');

        btnMensual.focus();
        btnMensual.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
        );
        fixture.detectChanges();

        expect(component.periodicidadRepetir()).toBe('semanal');
        expect(btnMensual.getAttribute('tabindex')).toBe('-1');
        expect(btnSemanal.getAttribute('tabindex')).toBe('0');
      });

      it('asigna enterkeyhint next en importe y done en descripción en móvil (T370, RF-243)', () => {
        const el = fixture.nativeElement as HTMLElement;
        expect(el.querySelector('[data-testid="input-importe"]')?.getAttribute('enterkeyhint')).toBe('next');
        expect(el.querySelector('[data-testid="input-descripcion"]')?.getAttribute('enterkeyhint')).toBe('done');
      });
    });
  });
});
