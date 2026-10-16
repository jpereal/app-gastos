import { Component, HostListener, inject, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { NotificacionService } from '../../../core/ui/notificacion.service';
import { PerfilService } from '../perfil.service';

/**
 * Modal de baja y eliminación definitiva de cuenta (T099, RF-120, RF-121, RF-125).
 * Muestra advertencia inequívoca de irreversibilidad, exige la contraseña actual,
 * coloca el botón secundario Cancelar en primer lugar, y tras la confirmación redirige a la landing.
 */
@Component({
  selector: 'app-baja-cuenta-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './baja-cuenta-modal.component.html',
})
export class BajaCuentaModalComponent {
  private readonly perfilService = inject(PerfilService);
  private readonly router = inject(Router);
  private readonly notificacionService = inject(NotificacionService);

  readonly cerrar = output<void>();

  readonly eliminando = signal<boolean>(false);
  readonly errorMensaje = signal<string | null>(null);
  readonly verPassword = signal<boolean>(false);

  readonly form = new FormGroup({
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  @HostListener('window:keydown.escape')
  alPulsarEscape(): void {
    if (!this.eliminando()) {
      this.cancelar();
    }
  }

  toggleVerPassword(): void {
    this.verPassword.update((v) => !v);
  }

  cancelar(): void {
    this.cerrar.emit();
  }

  onSubmit(): void {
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
            errorBody?.mensaje ?? 'No se ha podido eliminar la cuenta. Inténtalo de nuevo.',
          );
        }
      },
    });
  }
}
