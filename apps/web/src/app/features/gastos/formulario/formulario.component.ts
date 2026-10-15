import {
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';

import type { GastoEntrada } from '@gastos/shared';

import { AuthService } from '../../../core/auth/auth.service';
import { CatalogosService } from '../../../core/catalogos.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { CategoriaSelectorComponent } from '../categoria-selector/categoria-selector.component';
import { GastosStore } from '../gastos.store';

/**
 * Devuelve la fecha actual en la zona horaria del servidor ('Europe/Madrid') en formato ISO 'YYYY-MM-DD' (C7, RF-077).
 */
export function obtenerFechaHoy(
  zonaHoraria = 'Europe/Madrid',
  fecha: Date = new Date(),
): string {
  const formateador = new Intl.DateTimeFormat('en-CA', {
    timeZone: zonaHoraria,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formateador.format(fecha);
}

/**
 * Expresión regular que admite importes enteros o decimales con coma o punto, hasta 6 decimales.
 * No admite signo negativo, notación científica ni caracteres extraños.
 */
const PATRON_IMPORTE = /^(0|[1-9]\d{0,9})([.,]\d{1,6})?$/;

/**
 * Normaliza el separador decimal del importe (coma a punto) y elimina espacios (Principio III).
 * El redondeo a dos decimales con exactitud BigInt se ejecuta exclusivamente en el servidor conforme a RN-012.
 */
export function normalizarImporteCadena(valor: string): string {
  return valor.trim().replace(/\s/g, '').replace(',', '.');
}

/**
 * Validador síncrono para asegurar que la fecha no sea futura (RF-077).
 */
export function validadorFechaNoFutura(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;
  const hoy = obtenerFechaHoy();
  return control.value > hoy ? { fechaFutura: true } : null;
}

/**
 * Validador de importe mayor que cero sin coerción a coma flotante ni number (Principio III, B2).
 */
export function validadorImporteMayorQueCero(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return { requerido: true };
  const limpio = String(control.value).trim().replace(/\s/g, '');
  if (!PATRON_IMPORTE.test(limpio)) {
    return { importeInvalido: true };
  }
  const normalizado = limpio.replace(',', '.');
  const [enteraStr, decimalStr = ''] = normalizado.split('.');
  try {
    const entera = BigInt(enteraStr);
    const decimal = BigInt(decimalStr || '0');
    if (entera === 0n && decimal === 0n) {
      return { importeInvalido: true };
    }
    return null;
  } catch {
    return { importeInvalido: true };
  }
}

/**
 * Formulario de gasto en modo alta (T074, T075, RF-070 a RF-080).
 * La fecha se propone por defecto como hoy y no permite elegir fechas futuras (RF-076, RF-077).
 * No hay selector de moneda: se hereda del perfil del usuario (RF-078).
 * Cancelar vuelve a la lista sin registrar; guardar lleva al panel tras persistir (RF-079, RF-080).
 */
@Component({
  selector: 'app-gasto-formulario',
  standalone: true,
  imports: [ReactiveFormsModule, CategoriaSelectorComponent],
  template: `
    <div class="min-h-screen bg-surface font-body-md text-on-surface antialiased flex flex-col relative">
      <!-- Cabecera con botón de retroceso / cancelar y título (DESIGN.md §8, §9) -->
      <header
        class="fixed top-0 inset-x-0 z-30 bg-surface/85 backdrop-blur-xl shadow-sm pt-safe"
      >
        <div class="h-16 px-margin flex items-center justify-between max-w-lg mx-auto">
          <div class="flex items-center gap-space-sm">
            <button
              type="button"
              (click)="cancelar()"
              aria-label="Volver sin guardar"
              class="w-11 h-11 -ml-2 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-container-low transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
              data-testid="btn-volver"
            >
              <svg
                class="w-6 h-6 stroke-current fill-none stroke-[1.75]"
                viewBox="0 0 24 24"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
            </button>
            <h1 class="font-headline-sm text-headline-sm text-on-surface font-semibold">
              Nuevo gasto
            </h1>
          </div>
          <!-- Botón de cancelar con objetivo táctil de 44x44px (C6, DESIGN.md §5) -->
          <button
            type="button"
            (click)="cancelar()"
            class="min-h-[44px] min-w-[44px] px-3 inline-flex items-center justify-center font-label-md text-label-md text-tertiary hover:text-on-surface transition-colors focus:outline-none"
            data-testid="btn-cancelar"
          >
            Cancelar
          </button>
        </div>
      </header>

      <!-- Formulario de alta -->
      <main class="flex-1 flex flex-col relative w-full max-w-lg mx-auto px-margin pt-20 pb-safe">
        <form
          [formGroup]="form"
          (ngSubmit)="guardar()"
          class="flex flex-col gap-4 pb-24"
          novalidate
        >
          <!-- Tarjeta destacada de importe (DESIGN.md §8, 06-nuevo-gasto.html) -->
          <section
            class="rounded-xl bg-surface-container-lowest p-6 shadow-sm flex flex-col items-center justify-center relative border border-transparent transition-all"
            [class.border-[1.5px]]="importeTocadoYConError()"
            [class.border-error]="importeTocadoYConError()"
          >
            <!-- Sin mayúsculas sostenidas según DESIGN.md §4 -->
            <span
              class="font-caption text-caption text-tertiary tracking-wider mb-2 font-medium"
            >
              Importe del gasto
            </span>
            <div class="flex items-baseline justify-center gap-1.5 w-full">
              <input
                id="campo-importe"
                type="text"
                inputmode="decimal"
                formControlName="importe"
                placeholder="0,00"
                aria-label="Importe en la moneda de tu cuenta"
                class="w-full text-center bg-transparent border-0 outline-none text-on-surface font-numeric-hero text-numeric-hero font-semibold tracking-tight placeholder:text-surface-dim tabular-nums focus:ring-0 focus:outline-none caret-primary p-0"
                data-testid="input-importe"
              />
              <span
                class="font-numeric-hero text-numeric-hero font-semibold text-primary select-none pointer-events-none"
              >
                {{ simboloMoneda() }}
              </span>
            </div>

            @if (importeTocadoYConError()) {
              <p
                class="font-body-sm text-body-sm text-on-error-container mt-2"
                data-testid="error-importe"
              >
                El importe debe ser mayor que cero.
              </p>
            }
          </section>

          <!-- Campo Descripción (RF-070, DESIGN.md §8) -->
          <div class="flex flex-col gap-1.5">
            <label
              for="campo-descripcion"
              class="font-label-md text-label-md text-on-surface font-medium"
            >
              Descripción
            </label>
            <div
              class="relative flex items-center h-12 bg-surface-container-lowest rounded-xl shadow-sm px-4 border"
              [class.border-[1.5px]]="descripcionTocadaYConError()"
              [class.border-error]="descripcionTocadaYConError()"
              [class.border-outline]="!descripcionTocadaYConError()"
              [class.focus-within:border-[1.5px]]="!descripcionTocadaYConError()"
              [class.focus-within:border-primary]="!descripcionTocadaYConError()"
            >
              <input
                id="campo-descripcion"
                type="text"
                maxlength="120"
                formControlName="dscGasto"
                placeholder="¿En qué has gastado?"
                class="w-full h-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface placeholder:text-outline-variant pr-8 focus:ring-0 focus:outline-none"
                data-testid="input-descripcion"
              />
            </div>
            @if (descripcionTocadaYConError()) {
              <p
                class="font-body-sm text-body-sm text-on-error-container"
                data-testid="error-descripcion"
              >
                La descripción no puede estar vacía.
              </p>
            }
          </div>

          <!-- Campo Fecha: por defecto hoy, max hoy, no permite futuras (RF-076, RF-077) -->
          <div class="flex flex-col gap-1.5">
            <label
              for="campo-fecha"
              class="font-label-md text-label-md text-on-surface font-medium"
            >
              Fecha
            </label>
            <div
              class="relative flex items-center h-12 bg-surface-container-lowest rounded-xl shadow-sm px-4 border"
              [class.border-[1.5px]]="fechaTocadaYConError()"
              [class.border-error]="fechaTocadaYConError()"
              [class.border-outline]="!fechaTocadaYConError()"
              [class.focus-within:border-[1.5px]]="!fechaTocadaYConError()"
              [class.focus-within:border-primary]="!fechaTocadaYConError()"
            >
              <input
                id="campo-fecha"
                type="date"
                [max]="fechaHoy"
                formControlName="fechaGasto"
                class="w-full h-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface focus:ring-0 focus:outline-none cursor-pointer"
                data-testid="input-fecha"
              />
            </div>
            @if (fechaTocadaYConError()) {
              <p
                class="font-body-sm text-body-sm text-on-error-container"
                data-testid="error-fecha"
              >
                La fecha no puede ser posterior a hoy.
              </p>
            }
          </div>

          <!-- Selectores de categoría en cascada en memoria (T073, RF-071, RF-072, RF-073) -->
          <app-categoria-selector
            formControlName="codCategoria"
            data-testid="selector-categoria"
          />
          @if (categoriaTocadaYConError()) {
            <p
              class="font-body-sm text-body-sm text-on-error-container -mt-2"
              data-testid="error-categoria"
            >
              Debes seleccionar al menos una categoría principal.
            </p>
          }

          <!-- Botón de guardar (RF-080, DESIGN.md §8) -->
          <div class="mt-4 flex flex-col gap-3">
            <button
              type="submit"
              [disabled]="guardando()"
              class="w-full h-12 rounded-xl bg-primary text-on-primary font-label-md text-label-md flex items-center justify-center transition-all active:scale-95 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-45"
              data-testid="btn-guardar-gasto"
            >
              {{ guardando() ? 'Guardando...' : 'Guardar gasto' }}
            </button>
          </div>
        </form>
      </main>
    </div>
  `,
})
export class FormularioComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly gastosStore = inject(GastosStore);
  private readonly authService = inject(AuthService);
  private readonly catalogosService = inject(CatalogosService);
  private readonly notificacionService = inject(NotificacionService);

  get fechaHoy(): string {
    return obtenerFechaHoy();
  }

  readonly guardando = signal<boolean>(false);

  readonly form: FormGroup = this.fb.group({
    importe: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, validadorImporteMayorQueCero],
    }),
    dscGasto: new FormControl<string>('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.maxLength(120),
        Validators.pattern(/^(?!\s*$).+/),
      ],
    }),
    fechaGasto: new FormControl<string>(obtenerFechaHoy(), {
      nonNullable: true,
      validators: [Validators.required, validadorFechaNoFutura],
    }),
    codCategoria: new FormControl<number | null>(null, {
      validators: [Validators.required],
    }),
  });

  // Símbolo de la moneda heredada del perfil o almacén desde el catálogo central (M1, RF-078)
  readonly simboloMoneda = computed<string>(() => {
    const cod =
      this.authService.usuarioActual()?.codMoneda ??
      this.gastosStore.codMoneda();
    const monedaEncontrada = this.catalogosService
      .monedas()
      .find((m) => m.codMoneda === cod);
    return monedaEncontrada?.simbolo ?? cod;
  });

  ngOnInit(): void {
    void this.catalogosService.cargarCatalogos();
  }

  importeTocadoYConError(): boolean {
    const c = this.form.get('importe');
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  descripcionTocadaYConError(): boolean {
    const c = this.form.get('dscGasto');
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  fechaTocadaYConError(): boolean {
    const c = this.form.get('fechaGasto');
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  categoriaTocadaYConError(): boolean {
    const c = this.form.get('codCategoria');
    return !!(c && c.invalid && (c.dirty || c.touched));
  }

  cancelar(): void {
    void this.router.navigate(['/gastos']);
  }

  async guardar(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { importe, dscGasto, fechaGasto, codCategoria } = this.form.getRawValue();

    const valueGasto = normalizarImporteCadena(importe);

    const entrada: GastoEntrada = {
      dscGasto: dscGasto.trim(),
      valueGasto,
      fechaGasto,
      codCategoria: codCategoria!,
    };

    this.guardando.set(true);
    try {
      await this.gastosStore.crearGasto(entrada);
      this.notificacionService.mostrarExito('Gasto guardado correctamente');
      void this.router.navigate(['/gastos']);
    } catch {
      this.notificacionService.mostrarError(
        'No se ha podido guardar el gasto. Inténtalo de nuevo.',
      );
    } finally {
      this.guardando.set(false);
    }
  }
}
