import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { type ErrorRespuesta, type RegistroPeticion } from '@gastos/shared';

import { AuthService } from '../../core/auth/auth.service';
import { CatalogosService } from '../../core/catalogos.service';
import { BotonComponent } from '../../shared/boton/boton.component';
import { FocoCampoDirective } from '../../shared/foco-campo.directive';
import {
  FormFieldComponent,
  obtenerClasesControlFormulario,
} from '../../shared/form-field/form-field.component';
import { IconoComponent } from '../../shared/iconos';
import { LogoComponent } from '../../shared/logo/logo.component';
import { MensajeComponent } from '../../shared/mensaje/mensaje.component';
import { SelectorComponent, type OpcionSelector } from '../../shared/selector/selector.component';
import { debeMostrarError } from '../../shared/validacion';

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
 * Vista de creación de cuenta según DESIGN.md §9.6 (T260, RF-003, RF-010 a RF-017, RF-188, RF-199).
 * - Escritorio: fondo melocoton-suave, caja tarjeta centrada de 620 px, radio 24 px (rounded-hoja),
 *   borde divisor y sombra de menú; seis campos de dos en dos, en el mismo orden:
 *   correo y contraseña, nombre y apellidos, país y moneda.
 * - Móvil: sin caja, sobre lienzo, una columna.
 * - País y moneda con Selector (RF-199, sin controles nativos).
 * - autocomplete, name y tipos correctos en todos los campos.
 */
@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    BotonComponent,
    FormFieldComponent,
    MensajeComponent,
    FocoCampoDirective,
    SelectorComponent,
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
          <span class="lg:hidden text-headline-sm font-semibold text-tinta truncate">Crear cuenta</span>
        </div>
      </header>

      <main class="flex-1 flex flex-col justify-center items-center w-full px-margen-movil pb-safe pb-8">
        <!-- Medida exacta de DESIGN.md §9.6: caja de 620 px en escritorio con radio 24 px (rounded-hoja), borde divisor y sombra menú -->
        <div
          class="w-full max-w-md lg:max-w-[620px] lg:w-[620px] mx-auto bg-transparent lg:bg-tarjeta lg:rounded-hoja lg:border lg:border-divisor lg:shadow-menu lg:p-7.5 flex flex-col"
        >
          <div class="pt-2 pb-6 lg:pt-0">
            <h1 class="text-display-md font-bold text-tinta tracking-tight">Crea tu cuenta</h1>
          </div>

          @if (catalogosService.errorCarga()) {
            <div class="mb-4 flex flex-col gap-1">
              <app-mensaje tipo="error" [texto]="catalogosService.errorCarga()" />
              <button
                type="button"
                class="text-tinta font-semibold text-label-md underline self-start min-h-11 min-w-11 inline-flex items-center cursor-pointer"
                (click)="reintentarCatalogos()"
              >
                Reintentar carga de catálogos
              </button>
            </div>
          }

          <form
            class="flex flex-col gap-4 w-full"
            novalidate
            [formGroup]="formulario"
            (ngSubmit)="enviar()"
          >
            <!-- Cuadrícula responsive: 1 columna en móvil, 2 columnas en escritorio con campos de dos en dos (§9.6) -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <!-- Fila 1: Correo electrónico y Contraseña -->
              <app-form-field
                etiqueta="Correo electrónico"
                idCampo="reg-email"
                [mensajeError]="obtenerErrorEmail()"
              >
                <input
                  id="reg-email"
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
                idCampo="reg-password"
                ayuda="Mínimo 8 caracteres, con una letra, un número y un carácter especial"
                [mensajeError]="obtenerErrorPassword()"
              >
                <div class="relative flex items-center">
                  <input
                    id="reg-password"
                    name="password"
                    [type]="mostrarPassword() ? 'text' : 'password'"
                    formControlName="password"
                    placeholder="••••••••••••"
                    autocomplete="new-password"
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

              <!-- Fila 2: Nombre y Apellidos -->
              <app-form-field
                etiqueta="Nombre"
                idCampo="reg-nombre"
                [mensajeError]="obtenerErrorNombre()"
              >
                <input
                  id="reg-nombre"
                  name="nombre"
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
                  name="apellidos"
                  type="text"
                  formControlName="apellidos"
                  autocomplete="family-name"
                  placeholder="Tus apellidos"
                  [class]="clasesControl(!!obtenerErrorApellidos())"
                />
              </app-form-field>

              <!-- Fila 3: País y Moneda con Selector (RF-199) -->
              <app-form-field
                etiqueta="País"
                idCampo="reg-pais"
                [mensajeError]="obtenerErrorPais()"
              >
                <app-selector
                  idCampo="reg-pais"
                  formControlName="codPais"
                  [opciones]="opcionesPaises()"
                  marcador="Selecciona un país"
                  ariaLabel="País"
                  [ariaDescribedby]="obtenerErrorPais() ? 'reg-pais-error' : null"
                  [tieneError]="!!obtenerErrorPais()"
                  data-testid="select-pais"
                />
              </app-form-field>

              <app-form-field
                etiqueta="Moneda"
                idCampo="reg-moneda"
                ayuda="No podrás cambiarla más adelante"
                [mensajeError]="obtenerErrorMoneda()"
              >
                <app-selector
                  idCampo="reg-moneda"
                  formControlName="codMoneda"
                  [opciones]="opcionesMonedas()"
                  marcador="Selecciona una moneda"
                  ariaLabel="Moneda"
                  [ariaDescribedby]="obtenerErrorMoneda() ? 'reg-moneda-error' : 'reg-moneda-ayuda'"
                  [tieneError]="!!obtenerErrorMoneda()"
                  data-testid="select-moneda"
                />
              </app-form-field>
            </div>

            <app-mensaje tipo="error" [texto]="errorServidor()" />

            <div class="pt-2">
              <app-boton
                tipo="submit"
                variante="primario"
                [anchoCompleto]="true"
                clase="min-h-12 text-label-md"
                [estaDeshabilitado]="enviando() || !catalogosService.cargados()"
              >
                Crear cuenta
              </app-boton>
            </div>
          </form>

          <div class="mt-6 flex justify-center">
            <p class="text-body-md text-texto-2 flex items-center">
              ¿Ya tienes cuenta?
              <a
                routerLink="/login"
                class="min-h-11 min-w-11 inline-flex items-center justify-center px-1 text-label-md text-tinta font-semibold ml-1 hover:underline underline-offset-3"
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
  readonly mostrarPassword = signal(false);
  readonly enviando = signal(false);
  readonly errorServidor = signal<string | null>(null);
  private readonly intentoEnvio = signal(false);

  readonly opcionesPaises = computed<readonly OpcionSelector<string>[]>(() =>
    this.catalogosService.paises().map((p) => ({
      valor: p.codPais,
      etiqueta: p.dscPais,
    })),
  );

  readonly opcionesMonedas = computed<readonly OpcionSelector<string>[]>(() =>
    this.catalogosService.monedas().map((m) => ({
      valor: m.codMoneda,
      etiqueta: `${m.dscMoneda} (${m.simbolo})`,
    })),
  );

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
    if (control.hasError('email') || control.hasError('maxlength')) {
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
    // Vacío o solo espacios: no es un error hasta que se intenta enviar (BU-010)
    if (control.value.trim().length === 0) {
      return this.intentoEnvio() ? 'Introduce tu nombre' : null;
    }
    if (!debeMostrarError(control, this.intentoEnvio())) {
      return null;
    }
    if (control.hasError('maxlength')) {
      return 'El nombre no puede superar los 80 caracteres';
    }
    return null;
  }

  obtenerErrorApellidos(): string | null {
    const control = this.formulario.controls.apellidos;
    if (!debeMostrarError(control, this.intentoEnvio())) {
      return null;
    }
    if (control.hasError('maxlength')) {
      return 'Los apellidos no pueden superar los 120 caracteres';
    }
    return null;
  }

  obtenerErrorPais(): string | null {
    const control = this.formulario.controls.codPais;
    if (!debeMostrarError(control, this.intentoEnvio())) {
      return null;
    }
    return 'Selecciona un país';
  }

  obtenerErrorMoneda(): string | null {
    const control = this.formulario.controls.codMoneda;
    if (!debeMostrarError(control, this.intentoEnvio())) {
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

    const datos: RegistroPeticion = {
      email: valores.email.trim().toLowerCase(),
      password: valores.password.trim(),
      nombre: valores.nombre.trim(),
      apellidos: apellidosLimpios.length > 0 ? apellidosLimpios : null,
      codPais: valores.codPais,
      codMoneda: valores.codMoneda,
    };

    this.enviando.set(true);
    try {
      await firstValueFrom(this.authService.registrar(datos));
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
      if (error.status === 409) {
        return 'Ya existe una cuenta con ese correo electrónico';
      }
    }
    return 'No se ha podido crear la cuenta en este momento. Inténtalo de nuevo.';
  }
}
