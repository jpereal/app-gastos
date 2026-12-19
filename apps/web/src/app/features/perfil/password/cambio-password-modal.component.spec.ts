import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { NotificacionService } from '../../../core/ui/notificacion.service';
import { PerfilService } from '../perfil.service';
import { CambioPasswordModalComponent } from './cambio-password-modal.component';

describe('CambioPasswordModalComponent (T098)', () => {
  let component: CambioPasswordModalComponent;
  let fixture: ComponentFixture<CambioPasswordModalComponent>;
  let router: Router;
  let perfilServiceMock: {
    cambiarPassword: ReturnType<typeof vi.fn>;
  };
  let notificacionServiceMock: {
    mostrarExito: ReturnType<typeof vi.fn>;
    mostrarError: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    perfilServiceMock = {
      cambiarPassword: vi.fn().mockReturnValue(of(undefined)),
    };
    notificacionServiceMock = {
      mostrarExito: vi.fn(),
      mostrarError: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [CambioPasswordModalComponent],
      providers: [
        provideRouter([]),
        { provide: PerfilService, useValue: perfilServiceMock },
        { provide: NotificacionService, useValue: notificacionServiceMock },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(CambioPasswordModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('tiene dos campos en el formulario (RF-110)', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const inputActual = compiled.querySelector('[data-testid="input-password-actual"]');
    const inputNueva = compiled.querySelector('[data-testid="input-password-nueva"]');

    expect(inputActual).not.toBeNull();
    expect(inputNueva).not.toBeNull();
    expect(component.form.contains('passwordActual')).toBe(true);
    expect(component.form.contains('passwordNueva')).toBe(true);
  });

  it('coloca el botón secundario Cancelar primero y la acción Guardar después con tokens de modal (DESIGN.md §8)', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const btnCancelar = compiled.querySelector('[data-testid="btn-cancelar-cambio-password"]');
    const btnGuardar = compiled.querySelector('[data-testid="btn-confirmar-cambio-password"]');

    expect(btnCancelar).not.toBeNull();
    expect(btnGuardar).not.toBeNull();
    expect(btnCancelar?.textContent?.trim()).toContain('Cancelar');
    expect(btnGuardar?.textContent?.trim()).toContain('Guardar');

    const botones = compiled.querySelectorAll('app-boton');
    const orden = Array.from(botones);
    expect(orden.indexOf(btnCancelar as HTMLElement)).toBeLessThan(
      orden.indexOf(btnGuardar as HTMLElement),
    );

    // Tokens de diálogo modal: shadow-ventana y headline-sm
    const contenedor = compiled.querySelector('.shadow-ventana');
    expect(contenedor).not.toBeNull();
    const titulo = compiled.querySelector('#modal-password-titulo');
    expect(titulo?.className).toContain('headline-sm');
  });

  it('valida en cliente la complejidad de la nueva contraseña según RN-001 (RF-112)', () => {
    component.form.controls.passwordActual.setValue('ClaveActual1!');
    component.form.controls.passwordNueva.setValue('corta');

    expect(component.form.controls.passwordNueva.invalid).toBe(true);
    expect(component.form.invalid).toBe(true);

    // Contraseña válida según RN-001 (mínimo 8 caracteres, letra, número, carácter especial)
    component.form.controls.passwordNueva.setValue('NuevaClave123!');
    expect(component.form.controls.passwordNueva.valid).toBe(true);
    expect(component.form.valid).toBe(true);
  });

  it('acepta una nueva contraseña con letra Unicode como ñ sin incumplimiento de letra (EM-036)', () => {
    component.form.controls.passwordActual.setValue('ClaveActual1!');
    component.form.controls.passwordNueva.setValue('ñ1234567!');
    expect(component.form.controls.passwordNueva.valid).toBe(true);
  });

  it('valida en cliente que la nueva contraseña no coincida con la actual (RF-113)', () => {
    component.form.controls.passwordActual.setValue('ClaveSegura123!');
    component.form.controls.passwordNueva.setValue('ClaveSegura123!');

    expect(component.form.errors?.['passwordIdentica']).toBe(true);
    expect(component.form.invalid).toBe(true);
  });

  it('al pulsar cancelar emite el evento cerrar', () => {
    const spyCerrar = vi.fn();
    component.cerrar.subscribe(spyCerrar);

    component.cancelar();
    expect(spyCerrar).toHaveBeenCalled();
  });

  it('tras el cambio exitoso de contraseña, muestra notificación y redirige a /login (RF-114, criterio ✓)', () => {
    const spyCerrar = vi.fn();
    component.cerrar.subscribe(spyCerrar);

    component.form.controls.passwordActual.setValue('ClaveVieja123!');
    component.form.controls.passwordNueva.setValue('ClaveNueva123!');

    component.guardar();

    expect(perfilServiceMock.cambiarPassword).toHaveBeenCalledWith({
      passwordActual: 'ClaveVieja123!',
      passwordNueva: 'ClaveNueva123!',
    });
    expect(notificacionServiceMock.mostrarExito).toHaveBeenCalled();
    expect(spyCerrar).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('muestra mensaje de error si el backend indica PASSWORD_INCORRECTA (401)', () => {
    perfilServiceMock.cambiarPassword.mockReturnValue(
      throwError(() => ({
        error: {
          codigo: 'PASSWORD_INCORRECTA',
          mensaje: 'Contraseña incorrecta',
        },
      })),
    );

    component.form.controls.passwordActual.setValue('ClaveIncorrecta1!');
    component.form.controls.passwordNueva.setValue('ClaveNueva123!');

    component.guardar();
    fixture.detectChanges();

    expect(component.errorMensaje()).toBe('La contraseña actual no es correcta');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('muestra mensaje de error ante DEMASIADOS_INTENTOS (429) y no navega (RN-002, EM-029)', () => {
    perfilServiceMock.cambiarPassword.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 429,
        error: {
          codigo: 'DEMASIADOS_INTENTOS',
          mensaje: 'Demasiados intentos. Inténtalo de nuevo en unos minutos',
        },
      })),
    );

    component.form.controls.passwordActual.setValue('ClaveIncorrecta1!');
    component.form.controls.passwordNueva.setValue('ClaveNueva123!');

    component.guardar();
    fixture.detectChanges();

    expect(component.errorMensaje()).toBe(
      'Demasiados intentos. Inténtalo de nuevo en unos minutos',
    );
    expect(router.navigate).not.toHaveBeenCalled();
  });

  describe('BU-010 · Cuándo se muestran los errores', () => {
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

    it('pasar por los campos vacíos no muestra error', () => {
      escribir('input-password-actual', '');
      escribir('input-password-nueva', '');
      expect(textoAlertas()).toBe('');
    });

    it('una contraseña nueva que incumple los requisitos los muestra al salir del campo', () => {
      escribir('input-password-nueva', 'abc');
      expect(textoAlertas()).toContain('Falta:');
    });

    it('«distinta de la actual» solo se muestra si la nueva tiene algo escrito, o al intentar guardar', () => {
      escribir('input-password-actual', 'Abcdef1!x');
      escribir('input-password-nueva', '');
      expect(textoAlertas()).not.toContain('distinta de la actual');

      escribir('input-password-nueva', 'Abcdef1!x');
      expect(textoAlertas()).toContain('La nueva contraseña debe ser distinta de la actual');
    });

    it('al intentar guardar con los campos vacíos se muestran los errores', () => {
      component.guardar();
      fixture.detectChanges();
      expect(textoAlertas()).toContain('Introduce la contraseña actual');
    });
  });

  describe('BU-011 · Aviso «distinta de la actual» y foco', () => {
    it('no aparece mientras se escribe la nueva contraseña, sino al salir del campo', () => {
      const el = fixture.nativeElement as HTMLElement;
      const campo = (testid: string) =>
        el.querySelector(`[data-testid="${testid}"]`) as HTMLInputElement;
      const alertas = () =>
        Array.from(el.querySelectorAll('[role="alert"]'))
          .map((a) => a.textContent?.trim())
          .join(' | ');
      const escribir = (testid: string, texto: string) => {
        campo(testid).value = texto;
        campo(testid).dispatchEvent(new Event('input', { bubbles: true }));
        fixture.detectChanges();
      };

      campo('input-password-actual').dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      escribir('input-password-actual', 'Abcdef1!x');
      campo('input-password-actual').dispatchEvent(new Event('blur'));
      campo('input-password-actual').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      fixture.detectChanges();

      campo('input-password-nueva').dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      escribir('input-password-nueva', 'Abcdef1!x');
      expect(alertas()).not.toContain('distinta de la actual');

      campo('input-password-nueva').dispatchEvent(new Event('blur'));
      campo('input-password-nueva').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      fixture.detectChanges();
      expect(alertas()).toContain('La nueva contraseña debe ser distinta de la actual');
    });
  });

  it('cierra el modal y detiene la propagación de Escape (H-02)', () => {
    let cerrado = false;
    component.cerrar.subscribe(() => (cerrado = true));

    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    window.dispatchEvent(event);

    expect(cerrado).toBe(true);
    expect(event.defaultPrevented).toBe(true);
  });

  it('asigna enterkeyhint next en actual y go en nueva en vista móvil (T370, RF-243)', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="input-password-actual"]')?.getAttribute('enterkeyhint')).toBe('next');
    expect(el.querySelector('[data-testid="input-password-nueva"]')?.getAttribute('enterkeyhint')).toBe('go');
  });
});
