import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { UsuarioPerfil } from '@gastos/shared';

import { routes } from '../../../app.routes';
import { AuthService } from '../../../core/auth/auth.service';
import { NuevaPasswordComponent } from './nueva-password.component';

const SECRETO_VALIDO = 'B'.repeat(43);

const PERFIL_SESION_PREVIA: UsuarioPerfil = {
  email: 'previa@ejemplo.es',
  nombre: 'Previa',
  apellidos: null,
  codPais: 'ES',
  codMoneda: 'EUR',
  fechaRegistro: '2026-12-01T00:00:00.000Z',
};

describe('NuevaPasswordComponent (T405, RF-254, RF-255, RF-256, RF-262, RN-001, DESIGN.md §9.8, §11.6)', () => {
  let httpMock: HttpTestingController;
  let authService: AuthService;
  let router: Router;

  beforeEach(async () => {
    window.history.replaceState(null, '', '/recuperar');

    await TestBed.configureTestingModule({
      imports: [NuevaPasswordComponent],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    authService.limpiarSesion();
  });

  afterEach(() => {
    httpMock.verify();
    window.history.replaceState(null, '', '/');
    vi.restoreAllMocks();
  });

  it('enlace válido con sesión previa: limpia sesión, comprueba el enlace, valida RN-001 sin salir y guarda llevando a /login con aviso', async () => {
    authService.establecerUsuario(PERFIL_SESION_PREVIA);
    window.history.replaceState(null, '', `/recuperar#${SECRETO_VALIDO}`);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    const fixture = TestBed.createComponent(NuevaPasswordComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(authService.usuarioActual()).toBeNull();
    expect(window.location.hash).toBe('');
    expect(el.querySelector('[data-testid="estado-comprobando"]')?.textContent?.trim()).toBe(
      'Comprobando el enlace…',
    );

    const reqComp = httpMock.expectOne('/api/auth/recuperacion/comprobacion');
    expect(reqComp.request.method).toBe('POST');
    expect(reqComp.request.body).toEqual({ enlace: SECRETO_VALIDO });
    reqComp.flush(null, { status: 204, statusText: 'No Content' });

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(el.querySelector('h1')?.textContent?.trim()).toBe('Pon una contraseña nueva');
    });

    expect(el.textContent).toContain(
      'Al guardarla, se cerrará tu sesión en todos tus dispositivos.',
    );
    expect(el.textContent).toContain(
      'Mínimo 8 caracteres, con una letra, un número y un carácter especial',
    );
    expect(el.querySelector('app-pie-publico')).not.toBeNull();

    const input = el.querySelector<HTMLInputElement>('#rec-password')!;
    expect(input.getAttribute('enterkeyhint')).toBe('go');

    // Contraseña inválida: no sale del formulario ni llama a la API
    input.value = 'corta';
    input.dispatchEvent(new Event('input'));
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    httpMock.expectNone('/api/auth/recuperacion/password');
    expect(el.textContent).toContain('La contraseña debe incluir:');
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Pon una contraseña nueva');

    // Contraseña válida
    input.value = 'NuevaClave1!';
    input.dispatchEvent(new Event('input'));
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    const btnGuardar = el.querySelector<HTMLButtonElement>('[data-testid="btn-guardar-password"] button')!;
    expect(btnGuardar.textContent?.trim()).toBe('Guardando…');
    expect(btnGuardar.disabled).toBe(true);

    const reqGuardar = httpMock.expectOne('/api/auth/recuperacion/password');
    expect(reqGuardar.request.method).toBe('POST');
    expect(reqGuardar.request.body).toEqual({
      enlace: SECRETO_VALIDO,
      password: 'NuevaClave1!',
    });
    reqGuardar.flush(null, { status: 204, statusText: 'No Content' });

    await vi.waitFor(() => {
      expect(navigateSpy).toHaveBeenCalledWith(['/login'], {
        state: { passwordCambiada: true },
        replaceUrl: true,
      });
    });
  });

  it('si el enlace no vale (410), muestra Este enlace ya no vale de recuperación con sus dos botones y el pie', async () => {
    window.history.replaceState(null, '', `/recuperar#${SECRETO_VALIDO}`);
    const navigateByUrlSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const fixture = TestBed.createComponent(NuevaPasswordComponent);
    fixture.detectChanges();

    const reqComp = httpMock.expectOne('/api/auth/recuperacion/comprobacion');
    reqComp.flush(
      { codigo: 'ENLACE_NO_VALIDO', mensaje: 'Este enlace ya no vale', correlacionId: 'c1' },
      { status: 410, statusText: 'Gone' },
    );

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect((fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent?.trim()).toBe(
        'Este enlace ya no vale',
      );
    });

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-icono[nombre="aviso"]')).not.toBeNull();
    expect(el.textContent).toContain(
      'Los enlaces para poner una contraseña nueva caducan a la hora y solo se pueden usar una vez.',
    );
    expect(el.querySelector('app-pie-publico')).not.toBeNull();

    const btnOtro = el.querySelector<HTMLButtonElement>('[data-testid="btn-pedir-otro"] button')!;
    expect(btnOtro.textContent?.trim()).toBe('Pedir otro enlace');
    btnOtro.click();
    expect(navigateByUrlSpy).toHaveBeenCalledWith('/recuperar-contrasena');

    const btnLogin = el.querySelector<HTMLButtonElement>('[data-testid="btn-ir-login"] button')!;
    expect(btnLogin.textContent?.trim()).toBe('Ir a iniciar sesión');
    btnLogin.click();
    expect(navigateByUrlSpy).toHaveBeenCalledWith('/login');
  });

  it('no muestra el error de contraseña mientras el campo tiene el foco antes de perderlo (BU-011)', async () => {
    window.history.replaceState(null, '', `/recuperar#${SECRETO_VALIDO}`);
    const fixture = TestBed.createComponent(NuevaPasswordComponent);
    fixture.detectChanges();

    httpMock
      .expectOne('/api/auth/recuperacion/comprobacion')
      .flush(null, { status: 204, statusText: 'No Content' });

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect((fixture.nativeElement as HTMLElement).querySelector('#rec-password')).not.toBeNull();
    });

    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector<HTMLInputElement>('#rec-password')!;

    input.dispatchEvent(new Event('focus'));
    input.value = 'corta';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(el.textContent).not.toContain('La contraseña debe incluir:');

    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(el.textContent).toContain('La contraseña debe incluir:');
  });
});
