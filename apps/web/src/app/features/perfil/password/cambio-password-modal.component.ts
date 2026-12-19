import { Component, HostListener, inject, output, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';

import { NotificacionService } from '../../../core/ui/notificacion.service';
import { BotonComponent } from '../../../shared/boton/boton.component';
import { mensajeDeError } from '../../../shared/errores';
import {
  FormFieldComponent,
  obtenerClasesControlFormulario,
} from '../../../shared/form-field/form-field.component';
import { TeclaAccionDirective } from '../../../shared/form-field/tecla-accion.directive';
import { IconoComponent } from '../../../shared/iconos';
import { MensajeComponent } from '../../../shared/mensaje/mensaje.component';
import { campoVacio, debeMostrarError, visibilidadConFoco } from '../../../shared/validacion';
import { FocoCampoDirective } from '../../../shared/foco-campo.directive';
import { PerfilService } from '../perfil.service';

/**
 * Validador de complejidad de contraseña según RN-001 (RF-112).
 * Mínimo 8 caracteres, máximo 64, al menos una letra, un número y un carácter especial.
 */
function validadorPasswordRn001(control: AbstractControl): ValidationErrors | null {
  const valor = typeof control.value === 'string' ? control.value : '';
  if (!valor) {
    return { required: true };
  }
  const incumplimientos: string[] = [];
  if (valor.length < 8) {
    incumplimientos.push('mínimo 8 caracteres');
  }
  if (valor.length > 64) {
    incumplimientos.push('máximo 64 caracteres');
  }
  if (!/\p{L}/u.test(valor)) {
    incumplimientos.push('al menos una letra');
  }
  if (!/[0-9]/.test(valor)) {
    incumplimientos.push('al menos un número');
  }
  if (!/[\x21-\x2f\x3a-\x40\x5b-\x60\x7b-\x7e]/.test(valor)) {
    incumplimientos.push('al menos un carácter especial');
  }

  if (incumplimientos.length > 0) {
    return { rn001: incumplimientos };
  }

  return null;
}

/**
 * Validador a nivel de formulario para asegurar que la nueva contraseña no coincida con la actual (RF-113).
 */
function validadorPasswordDistinta(control: AbstractControl): ValidationErrors | null {
  const actual = control.get('passwordActual')?.value;
  const nueva = control.get('passwordNueva')?.value;
  if (actual && nueva && actual === nueva) {
    return { passwordIdentica: true };
  }
  return null;
}

/**
 * Modal de cambio de contraseña (T098, RF-110 a RF-114).
 * Dos campos, validación en cliente (RN-001 y no idénticas), botón secundario primero,
 * tokens de diálogo modal según DESIGN.md §8 y redirección a /login tras éxito.
 */
@Component({
  selector: 'app-cambio-password-modal',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    BotonComponent,
    FormFieldComponent,
    TeclaAccionDirective,
    IconoComponent,
    MensajeComponent,
    FocoCampoDirective,
  ],
  templateUrl: './cambio-password-modal.component.html',
})
export class CambioPasswordModalComponent {
  private readonly perfilService = inject(PerfilService);
  private readonly router = inject(Router);
  private readonly notificacionService = inject(NotificacionService);

  readonly cerrar = output<void>();

  readonly guardando = signal<boolean>(false);
  /** Se ha pulsado el botón de guardar: desde entonces se muestran los errores aunque el campo esté vacío (BU-010). */
  readonly intentoEnvio = signal<boolean>(false);
  readonly errorMensaje = signal<string | null>(null);
  readonly mostrarPasswordActual = signal<boolean>(false);
  readonly mostrarPasswordNueva = signal<boolean>(false);

  readonly obtenerClasesControl = obtenerClasesControlFormulario;
  readonly mostrarError = (control: AbstractControl): boolean =>
    debeMostrarError(control, this.intentoEnvio());

  /** «Distinta de la actual»: se muestra al intentar guardar o si la nueva ya tiene algo escrito y se salió del campo. */
  readonly mostrarErrorIdentica = (): boolean => {
    const { passwordActual, passwordNueva } = this.form.controls;
    const bruto =
      !!this.form.errors?.['passwordIdentica'] &&
      (this.intentoEnvio() || (passwordNueva.touched && !campoVacio(passwordNueva.value)));
    // Aviso de dos campos: sigue la regla del foco con cualquiera de los dos (BU-011)
    return (
      visibilidadConFoco(passwordNueva, bruto, 'identica') &&
      visibilidadConFoco(passwordActual, bruto, 'identica')
    );
  };

  readonly form = new FormGroup(
    {
      passwordActual: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      passwordNueva: new FormControl('', {
        nonNullable: true,
        validators: [validadorPasswordRn001],
      }),
    },
    { validators: [validadorPasswordDistinta] },
  );

  @HostListener('window:keydown.escape', ['$event'])
  alPulsarEscape(event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
      (event as unknown as { _escapeTratado?: boolean })._escapeTratado = true;
    }
    if (!this.guardando()) {
      this.cancelar();
    }
  }

  alternarVisibilidadActual(): void {
    this.mostrarPasswordActual.update((v) => !v);
  }

  alternarVisibilidadNueva(): void {
    this.mostrarPasswordNueva.update((v) => !v);
  }

  cancelar(): void {
    this.cerrar.emit();
  }

  guardar(): void {
    this.intentoEnvio.set(true);
    if (this.form.invalid || this.guardando()) {
      this.form.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    this.errorMensaje.set(null);

    const { passwordActual, passwordNueva } = this.form.getRawValue();

    this.perfilService.cambiarPassword({ passwordActual, passwordNueva }).subscribe({
      next: () => {
        this.guardando.set(false);
        this.notificacionService.mostrarExito(
          'Contraseña cambiada correctamente. Inicia sesión con la nueva contraseña.',
        );
        this.cerrar.emit();
        void this.router.navigate(['/login']);
      },
      error: (err: unknown) => {
        this.guardando.set(false);
        const errorBody = (err as { error?: { codigo?: string; mensaje?: string } })?.error;
        if (errorBody?.codigo === 'PASSWORD_INCORRECTA') {
          this.errorMensaje.set('La contraseña actual no es correcta');
        } else if (errorBody?.codigo === 'PASSWORD_REPETIDA') {
          this.errorMensaje.set('La nueva contraseña debe ser distinta de la actual');
        } else {
          this.errorMensaje.set(
            mensajeDeError(err, 'No se ha podido cambiar la contraseña. Inténtalo de nuevo.'),
          );
        }
      },
    });
  }
}
