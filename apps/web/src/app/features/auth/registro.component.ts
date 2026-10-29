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

import { OPCIONES_SEXO, type ErrorRespuesta, type RegistroPeticion } from '@gastos/shared';

import { AuthService } from '../../core/auth/auth.service';
import { CatalogosService } from '../../core/catalogos.service';
import { BotonComponent } from '../../shared/boton/boton.component';
import {
  FormFieldComponent,
  obtenerClasesControlFormulario,
} from '../../shared/form-field/form-field.component';
import { MensajeComponent } from '../../shared/mensaje/mensaje.component';

/**
 * Validador de contraseña conforme a RN-001 y RF-014:
 * - Entre 8 y 64 caracteres (descartando espacios iniciales y finales).
 * - Al menos una letra, un número y un carácter especial ASCII imprimible.
 * Devuelve la lista de requisitos incumplidos para informar con precisión al usuario (RF-014).
 */
export function validarPasswordRn001(control: AbstractControl): ValidationErrors | null {
  const valorBruto = typeof control.value === 'string' ? control.value : '';
  const valor = valorBruto.trim();

  if (valor.length === 0) {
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
    incumplimientos.push('una letra');
  }
  if (!/[0-9]/.test(valor)) {
    incumplimientos.push('un número');
  }
  if (!/[\x21-\x2f\x3a-\x40\x5b-\x60\x7b-\x7e]/.test(valor)) {
    incumplimientos.push('un carácter especial');
  }

  if (incumplimientos.length > 0) {
    return { rn001: incumplimientos };
  }

  return null;
}

/**
 * Vista de creación de cuenta con formulario reactivo y catálogos en memoria (T059, RF-003, RF-010 a RF-017).
 */
@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink, BotonComponent, FormFieldComponent, MensajeComponent],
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
          <h1 class="font-headline-sm text-headline-sm text-on-surface truncate">Crear cuenta</h1>
        </div>
      </header>

      <main class="flex-1 flex flex-col w-full px-margin pb-safe pb-space-xl">
        <div class="flex flex-col w-full max-w-md mx-auto">
          <div class="pt-space-lg pb-space-lg">
            <h2 class="font-headline-lg text-headline-lg text-on-surface">Crea tu cuenta</h2>
          </div>

          @if (catalogosService.errorCarga()) {
            <div class="mb-space-md flex flex-col gap-space-xs">
              <app-mensaje tipo="error" [texto]="catalogosService.errorCarga()" />
              <button
                type="button"
                class="text-secondary font-label-md text-label-md underline self-start min-h-[44px] min-w-[44px] inline-flex items-center cursor-pointer"
                (click)="reintentarCatalogos()"
              >
                Reintentar carga de catálogos
              </button>
            </div>
          }

          <form
            class="flex flex-col gap-space-md w-full"
            novalidate
            [formGroup]="formulario"
            (ngSubmit)="enviar()"
          >
            <app-form-field
              etiqueta="Correo electrónico"
              idCampo="reg-email"
              [mensajeError]="obtenerErrorEmail()"
            >
              <input
                id="reg-email"
                type="email"
                formControlName="email"
                autocomplete="email"
                placeholder="tu@correo.com"
                [class]="clasesControl(!!obtenerErrorEmail())"
              />
            </app-form-field>

            <app-form-field
              etiqueta="Contraseña"
              idCampo="reg-password"
              ayuda="Mínimo 8 caracteres, con una letra, un número y un carácter especial"
              [mensajeError]="obtenerErrorPassword()"
            >
              <div class="relative flex items-center">
                <input
                  id="reg-password"
                  [type]="mostrarPassword() ? 'text' : 'password'"
                  formControlName="password"
                  placeholder="••••••••••••"
                  autocomplete="new-password"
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

            <app-form-field
              etiqueta="Nombre"
              idCampo="reg-nombre"
              [mensajeError]="obtenerErrorNombre()"
            >
              <input
                id="reg-nombre"
                type="text"
                formControlName="nombre"
                autocomplete="given-name"
                placeholder="Tu nombre de pila"
                [class]="clasesControl(!!obtenerErrorNombre())"
              />
            </app-form-field>

            <app-form-field
              etiqueta="Apellidos"
              idCampo="reg-apellidos"
              [esOpcional]="true"
              [mensajeError]="obtenerErrorApellidos()"
            >
              <input
                id="reg-apellidos"
                type="text"
                formControlName="apellidos"
                autocomplete="family-name"
                placeholder="Tus apellidos"
                [class]="clasesControl(!!obtenerErrorApellidos())"
              />
            </app-form-field>

            <app-form-field etiqueta="País" idCampo="reg-pais" [mensajeError]="obtenerErrorPais()">
              <div class="relative flex items-center">
                <select
                  id="reg-pais"
                  formControlName="codPais"
                  [class]="
                    clasesControl(!!obtenerErrorPais()) + ' appearance-none pr-11 cursor-pointer'
                  "
                >
                  @for (pais of catalogosService.paises(); track pais.codPais) {
                    <option [value]="pais.codPais">{{ pais.dscPais }}</option>
                  }
                </select>
                <span
                  class="absolute right-3.5 flex items-center pointer-events-none text-tertiary"
                  aria-hidden="true"
                >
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
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </div>
            </app-form-field>

            <app-form-field
              etiqueta="Moneda"
              idCampo="reg-moneda"
              ayuda="No podrás cambiarla más adelante"
              [mensajeError]="obtenerErrorMoneda()"
            >
              <div class="relative flex items-center">
                <select
                  id="reg-moneda"
                  formControlName="codMoneda"
                  [class]="
                    clasesControl(!!obtenerErrorMoneda()) + ' appearance-none pr-11 cursor-pointer'
                  "
                >
                  @for (moneda of catalogosService.monedas(); track moneda.codMoneda) {
                    <option [value]="moneda.codMoneda">
                      {{ moneda.dscMoneda }} ({{ moneda.simbolo }})
                    </option>
                  }
                </select>
                <span
                  class="absolute right-3.5 flex items-center pointer-events-none text-tertiary"
                  aria-hidden="true"
                >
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
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </div>
            </app-form-field>

            <app-form-field etiqueta="Sexo" idCampo="reg-sexo" [esOpcional]="true">
              <div class="relative flex items-center">
                <select
                  id="reg-sexo"
                  formControlName="codSexo"
                  [class]="clasesControl(false) + ' appearance-none pr-11 cursor-pointer'"
                >
                  <option value="">Prefiero no indicarlo</option>
                  @for (opcion of opcionesSexo; track opcion.codigo) {
                    <option [value]="opcion.codigo">{{ opcion.descripcion }}</option>
                  }
                </select>
                <span
                  class="absolute right-3.5 flex items-center pointer-events-none text-tertiary"
                  aria-hidden="true"
                >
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
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </div>
            </app-form-field>

            <app-mensaje tipo="error" [texto]="errorServidor()" />

            <div class="pt-space-sm">
              <app-boton
                tipo="submit"
                variante="primario"
                [estaDeshabilitado]="enviando() || !catalogosService.cargados()"
              >
                Crear cuenta
              </app-boton>
            </div>
          </form>

          <div class="mt-space-lg flex justify-center">
            <p class="font-body-md text-body-md text-tertiary flex items-center">
              ¿Ya tienes cuenta?
              <a
                routerLink="/login"
                class="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-space-xs font-label-md text-label-md text-secondary font-semibold ml-space-xs hover:underline"
              >
                Entrar
              </a>
            </p>
          </div>
        </div>
      </main>
    </div>
  `,
})
export class RegistroComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  readonly catalogosService = inject(CatalogosService);

  readonly opcionesSexo = OPCIONES_SEXO;
  readonly mostrarPassword = signal(false);
  readonly enviando = signal(false);
  readonly errorServidor = signal<string | null>(null);
  private readonly intentoEnvio = signal(false);

  reintentarCatalogos(): void {
    void this.catalogosService.cargarCatalogos();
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
          if (valor.length > 254) {
            return { maxlength: true };
          }
          return Validators.email({ value: valor } as AbstractControl);
        },
      ],
    ],
    password: ['', [validarPasswordRn001]],
    nombre: ['', [Validators.required, Validators.maxLength(80)]],
    apellidos: ['', [Validators.maxLength(120)]],
    codPais: ['ES', [Validators.required]],
    codMoneda: ['EUR', [Validators.required]],
    codSexo: [''],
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
    if (!control.invalid || (!control.touched && !this.intentoEnvio())) {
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

  obtenerErrorPassword(): string | null {
    const control = this.formulario.controls.password;
    if (!control.invalid || (!control.touched && !this.intentoEnvio())) {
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

  obtenerErrorNombre(): string | null {
    const control = this.formulario.controls.nombre;
    const vacioTrasRecorte =
      (control.touched || this.intentoEnvio()) && control.value.trim().length === 0;
    if (!control.invalid && !vacioTrasRecorte) {
      return null;
    }
    if (!control.touched && !this.intentoEnvio()) {
      return null;
    }
    if (control.hasError('required') || vacioTrasRecorte) {
      return 'Introduce tu nombre';
    }
    if (control.hasError('maxlength')) {
      return 'El nombre no puede superar los 80 caracteres';
    }
    return null;
  }

  obtenerErrorApellidos(): string | null {
    const control = this.formulario.controls.apellidos;
    if (!control.invalid || (!control.touched && !this.intentoEnvio())) {
      return null;
    }
    if (control.hasError('maxlength')) {
      return 'Los apellidos no pueden superar los 120 caracteres';
    }
    return null;
  }

  obtenerErrorPais(): string | null {
    const control = this.formulario.controls.codPais;
    if (!control.invalid || (!control.touched && !this.intentoEnvio())) {
      return null;
    }
    return 'Selecciona un país';
  }

  obtenerErrorMoneda(): string | null {
    const control = this.formulario.controls.codMoneda;
    if (!control.invalid || (!control.touched && !this.intentoEnvio())) {
      return null;
    }
    return 'Selecciona una moneda';
  }

  async enviar(): Promise<void> {
    this.intentoEnvio.set(true);
    this.errorServidor.set(null);

    const valores = this.formulario.getRawValue();
    if (this.formulario.invalid || valores.nombre.trim().length === 0) {
      this.formulario.markAllAsTouched();
      return;
    }

    const apellidosLimpios = valores.apellidos.trim();
    const codSexoNumero =
      valores.codSexo === '1' || valores.codSexo === '2' || valores.codSexo === '3'
        ? Number(valores.codSexo)
        : null;

    const datos: RegistroPeticion = {
      email: valores.email.trim().toLowerCase(),
      password: valores.password.trim(),
      nombre: valores.nombre.trim(),
      apellidos: apellidosLimpios.length > 0 ? apellidosLimpios : null,
      codPais: valores.codPais,
      codMoneda: valores.codMoneda,
      codSexo: codSexoNumero,
    };

    this.enviando.set(true);
    try {
      await firstValueFrom(this.authService.registrar(datos));
      await this.router.navigateByUrl('/gastos');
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
      if (error.status === 409) {
        return 'Ya existe una cuenta con ese correo electrónico';
      }
    }
    return 'No se ha podido crear la cuenta en este momento. Inténtalo de nuevo.';
  }
}
