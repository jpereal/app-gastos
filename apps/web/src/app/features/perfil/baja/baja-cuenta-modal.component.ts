import { Component, HostListener, inject, output, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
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
import { debeMostrarError } from '../../../shared/validacion';
import { FocoCampoDirective } from '../../../shared/foco-campo.directive';
import { PerfilService } from '../perfil.service';

/**
 * Modal de baja y eliminación definitiva de cuenta (T099, RF-120, RF-121, RF-125).
 * Muestra advertencia inequívoca de irreversibilidad con peso visual pleno en error-container,
 * exige la contraseña actual, coloca el botón secundario Cancelar en primer lugar,
 * y tras la confirmación redirige a la landing.
 */
@Component({
  selector: 'app-baja-cuenta-modal',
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
  templateUrl: './baja-cuenta-modal.component.html',
})
export class BajaCuentaModalComponent {
  private readonly perfilService = inject(PerfilService);
  private readonly router = inject(Router);
  private readonly notificacionService = inject(NotificacionService);

  readonly cerrar = output<void>();

  readonly eliminando = signal<boolean>(false);
  /** Se ha pulsado el botón de confirmar: desde entonces se muestran los errores aunque el campo esté vacío (BU-010). */
  readonly intentoEnvio = signal<boolean>(false);
  readonly errorMensaje = signal<string | null>(null);
  readonly mostrarPassword = signal<boolean>(false);

  readonly obtenerClasesControl = obtenerClasesControlFormulario;
  readonly mostrarError = (control: AbstractControl): boolean =>
    debeMostrarError(control, this.intentoEnvio());

  readonly form = new FormGroup({
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  @HostListener('window:keydown.escape', ['$event'])
  alPulsarEscape(event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
      (event as unknown as { _escapeTratado?: boolean })._escapeTratado = true;
    }
    if (!this.eliminando()) {
      this.cancelar();
    }
  }

  alternarVisibilidadPassword(): void {
    this.mostrarPassword.update((v) => !v);
  }

  cancelar(): void {
    this.cerrar.emit();
  }

  confirmarBaja(): void {
    this.intentoEnvio.set(true);
    if (this.form.invalid || this.eliminando()) {
      this.form.markAllAsTouched();
      return;
    }

    this.eliminando.set(true);
    this.errorMensaje.set(null);

    const { password } = this.form.getRawValue();

    this.perfilService.eliminarCuenta({ password }).subscribe({
      next: () => {
        this.eliminando.set(false);
        this.notificacionService.mostrarExito('Tu cuenta ha sido eliminada correctamente');
        this.cerrar.emit();
        void this.router.navigate(['/']);
      },
      error: (err: unknown) => {
        this.eliminando.set(false);
        const errorBody = (err as { error?: { codigo?: string; mensaje?: string } })?.error;
        if (errorBody?.codigo === 'PASSWORD_INCORRECTA') {
          this.errorMensaje.set('La contraseña introducida no es correcta');
        } else {
          this.errorMensaje.set(
            mensajeDeError(err, 'No se ha podido eliminar la cuenta. Inténtalo de nuevo.'),
          );
        }
      },
    });
  }
}
