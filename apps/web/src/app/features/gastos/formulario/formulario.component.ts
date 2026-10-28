import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import type { ErrorRespuesta, Gasto, GastoActualizacion, GastoEntrada } from '@gastos/shared';

import { AuthService } from '../../../core/auth/auth.service';
import { CatalogosService } from '../../../core/catalogos.service';
import { ConfirmService } from '../../../core/ui/confirm.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { ImportePipe } from '../../../shared/importe.pipe';
import { CategoriaSelectorComponent } from '../categoria-selector/categoria-selector.component';
import { GastosStore } from '../gastos.store';

/**
 * Devuelve la fecha actual en la zona horaria del servidor ('Europe/Madrid') en formato ISO 'YYYY-MM-DD' (C7, RF-077).
 */
export function obtenerFechaHoy(zonaHoraria = 'Europe/Madrid', fecha: Date = new Date()): string {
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
/**
 * Devuelve el mensaje del servidor en los errores 4xx, pensado para mostrarse (ErrorRespuesta.mensaje),
 * y el genérico en los demás casos: red, 5xx, o 401 (lo gestiona el interceptor de refresco) (EM-035).
 */
export function mensajeDeError(error: unknown, generico: string): string {
  if (
    error instanceof HttpErrorResponse &&
    error.status >= 400 &&
    error.status < 500 &&
    error.status !== 401
  ) {
    const mensaje = (error.error as Partial<ErrorRespuesta> | null)?.mensaje;
    if (typeof mensaje === 'string' && mensaje.trim() !== '') {
      return mensaje;
    }
  }
  return generico;
}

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

export type ModoFormulario = 'alta' | 'consulta' | 'edicion';

/**
 * Formulario de gasto con tres modos de operación (alta, consulta y edición) (RF-070 a RF-080, RF-090 a RF-093).
 * - En modo alta: campos vacíos, fecha hoy, validaciones de alta y botón "Guardar gasto".
 * - En modo consulta: campos cargados por identificador, bloqueados para evitar modificaciones accidentales y botón "Editar" (RF-090).
 * - En modo edición: campos desbloqueados, validaciones de alta y botón "Guardar cambios" (RF-091, RF-092).
 */
@Component({
  selector: 'app-gasto-formulario',
  standalone: true,
  imports: [ReactiveFormsModule, CategoriaSelectorComponent],
  template: `
    <div
      class="min-h-screen bg-surface font-body-md text-on-surface antialiased flex flex-col relative"
    >
      <!-- Cabecera con título adaptable y botones de navegación (DESIGN.md §8, §9) -->
      <header class="fixed top-0 inset-x-0 z-30 bg-surface/85 backdrop-blur-xl shadow-sm pt-safe">
        <div class="h-16 px-margin flex items-center justify-between max-w-lg mx-auto">
          <div class="flex items-center gap-space-sm">
            <button
              type="button"
              (click)="cancelar()"
              [attr.aria-label]="modo() === 'consulta' ? 'Volver' : 'Cancelar'"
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
            <h1
              class="font-headline-sm text-headline-sm text-on-surface font-semibold"
              data-testid="titulo-formulario"
            >
              {{ tituloVista() }}
            </h1>
          </div>

          @if (modo() !== 'consulta') {
            <button
              type="button"
              (click)="cancelar()"
              class="min-h-[44px] min-w-[44px] px-3 inline-flex items-center justify-center font-label-md text-label-md text-tertiary hover:text-on-surface transition-colors focus:outline-none"
              data-testid="btn-cancelar"
            >
              Cancelar
            </button>
          }
        </div>
      </header>

      <!-- Contenido principal -->
      <main class="flex-1 flex flex-col relative w-full max-w-lg mx-auto px-margin pt-20 pb-safe">
        @if (cargandoDetalle()) {
          <div
            class="flex flex-col items-center justify-center py-20 text-tertiary"
            data-testid="indicador-cargando"
          >
            <svg
              class="w-8 h-8 animate-spin stroke-current fill-none stroke-[2]"
              viewBox="0 0 24 24"
            >
              <circle class="opacity-25" cx="12" cy="12" r="10"></circle>
              <path class="opacity-75" d="M4 12a8 8 0 018-8v8H4z" fill="currentColor"></path>
            </svg>
            <p class="font-body-md text-body-md mt-3">Cargando gasto...</p>
          </div>
        } @else {
          <form
            [formGroup]="form"
            (ngSubmit)="guardar()"
            class="flex flex-col gap-4 pb-24"
            novalidate
          >
            <!-- Tarjeta destacada de importe (DESIGN.md §8, 06-nuevo-gasto.html, 07-detalle-gasto.html) -->
            <section
              class="rounded-xl bg-surface-container-lowest p-6 shadow-sm flex flex-col items-center justify-center relative border border-transparent transition-all"
              [class.border-[1.5px]]="importeTocadoYConError()"
              [class.border-error]="importeTocadoYConError()"
            >
              <span class="font-caption text-caption text-tertiary tracking-wider mb-2 font-medium">
                Importe del gasto
              </span>
              <div class="flex items-baseline justify-center gap-1.5 w-full">
                <input
                  id="campo-importe"
                  type="text"
                  inputmode="decimal"
                  formControlName="importe"
                  placeholder="0,00"
                  [readOnly]="modo() === 'consulta'"
                  aria-label="Importe en la moneda de tu cuenta"
                  class="w-full min-h-[44px] text-center bg-transparent border-0 outline-none text-on-surface font-numeric-hero text-numeric-hero font-semibold tracking-tight placeholder:text-surface-dim tabular-nums focus:ring-0 focus:outline-none caret-primary p-0 disabled:opacity-100 disabled:cursor-default"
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

            <!-- Campo Descripción (RF-070, RF-090, DESIGN.md §8) -->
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
                [class.focus-within:border-[1.5px]]="
                  !descripcionTocadaYConError() && modo() !== 'consulta'
                "
                [class.focus-within:border-primary]="
                  !descripcionTocadaYConError() && modo() !== 'consulta'
                "
                [class.opacity-70]="modo() === 'consulta'"
              >
                <input
                  id="campo-descripcion"
                  type="text"
                  maxlength="120"
                  formControlName="dscGasto"
                  placeholder="¿En qué has gastado?"
                  [readOnly]="modo() === 'consulta'"
                  class="w-full h-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface placeholder:text-outline-variant pr-8 focus:ring-0 focus:outline-none disabled:cursor-default"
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

            <!-- Campo Fecha (RF-076, RF-077, RF-090) -->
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
                [class.focus-within:border-[1.5px]]="
                  !fechaTocadaYConError() && modo() !== 'consulta'
                "
                [class.focus-within:border-primary]="
                  !fechaTocadaYConError() && modo() !== 'consulta'
                "
                [class.opacity-70]="modo() === 'consulta'"
              >
                <input
                  id="campo-fecha"
                  type="date"
                  [max]="fechaHoy"
                  formControlName="fechaGasto"
                  [readOnly]="modo() === 'consulta'"
                  class="w-full h-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface focus:ring-0 focus:outline-none cursor-pointer disabled:cursor-default"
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

            <!-- Selectores de categoría en cascada (T073, RF-071 a RF-073, RF-090) -->
            <app-categoria-selector
              formControlName="codCategoria"
              [deshabilitado]="modo() === 'consulta'"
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

            <!-- Botones de acción según el modo activo -->
            @if (modo() === 'consulta') {
              <div class="mt-4 flex flex-col gap-3">
                <button
                  type="button"
                  (click)="activarEdicion()"
                  class="w-full h-12 rounded-xl bg-primary text-on-primary font-label-md text-label-md flex items-center justify-center transition-all active:scale-95 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                  data-testid="btn-activar-edicion"
                >
                  Editar
                </button>
                <button
                  type="button"
                  (click)="confirmarYEliminar()"
                  class="w-full h-11 rounded-xl text-error hover:bg-error-container/20 font-label-md text-label-md flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-error"
                  data-testid="btn-eliminar-gasto"
                >
                  Eliminar gasto
                </button>
              </div>
            } @else if (modo() === 'edicion') {
              <div class="mt-4 flex flex-col gap-3">
                <button
                  type="submit"
                  [disabled]="guardando()"
                  class="w-full h-12 rounded-xl bg-primary text-on-primary font-label-md text-label-md flex items-center justify-center transition-all active:scale-95 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-45"
                  data-testid="btn-guardar-edicion"
                >
                  {{ guardando() ? 'Guardando...' : 'Guardar cambios' }}
                </button>
                <button
                  type="button"
                  (click)="cancelar()"
                  class="w-full h-11 text-tertiary hover:text-on-surface font-label-md text-label-md flex items-center justify-center transition-colors active:opacity-70"
                  data-testid="btn-cancelar-edicion"
                >
                  Cancelar
                </button>
              </div>
            } @else {
              <!-- Modo alta -->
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
            }
          </form>
        }
      </main>
    </div>
  `,
})
export class FormularioComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly gastosStore = inject(GastosStore);
  private readonly authService = inject(AuthService);
  private readonly catalogosService = inject(CatalogosService);
  private readonly notificacionService = inject(NotificacionService);
  private readonly confirmService = inject(ConfirmService);
  private readonly importePipe = new ImportePipe();

  get fechaHoy(): string {
    return obtenerFechaHoy();
  }

  readonly modo = signal<ModoFormulario>('alta');
  readonly idGasto = signal<number | null>(null);
  readonly gastoActual = signal<Gasto | null>(null);
  readonly cargandoDetalle = signal<boolean>(false);
  readonly guardando = signal<boolean>(false);

  readonly tituloVista = computed<string>(() => {
    switch (this.modo()) {
      case 'alta':
        return 'Nuevo gasto';
      case 'consulta':
        return 'Detalle de gasto';
      case 'edicion':
        return 'Editar gasto';
    }
  });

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

  // Símbolo de la moneda: conserva la del gasto si existe (RN-008), o la del usuario/almacén
  readonly simboloMoneda = computed<string>(() => {
    const cod =
      this.gastoActual()?.codMoneda ??
      this.authService.usuarioActual()?.codMoneda ??
      this.gastosStore.codMoneda();
    const monedaEncontrada = this.catalogosService.monedas().find((m) => m.codMoneda === cod);
    return monedaEncontrada?.simbolo ?? cod;
  });

  ngOnInit(): void {
    void this.catalogosService.cargarCatalogos();

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam !== null) {
      const esEnteroValido = /^\d+$/.test(idParam) && parseInt(idParam, 10) > 0;
      if (!esEnteroValido) {
        this.notificacionService.mostrarError(
          'El gasto solicitado no existe o no tienes acceso a él.',
        );
        void this.router.navigate(['/gastos']);
        return;
      }
      const id = parseInt(idParam, 10);
      this.idGasto.set(id);
      this.modo.set('consulta');
      void this.cargarGasto(id);
    }
  }

  async cargarGasto(id: number): Promise<void> {
    this.cargandoDetalle.set(true);
    try {
      const gasto = await this.gastosStore.obtenerGastoPorId(id);
      this.gastoActual.set(gasto);
      this.form.patchValue({
        importe: ImportePipe.formatearCifra(gasto.valueGasto),
        dscGasto: gasto.dscGasto,
        fechaGasto: gasto.fechaGasto,
        codCategoria: gasto.codCategoria,
      });
      this.form.disable();
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 404) {
        this.notificacionService.mostrarError(
          'El gasto solicitado no existe o no tienes acceso a él.',
        );
      } else {
        this.notificacionService.mostrarError(
          'No se ha podido cargar el gasto. Inténtalo de nuevo.',
        );
      }
      void this.router.navigate(['/gastos']);
    } finally {
      this.cargandoDetalle.set(false);
    }
  }

  activarEdicion(): void {
    this.modo.set('edicion');
    const gasto = this.gastoActual();
    if (gasto) {
      this.form.patchValue({
        importe: gasto.valueGasto,
      });
    }
    this.form.enable();
  }

  cancelar(): void {
    if (this.modo() === 'edicion') {
      const gasto = this.gastoActual();
      if (gasto) {
        this.form.patchValue({
          importe: ImportePipe.formatearCifra(gasto.valueGasto),
          dscGasto: gasto.dscGasto,
          fechaGasto: gasto.fechaGasto,
          codCategoria: gasto.codCategoria,
        });
        this.form.disable();
        this.modo.set('consulta');
        return;
      }
    }
    void this.router.navigate(['/gastos']);
  }

  async confirmarYEliminar(): Promise<void> {
    const gasto = this.gastoActual();
    const id = this.idGasto();
    if (!gasto || !id) return;

    const importeFormateado = this.importePipe.transform(gasto.valueGasto, gasto.codMoneda);

    const confirmado = await this.confirmService.confirmar({
      titulo: '¿Eliminar este gasto?',
      mensaje: `Se borrará «${gasto.dscGasto}» de ${importeFormateado}. No podrás recuperarlo.`,
      textoConfirmar: 'Eliminar',
      textoCancelar: 'Cancelar',
      tipo: 'destructivo',
    });

    if (!confirmado) return;

    try {
      await this.gastosStore.eliminarGasto(id);
      this.notificacionService.mostrarExito('Gasto eliminado correctamente');
      void this.router.navigate(['/gastos']);
    } catch (error) {
      this.notificacionService.mostrarError(
        mensajeDeError(error, 'No se ha podido eliminar el gasto. Inténtalo de nuevo.'),
      );
    }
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

  async guardar(): Promise<void> {
    if (this.guardando()) return;

    if (this.modo() === 'consulta') {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { importe, dscGasto, fechaGasto, codCategoria } = this.form.getRawValue();
    const valueGasto = normalizarImporteCadena(importe);

    this.guardando.set(true);

    if (this.modo() === 'edicion') {
      const id = this.idGasto();
      if (!id) {
        this.guardando.set(false);
        return;
      }

      const cambios: GastoActualizacion = {
        dscGasto: dscGasto.trim(),
        valueGasto,
        fechaGasto,
        codCategoria: codCategoria!,
      };

      try {
        await this.gastosStore.actualizarGasto(id, cambios);
        this.notificacionService.mostrarExito('Gasto modificado correctamente');
        void this.router.navigate(['/gastos']);
      } catch (error) {
        this.notificacionService.mostrarError(
          mensajeDeError(error, 'No se ha podido modificar el gasto. Inténtalo de nuevo.'),
        );
      } finally {
        this.guardando.set(false);
      }
      return;
    }

    const entrada: GastoEntrada = {
      dscGasto: dscGasto.trim(),
      valueGasto,
      fechaGasto,
      codCategoria: codCategoria!,
    };

    try {
      await this.gastosStore.crearGasto(entrada);
      this.notificacionService.mostrarExito('Gasto guardado correctamente');
      void this.router.navigate(['/gastos']);
    } catch (error) {
      this.notificacionService.mostrarError(
        mensajeDeError(error, 'No se ha podido guardar el gasto. Inténtalo de nuevo.'),
      );
    } finally {
      this.guardando.set(false);
    }
  }
}
