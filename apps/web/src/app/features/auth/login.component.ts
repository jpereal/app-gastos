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
import { FocoCampoDirective } from '../../shared/foco-campo.directive';
import {
  FormFieldComponent,
  obtenerClasesControlFormulario,
} from '../../shared/form-field/form-field.component';
import { IconoComponent } from '../../shared/iconos';
import { LogoComponent } from '../../shared/logo/logo.component';
import { MensajeComponent } from '../../shared/mensaje/mensaje.component';
import { debeMostrarError } from '../../shared/validacion';

/**
 * Vista de inicio de sesión según DESIGN.md §9.6 (T260, RF-003, RF-020, RF-021, RF-022, RF-188).
 * - Escritorio: fondo melocoton-suave, caja tarjeta centrada de 420 px, radio 24 px (rounded-hoja),
 *   borde divisor y sombra de menú.
 * - Móvil: sin caja, sobre lienzo, una columna.
 * - Título en display-md («Hola de nuevo»), subtítulo en body-md y texto-2 («Entra para seguir con tus cuentas»).
 * - Botón primario de ancho completo y enlace hacia registro debajo, centrado.
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    BotonComponent,
    FormFieldComponent,
    MensajeComponent,
    FocoCampoDirective,
    IconoComponent,
    LogoComponent,
  ],
  template: `
    <div class="min-h-dvh bg-lienzo lg:bg-melocoton-suave text-tinta flex flex-col">
      <!-- Cabecera con botón Volver accesible (RF-135) y logotipo en escritorio -->
      <header class="w-full pt-safe">
        <div class="h-16 px-margen-movil max-w-md lg:max-w-5xl mx-auto flex items-center justify-between">
          <button
            type="button"
            aria-label="Volver"
            class="min-w-11 min-h-11 -ml-2.5 flex items-center justify-center rounded-full text-tinta hover:bg-melocoton cursor-pointer transition-colors"
            (click)="volver()"
          >
            <app-icono nombre="volver" clase="w-5 h-5" />
          </button>
          <div class="hidden lg:block">
            <app-logo [tamano]="30" />
          </div>
          <span class="lg:hidden text-headline-sm font-semibold text-tinta truncate">Iniciar sesión</span>
        </div>
      </header>

      <main class="flex-1 flex flex-col justify-center items-center w-full px-margen-movil pb-safe pb-8">
        <!-- Medida exacta de DESIGN.md §9.6: caja de 420 px en escritorio con radio 24 px (rounded-hoja), borde divisor y sombra menú -->
        <div
          class="w-full max-w-md lg:max-w-[420px] lg:w-[420px] mx-auto bg-transparent lg:bg-tarjeta lg:rounded-hoja lg:border lg:border-divisor lg:shadow-menu lg:p-7.5 flex flex-col"
        >
          <div class="pt-2 pb-6 lg:pt-0">
            <h1 class="text-display-md font-bold text-tinta tracking-tight">Hola de nuevo</h1>
            <p class="text-body-md text-texto-2 mt-1.5">
              Entra para seguir con tus cuentas
            </p>
          </div>

          <form
            class="flex flex-col gap-4 w-full"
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
                name="email"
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
                  name="password"
                  [type]="mostrarPassword() ? 'text' : 'password'"
                  formControlName="password"
                  placeholder="••••••••"
                  autocomplete="current-password"
                  [class]="clasesControl(!!obtenerErrorPassword()) + ' pr-12'"
                />
                <button
                  type="button"
                  aria-label="Mostrar u ocultar contraseña"
                  class="absolute right-1 min-w-11 min-h-11 flex items-center justify-center rounded-lg text-texto-2 hover:text-tinta transition-colors cursor-pointer"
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

            <div class="pt-2">
              <app-boton
                tipo="submit"
                variante="primario"
                [anchoCompleto]="true"
                clase="min-h-12 text-label-md"
                [estaDeshabilitado]="enviando()"
              >
                Entrar
              </app-boton>
            </div>
          </form>

          <div class="mt-6 flex justify-center">
            <p class="text-body-md text-texto-2 flex items-center">
              ¿No tienes cuenta?
              <a
                routerLink="/registro"
                class="min-h-11 min-w-11 inline-flex items-center justify-center px-1 text-label-md text-tinta font-semibold ml-1 hover:underline underline-offset-3"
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
    return obtenerClasesControlFormulario(tieneError, { autenticacion: true });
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
