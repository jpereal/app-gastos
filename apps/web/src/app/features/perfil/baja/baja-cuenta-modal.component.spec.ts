import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { NotificacionService } from '../../../core/ui/notificacion.service';
import { PerfilService } from '../perfil.service';
import { BajaCuentaModalComponent } from './baja-cuenta-modal.component';

describe('BajaCuentaModalComponent (T099, T174, RF-120)', () => {
  let component: BajaCuentaModalComponent;
  let fixture: ComponentFixture<BajaCuentaModalComponent>;
  let router: Router;
  let perfilServiceMock: {
    eliminarCuenta: ReturnType<typeof vi.fn>;
  };
  let notificacionServiceMock: {
    mostrarExito: ReturnType<typeof vi.fn>;
    mostrarError: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    perfilServiceMock = {
      eliminarCuenta: vi.fn().mockReturnValue(of(undefined)),
    };
    notificacionServiceMock = {
      mostrarExito: vi.fn(),
      mostrarError: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [BajaCuentaModalComponent],
      providers: [
        provideRouter([]),
        { provide: PerfilService, useValue: perfilServiceMock },
        { provide: NotificacionService, useValue: notificacionServiceMock },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(BajaCuentaModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('muestra la advertencia inequívoca de irreversibilidad con peso visual pleno en error-container (RF-120, H-08, criterio ✓)', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const advertencia = compiled.querySelector('#modal-baja-descripcion');

    expect(advertencia).not.toBeNull();
    expect(advertencia?.textContent).toContain('Se borrarán tu cuenta, todos tus movimientos y todas tus categorías propias');
    expect(advertencia?.textContent).toContain('Esta acción no se puede deshacer');
    expect(advertencia?.className.includes('bg-destructivo-suave')).toBe(true);
    expect(advertencia?.className.includes('text-destructivo')).toBe(true);
  });

  it('solicita la contraseña para confirmar la eliminación (RF-121, criterio ✓)', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const inputPassword = compiled.querySelector('[data-testid="input-password-baja"]');

    expect(inputPassword).not.toBeNull();
    expect(component.form.contains('password')).toBe(true);

    component.form.controls.password.setValue('');
    expect(component.form.invalid).toBe(true);

    component.form.controls.password.setValue('MiClave123!');
    expect(component.form.valid).toBe(true);
  });

  it('coloca el botón secundario Cancelar primero y la acción destructiva después con tokens de modal (DESIGN.md §8)', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const btnCancelar = compiled.querySelector('[data-testid="btn-cancelar-baja"]');
    const btnConfirmar = compiled.querySelector('[data-testid="btn-confirmar-baja"]');

    expect(btnCancelar).not.toBeNull();
    expect(btnConfirmar).not.toBeNull();

    const botones = compiled.querySelectorAll('app-boton');
    const orden = Array.from(botones);
    expect(orden.indexOf(btnCancelar as HTMLElement)).toBeLessThan(
      orden.indexOf(btnConfirmar as HTMLElement),
    );

    // Tokens de diálogo modal: shadow-ventana y headline-sm
    const contenedor = compiled.querySelector('.shadow-ventana');
    expect(contenedor).not.toBeNull();
    const titulo = compiled.querySelector('#modal-baja-titulo');
    expect(titulo?.className).toContain('headline-sm');
  });

  it('al pulsar cancelar emite el evento cerrar', () => {
    const spyCerrar = vi.fn();
    component.cerrar.subscribe(spyCerrar);

    component.cancelar();
    expect(spyCerrar).toHaveBeenCalled();
  });

  it('al confirmar la baja con éxito vuelve a la landing (RF-125, criterio ✓)', () => {
    const spyCerrar = vi.fn();
    component.cerrar.subscribe(spyCerrar);

    component.form.controls.password.setValue('MiClaveSegura123!');
    component.confirmarBaja();

    expect(perfilServiceMock.eliminarCuenta).toHaveBeenCalledWith({
      password: 'MiClaveSegura123!',
    });
    expect(notificacionServiceMock.mostrarExito).toHaveBeenCalled();
    expect(spyCerrar).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('muestra mensaje de error si la contraseña es incorrecta (401)', () => {
    perfilServiceMock.eliminarCuenta.mockReturnValue(
      throwError(() => ({
        error: {
          codigo: 'PASSWORD_INCORRECTA',
          mensaje: 'Contraseña incorrecta',
        },
      })),
    );

    component.form.controls.password.setValue('ClaveErronea1!');
    component.confirmarBaja();
    fixture.detectChanges();

    expect(component.errorMensaje()).toBe('La contraseña introducida no es correcta');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('muestra mensaje de error ante DEMASIADOS_INTENTOS (429) y no navega (RN-002, EM-029)', () => {
    perfilServiceMock.eliminarCuenta.mockReturnValue(
      throwError(() => new HttpErrorResponse({
        status: 429,
        error: {
          codigo: 'DEMASIADOS_INTENTOS',
          mensaje: 'Demasiados intentos. Inténtalo de nuevo en unos minutos',
        },
      })),
    );

    component.form.controls.password.setValue('ClaveErronea1!');
    component.confirmarBaja();
    fixture.detectChanges();

    expect(component.errorMensaje()).toBe(
      'Demasiados intentos. Inténtalo de nuevo en unos minutos',
    );
    expect(router.navigate).not.toHaveBeenCalled();
  });

  describe('BU-010 · Cuándo se muestra el error de la contraseña', () => {
    const textoAlertas = () =>
      Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('[role="alert"]'))
        .map((a) => a.textContent?.trim())
        .join(' | ');

    it('entrar y salir del campo vacío no muestra error, pero sí al intentar confirmar', () => {
      const campo = (fixture.nativeElement as HTMLElement).querySelector(
        '[data-testid="input-password-baja"]',
      ) as HTMLInputElement;
      campo.dispatchEvent(new Event('blur'));
      fixture.detectChanges();
      expect(textoAlertas()).not.toContain('Introduce tu contraseña');

      component.confirmarBaja();
      fixture.detectChanges();
      expect(textoAlertas()).toContain('Introduce tu contraseña para continuar');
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

  it('en vista móvil no envía la baja de cuenta al pulsar Intro y usa enterkeyhint="done" (T370, RF-243)', () => {
    component.form.controls.password.setValue('MiClaveSegura123!');
    fixture.detectChanges();

    const campo = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-testid="input-password-baja"]',
    ) as HTMLInputElement;
    expect(campo.getAttribute('enterkeyhint')).toBe('done');

    const evento = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    campo.dispatchEvent(evento);

    expect(evento.defaultPrevented).toBe(true);
    expect(perfilServiceMock.eliminarCuenta).not.toHaveBeenCalled();
  });
});
