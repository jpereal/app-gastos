import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { routes } from '../../../app.routes';
import { AuthService } from '../../../core/auth/auth.service';
import { RevisaCorreoComponent } from './revisa-correo.component';

describe('RevisaCorreoComponent (T402, DESIGN.md §9.8, §11.6)', () => {
  let router: Router;

  beforeEach(async () => {
    window.history.replaceState(null, '', '/revisa-tu-correo');

    await TestBed.configureTestingModule({
      imports: [RevisaCorreoComponent],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    router = TestBed.inject(Router);
    TestBed.inject(AuthService).limpiarSesion();
  });

  afterEach(() => {
    window.history.replaceState(null, '', '/');
    vi.restoreAllMocks();
  });

  it('muestra el icono, los dos párrafos exactos de §11.6 con el correo en tinta y peso 600, el botón secundario y el pie', () => {
    window.history.replaceState({ email: 'ana@ejemplo.es' }, '', '/revisa-tu-correo');

    const fixture = TestBed.createComponent(RevisaCorreoComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('app-icono[nombre="correo"]')).not.toBeNull();
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Revisa tu correo');

    const correoSpan = el.querySelector('[data-testid="correo-revisa"]')!;
    expect(correoSpan.textContent?.trim()).toBe('ana@ejemplo.es');
    expect(correoSpan.className).toContain('text-tinta');
    expect(correoSpan.className).toContain('font-semibold');

    expect(el.textContent).toContain(
      'Ábrelo en las próximas 24 horas para entrar en Punto Claro.',
    );
    expect(el.textContent).toContain(
      '¿No te llega? Mira en el correo no deseado. También puedes entrar con tu correo y tu contraseña y pedir otro enlace.',
    );

    const boton = el.querySelector('[data-testid="btn-ir-login"]')!;
    expect(boton.textContent?.trim()).toBe('Ir a iniciar sesión');

    expect(el.querySelector('app-pie-publico')).not.toBeNull();

    const navigateByUrlSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    boton.querySelector('button')?.click();
    expect(navigateByUrlSpy).toHaveBeenCalledWith('/login');
  });

  it('redirige al inicio de sesión si se abre directamente sin venir del alta', () => {
    window.history.replaceState(null, '', '/revisa-tu-correo');
    const navigateByUrlSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const fixture = TestBed.createComponent(RevisaCorreoComponent);
    fixture.detectChanges();

    expect(navigateByUrlSpy).toHaveBeenCalledWith('/login', { replaceUrl: true });
  });
});
