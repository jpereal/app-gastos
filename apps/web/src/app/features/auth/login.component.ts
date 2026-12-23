import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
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
import { AvisoAccesoComponent } from '../../shared/aviso-acceso/aviso-acceso.component';
import { BotonComponent } from '../../shared/boton/boton.component';
import { FocoCampoDirective } from '../../shared/foco-campo.directive';
import {
  FormFieldComponent,
  obtenerClasesControlFormulario,
} from '../../shared/form-field/form-field.component';
import { TeclaAccionDirective } from '../../shared/form-field/tecla-accion.directive';
import { MensajeComponent } from '../../shared/mensaje/mensaje.component';
import { PiePublicoComponent } from '../../shared/pie-publico/pie-publico.component';
import { debeMostrarError } from '../../shared/validacion';
import { CabeceraAccesoComponent } from './cabecera-acceso.component';

/**
 * Vista de inicio de sesión según DESIGN.md §9.6 (T260, RF-003, RF-020, RF-021, RF-022, RF-188).
 * - Escritorio: fondo fondo-escritorio, como la portada (AJ-16), caja tarjeta centrada de 420 px, radio 24 px (rounded-hoja),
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
    AvisoAccesoComponent,
    FormFieldComponent,
    TeclaAccionDirective,
    MensajeComponent,
    FocoCampoDirective,
    CabeceraAccesoComponent,
    PiePublicoComponent,
  ],
  template: `
    <div data-testid="pantalla-acceso" class="min-h-dvh bg-lienzo lg:bg-fondo-escritorio text-tinta flex flex-col">
      <!-- Cabecera de acceso: franja lienzo, logotipo como enlace a la portada y Volver solo en móvil (DESIGN.md §9.6, AJ-05 a AJ-07) -->
      <app-cabecera-acceso />

      <main class="flex-1 flex flex-col items-center w-full px-margen-movil pt-16 lg:pt-0 lg:justify-center pb-8">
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
            @if (avisoPasswordCambiada()) {
              <app-aviso-acceso
                icono="hecho"
                titulo="Contraseña cambiada"
                texto="Ya puedes entrar con la nueva."
                data-testid="aviso-password-cambiada"
              />
            }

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
                  appTeclaAccion="siguiente"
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
                  appTeclaAccion="enviar"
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

            <div class="flex justify-end -mt-2">
              <button
                type="button"
                (click)="irARecuperacion()"
                class="min-h-11 inline-flex items-center text-label-md font-semibold text-tinta hover:underline underline-offset-3 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta rounded-sm"
                data-testid="btn-olvido-password"
              >
                ¿Has olvidado tu contraseña?
              </button>
            </div>

            @if (estadoVerificacion(); as aviso) {
              @if (aviso.estado === 'sin-verificar') {
                <app-aviso-acceso
                  icono="correo"
                  titulo="Falta verificar tu correo"
                  [texto]="'Abre el enlace que te enviamos a ' + aviso.correo + ' para entrar.'"
                  textoAccion="Reenviar el enlace"
                  [enviando]="reenviando()"
                  (accion)="reenviarEnlace()"
                  data-testid="aviso-sin-verificar"
                />
              } @else if (aviso.estado === 'reenviado') {
                <app-aviso-acceso
                  icono="correo"
                  titulo="Te hemos enviado otro enlace"
                  [texto]="'Revisa ' + aviso.correo + '. Vale durante 24 horas.'"
                  data-testid="aviso-enlace-reenviado"
                />
              } @else {
                <app-aviso-acceso
                  icono="correo"
                  titulo="Falta verificar tu correo"
                  texto="Espera un minuto antes de pedir otro enlace."
                  textoAccion="Reenviar el enlace"
                  [accionDeshabilitada]="true"
                  data-testid="aviso-limite-reenvios"
                />
              }
            } @else {
              <div class="flex justify-center text-center">
                <app-mensaje tipo="error" [texto]="errorServidor()" />
              </div>
            }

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

      <div class="w-full px-margen-movil lg:px-margen-escritorio">
        <app-pie-publico />
      </div>
    </div>
  `,
})
export class LoginComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly mostrarPassword = signal(false);
  readonly enviando = signal(false);
  readonly reenviando = signal(false);
  readonly errorServidor = signal<string | null>(null);
  readonly avisoPasswordCambiada = signal<boolean>(this.leerEstadoPasswordCambiada());
  readonly estadoVerificacion = signal<
    | { estado: 'sin-verificar'; correo: string }
    | { estado: 'reenviado'; correo: string }
    | { estado: 'limite'; correo: string }
    | null
  >(null);
  private readonly intentoEnvio = signal(false);

  ngOnInit(): void {
    this.limpiarEstadoPasswordCambiada();
  }

  private leerEstadoPasswordCambiada(): boolean {
    const navState = this.router.currentNavigation()?.extras.state as
      | { passwordCambiada?: unknown }
      | undefined;
    const histState =
      typeof window !== 'undefined'
        ? (window.history.state as Record<string, unknown> | null)
        : null;
    const encontrada =
      navState?.passwordCambiada === true || histState?.['passwordCambiada'] === true;

    if (encontrada) {
      this.limpiarEstadoPasswordCambiada();
    }

    return encontrada;
  }

  private limpiarEstadoPasswordCambiada(): void {
    if (typeof window === 'undefined') {
      return;
    }
    const histState = window.history.state as Record<string, unknown> | null;
    if (histState && 'passwordCambiada' in histState) {
      const resto = { ...histState };
      delete resto['passwordCambiada'];
      window.history.replaceState(
        resto,
        '',
        window.location.pathname + window.location.search + window.location.hash,
      );
    }
  }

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

  irARecuperacion(): void {
    const correo = this.formulario.controls.email.value.trim();
    void this.router.navigate(['/recuperar-contrasena'], {
      state: correo ? { email: correo } : undefined,
    });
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
    this.estadoVerificacion.set(null);

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const { email, password } = this.formulario.getRawValue();
    const correoNormalizado = email.trim().toLowerCase();
    this.enviando.set(true);

    try {
      await firstValueFrom(
        this.authService.autenticar({
          email: correoNormalizado,
          password,
        }),
      );
      await this.router.navigateByUrl('/movimientos');
    } catch (error: unknown) {
      if (this.esCorreoSinVerificar(error)) {
        this.estadoVerificacion.set({ estado: 'sin-verificar', correo: correoNormalizado });
      } else {
        this.errorServidor.set(this.extraerMensajeError(error));
      }
    } finally {
      this.enviando.set(false);
    }
  }

  async reenviarEnlace(): Promise<void> {
    const actual = this.estadoVerificacion();
    if (!actual || this.reenviando()) {
      return;
    }

    const { email, password } = this.formulario.getRawValue();
    const correo = email.trim().toLowerCase() || actual.correo;
    this.reenviando.set(true);
    this.errorServidor.set(null);

    try {
      await firstValueFrom(
        this.authService.reenviarVerificacion({
          email: correo,
          password,
        }),
      );
      this.estadoVerificacion.set({ estado: 'reenviado', correo });
    } catch (error: unknown) {
      const codigo =
        error instanceof HttpErrorResponse
          ? (error.error as Partial<ErrorRespuesta> | undefined)?.codigo
          : undefined;
      if (
        error instanceof HttpErrorResponse &&
        error.status === 429 &&
        codigo === 'DEMASIADOS_ENVIOS'
      ) {
        this.estadoVerificacion.set({ estado: 'limite', correo });
      } else {
        this.estadoVerificacion.set(null);
        this.errorServidor.set(this.extraerMensajeError(error));
      }
    } finally {
      this.reenviando.set(false);
    }
  }

  private esCorreoSinVerificar(error: unknown): boolean {
    if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
      return false;
    }
    const cuerpo = error.error as Partial<ErrorRespuesta> | undefined;
    return cuerpo?.codigo === 'CORREO_SIN_VERIFICAR';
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
