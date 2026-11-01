import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import type { ErrorRespuesta } from '@gastos/shared';

import { AuthService } from '../../core/auth/auth.service';
import { BotonComponent } from '../../shared/boton/boton.component';
import {
  FormFieldComponent,
  obtenerClasesControlFormulario,
} from '../../shared/form-field/form-field.component';
import { MensajeComponent } from '../../shared/mensaje/mensaje.component';
import { debeMostrarError } from '../../shared/validacion';
import { FocoCampoDirective } from '../../shared/foco-campo.directive';

/**
 * Vista de inicio de sesión con formulario reactivo y manejo de errores (T059, RF-003, RF-020, RF-021, RF-022).
 */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, BotonComponent, FormFieldComponent, MensajeComponent, FocoCampoDirective],
  template: `
    <div class="min-h-dvh bg-surface text-on-surface flex flex-col">
      <header class="w-full bg-surface/80 backdrop-blur-xl pt-safe">
        <div class="h-16 px-margin max-w-md mx-auto flex items-center gap-space-xs">
          <button
            type="button"
            aria-label="Volver"
            class="min-w-[44px] min-h-[44px] -ml-2.5 flex items-center justify-center rounded-full text-on-surface transition-colors cursor-pointer"
            (click)="volver()"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <h1 class="font-headline-sm text-headline-sm text-on-surface truncate">Iniciar sesión</h1>
        </div>
      </header>

      <main class="flex-1 flex flex-col w-full px-margin pb-safe pb-space-xl">
        <div class="flex flex-col w-full max-w-md mx-auto">
          <div class="pt-space-lg pb-space-xl">
            <h2 class="font-headline-lg text-headline-lg text-on-surface">Hola de nuevo</h2>
            <p class="font-body-md text-body-md text-tertiary mt-space-sm">
              Entra para seguir con tus cuentas
            </p>
          </div>

          <form
            class="flex flex-col gap-space-md w-full"
            novalidate
            [formGroup]="formulario"
            (ngSubmit)="enviar()"
          >
            <app-form-field
              etiqueta="Correo electrónico"
              idCampo="login-email"
              [mensajeError]="obtenerErrorEmail()"
            >
              <input
                id="login-email"
                type="email"
                formControlName="email"
                autocomplete="email"
                placeholder="tu@correo.com"
                [class]="clasesControl(!!obtenerErrorEmail())"
              />
            </app-form-field>

            <app-form-field
              etiqueta="Contraseña"
              idCampo="login-password"
              [mensajeError]="obtenerErrorPassword()"
            >
              <div class="relative flex items-center">
                <input
                  id="login-password"
                  [type]="mostrarPassword() ? 'text' : 'password'"
                  formControlName="password"
                  placeholder="••••••••"
                  autocomplete="current-password"
                  [class]="clasesControl(!!obtenerErrorPassword()) + ' pr-12'"
                />
                <button
                  type="button"
                  aria-label="Mostrar u ocultar contraseña"
                  class="absolute right-1 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-tertiary hover:text-on-surface transition-colors cursor-pointer"
                  (click)="alternarVisibilidadPassword()"
                >
                  @if (mostrarPassword()) {
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.75"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <path
                        d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"
                      />
                      <path
                        d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"
                      />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  } @else {
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.75"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  }
                </button>
              </div>
            </app-form-field>

            <app-mensaje tipo="error" [texto]="errorServidor()" />

            <div class="pt-space-sm">
              <app-boton tipo="submit" variante="primario" [estaDeshabilitado]="enviando()">
                Entrar
              </app-boton>
            </div>
          </form>

          <div class="mt-space-xl flex justify-center">
            <p class="font-body-md text-body-md text-tertiary flex items-center">
              ¿No tienes cuenta?
              <a
                routerLink="/registro"
                class="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-space-xs font-label-md text-label-md text-secondary font-semibold ml-space-xs hover:underline"
              >
                Crear una
              </a>
            </p>
          </div>
        </div>
      </main>
    </div>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly mostrarPassword = signal(false);
  readonly enviando = signal(false);
  readonly errorServidor = signal<string | null>(null);
  private readonly intentoEnvio = signal(false);

  readonly formulario = this.fb.nonNullable.group({
    email: [
      '',
      [
        (control: AbstractControl): ValidationErrors | null => {
          const valor = typeof control.value === 'string' ? control.value.trim() : '';
          if (valor.length === 0) {
            return { required: true };
          }
          return Validators.email({ value: valor } as AbstractControl);
        },
      ],
    ],
    password: ['', [Validators.required]],
  });

  clasesControl(tieneError: boolean): string {
    return obtenerClasesControlFormulario(tieneError);
  }

  alternarVisibilidadPassword(): void {
    this.mostrarPassword.update((actual) => !actual);
  }

  volver(): void {
    void this.router.navigateByUrl('/');
  }

  obtenerErrorEmail(): string | null {
    const control = this.formulario.controls.email;
    if (!debeMostrarError(control, this.intentoEnvio())) {
      return null;
    }
    if (control.hasError('required')) {
      return 'Introduce tu correo electrónico';
    }
    if (control.hasError('email')) {
      return 'El correo electrónico no tiene un formato válido';
    }
    return null;
  }

  obtenerErrorPassword(): string | null {
    const control = this.formulario.controls.password;
    if (!debeMostrarError(control, this.intentoEnvio())) {
      return null;
    }
    if (control.hasError('required')) {
      return 'Introduce tu contraseña';
    }
    return null;
  }

  async enviar(): Promise<void> {
    this.intentoEnvio.set(true);
    this.errorServidor.set(null);

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const { email, password } = this.formulario.getRawValue();
    this.enviando.set(true);

    try {
      await firstValueFrom(
        this.authService.autenticar({
          email: email.trim().toLowerCase(),
          password,
        }),
      );
      await this.router.navigateByUrl('/movimientos');
    } catch (error: unknown) {
      this.errorServidor.set(this.extraerMensajeError(error));
    } finally {
      this.enviando.set(false);
    }
  }

  private extraerMensajeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const cuerpo = error.error as Partial<ErrorRespuesta> | undefined;
      if (cuerpo && typeof cuerpo.mensaje === 'string' && cuerpo.mensaje.trim() !== '') {
        return cuerpo.mensaje;
      }
      if (error.status === 401) {
        return 'El correo o la contraseña no son correctos';
      }
      if (error.status === 429) {
        return 'Has superado el límite de intentos. Espera un minuto antes de volver a intentarlo.';
      }
    }
    return 'No se ha podido iniciar sesión por una incidencia del sistema. Inténtalo de nuevo.';
  }
}
