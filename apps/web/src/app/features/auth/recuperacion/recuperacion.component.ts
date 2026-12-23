import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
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

import { AuthService } from '../../../core/auth/auth.service';
import { BotonComponent } from '../../../shared/boton/boton.component';
import {
  FormFieldComponent,
  obtenerClasesControlFormulario,
} from '../../../shared/form-field/form-field.component';
import { FocoCampoDirective } from '../../../shared/foco-campo.directive';
import { TeclaAccionDirective } from '../../../shared/form-field/tecla-accion.directive';
import { IconoComponent } from '../../../shared/iconos';
import { MensajeComponent } from '../../../shared/mensaje/mensaje.component';
import { PiePublicoComponent } from '../../../shared/pie-publico/pie-publico.component';
import { debeMostrarError } from '../../../shared/validacion';
import { CabeceraAccesoComponent } from '../cabecera-acceso.component';

/**
 * Pantalla de petición de recuperación de contraseña (T404, RF-252, RF-237, RF-242, DESIGN.md §9.8, §11.6).
 * Ruta `/recuperar-contrasena` con `sinSesionGuard`.
 * Recibe opcionalmente el correo precargado en el estado de la navegación desde `/login`.
 */
@Component({
  selector: 'app-recuperacion',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CabeceraAccesoComponent,
    PiePublicoComponent,
    FormFieldComponent,
    FocoCampoDirective,
    TeclaAccionDirective,
    BotonComponent,
    MensajeComponent,
    IconoComponent,
  ],
  template: `
    <div data-testid="pantalla-acceso" class="min-h-dvh bg-lienzo lg:bg-fondo-escritorio text-tinta flex flex-col">
      <app-cabecera-acceso />

      <main class="flex-1 flex flex-col items-center w-full px-margen-movil pt-16 lg:pt-0 lg:justify-center pb-8">
        <div
          class="w-full max-w-md lg:max-w-[420px] lg:w-[420px] mx-auto bg-transparent lg:bg-tarjeta lg:rounded-hoja lg:border lg:border-divisor lg:shadow-menu lg:p-7.5 flex flex-col"
        >
          @if (estado() === 'formulario') {
            <div class="pt-2 pb-6 lg:pt-0">
              <h1 class="text-display-md font-bold text-tinta tracking-tight">
                Recupera tu contraseña
              </h1>
              <p class="text-body-md text-texto-2 mt-1.5">
                Escribe tu correo y te enviaremos un enlace para poner una nueva.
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
                idCampo="rec-email"
                [mensajeError]="obtenerErrorEmail()"
              >
                <input
                  id="rec-email"
                  name="email"
                  type="email"
                  formControlName="email"
                  autocomplete="email"
                  spellcheck="false"
                  placeholder="tu@correo.com"
                  appTeclaAccion="enviar"
                  [class]="clasesControl(!!obtenerErrorEmail())"
                />
              </app-form-field>

              <div class="flex justify-center text-center">
                <app-mensaje tipo="error" [texto]="errorServidor()" />
              </div>

              <div class="pt-2">
                <app-boton
                  tipo="submit"
                  variante="primario"
                  [anchoCompleto]="true"
                  clase="min-h-12 text-label-md"
                  [enCurso]="enviando()"
                  textoEnCurso="Enviando…"
                  data-testid="btn-enviar-recuperacion"
                >
                  Enviar el enlace
                </app-boton>
              </div>
            </form>

            <div class="mt-6 flex justify-center">
              <p class="text-body-md text-texto-2 flex items-center">
                ¿Te has acordado?
                <a
                  routerLink="/login"
                  class="min-h-11 min-w-11 inline-flex items-center justify-center px-1 text-label-md text-tinta font-semibold ml-1 hover:underline underline-offset-3"
                >
                  Iniciar sesión
                </a>
              </p>
            </div>
          } @else {
            <div class="flex flex-col items-start">
              <!-- Celda de 56x56 px y radio 16 px fijados en DESIGN.md §9.8 -->
              <div
                aria-hidden="true"
                class="size-14 rounded-[16px] bg-melocoton text-tinta flex items-center justify-center shrink-0"
              >
                <app-icono nombre="correo" clase="size-7" />
              </div>

              <h1 class="mt-5 text-display-md font-bold text-tinta tracking-tight">
                Revisa tu correo
              </h1>

              <div class="mt-3 flex flex-col gap-3 text-body-md text-texto-2">
                <p>
                  Si ese correo tiene una cuenta en Punto Claro, te llegará un enlace en unos minutos. Vale durante 1 hora.
                </p>
                <p>
                  ¿No te llega? Mira en el correo no deseado o vuelve a pedirlo.
                </p>
              </div>

              <div class="mt-7 w-full flex flex-col gap-3">
                <app-boton
                  variante="primario"
                  [anchoCompleto]="true"
                  clase="min-h-12 text-label-md"
                  (pulsado)="irALogin()"
                  data-testid="btn-ir-login"
                >
                  Ir a iniciar sesión
                </app-boton>

                <app-boton
                  variante="texto"
                  [anchoCompleto]="true"
                  clase="min-h-12 text-label-md"
                  (pulsado)="volverAPedir()"
                  data-testid="btn-pedir-otro"
                >
                  Pedir otro enlace
                </app-boton>
              </div>
            </div>
          }
        </div>
      </main>

      <div class="w-full px-margen-movil lg:px-margen-escritorio">
        <app-pie-publico />
      </div>
    </div>
  `,
})
export class RecuperacionComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly estado = signal<'formulario' | 'enviada'>('formulario');
  readonly enviando = signal(false);
  readonly errorServidor = signal<string | null>(null);
  private readonly intentoEnvio = signal(false);

  readonly formulario = this.fb.nonNullable.group({
    email: [
      this.leerCorreoInicial(),
      [
        (control: AbstractControl): ValidationErrors | null => {
          const valor = typeof control.value === 'string' ? control.value.trim() : '';
          if (valor.length === 0) {
            return { required: true };
          }
          if (valor.length > 254) {
            return { maxlength: true };
          }
          return Validators.email({ value: valor } as AbstractControl);
        },
      ],
    ],
  });

  clasesControl(tieneError: boolean): string {
    return obtenerClasesControlFormulario(tieneError, { autenticacion: true });
  }

  obtenerErrorEmail(): string | null {
    const control = this.formulario.controls.email;
    if (!debeMostrarError(control, this.intentoEnvio())) {
      return null;
    }
    if (control.hasError('required')) {
      return 'Introduce tu correo electrónico';
    }
    if (control.hasError('email') || control.hasError('maxlength')) {
      return 'El correo electrónico no tiene un formato válido';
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

    const correo = this.formulario.controls.email.value.trim().toLowerCase();
    this.enviando.set(true);

    try {
      await firstValueFrom(this.authService.pedirRecuperacion(correo));
      this.estado.set('enviada');
    } catch (error: unknown) {
      this.errorServidor.set(this.extraerMensajeError(error));
    } finally {
      this.enviando.set(false);
    }
  }

  irALogin(): void {
    void this.router.navigateByUrl('/login');
  }

  volverAPedir(): void {
    this.intentoEnvio.set(false);
    this.errorServidor.set(null);
    this.estado.set('formulario');
  }

  private leerCorreoInicial(): string {
    const navState = this.router.currentNavigation()?.extras.state as
      | { email?: unknown }
      | undefined;
    const raw =
      navState?.email ??
      (typeof window !== 'undefined'
        ? (window.history.state as { email?: unknown } | null)?.email
        : undefined);

    if (typeof raw === 'string' && raw.trim().length > 0) {
      return raw.trim();
    }
    return '';
  }

  private extraerMensajeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const cuerpo = error.error as Partial<ErrorRespuesta> | undefined;
      if (cuerpo && typeof cuerpo.mensaje === 'string' && cuerpo.mensaje.trim() !== '') {
        return cuerpo.mensaje;
      }
    }
    return 'No se ha podido enviar la petición en este momento. Inténtalo de nuevo.';
  }
}
