import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import { NotificacionService } from '../../../core/ui/notificacion.service';
import { PerfilService } from '../perfil.service';
import { BajaCuentaModalComponent } from './baja-cuenta-modal.component';

describe('BajaCuentaModalComponent (T099)', () => {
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

  it('muestra la advertencia inequívoca de irreversibilidad (RF-120, criterio ✓)', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const advertencia = compiled.querySelector('#modal-baja-descripcion');

    expect(advertencia).not.toBeNull();
    expect(advertencia?.textContent).toContain('Se borrarán tu cuenta y todos tus gastos');
    expect(advertencia?.textContent).toContain('Esta acción no se puede deshacer');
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

  it('coloca el botón secundario Cancelar primero y la acción destructiva después', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const botones = compiled.querySelectorAll('form button');

    expect(botones.length).toBeGreaterThanOrEqual(2);
    const btnCancelar = compiled.querySelector('[data-testid="btn-cancelar-baja"]');
    const btnConfirmar = compiled.querySelector('[data-testid="btn-confirmar-baja"]');

    expect(btnCancelar).not.toBeNull();
    expect(btnConfirmar).not.toBeNull();

    const orden = Array.from(botones);
    expect(orden.indexOf(btnCancelar as HTMLButtonElement)).toBeLessThan(
      orden.indexOf(btnConfirmar as HTMLButtonElement),
    );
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
    component.onSubmit();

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
    component.onSubmit();
    fixture.detectChanges();

    expect(component.errorMensaje()).toBe('La contraseña introducida no es correcta');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
