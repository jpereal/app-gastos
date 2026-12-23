import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { routes } from '../../../app.routes';
import { AuthService } from '../../../core/auth/auth.service';
import { RecuperacionComponent } from './recuperacion.component';

describe('RecuperacionComponent (T404, RF-252, RF-237, DESIGN.md §9.8, §11.6)', () => {
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    window.history.replaceState(null, '', '/recuperar-contrasena');

    await TestBed.configureTestingModule({
      imports: [RecuperacionComponent],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    TestBed.inject(AuthService).limpiarSesion();
  });

  afterEach(() => {
    httpMock.verify();
    window.history.replaceState(null, '', '/');
    vi.restoreAllMocks();
  });

  it('precarga el correo del estado de navegación, valida el formato y muestra el enlace a /login y el pie', () => {
    window.history.replaceState({ email: 'ana@ejemplo.es' }, '', '/recuperar-contrasena');

    const fixture = TestBed.createComponent(RecuperacionComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Recupera tu contraseña');
    expect(el.textContent).toContain(
      'Escribe tu correo y te enviaremos un enlace para poner una nueva.',
    );

    const input = el.querySelector<HTMLInputElement>('#rec-email')!;
    expect(input.value).toBe('ana@ejemplo.es');
    expect(input.getAttribute('enterkeyhint')).toBe('go');
    expect(input.getAttribute('spellcheck')).toBe('false');

    expect(el.querySelector('a[href="/login"]')?.textContent?.trim()).toBe('Iniciar sesión');
    expect(el.querySelector('app-pie-publico')).not.toBeNull();

    // Validación de formato
    input.value = 'no-es-correo';
    input.dispatchEvent(new Event('input'));
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    httpMock.expectNone('/api/auth/recuperacion');
    expect(el.textContent).toContain('El correo electrónico no tiene un formato válido');
  });

  it('tras enviar muestra Petición enviada sin repetir el correo y permite volver a pedir o ir a iniciar sesión', async () => {
    const navigateByUrlSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const fixture = TestBed.createComponent(RecuperacionComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const input = el.querySelector<HTMLInputElement>('#rec-email')!;
    input.value = 'persona@ejemplo.es';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    const btnEnviar = el.querySelector<HTMLButtonElement>('[data-testid="btn-enviar-recuperacion"] button')!;
    expect(btnEnviar.textContent?.trim()).toBe('Enviando…');
    expect(btnEnviar.disabled).toBe(true);

    const req = httpMock.expectOne('/api/auth/recuperacion');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'persona@ejemplo.es' });
    req.flush(null, { status: 202, statusText: 'Accepted' });

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(el.querySelector('h1')?.textContent?.trim()).toBe('Revisa tu correo');
    });

    expect(el.querySelector('app-icono[nombre="correo"]')).not.toBeNull();
    expect(el.textContent).toContain(
      'Si ese correo tiene una cuenta en Punto Claro, te llegará un enlace en unos minutos. Vale durante 1 hora.',
    );
    expect(el.textContent).toContain(
      '¿No te llega? Mira en el correo no deseado o vuelve a pedirlo.',
    );
    expect(el.textContent).not.toContain('persona@ejemplo.es');
    expect(el.querySelector('app-pie-publico')).not.toBeNull();

    // Volver a pedir
    el.querySelector<HTMLButtonElement>('[data-testid="btn-pedir-otro"] button')!.click();
    fixture.detectChanges();
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Recupera tu contraseña');

    // Ir a iniciar sesión desde Petición enviada
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    const req2 = httpMock.expectOne('/api/auth/recuperacion');
    req2.flush(null, { status: 202, statusText: 'Accepted' });

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(el.querySelector('h1')?.textContent?.trim()).toBe('Revisa tu correo');
    });

    el.querySelector<HTMLButtonElement>('[data-testid="btn-ir-login"] button')!.click();
    expect(navigateByUrlSpy).toHaveBeenCalledWith('/login');
  });

  it('no muestra el error de correo mientras el campo tiene el foco antes de perderlo (BU-011)', () => {
    const fixture = TestBed.createComponent(RecuperacionComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector<HTMLInputElement>('#rec-email')!;

    input.dispatchEvent(new Event('focus'));
    input.value = 'no-valido';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(el.textContent).not.toContain('El correo electrónico no tiene un formato válido');

    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(el.textContent).toContain('El correo electrónico no tiene un formato válido');
  });
});
