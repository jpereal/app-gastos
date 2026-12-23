import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { routes } from '../../app.routes';
import { API_BASE_URL, AuthService } from '../../core/auth/auth.service';
import { LoginComponent } from './login.component';

describe('LoginComponent V8: recuperación, avisos y reenvío (T401, DESIGN.md §8.31, §9.6, §11.6)', () => {
  let router: Router;
  let httpMock: HttpTestingController;
  let baseUrl: string;

  beforeEach(async () => {
    window.history.replaceState(null, '', '/login');

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    router = TestBed.inject(Router);
    httpMock = TestBed.inject(HttpTestingController);
    TestBed.inject(AuthService).limpiarSesion();
    baseUrl = TestBed.inject(API_BASE_URL);
  });

  afterEach(() => {
    httpMock.verify();
    window.history.replaceState(null, '', '/');
    vi.restoreAllMocks();
  });

  it('muestra el enlace «¿Has olvidado tu contraseña?» bajo la contraseña y navega con el correo en el estado', () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    comp.formulario.controls.email.setValue('  ana@ejemplo.es ');

    const btn = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '[data-testid="btn-olvido-password"]',
    )!;
    expect(btn).not.toBeNull();
    expect(btn.textContent?.trim()).toBe('¿Has olvidado tu contraseña?');

    btn.click();

    expect(navigateSpy).toHaveBeenCalledWith(['/recuperar-contrasena'], {
      state: { email: 'ana@ejemplo.es' },
    });
  });

  it('ante CORREO_SIN_VERIFICAR muestra el aviso de cuenta sin verificar sin mensaje de error y permite reenviar (RF-251, RF-249)', async () => {
    const fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const comp = fixture.componentInstance;

    comp.formulario.setValue({
      email: 'Ana@Ejemplo.es',
      password: 'Password1!',
    });

    const promesaLogin = comp.enviar();
    const reqLogin = httpMock.expectOne(`${baseUrl}/auth/login`);
    reqLogin.flush(
      {
        codigo: 'CORREO_SIN_VERIFICAR',
        mensaje: 'Falta verificar tu correo',
        idCorrelacion: 'corr-1',
      },
      { status: 401, statusText: 'Unauthorized' },
    );

    await promesaLogin;
    fixture.detectChanges();

    expect(el.querySelector('[role="alert"]')).toBeNull();
    const aviso = el.querySelector('[data-testid="aviso-sin-verificar"]')!;
    expect(aviso).not.toBeNull();
    expect(aviso.textContent).toContain('Falta verificar tu correo');
    expect(aviso.textContent).toContain('Abre el enlace que te enviamos a ana@ejemplo.es para entrar.');

    const btnReenviar = el.querySelector<HTMLButtonElement>('[data-testid="btn-accion-aviso-acceso"]')!;
    expect(btnReenviar.textContent?.trim()).toBe('Reenviar el enlace');

    const promesaReenvio = comp.reenviarEnlace();
    fixture.detectChanges();
    expect(btnReenviar.disabled).toBe(true);
    expect(btnReenviar.textContent?.trim()).toBe('Enviando…');

    const reqReenvio = httpMock.expectOne(`${baseUrl}/auth/verificacion/reenvio`);
    expect(reqReenvio.request.method).toBe('POST');
    expect(reqReenvio.request.body).toEqual({
      email: 'ana@ejemplo.es',
      password: 'Password1!',
    });
    reqReenvio.flush(null, { status: 202, statusText: 'Accepted' });

    await promesaReenvio;
    fixture.detectChanges();

    const avisoEnviado = el.querySelector('[data-testid="aviso-enlace-reenviado"]')!;
    expect(avisoEnviado).not.toBeNull();
    expect(avisoEnviado.textContent).toContain('Te hemos enviado otro enlace');
    expect(avisoEnviado.textContent).toContain('Revisa ana@ejemplo.es. Vale durante 24 horas.');
    expect(el.querySelector('[data-testid="btn-accion-aviso-acceso"]')).toBeNull();
  });

  it('ante 429 al reenviar muestra el aviso de límite superado con el botón deshabilitado (RN-035)', async () => {
    const fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const comp = fixture.componentInstance;

    comp.formulario.setValue({
      email: 'ana@ejemplo.es',
      password: 'Password1!',
    });

    const promesaLogin = comp.enviar();
    httpMock
      .expectOne(`${baseUrl}/auth/login`)
      .flush(
        { codigo: 'CORREO_SIN_VERIFICAR', mensaje: 'Sin verificar', idCorrelacion: 'corr-2' },
        { status: 401, statusText: 'Unauthorized' },
      );
    await promesaLogin;
    fixture.detectChanges();

    const promesaReenvio = comp.reenviarEnlace();
    httpMock
      .expectOne(`${baseUrl}/auth/verificacion/reenvio`)
      .flush(
        { codigo: 'DEMASIADOS_ENVIOS', mensaje: 'Límite superado', idCorrelacion: 'corr-3' },
        { status: 429, statusText: 'Too Many Requests' },
      );
    await promesaReenvio;
    fixture.detectChanges();

    const avisoLimite = el.querySelector('[data-testid="aviso-limite-reenvios"]')!;
    expect(avisoLimite).not.toBeNull();
    expect(avisoLimite.textContent).toContain('Falta verificar tu correo');
    expect(avisoLimite.textContent).toContain('Espera un minuto antes de pedir otro enlace.');

    const btnReenviar = el.querySelector<HTMLButtonElement>('[data-testid="btn-accion-aviso-acceso"]')!;
    expect(btnReenviar.disabled).toBe(true);
  });

  it('ante 429 DEMASIADOS_INTENTOS al reenviar muestra el error del formulario en lugar del aviso de reenvío', async () => {
    const fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const comp = fixture.componentInstance;

    comp.formulario.setValue({
      email: 'ana@ejemplo.es',
      password: 'Password1!',
    });

    const promesaLogin = comp.enviar();
    httpMock
      .expectOne(`${baseUrl}/auth/login`)
      .flush(
        { codigo: 'CORREO_SIN_VERIFICAR', mensaje: 'Sin verificar', idCorrelacion: 'corr-4' },
        { status: 401, statusText: 'Unauthorized' },
      );
    await promesaLogin;
    fixture.detectChanges();

    const promesaReenvio = comp.reenviarEnlace();
    httpMock
      .expectOne(`${baseUrl}/auth/verificacion/reenvio`)
      .flush(
        {
          codigo: 'DEMASIADOS_INTENTOS',
          mensaje: 'Demasiados intentos. Inténtalo de nuevo en unos minutos',
          idCorrelacion: 'corr-5',
        },
        { status: 429, statusText: 'Too Many Requests' },
      );
    await promesaReenvio;
    fixture.detectChanges();

    expect(el.querySelector('[data-testid="aviso-limite-reenvios"]')).toBeNull();
    const alerta = el.querySelector('[role="alert"]')!;
    expect(alerta).not.toBeNull();
    expect(alerta.textContent).toContain('Demasiados intentos. Inténtalo de nuevo en unos minutos');
  });

  it('muestra el aviso de contraseña cambiada encima del primer campo al llegar desde la recuperación (RF-255)', () => {
    window.history.replaceState({ passwordCambiada: true }, '', '/login');

    const fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const aviso = el.querySelector('[data-testid="aviso-password-cambiada"]')!;
    expect(aviso).not.toBeNull();
    expect(aviso.textContent).toContain('Contraseña cambiada');
    expect(aviso.textContent).toContain('Ya puedes entrar con la nueva.');

    const inputEmail = el.querySelector('#login-email')!;
    expect(
      aviso.compareDocumentPosition(inputEmail) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    // La marca se limpia del historial para que no reaparezca al recargar
    expect((window.history.state as { passwordCambiada?: unknown } | null)?.passwordCambiada).toBeUndefined();
    const fixtureRecarga = TestBed.createComponent(LoginComponent);
    fixtureRecarga.detectChanges();
    expect(
      (fixtureRecarga.nativeElement as HTMLElement).querySelector('[data-testid="aviso-password-cambiada"]'),
    ).toBeNull();
  });
});
