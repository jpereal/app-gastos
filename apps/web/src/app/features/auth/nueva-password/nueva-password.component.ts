import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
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
import { leerSecretoEnlace } from '../enlace';
import { validarPasswordRn001 } from '../registro.component';

/**
 * Pantalla para establecer una contraseña nueva desde el enlace de recuperación
 * (T405, RF-254, RF-255, RF-256, RF-262, RN-001, DESIGN.md §9.8, §11.6).
 * Ruta `/recuperar` sin `sinSesionGuard`.
 */
@Component({
  selector: 'app-nueva-password',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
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
          @if (estado() === 'comprobando') {
            <p class="text-body-md text-texto-2" role="status" data-testid="estado-comprobando">
              Comprobando el enlace…
            </p>
          } @else if (estado() === 'formulario') {
            <div class="pt-2 pb-6 lg:pt-0">
              <h1 class="text-display-md font-bold text-tinta tracking-tight">
                Pon una contraseña nueva
              </h1>
              <p class="text-body-md text-texto-2 mt-1.5">
                Al guardarla, se cerrará tu sesión en todos tus dispositivos.
              </p>
            </div>

            <form
              class="flex flex-col gap-4 w-full"
              novalidate
              [formGroup]="formulario"
              (ngSubmit)="enviar()"
            >
              <app-form-field
                etiqueta="Contraseña nueva"
                idCampo="rec-password"
                ayuda="Mínimo 8 caracteres, con una letra, un número y un carácter especial"
                [mensajeError]="obtenerErrorPassword()"
              >
                <div class="relative flex items-center">
                  <input
                    id="rec-password"
                    name="password"
                    [type]="mostrarPassword() ? 'text' : 'password'"
                    formControlName="password"
                    placeholder="••••••••••••"
                    autocomplete="new-password"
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

              <div class="flex justify-center text-center">
                <app-mensaje tipo="error" [texto]="errorServidor()" />
              </div>

              <div class="pt-2">
                <app-boton
                  tipo="submit"
                  variante="primario"
                  [anchoCompleto]="true"
                  clase="min-h-12 text-label-md"
                  [enCurso]="guardando()"
                  textoEnCurso="Guardando…"
                  data-testid="btn-guardar-password"
                >
                  Guardar la contraseña
                </app-boton>
              </div>
            </form>
          } @else {
            <div class="flex flex-col items-start">
              <!-- Celda de 56x56 px y radio 16 px fijados en DESIGN.md §9.8 -->
              <div
                aria-hidden="true"
                class="size-14 rounded-[16px] bg-melocoton text-tinta flex items-center justify-center shrink-0"
              >
                <app-icono nombre="aviso" clase="size-7" />
              </div>

              <h1 class="mt-5 text-display-md font-bold text-tinta tracking-tight">
                Este enlace ya no vale
              </h1>

              <div class="mt-3 flex flex-col gap-3 text-body-md text-texto-2">
                <p>
                  Los enlaces para poner una contraseña nueva caducan a la hora y solo se pueden usar una vez.
                </p>
              </div>

              <div class="mt-7 w-full flex flex-col gap-3">
                <app-boton
                  variante="primario"
                  [anchoCompleto]="true"
                  clase="min-h-12 text-label-md"
                  (pulsado)="pedirOtroEnlace()"
                  data-testid="btn-pedir-otro"
                >
                  Pedir otro enlace
                </app-boton>

                <app-boton
                  variante="texto"
                  [anchoCompleto]="true"
                  clase="min-h-12 text-label-md"
                  (pulsado)="irALogin()"
                  data-testid="btn-ir-login"
                >
                  Ir a iniciar sesión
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
export class NuevaPasswordComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly estado = signal<'comprobando' | 'formulario' | 'invalido'>('comprobando');
  readonly mostrarPassword = signal(false);
  readonly guardando = signal(false);
  readonly errorServidor = signal<string | null>(null);
  private readonly intentoEnvio = signal(false);
  private secretoEnlace: string | null = null;

  readonly formulario = this.fb.nonNullable.group({
    password: ['', [validarPasswordRn001]],
  });

  async ngOnInit(): Promise<void> {
    const secreto = leerSecretoEnlace();
    if (!secreto) {
      this.estado.set('invalido');
      return;
    }

    this.secretoEnlace = secreto;

    try {
      await firstValueFrom(this.authService.comprobarRecuperacion(secreto));
      this.estado.set('formulario');
    } catch {
      this.estado.set('invalido');
    }
  }

  clasesControl(tieneError: boolean): string {
    return obtenerClasesControlFormulario(tieneError, { autenticacion: true });
  }

  alternarVisibilidadPassword(): void {
    this.mostrarPassword.update((actual) => !actual);
  }

  obtenerErrorPassword(): string | null {
    const control = this.formulario.controls.password;
    if (!debeMostrarError(control, this.intentoEnvio())) {
      return null;
    }
    if (control.hasError('required')) {
      return 'Introduce una contraseña';
    }
    const faltantes = control.getError('rn001') as string[] | undefined;
    if (Array.isArray(faltantes) && faltantes.length > 0) {
      return `La contraseña debe incluir: ${faltantes.join(', ')}`;
    }
    return null;
  }

  async enviar(): Promise<void> {
    this.intentoEnvio.set(true);
    this.errorServidor.set(null);

    if (this.formulario.invalid || !this.secretoEnlace) {
      this.formulario.markAllAsTouched();
      return;
    }

    const password = this.formulario.controls.password.value.trim();
    this.guardando.set(true);

    try {
      await firstValueFrom(
        this.authService.guardarPasswordRecuperada({
          enlace: this.secretoEnlace,
          password,
        }),
      );
      await this.router.navigate(['/login'], {
        state: { passwordCambiada: true },
        replaceUrl: true,
      });
    } catch (error: unknown) {
      if (error instanceof HttpErrorResponse && error.status === 410) {
        this.estado.set('invalido');
      } else {
        this.errorServidor.set(this.extraerMensajeError(error));
      }
    } finally {
      this.guardando.set(false);
    }
  }

  pedirOtroEnlace(): void {
    void this.router.navigateByUrl('/recuperar-contrasena');
  }

  irALogin(): void {
    void this.router.navigateByUrl('/login');
  }

  private extraerMensajeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const cuerpo = error.error as Partial<ErrorRespuesta> | undefined;
      if (cuerpo && typeof cuerpo.mensaje === 'string' && cuerpo.mensaje.trim() !== '') {
        return cuerpo.mensaje;
      }
    }
    return 'No se ha podido guardar la contraseña en este momento. Inténtalo de nuevo.';
  }
}
