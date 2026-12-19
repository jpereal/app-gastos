import { HttpErrorResponse } from '@angular/common/http';
import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Moneda, Pais, UsuarioPerfil } from '@gastos/shared';
import { AuthService } from '../../core/auth/auth.service';
import { CatalogosService } from '../../core/catalogos.service';
import { NotificacionService } from '../../core/ui/notificacion.service';
import { VentanaComponent } from '../../shared/ventana';
import { PerfilComponent } from './perfil.component';
import { PerfilService } from './perfil.service';

@Component({
  standalone: true,
  imports: [PerfilComponent, VentanaComponent],
  template: '<app-ventana titulo="Mi perfil"><app-perfil /></app-ventana>',
})
class HostPerfilTestComponent {
  readonly perfil = viewChild.required(PerfilComponent);
}

describe('PerfilComponent (T096, T097, T098, T099)', () => {
  let component: PerfilComponent;
  let fixture: ComponentFixture<HostPerfilTestComponent>;
  let router: Router;
  let perfilServiceMock: {
    obtenerPerfil: ReturnType<typeof vi.fn>;
    actualizarPerfil: ReturnType<typeof vi.fn>;
  };
  let authServiceMock: {
    usuarioActual: ReturnType<typeof signal<UsuarioPerfil | null>>;
  };
  let catalogosServiceMock: {
    cargarCatalogos: ReturnType<typeof vi.fn>;
    paises: ReturnType<typeof signal<readonly Pais[]>>;
    monedas: ReturnType<typeof signal<readonly Moneda[]>>;
  };
  let notificacionServiceMock: {
    mostrarExito: ReturnType<typeof vi.fn>;
    mostrarError: ReturnType<typeof vi.fn>;
  };

  const perfilMock: UsuarioPerfil = {
    email: 'marta@correo.com',
    nombre: 'Marta',
    apellidos: 'García López',
    codPais: 'ES',
    codMoneda: 'EUR',
    fechaRegistro: '2026-09-28T10:00:00.000Z',
  };

  beforeEach(async () => {
    perfilServiceMock = {
      obtenerPerfil: vi.fn().mockReturnValue(of(perfilMock)),
      actualizarPerfil: vi.fn().mockReturnValue(of({ ...perfilMock, nombre: 'Marta Elena' })),
    };
    authServiceMock = {
      usuarioActual: signal<UsuarioPerfil | null>(perfilMock),
    };
    catalogosServiceMock = {
      cargarCatalogos: vi.fn().mockResolvedValue(undefined),
      paises: signal<readonly Pais[]>([
        { codPais: 'ES', dscPais: 'España' },
        { codPais: 'FR', dscPais: 'Francia' },
      ]),
      monedas: signal<readonly Moneda[]>([
        { codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' },
        { codMoneda: 'USD', dscMoneda: 'Dólar', simbolo: '$' },
      ]),
    };
    notificacionServiceMock = {
      mostrarExito: vi.fn(),
      mostrarError: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [HostPerfilTestComponent, PerfilComponent, VentanaComponent],
      providers: [
        provideRouter([]),
        { provide: PerfilService, useValue: perfilServiceMock },
        { provide: AuthService, useValue: authServiceMock },
        { provide: CatalogosService, useValue: catalogosServiceMock },
        { provide: NotificacionService, useValue: notificacionServiceMock },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(HostPerfilTestComponent);
    fixture.detectChanges();
    component = fixture.componentInstance.perfil();
  });

  it('presenta los datos en modo consulta con fecha completa (RF-100, RF-101, H-12)', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    const emailEl = compiled.querySelector('[data-testid="perfil-email"]');
    const nombreEl = compiled.querySelector('[data-testid="perfil-nombre"]');
    const apellidosEl = compiled.querySelector('[data-testid="perfil-apellidos"]');
    const paisEl = compiled.querySelector('[data-testid="perfil-pais"]');
    const monedaEl = compiled.querySelector('[data-testid="perfil-moneda"]');
    const fechaEl = compiled.querySelector('[data-testid="perfil-fecha-alta"]');

    expect(emailEl?.textContent?.trim()).toBe('marta@correo.com');
    expect(nombreEl?.textContent?.trim()).toBe('Marta');
    expect(apellidosEl?.textContent?.trim()).toBe('García López');
    expect(paisEl?.textContent?.trim()).toBe('España');
    expect(monedaEl?.textContent?.trim()).toBe('Euro (€)');
    // Formato de fecha completo en castellano (H-12)
    expect(fechaEl?.textContent?.trim()).toMatch(/28 de septiembre de 2026/i);

    // En modo consulta no hay campos <input> para edición
    expect(compiled.querySelector('input')).toBeNull();
  });

  it('muestra un único avatar en la sección de identidad sin avatar secundario en cabecera (DESIGN.md §8, §9.4, H-04)', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const cabecera = compiled.querySelector('app-perfil header');
    // La cabecera de perfil no debe contener un avatar circular con la inicial
    expect(cabecera?.querySelector('.rounded-full') ?? null).toBeNull();

    // La sección de identidad sí tiene el único avatar
    const avatarIdentidad = compiled.querySelector(
      'section .rounded-full.bg-melocoton, [data-testid="avatar-identidad"]',
    );
    expect(avatarIdentidad).not.toBeNull();
    expect(avatarIdentidad?.textContent?.trim()).toBe('M');
  });

  it('correo y moneda están marcados visiblemente como no editables (RF-102, RF-103)', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    const badgeEmail = compiled.querySelector('[data-testid="badge-email-no-editable"]');
    const badgeMoneda = compiled.querySelector('[data-testid="badge-moneda-no-editable"]');

    expect(badgeEmail).not.toBeNull();
    expect(badgeEmail?.textContent?.trim()).toContain('No editable');

    expect(badgeMoneda).not.toBeNull();
    expect(badgeMoneda?.textContent?.trim()).toContain('No editable');
  });

  it('el botón volver navega a la pantalla principal /gastos', () => {
    component.volver();
    expect(router.navigate).toHaveBeenCalledWith(['/movimientos']);
  });

  it('gestiona error si falla la carga del perfil (H-11, RF-130)', () => {
    perfilServiceMock.obtenerPerfil.mockReturnValue(throwError(() => new Error('Error al cargar')));
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.errorCarga()).toBe('No se ha podido cargar el perfil');
    expect(notificacionServiceMock.mostrarError).toHaveBeenCalled();
  });

  it('gestiona error 400 con mensaje al cargar el perfil mostrando ese mensaje (EM-003)', () => {
    const error400 = new HttpErrorResponse({
      status: 400,
      error: { codigo: 'VALIDACION', mensaje: 'Perfil bloqueado temporalmente' },
    });
    perfilServiceMock.obtenerPerfil.mockReturnValue(throwError(() => error400));
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.errorCarga()).toBe('Perfil bloqueado temporalmente');
    expect(notificacionServiceMock.mostrarError).toHaveBeenCalledWith('Perfil bloqueado temporalmente');
  });

  it('gestiona error 500 al cargar el perfil mostrando el mensaje genérico (EM-003)', () => {
    const error500 = new HttpErrorResponse({
      status: 500,
      error: { codigo: 'ERROR_INTERNO', mensaje: 'Fallo interno' },
    });
    perfilServiceMock.obtenerPerfil.mockReturnValue(throwError(() => error500));
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.errorCarga()).toBe('No se ha podido cargar el perfil');
    expect(notificacionServiceMock.mostrarError).toHaveBeenCalledWith('No se ha podido cargar el perfil');
  });

  it('al fallar el guardado con 400 muestra el mensaje del servidor (EM-003)', () => {
    const error400 = new HttpErrorResponse({
      status: 400,
      error: { codigo: 'VALIDACION', mensaje: 'Los datos no son válidos' },
    });
    perfilServiceMock.actualizarPerfil.mockReturnValue(throwError(() => error400));
    component.iniciarEdicion();
    component.form.controls.nombre.setValue('Nuevo');
    component.guardarEdicion();

    expect(component.errorEdicion()).toBe('Los datos no son válidos');
    expect(notificacionServiceMock.mostrarError).toHaveBeenCalledWith('Los datos no son válidos');
  });

  it('al fallar el guardado con 500 muestra el mensaje genérico (EM-003)', () => {
    const error500 = new HttpErrorResponse({
      status: 500,
      error: { codigo: 'ERROR_INTERNO', mensaje: 'Fallo de BD' },
    });
    perfilServiceMock.actualizarPerfil.mockReturnValue(throwError(() => error500));
    component.iniciarEdicion();
    component.form.controls.nombre.setValue('Nuevo');
    component.guardarEdicion();

    expect(component.errorEdicion()).toBe('No se han podido guardar los cambios');
    expect(notificacionServiceMock.mostrarError).toHaveBeenCalledWith('No se han podido guardar los cambios');
  });

  it('al activar edición muestra los campos editables y no muestra Guardar si no hay cambios (RF-104, RF-105)', () => {
    component.iniciarEdicion();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const inputNombre = compiled.querySelector('[data-testid="input-nombre"]') as HTMLInputElement;
    const inputApellidos = compiled.querySelector('[data-testid="input-apellidos"]') as HTMLInputElement;
    const selectPais = compiled.querySelector('[data-testid="select-pais"]') as HTMLSelectElement;

    expect(inputNombre).not.toBeNull();
    expect(inputApellidos).not.toBeNull();
    expect(selectPais).not.toBeNull();
    expect(inputNombre.value).toBe('Marta');

    // El botón guardar no debe existir si no hay cambios pendientes (RF-105)
    expect(component.hayCambiosPendientes()).toBe(false);
    expect(compiled.querySelector('[data-testid="btn-guardar-perfil"]')).toBeNull();
  });

  it('el botón Guardar solo aparece cuando hay cambios pendientes (RF-105)', () => {
    component.iniciarEdicion();
    fixture.detectChanges();

    let btnGuardar = fixture.nativeElement.querySelector('[data-testid="btn-guardar-perfil"]');
    expect(btnGuardar).toBeNull();

    // Modificamos un campo
    component.form.controls.nombre.setValue('Marta Elena');
    fixture.detectChanges();

    expect(component.hayCambiosPendientes()).toBe(true);
    btnGuardar = fixture.nativeElement.querySelector('[data-testid="btn-guardar-perfil"]');
    expect(btnGuardar).not.toBeNull();

    // Guardar los cambios envía la petición y sale del modo edición
    component.guardarEdicion();
    expect(perfilServiceMock.actualizarPerfil).toHaveBeenCalledWith({
      nombre: 'Marta Elena',
      apellidos: 'García López',
      codPais: 'ES',
    });
    expect(component.modoEdicion()).toBe(false);
    expect(component.perfil()?.nombre).toBe('Marta Elena');
  });

  it('cancelar edición restaura el modo consulta descartando cambios', () => {
    component.iniciarEdicion();
    fixture.detectChanges();

    component.form.controls.nombre.setValue('Otro nombre');
    expect(component.hayCambiosPendientes()).toBe(true);

    component.cancelarEdicion();
    fixture.detectChanges();

    expect(component.modoEdicion()).toBe(false);
    expect(fixture.nativeElement.querySelector('input')).toBeNull();
    expect(component.perfil()?.nombre).toBe('Marta');
  });

  it('abrirCambioPassword muestra el modal de contraseña y cerrarModalPassword lo oculta (RF-110, T098)', () => {
    expect(component.mostrarModalPassword()).toBe(false);
    expect(fixture.nativeElement.querySelector('app-cambio-password-modal')).toBeNull();

    component.abrirCambioPassword();
    fixture.detectChanges();

    expect(component.mostrarModalPassword()).toBe(true);
    expect(fixture.nativeElement.querySelector('app-cambio-password-modal')).not.toBeNull();

    component.cerrarModalPassword();
    fixture.detectChanges();

    expect(component.mostrarModalPassword()).toBe(false);
    expect(fixture.nativeElement.querySelector('app-cambio-password-modal')).toBeNull();
  });

  it('abrirBajaCuenta muestra el modal de baja y cerrarModalBaja lo oculta (RF-120, T099)', () => {
    expect(component.mostrarModalBaja()).toBe(false);
    expect(fixture.nativeElement.querySelector('app-baja-cuenta-modal')).toBeNull();

    component.abrirBajaCuenta();
    fixture.detectChanges();

    expect(component.mostrarModalBaja()).toBe(true);
    expect(fixture.nativeElement.querySelector('app-baja-cuenta-modal')).not.toBeNull();

    component.cerrarModalBaja();
    fixture.detectChanges();

    expect(component.mostrarModalBaja()).toBe(false);
    expect(fixture.nativeElement.querySelector('app-baja-cuenta-modal')).toBeNull();
  });

  describe('BU-010 · Cuándo se muestran los errores en la edición del perfil', () => {
    const el = () => fixture.nativeElement as HTMLElement;
    const textoAlertas = () =>
      Array.from(el().querySelectorAll('[role="alert"]'))
        .map((a) => a.textContent?.trim())
        .join(' | ');
    const escribir = (testid: string, valor: string) => {
      const campo = el().querySelector(`[data-testid="${testid}"]`) as HTMLInputElement;
      campo.value = valor;
      campo.dispatchEvent(new Event('input'));
      campo.dispatchEvent(new Event('blur'));
      fixture.detectChanges();
    };

    beforeEach(() => {
      component.iniciarEdicion();
      fixture.detectChanges();
    });

    it('vaciar el nombre y salir del campo no muestra error hasta intentar guardar', () => {
      escribir('input-nombre', '');
      expect(textoAlertas()).not.toContain('El nombre es obligatorio');

      component.guardarEdicion();
      fixture.detectChanges();
      expect(textoAlertas()).toContain('El nombre es obligatorio');
    });

    it('unos apellidos demasiado largos muestran el error al salir del campo', () => {
      escribir('input-apellidos', 'a'.repeat(121));
      expect(textoAlertas()).toContain('Máximo 120 caracteres');
    });

    it('cancelar la edición y volver a editar no arrastra los errores del intento anterior', () => {
      escribir('input-nombre', '');
      component.guardarEdicion();
      fixture.detectChanges();
      expect(textoAlertas()).toContain('El nombre es obligatorio');

      component.cancelarEdicion();
      component.iniciarEdicion();
      fixture.detectChanges();
      expect(textoAlertas()).not.toContain('El nombre es obligatorio');
    });
  });

  it('no duplica el acceso a Mis categorías dentro de los datos personales', () => {
    expect(
      fixture.nativeElement.querySelector('[data-testid="btn-mis-categorias-perfil"]'),
    ).toBeNull();
  });

  describe('tieneCambiosSinGuardar y RN-024 (T244, RF-196)', () => {
    it('en modo consulta devuelve false', () => {
      expect(component.modoEdicion()).toBe(false);
      expect(component.tieneCambiosSinGuardar()).toBe(false);
    });

    it('al iniciar edición sin modificar campos devuelve false', () => {
      component.iniciarEdicion();
      expect(component.tieneCambiosSinGuardar()).toBe(false);
    });

    it('detecta cambios en nombre y los descarta si se devuelve al original', () => {
      component.iniciarEdicion();
      const original = component.perfil()?.nombre ?? '';

      component.form.controls.nombre.setValue('Otro');
      expect(component.tieneCambiosSinGuardar()).toBe(true);

      component.form.controls.nombre.setValue(original);
      expect(component.tieneCambiosSinGuardar()).toBe(false);
    });

    it('detecta cambios en apellidos y los descarta si se devuelve al original', () => {
      component.iniciarEdicion();
      const original = component.perfil()?.apellidos ?? '';

      component.form.controls.apellidos.setValue('Nuevos apellidos');
      expect(component.tieneCambiosSinGuardar()).toBe(true);

      component.form.controls.apellidos.setValue(original);
      expect(component.tieneCambiosSinGuardar()).toBe(false);
    });

    it('detecta cambios en país y los descarta si se devuelve al original', () => {
      component.iniciarEdicion();
      const original = component.perfil()?.codPais ?? '';

      component.form.controls.codPais.setValue('FR');
      expect(component.tieneCambiosSinGuardar()).toBe(true);

      component.form.controls.codPais.setValue(original);
      expect(component.tieneCambiosSinGuardar()).toBe(false);
    });

    it('tras guardar con éxito no hay cambios pendientes; si se vuelve a editar y se cambia un campo pide confirmación', () => {
      component.iniciarEdicion();
      component.form.controls.nombre.setValue('Marta Actualizada');
      expect(component.tieneCambiosSinGuardar()).toBe(true);

      component.guardarEdicion();

      expect(component.modoEdicion()).toBe(false);
      expect(component.tieneCambiosSinGuardar()).toBe(false);

      // Segunda edición: al empezar no hay cambios, pero si se altera un campo vuelve a haberlos
      component.iniciarEdicion();
      expect(component.tieneCambiosSinGuardar()).toBe(false);

      component.form.controls.nombre.setValue('Marta Segunda');
      expect(component.tieneCambiosSinGuardar()).toBe(true);
    });
  });

  describe('T258: Mi perfil en su ventana (DESIGN.md §9.4)', () => {
    it('dispone persona, datos y acciones en dos columnas en escritorio y una en móvil', () => {
      const el = fixture.nativeElement as HTMLElement;
      const rejilla = el.querySelector('.grid.grid-cols-1.lg\\:grid-cols-\\[230px_1fr\\]');
      expect(rejilla).toBeTruthy();
    });

    it('muestra el avatar de 64 px con inicial en 24 px y estilo melocoton', () => {
      const el = fixture.nativeElement as HTMLElement;
      const avatar = el.querySelector('[data-testid="avatar-identidad"]');
      expect(avatar).toBeTruthy();
      expect(avatar?.classList.contains('w-16')).toBe(true);
      expect(avatar?.classList.contains('h-16')).toBe(true);
      expect(avatar?.classList.contains('bg-melocoton')).toBe(true);
      expect(avatar?.textContent?.trim()).toBe('M');
    });

    it('muestra la lista de datos con fondo lienzo, borde divisor y rounded-lg', () => {
      const el = fixture.nativeElement as HTMLElement;
      const seccionDatos = el.querySelector('section[aria-label="Datos del perfil"]');
      expect(seccionDatos).toBeTruthy();
      expect(seccionDatos?.classList.contains('bg-lienzo')).toBe(true);
      expect(seccionDatos?.classList.contains('border-divisor')).toBe(true);
      expect(seccionDatos?.classList.contains('rounded-lg')).toBe(true);
    });

    it('muestra las acciones con filas de 44 px, rounded-md, chevron y eliminar en destructivo', () => {
      const el = fixture.nativeElement as HTMLElement;
      const btnEditar = el.querySelector('[data-testid="btn-editar-datos"]');
      const btnPassword = el.querySelector('[data-testid="btn-cambiar-password"]');
      const btnEliminar = el.querySelector('[data-testid="btn-eliminar-cuenta"]');

      expect(btnEditar?.classList.contains('h-11')).toBe(true);
      expect(btnPassword?.classList.contains('h-11')).toBe(true);
      expect(btnEliminar?.classList.contains('h-11')).toBe(true);
      expect(btnEliminar?.querySelector('.text-destructivo')).toBeTruthy();
    });

    it('en modo edición utiliza app-selector para el país', () => {
      component.iniciarEdicion();
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const selectorPais = el.querySelector('app-selector[data-testid="select-pais"]');
      expect(selectorPais).toBeTruthy();

      const labelPais = el.querySelector('label[for="perfil-select-pais"]');
      expect(labelPais).toBeTruthy();
      expect(labelPais?.textContent?.trim()).toBe('País');

      const triggerBtn = el.querySelector('#perfil-select-pais');
      expect(triggerBtn).toBeTruthy();
      expect(triggerBtn?.tagName.toLowerCase()).toBe('button');
    });

    it('los campos de edición incluyen name y autocomplete y el botón muestra elipsis tipográfica según DESIGN.md §8.8 y §8.12 (M-40)', () => {
      component.iniciarEdicion();
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const inputNombre = el.querySelector('input[data-testid="input-nombre"]');
      const inputApellidos = el.querySelector('input[data-testid="input-apellidos"]');

      expect(inputNombre?.getAttribute('name')).toBe('nombre');
      expect(inputNombre?.getAttribute('autocomplete')).toBe('given-name');
      expect(inputNombre?.getAttribute('enterkeyhint')).toBe('next');
      expect(inputApellidos?.getAttribute('name')).toBe('apellidos');
      expect(inputApellidos?.getAttribute('autocomplete')).toBe('family-name');
      expect(inputApellidos?.getAttribute('enterkeyhint')).toBe('done');

      component.form.controls.nombre.setValue('Nuevo Nombre');
      fixture.detectChanges();
      const btnGuardar = el.querySelector('[data-testid="btn-guardar-perfil"]');
      expect(btnGuardar?.textContent?.trim()).toBe('Guardar cambios');
    });
  });
});
