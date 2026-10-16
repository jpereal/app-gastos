import { describe, expect, it, vi, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { signal } from '@angular/core';

import type { Pais, Moneda, UsuarioPerfil } from '@gastos/shared';
import { PerfilComponent } from './perfil.component';
import { PerfilService } from './perfil.service';
import { AuthService } from '../../core/auth/auth.service';
import { CatalogosService } from '../../core/catalogos.service';

describe('PerfilComponent (T096)', () => {
  let component: PerfilComponent;
  let fixture: ComponentFixture<PerfilComponent>;
  let router: Router;
  let perfilServiceMock: {
    obtenerPerfil: ReturnType<typeof vi.fn>;
    actualizarPerfil: ReturnType<typeof vi.fn>;
  };
  let authServiceMock: {
    usuarioActual: ReturnType<typeof signal<UsuarioPerfil | null>>;
    cerrarSesion: ReturnType<typeof vi.fn>;
  };
  let catalogosServiceMock: {
    cargarCatalogos: ReturnType<typeof vi.fn>;
    paises: ReturnType<typeof signal<readonly Pais[]>>;
    monedas: ReturnType<typeof signal<readonly Moneda[]>>;
  };

  const perfilMock: UsuarioPerfil = {
    email: 'marta@correo.com',
    nombre: 'Marta',
    apellidos: 'García López',
    codSexo: 1,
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
      cerrarSesion: vi.fn().mockReturnValue(of(undefined)),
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

    await TestBed.configureTestingModule({
      imports: [PerfilComponent],
      providers: [
        provideRouter([]),
        { provide: PerfilService, useValue: perfilServiceMock },
        { provide: AuthService, useValue: authServiceMock },
        { provide: CatalogosService, useValue: catalogosServiceMock },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(PerfilComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('presenta los datos en modo consulta según RF-100 y RF-101', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    const emailEl = compiled.querySelector('[data-testid="perfil-email"]');
    const nombreEl = compiled.querySelector('[data-testid="perfil-nombre"]');
    const apellidosEl = compiled.querySelector('[data-testid="perfil-apellidos"]');
    const sexoEl = compiled.querySelector('[data-testid="perfil-sexo"]');
    const paisEl = compiled.querySelector('[data-testid="perfil-pais"]');
    const monedaEl = compiled.querySelector('[data-testid="perfil-moneda"]');
    const fechaEl = compiled.querySelector('[data-testid="perfil-fecha-alta"]');

    expect(emailEl?.textContent?.trim()).toBe('marta@correo.com');
    expect(nombreEl?.textContent?.trim()).toBe('Marta');
    expect(apellidosEl?.textContent?.trim()).toBe('García López');
    expect(sexoEl?.textContent?.trim()).toBe('Mujer');
    expect(paisEl?.textContent?.trim()).toBe('España');
    expect(monedaEl?.textContent?.trim()).toBe('Euro (€)');
    expect(fechaEl?.textContent?.trim()).toContain('2026');

    // En modo consulta no hay campos <input> para edición
    expect(compiled.querySelector('input')).toBeNull();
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
    expect(router.navigate).toHaveBeenCalledWith(['/gastos']);
  });

  it('cerrar sesión llama al servicio y navega a la landing', () => {
    component.cerrarSesion();
    expect(authServiceMock.cerrarSesion).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('al activar edición muestra los campos editables y no muestra Guardar si no hay cambios (RF-104, RF-105)', () => {
    component.iniciarEdicion();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const inputNombre = compiled.querySelector('[data-testid="input-nombre"]') as HTMLInputElement;
    const inputApellidos = compiled.querySelector('[data-testid="input-apellidos"]') as HTMLInputElement;
    const selectSexo = compiled.querySelector('[data-testid="select-sexo"]') as HTMLSelectElement;
    const selectPais = compiled.querySelector('[data-testid="select-pais"]') as HTMLSelectElement;

    expect(inputNombre).not.toBeNull();
    expect(inputApellidos).not.toBeNull();
    expect(selectSexo).not.toBeNull();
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
      codSexo: 1,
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
});

