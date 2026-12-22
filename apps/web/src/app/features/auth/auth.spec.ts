import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { type Type } from '@angular/core';
import { FormControl } from '@angular/forms';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import type { Moneda, Pais, UsuarioPerfil } from '@gastos/shared';

import { App } from '../../app.component';
import { routes } from '../../app.routes';
import { API_BASE_URL, AuthService } from '../../core/auth/auth.service';
import { CatalogosService } from '../../core/catalogos.service';
import { LoginComponent } from './login.component';
import { RegistroComponent, validarPasswordRn001 } from './registro.component';

const PAISES_CATALOGO: Pais[] = [
  { codPais: 'ES', dscPais: 'España' },
  { codPais: 'MX', dscPais: 'México' },
];

const MONEDAS_CATALOGO: Moneda[] = [
  { codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' },
  { codMoneda: 'MXN', dscMoneda: 'Peso mexicano', simbolo: '$' },
];

const PERFIL_PRUEBA: UsuarioPerfil = {
  email: 'ana@ejemplo.es',
  nombre: 'Ana',
  apellidos: 'García',
  codPais: 'ES',
  codMoneda: 'EUR',
  fechaRegistro: '2026-03-01T10:00:00.000Z',
};

describe('Vistas de acceso: Landing, Login y Registro (T059)', () => {
  let router: Router;
  let httpMock: HttpTestingController;
  let authService: AuthService;
  let catalogosService: CatalogosService;
  let baseUrl: string;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App, LoginComponent, RegistroComponent],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    router = TestBed.inject(Router);
    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
    authService.limpiarSesion();
    catalogosService = TestBed.inject(CatalogosService);
    baseUrl = TestBed.inject(API_BASE_URL);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('LandingComponent (RF-001, RF-002)', () => {
    it('permite navegar a registro y a login desde los botones principales', async () => {
      const fixture = TestBed.createComponent(App);
      await router.navigateByUrl('/');
      await fixture.whenStable();

      const botones = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button'));
      const botonRegistro = botones.find((b) => b.textContent?.includes('Crear cuenta'));
      expect(botonRegistro).toBeDefined();

      botonRegistro?.click();
      await fixture.whenStable();
      expect(router.url).toBe('/registro');
    });
  });

  describe('LoginComponent (RF-003, RF-020, RF-021, RF-022)', () => {
    it('login: pasar por un campo vacío no muestra error; un correo mal escrito sí, al salir; y al enviar salen los vacíos (BU-010)', async () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.detectChanges();
      const comp = fixture.componentInstance;
      const { email, password } = comp.formulario.controls;

      email.markAsTouched();
      password.markAsTouched();
      expect(comp.obtenerErrorEmail()).toBeNull();
      expect(comp.obtenerErrorPassword()).toBeNull();

      email.setValue('abc');
      expect(comp.obtenerErrorEmail()).toBe('El correo electrónico no tiene un formato válido');

      email.setValue('');
      expect(comp.obtenerErrorEmail()).toBeNull();

      await comp.enviar();
      expect(comp.obtenerErrorEmail()).toBe('Introduce tu correo electrónico');
      expect(comp.obtenerErrorPassword()).toBe('Introduce tu contraseña');
    });

    it('el campo contraseña lleva el mismo placeholder que «contraseña actual» del cambio de contraseña (BU-007)', () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.detectChanges();

      const campo = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
        '#login-password',
      );
      expect(campo?.placeholder).toBe('••••••••');
    });

    it('autentica con credenciales válidas, actualiza usuarioActual y navega a /gastos', async () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.detectChanges();

      const comp = fixture.componentInstance;
      comp.formulario.setValue({
        email: '  ANA@Ejemplo.es ',
        password: 'Password1!',
      });

      const promesaEnvio = comp.enviar();
      const req = httpMock.expectOne(`${baseUrl}/auth/login`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        email: 'ana@ejemplo.es',
        password: 'Password1!',
      });
      req.flush(PERFIL_PRUEBA, { status: 200, statusText: 'OK' });

      await promesaEnvio;
      await fixture.whenStable();

      expect(authService.usuarioActual()).toEqual(PERFIL_PRUEBA);
      expect(router.url).toBe('/movimientos');
    });

    it('muestra error genérico visible ante credenciales inválidas (RF-021)', async () => {
      const fixture = TestBed.createComponent(LoginComponent);
      fixture.detectChanges();

      const comp = fixture.componentInstance;
      comp.formulario.setValue({
        email: 'ana@ejemplo.es',
        password: 'Incorrecta1!',
      });

      const promesaEnvio = comp.enviar();
      const req = httpMock.expectOne(`${baseUrl}/auth/login`);
      req.flush(
        {
          codigo: 'CREDENCIALES_INVALIDAS',
          mensaje: 'El correo o la contraseña no son correctos',
          idCorrelacion: 'corr-login-1',
        },
        { status: 401, statusText: 'Unauthorized' },
      );

      await promesaEnvio;
      fixture.detectChanges();

      const alerta = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
      expect(alerta?.textContent).toContain('El correo o la contraseña no son correctos');
    });
  });

  describe('RegistroComponent (RF-010 a RF-017, RN-001)', () => {
    beforeEach(async () => {
      const promesaCat = catalogosService.cargarCatalogos();
      httpMock.expectOne(`${baseUrl}/paises`).flush(PAISES_CATALOGO);
      httpMock.expectOne(`${baseUrl}/monedas`).flush(MONEDAS_CATALOGO);
      httpMock.expectOne(`${baseUrl}/categorias`).flush([]);
      await promesaCat;
    });

    it('registro: no se avisa mientras se escribe en el correo, el error sale al salir y se mantiene mientras se corrige (BU-011)', () => {
      const fixture = TestBed.createComponent(RegistroComponent);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      const campo = el.querySelector('#reg-email') as HTMLInputElement;
      const alertas = () =>
        Array.from(el.querySelectorAll('[role="alert"]'))
          .map((a) => a.textContent?.trim())
          .join(' | ');
      const entrar = () => {
        campo.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        fixture.detectChanges();
      };
      const salir = () => {
        campo.dispatchEvent(new Event('blur'));
        campo.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
        fixture.detectChanges();
      };
      const escribir = (texto: string) => {
        campo.value = texto;
        campo.dispatchEvent(new Event('input', { bubbles: true }));
        fixture.detectChanges();
      };

      // Se pasa por el correo vacío (queda «tocado») y se vuelve a él
      entrar();
      salir();
      expect(alertas()).toBe('');

      entrar();
      escribir('s');
      expect(alertas()).not.toContain('formato válido'); // el caso reportado: no salta al escribir

      salir();
      expect(alertas()).toContain('El correo electrónico no tiene un formato válido');

      // Ya visible al entrar: se mantiene mientras se corrige y desaparece al ser correcto
      entrar();
      escribir('sa');
      expect(alertas()).toContain('formato válido');
      escribir('ana@ejemplo.es');
      expect(alertas()).not.toContain('formato válido');

      // Si vuelve a quedar mal en la misma visita, no reaparece hasta salir
      escribir('ana@');
      expect(alertas()).not.toContain('formato válido');
      salir();
      expect(alertas()).toContain('formato válido');
    });

    it('registro: pasar por campos vacíos no muestra error; el contenido inválido sí, al salir; y al enviar salen los vacíos (BU-010)', async () => {
      const fixture = TestBed.createComponent(RegistroComponent);
      fixture.detectChanges();
      const comp = fixture.componentInstance;
      const { email, password, nombre, apellidos } = comp.formulario.controls;

      for (const control of [email, password, nombre, apellidos]) control.markAsTouched();
      expect(comp.obtenerErrorEmail()).toBeNull();
      expect(comp.obtenerErrorPassword()).toBeNull();
      expect(comp.obtenerErrorNombre()).toBeNull();
      expect(comp.obtenerErrorApellidos()).toBeNull();

      nombre.setValue('   ');
      expect(comp.obtenerErrorNombre()).toBeNull();

      nombre.setValue('a'.repeat(81));
      expect(comp.obtenerErrorNombre()).toBe('El nombre no puede superar los 80 caracteres');
      apellidos.setValue('a'.repeat(121));
      expect(comp.obtenerErrorApellidos()).toBe('Los apellidos no pueden superar los 120 caracteres');
      password.setValue('abc');
      expect(comp.obtenerErrorPassword()).toContain('La contraseña debe incluir');

      nombre.setValue('');
      apellidos.setValue('');
      password.setValue('');
      expect(comp.obtenerErrorNombre()).toBeNull();

      await comp.enviar();
      expect(comp.obtenerErrorEmail()).toBe('Introduce tu correo electrónico');
      expect(comp.obtenerErrorPassword()).toBe('Introduce una contraseña');
      expect(comp.obtenerErrorNombre()).toBe('Introduce tu nombre');
    });

    it('el campo contraseña lleva el mismo placeholder que «contraseña nueva» del cambio de contraseña (BU-007)', () => {
      const fixture = TestBed.createComponent(RegistroComponent);
      fixture.detectChanges();

      const campo = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
        '#reg-password',
      );
      expect(campo?.placeholder).toBe('••••••••••••');
    });

    it('indica qué requisitos de RN-001 incumple una contraseña débil (RF-014)', () => {
      const fixture = TestBed.createComponent(RegistroComponent);
      fixture.detectChanges();

      const comp = fixture.componentInstance;
      const control = comp.formulario.controls.password;
      control.setValue('abc');
      control.markAsTouched();

      const errores = validarPasswordRn001(control);
      expect(errores).toEqual({
        rn001: ['mínimo 8 caracteres', 'un número', 'un carácter especial'],
      });
      expect(comp.obtenerErrorPassword()).toBe(
        'La contraseña debe incluir: mínimo 8 caracteres, un número, un carácter especial',
      );
    });

    it('completa el alta sin hidratar sesión y navega a /revisa-tu-correo con el correo en el estado (RF-010, RF-016, T402)', async () => {
      const fixture = TestBed.createComponent(RegistroComponent);
      fixture.detectChanges();

      const comp = fixture.componentInstance;
      comp.formulario.setValue({
        email: 'Nuevo@Ejemplo.es ',
        password: 'Password1!',
        nombre: 'Carlos',
        apellidos: '',
        codPais: 'ES',
        codMoneda: 'EUR',
      });

      const navigateSpy = vi.spyOn(router, 'navigate');
      const promesaEnvio = comp.enviar();
      const req = httpMock.expectOne(`${baseUrl}/auth/register`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        email: 'nuevo@ejemplo.es',
        password: 'Password1!',
        nombre: 'Carlos',
        apellidos: null,
        codPais: 'ES',
        codMoneda: 'EUR',
      });

      req.flush({ email: 'nuevo@ejemplo.es' }, { status: 201, statusText: 'Created' });
      await promesaEnvio;
      await fixture.whenStable();

      expect(authService.usuarioActual()).toBeNull();
      expect(navigateSpy).toHaveBeenCalledWith(['/revisa-tu-correo'], {
        state: { email: 'nuevo@ejemplo.es' },
      });
      expect(router.url).toBe('/revisa-tu-correo');
      expect(router.url).not.toContain('nuevo@ejemplo.es');
    });

    it('muestra error visible cuando el correo ya está registrado (409, RF-012)', async () => {
      const fixture = TestBed.createComponent(RegistroComponent);
      fixture.detectChanges();

      const comp = fixture.componentInstance;
      comp.formulario.setValue({
        email: 'ana@ejemplo.es',
        password: 'Password1!',
        nombre: 'Ana',
        apellidos: 'García',
        codPais: 'ES',
        codMoneda: 'EUR',
      });

      const promesaEnvio = comp.enviar();
      const req = httpMock.expectOne(`${baseUrl}/auth/register`);
      req.flush(
        {
          codigo: 'EMAIL_YA_REGISTRADO',
          mensaje: 'Ya existe una cuenta con ese correo electrónico',
          idCorrelacion: 'corr-reg-1',
        },
        { status: 409, statusText: 'Conflict' },
      );

      await promesaEnvio;
      fixture.detectChanges();

      const alerta = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
      expect(alerta?.textContent).toContain('Ya existe una cuenta con ese correo electrónico');
    });

    it('no ofrece campo de sexo en el formulario de alta (RF-011 retirado)', () => {
      const fixture = TestBed.createComponent(RegistroComponent);
      fixture.detectChanges();

      const selectSexo = (fixture.nativeElement as HTMLElement).querySelector<HTMLSelectElement>(
        '#reg-sexo',
      );
      expect(selectSexo).toBeNull();
    });

    it('acepta una contraseña con letra Unicode como ñ sin incumplimiento de letra (EM-036)', () => {
      const control = new FormControl('ñ1234567!');
      const resultado = validarPasswordRn001(control);
      expect(resultado).toBeNull();
    });

    it('el icono de mostrar contraseña en el alta tiene el trazado SVG completo sin coordenadas rotas (M-47)', () => {
      const fixture = TestBed.createComponent(RegistroComponent);
      fixture.detectChanges();

      const pathOjo = (fixture.nativeElement as HTMLElement).querySelector('button[aria-label="Mostrar u ocultar contraseña"] svg path');
      expect(pathOjo?.getAttribute('d')).toBe('M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z');
    });

    it('incluye título principal h1 en la vista tanto móvil como de escritorio (M-48)', () => {
      const fixtureReg = TestBed.createComponent(RegistroComponent);
      fixtureReg.detectChanges();
      const h1Reg = (fixtureReg.nativeElement as HTMLElement).querySelector('h1');
      expect(h1Reg?.textContent?.trim()).toBe('Crea tu cuenta');

      const fixtureLogin = TestBed.createComponent(LoginComponent);
      fixtureLogin.detectChanges();
      const h1Login = (fixtureLogin.nativeElement as HTMLElement).querySelector('h1');
      expect(h1Login?.textContent?.trim()).toBe('Hola de nuevo');
    });

    it('el selector de moneda tiene asociado aria-describedby hacia el texto de ayuda cuando no hay error (M-49)', () => {
      const fixtureReg = TestBed.createComponent(RegistroComponent);
      fixtureReg.detectChanges();
      const triggerMoneda = (fixtureReg.nativeElement as HTMLElement).querySelector('#reg-moneda');
      expect(triggerMoneda?.getAttribute('aria-describedby')).toBe('reg-moneda-ayuda');
    });

    it('muestra el pie público al final de la página, fuera de <main> y de la caja de escritorio, tanto en login como en registro (T346, RF-237, DESIGN.md §9.6)', () => {
      const componentes: readonly Type<unknown>[] = [LoginComponent, RegistroComponent];
      for (const comp of componentes) {
        const fixture = TestBed.createComponent(comp);
        fixture.detectChanges();
        const el = fixture.nativeElement as HTMLElement;

        const raiz = el.querySelector('[data-testid="pantalla-acceso"]') as HTMLElement;
        expect(raiz.className).toContain('min-h-dvh');
        expect(raiz.className).toContain('flex-col');

        const main = el.querySelector('main') as HTMLElement;
        expect(main.className).toContain('flex-1');

        const pie = el.querySelector('app-pie-publico footer') as HTMLElement | null;
        expect(pie).not.toBeNull();
        expect(main.contains(pie)).toBe(false);
        expect(el.querySelector('.lg\\:bg-tarjeta')?.contains(pie ?? null)).toBe(false);
      }
    });

    it('asigna enterkeyhint en los campos de LoginComponent y RegistroComponent en móvil (T370, RF-243)', () => {
      const loginFix = TestBed.createComponent(LoginComponent);
      loginFix.detectChanges();
      const loginEl = loginFix.nativeElement as HTMLElement;
      expect(loginEl.querySelector('#login-email')?.getAttribute('enterkeyhint')).toBe('next');
      expect(loginEl.querySelector('#login-password')?.getAttribute('enterkeyhint')).toBe('go');

      const regFix = TestBed.createComponent(RegistroComponent);
      regFix.detectChanges();
      const regEl = regFix.nativeElement as HTMLElement;
      expect(regEl.querySelector('#reg-email')?.getAttribute('enterkeyhint')).toBe('next');
      expect(regEl.querySelector('#reg-password')?.getAttribute('enterkeyhint')).toBe('next');
      expect(regEl.querySelector('#reg-nombre')?.getAttribute('enterkeyhint')).toBe('next');
      expect(regEl.querySelector('#reg-apellidos')?.getAttribute('enterkeyhint')).toBe('done');
    });

    it('centra el mensaje de error en login y en los dos sitios de registro manteniendo role="alert" y aria-live="polite" (T375, DESIGN.md §9.6)', () => {
      const loginFix = TestBed.createComponent(LoginComponent);
      loginFix.componentInstance.errorServidor.set('El correo o la contraseña no son correctos.');
      loginFix.detectChanges();
      const loginEl = loginFix.nativeElement as HTMLElement;
      const loginAlerta = loginEl.querySelector('[role="alert"]');
      expect(loginAlerta?.getAttribute('aria-live')).toBe('polite');
      const loginContenedor = loginAlerta?.closest('app-mensaje')?.parentElement;
      expect(loginContenedor?.className).toContain('justify-center');
      expect(loginContenedor?.className).toContain('text-center');

      const regFix = TestBed.createComponent(RegistroComponent);
      regFix.componentInstance.errorServidor.set('Ya existe una cuenta con ese correo.');
      vi.spyOn(regFix.componentInstance.catalogosService, 'errorCarga').mockReturnValue(
        'No se pudieron cargar los catálogos.',
      );
      regFix.detectChanges();
      const regEl = regFix.nativeElement as HTMLElement;
      const alertas = Array.from(regEl.querySelectorAll('[role="alert"]'));
      expect(alertas).toHaveLength(2);
      for (const alerta of alertas) {
        expect(alerta.getAttribute('aria-live')).toBe('polite');
        const contenedor = alerta.closest('app-mensaje')?.parentElement;
        expect(contenedor?.className).toContain('text-center');
        expect(
          contenedor?.className.includes('justify-center') ||
            contenedor?.className.includes('items-center'),
        ).toBe(true);
      }
    });
  });
});
