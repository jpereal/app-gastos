import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { UsuarioPerfil } from '@gastos/shared';

import { routes } from '../../../app.routes';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { VerificacionComponent } from './verificacion.component';

const SECRETO_VALIDO = 'A'.repeat(43);

const PERFIL_OTRA_CUENTA: UsuarioPerfil = {
  email: 'otra@ejemplo.es',
  nombre: 'Otra',
  apellidos: null,
  codPais: 'ES',
  codMoneda: 'EUR',
  fechaRegistro: '2026-12-01T00:00:00.000Z',
};

const PERFIL_VERIFICADA: UsuarioPerfil = {
  email: 'nueva@ejemplo.es',
  nombre: 'Nueva',
  apellidos: null,
  codPais: 'ES',
  codMoneda: 'EUR',
  fechaRegistro: '2026-12-22T00:00:00.000Z',
};

describe('VerificacionComponent (T403, RF-248, RF-256, RF-262, DESIGN.md §9.8, §11.6)', () => {
  let httpMock: HttpTestingController;
  let authService: AuthService;
  let notificacionService: NotificacionService;
  let router: Router;

  beforeEach(async () => {
    window.history.replaceState(null, '', '/verificar');

    await TestBed.configureTestingModule({
      imports: [VerificacionComponent],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
    notificacionService = TestBed.inject(NotificacionService);
    router = TestBed.inject(Router);
    authService.limpiarSesion();
  });

  afterEach(() => {
    httpMock.verify();
    window.history.replaceState(null, '', '/');
    vi.restoreAllMocks();
  });

  it('muestra Comprobando el enlace…, verifica el secreto, entra en /movimientos con la notificación y limpia el fragmento', async () => {
    window.history.replaceState(null, '', `/verificar#${SECRETO_VALIDO}`);
    const navigateByUrlSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const fixture = TestBed.createComponent(VerificacionComponent);
    fixture.detectChanges();

    expect(
      (fixture.nativeElement as HTMLElement)
        .querySelector('[data-testid="estado-comprobando"]')
        ?.textContent?.trim(),
    ).toBe('Comprobando el enlace…');

    expect(window.location.hash).toBe('');
    expect(window.location.href).not.toContain(SECRETO_VALIDO);

    const req = httpMock.expectOne('/api/auth/verificacion');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ enlace: SECRETO_VALIDO });
    req.flush(PERFIL_VERIFICADA);

    await vi.waitFor(() => {
      expect(navigateByUrlSpy).toHaveBeenCalledWith('/movimientos', { replaceUrl: true });
    });

    expect(authService.usuarioActual()).toEqual(PERFIL_VERIFICADA);
    expect(notificacionService.notificacionActual()).toEqual({
      tipo: 'exito',
      texto: 'Correo verificado. Ya estás dentro.',
    });
  });

  it('con una sesión previa abierta, acaba en la cuenta verificada (RF-262)', async () => {
    authService.establecerUsuario(PERFIL_OTRA_CUENTA);
    window.history.replaceState(null, '', `/verificar#${SECRETO_VALIDO}`);
    const navigateByUrlSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const fixture = TestBed.createComponent(VerificacionComponent);
    fixture.detectChanges();

    // Limpia la sesión previa antes de recibir la nueva
    expect(authService.usuarioActual()).toBeNull();

    const req = httpMock.expectOne('/api/auth/verificacion');
    req.flush(PERFIL_VERIFICADA);

    await vi.waitFor(() => {
      expect(navigateByUrlSpy).toHaveBeenCalledWith('/movimientos', { replaceUrl: true });
    });

    expect(authService.usuarioActual()).toEqual(PERFIL_VERIFICADA);
  });

  it('si el enlace no vale (410), muestra la pantalla Este enlace ya no vale de verificación con su botón y pie', async () => {
    window.history.replaceState(null, '', `/verificar#${SECRETO_VALIDO}`);
    const navigateByUrlSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const fixture = TestBed.createComponent(VerificacionComponent);
    fixture.detectChanges();

    const req = httpMock.expectOne('/api/auth/verificacion');
    req.flush(
      { codigo: 'ENLACE_NO_VALIDO', mensaje: 'Este enlace ya no vale', correlacionId: 'c1' },
      { status: 410, statusText: 'Gone' },
    );

    await vi.waitFor(() => {
      fixture.detectChanges();
      const h1 = (fixture.nativeElement as HTMLElement).querySelector('h1');
      expect(h1?.textContent?.trim()).toBe('Este enlace ya no vale');
    });

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-icono[nombre="aviso"]')).not.toBeNull();
    expect(el.textContent).toContain(
      'Los enlaces de verificación caducan a las 24 horas y solo se pueden usar una vez.',
    );
    expect(el.textContent).toContain(
      'Entra con tu correo y tu contraseña: si tu cuenta sigue sin verificar, podrás pedir otro.',
    );
    expect(el.querySelector('app-pie-publico')).not.toBeNull();

    const boton = el.querySelector('[data-testid="btn-ir-login"]')!;
    expect(boton.textContent?.trim()).toBe('Ir a iniciar sesión');
    boton.querySelector('button')?.click();
    expect(navigateByUrlSpy).toHaveBeenCalledWith('/login');
  });

  it('si falta el fragmento, muestra Este enlace ya no vale sin llamar a la API', () => {
    window.history.replaceState(null, '', '/verificar');

    const fixture = TestBed.createComponent(VerificacionComponent);
    fixture.detectChanges();

    httpMock.expectNone('/api/auth/verificacion');
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('Este enlace ya no vale');
  });
});
