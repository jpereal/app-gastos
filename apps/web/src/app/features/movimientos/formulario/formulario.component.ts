import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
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

import type {
  ErrorRespuesta,
  Movimiento,
  MovimientoActualizacion,
  MovimientoEntrada,
  Periodicidad,
  TipoMovimiento,
} from '@gastos/shared';

import { AuthService } from '../../../core/auth/auth.service';
import { CatalogosService } from '../../../core/catalogos.service';
import { ConfirmService } from '../../../core/ui/confirm.service';
import { TieneCambiosSinGuardar } from '../../../core/ui/descarte.guard';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { CampoFechaComponent } from '../../../shared/campo-fecha/campo-fecha.component';
import { mensajeDeError } from '../../../shared/errores';
import { obtenerFechaHoy } from '../../../shared/fechas';
import { IconoComponent } from '../../../shared/iconos';
import { ImportePipe } from '../../../shared/importe.pipe';
import { InterruptorComponent } from '../../../shared/interruptor';
import { DENOMINACIONES_NIVELES } from '../../../shared/niveles';
import { formatearAyudaPeriodicidad } from '../../../shared/periodicidad';
import { debeMostrarError } from '../../../shared/validacion';
import { CategoriaSelectorComponent } from '../categoria-selector/categoria-selector.component';
import { MovimientosStore } from '../movimientos.store';
import { VentanaPieDirective } from '../../../shared/ventana';

/**
 * Expresión regular que admite importes enteros o decimales con coma o punto, hasta 6 decimales.
 * No admite signo negativo, notación científica ni caracteres extraños.
 */
const PATRON_IMPORTE = /^(0|[1-9]\d{0,9})([.,]\d{1,6})?$/;

/**
 * Importe en formato español con punto de millares y coma decimal (1.234,56), el mismo que muestra
 * el detalle (BU-005). El punto solo se toma como millares si hay coma decimal: sin coma, "1.234"
 * sigue siendo un decimal (1,234), como antes, para no cambiar el valor de lo que ya se escribía.
 * Hasta 10 cifras enteras y 6 decimales, igual que PATRON_IMPORTE.
 */
const PATRON_IMPORTE_MILLARES = /^[1-9]\d{0,2}(\.\d{3}){1,3},\d{1,6}$/;

/**
 * Normaliza el importe a cadena con punto decimal: elimina espacios y puntos de millares y convierte
 * la coma decimal en punto (Principio III).
 * El redondeo a dos decimales con exactitud BigInt se ejecuta exclusivamente en el servidor conforme a RN-012.
 */
export function normalizarImporteCadena(valor: string): string {
  const limpio = valor.trim().replace(/\s/g, '');
  if (PATRON_IMPORTE_MILLARES.test(limpio)) {
    return limpio.replace(/\./g, '').replace(',', '.');
  }
  return limpio.replace(',', '.');
}

/** Avisos inmediatos del campo de importe cuando se descarta lo que se intenta escribir (BU-006). */
export const AVISO_IMPORTE_CARACTER = 'Solo se admiten cifras y coma.';
export const AVISO_IMPORTE_NEGATIVO = 'El importe debe ser mayor que cero.';
export const AVISO_IMPORTE_COMA = 'Usa una sola coma.';
export const AVISO_IMPORTE_LIMITE = 'Se permiten números hasta 10 cifras enteras y 6 decimales.';

const agruparMillares = (entera: string): string => entera.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/**
 * Comprueba un texto que se quiere insertar en el importe (tecleado o pegado) y devuelve el aviso
 * de rechazo, o null si se admite. Solo cifras y una coma, hasta 10 cifras enteras y 6 decimales.
 * El signo menos tiene su propio aviso: un importe negativo nunca es válido (RF-074, RN-009).
 */
export function motivoRechazoEntradaImporte(
  texto: string,
  actual: string,
  inicio: number,
  fin: number,
): string | null {
  if (texto.includes('-')) return AVISO_IMPORTE_NEGATIVO;
  if (/[^0-9,]/.test(texto)) return AVISO_IMPORTE_CARACTER;
  const resultado = actual.slice(0, inicio) + texto + actual.slice(fin);
  if ((resultado.match(/,/g) ?? []).length > 1) return AVISO_IMPORTE_COMA;
  return /^\d{0,10}(,\d{0,6})?$/.test(resultado) ? null : AVISO_IMPORTE_LIMITE;
}

/**
 * Deja el importe como se muestra en reposo (BU-006): sin coma final y con los millares agrupados
 * (1234,5 → 1.234,5). Con miles y sin coma añade «,00» (1234 → 1.234,00): un punto sin coma se
 * leería como decimal (normalizarImporteCadena), y 1.234 se guardaría como 1,234. Solo cadenas.
 */
export function limpiarImporteAlSalir(valor: string): string {
  let v = valor.trim();
  if (PATRON_IMPORTE_MILLARES.test(v)) v = v.replace(/\./g, '');
  if (v.endsWith(',')) {
    v = v.slice(0, -1);
    // «1.234,» → «1234»: sin coma, el punto de millares se confundiría con un decimal
    if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, '');
  }
  const [entera, decimales] = v.split(',');
  if (decimales === undefined) {
    return /^[1-9]\d{3,}$/.test(entera) ? `${agruparMillares(entera)},00` : v;
  }
  return `${agruparMillares(entera)},${decimales}`;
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
  if (!PATRON_IMPORTE.test(limpio) && !PATRON_IMPORTE_MILLARES.test(limpio)) {
    return { importeInvalido: true };
  }
  const normalizado = normalizarImporteCadena(limpio);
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

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Formulario de movimiento con tres modos de operación (alta, consulta y edición)
 * según DESIGN.md §9.2 (T129, T143, T255, RF-070 a RF-082, RF-090 a RF-093, RF-098, RF-193, RF-199).
 * - En modo alta: campos vacíos, fecha hoy, tipo fijado con marca visual en cabecera y botón «Guardar gasto» o «Guardar ingreso».
 *   El tipo no se puede cambiar en alta (RF-081).
 * - En modo consulta: campos bloqueados en lienzo sin bordes, y botones «Eliminar» y «Editar» (RF-090, RF-136, §9.2).
 * - En modo edición: campos editables, chips de tipo para alternar gasto/ingreso (RF-098, §8.11) y botón «Guardar».
 * - Disposición responsive: 2 columnas en escritorio (260 px izquierda y 1fr derecha con 22 px de gap) y 1 columna en móvil.
 * - Fecha con CampoFecha accesible (§8.13).
 */
@Component({
  selector: 'app-movimiento-formulario',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CategoriaSelectorComponent,
    CampoFechaComponent,
    IconoComponent,
    InterruptorComponent,
    VentanaPieDirective,
  ],
  template: `
    <div class="flex flex-col w-full text-tinta text-body-md antialiased">
      @if (cargandoDetalle()) {
        <div
          class="flex flex-col items-center justify-center py-20 text-texto-2"
          data-testid="indicador-cargando"
        >
          <svg
            class="w-8 h-8 animate-spin stroke-current fill-none stroke-2"
            viewBox="0 0 24 24"
          >
            <circle class="opacity-25" cx="12" cy="12" r="10"></circle>
            <path class="opacity-75" d="M4 12a8 8 0 018-8v8H4z" fill="currentColor"></path>
          </svg>
          <p class="text-body-md mt-3">Cargando…</p>
        </div>
      } @else {
        <form
          id="form-movimiento"
          [formGroup]="form"
          (ngSubmit)="guardar()"
          class="flex flex-col gap-6"
          novalidate
        >
          <!-- Medidas de DESIGN.md §9.2: columna izquierda fija de 260px y separación de 22px entre columnas (sin token en escala estándar) -->
          <div class="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4 lg:gap-[22px]">
            <!-- 1. Importe: Col 1 en escritorio, primera posición en móvil -->
            <div class="order-1 lg:order-none lg:col-start-1 lg:row-start-1">
              <!-- Tarjeta destacada de importe (DESIGN.md §8.12) -->
              <div
                class="campo-compuesto rounded-lg bg-melocoton-suave px-4.5 py-4 flex flex-col items-center justify-center relative border transition-colors"
                [class.border-2]="importeTocadoYConError() || !!avisoImporte()"
                [class.border-destructivo]="importeTocadoYConError() || !!avisoImporte()"
                [class.border-transparent]="!importeTocadoYConError() && !avisoImporte()"
                [class.focus-within:border-2]="!importeTocadoYConError() && !avisoImporte() && modo() !== 'consulta'"
                [class.focus-within:border-tinta]="!importeTocadoYConError() && !avisoImporte() && modo() !== 'consulta'"
              >
                <span class="text-label-sm text-texto-2 mb-2 font-medium">
                  {{ tipoMovimiento() === 'ingreso' ? 'Importe del ingreso' : 'Importe del gasto' }}
                </span>
                <div class="flex items-baseline justify-center gap-1.5 w-full">
                  <input
                    id="campo-importe"
                    type="text"
                    inputmode="decimal"
                    formControlName="importe"
                    name="importe"
                    placeholder="0,00"
                    [readOnly]="modo() === 'consulta'"
                    aria-label="Importe en la moneda de tu cuenta"
                    (beforeinput)="alAntesDeEscribirImporte($event)"
                    (paste)="alPegarImporte($event)"
                    (input)="alEscribirImporte($event)"
                    (focus)="alEntrarImporte()"
                    (blur)="alSalirImporte()"
                    class="w-full min-h-11 text-center bg-transparent border-0 outline-none text-tinta text-numeric-hero font-semibold tracking-tight tabular-nums focus:ring-0 focus:outline-none p-0 disabled:opacity-100 disabled:cursor-default"
                    data-testid="input-importe"
                  />
                  <!-- Medida de 20px para el símbolo de moneda según DESIGN.md §9.2 (sin token en escala estándar) -->
                  <span
                    class="text-[20px] font-semibold text-texto-2 select-none pointer-events-none"
                  >
                    {{ simboloMoneda() }}
                  </span>
                </div>

                @if (avisoImporte(); as aviso) {
                  <p
                    role="alert"
                    class="text-body-sm text-destructivo mt-2"
                    data-testid="aviso-importe"
                  >
                    {{ aviso }}
                  </p>
                } @else if (importeTocadoYConError()) {
                  <p
                    class="text-body-sm text-destructivo mt-2"
                    data-testid="error-importe"
                  >
                    El importe debe ser mayor que cero.
                  </p>
                }
              </div>
            </div>

            <!-- 2. Tipo (solo en edición, RF-081, RF-098, DESIGN.md §8.11, §9.2, §11.1) -->
            @if (modo() === 'edicion') {
              <div
                class="order-2 lg:order-none lg:col-start-1 lg:row-start-3 flex flex-col gap-1.5"
                data-testid="selector-tipo-edicion"
              >
                <span class="text-label-sm font-semibold text-texto-2">
                  Tipo de movimiento
                </span>
                <div class="flex gap-2" role="group" aria-label="Cambiar tipo de movimiento">
                  <button
                    type="button"
                    (click)="cambiarTipo('gasto')"
                    [attr.aria-pressed]="tipoMovimiento() === 'gasto'"
                    class="flex-1 min-h-11 px-3.5 py-1.5 rounded-full text-label-md font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
                    [class.bg-tinta]="tipoMovimiento() === 'gasto'"
                    [class.text-sobre-tinta]="tipoMovimiento() === 'gasto'"
                    [class.bg-tarjeta]="tipoMovimiento() !== 'gasto'"
                    [class.text-tinta]="tipoMovimiento() !== 'gasto'"
                    [class.border]="tipoMovimiento() !== 'gasto'"
                    [class.border-borde]="tipoMovimiento() !== 'gasto'"
                    data-testid="chip-tipo-gasto"
                  >
                    <span [class.text-sobre-tinta]="tipoMovimiento() === 'gasto'" [class.text-gasto]="tipoMovimiento() !== 'gasto'" class="font-bold">↗</span>
                    <span>Gasto</span>
                  </button>
                  <button
                    type="button"
                    (click)="cambiarTipo('ingreso')"
                    [attr.aria-pressed]="tipoMovimiento() === 'ingreso'"
                    class="flex-1 min-h-11 px-3.5 py-1.5 rounded-full text-label-md font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
                    [class.bg-tinta]="tipoMovimiento() === 'ingreso'"
                    [class.text-sobre-tinta]="tipoMovimiento() === 'ingreso'"
                    [class.bg-tarjeta]="tipoMovimiento() !== 'ingreso'"
                    [class.text-tinta]="tipoMovimiento() !== 'ingreso'"
                    [class.border]="tipoMovimiento() !== 'ingreso'"
                    [class.border-borde]="tipoMovimiento() !== 'ingreso'"
                    data-testid="chip-tipo-ingreso"
                  >
                    <span [class.text-sobre-tinta]="tipoMovimiento() === 'ingreso'" [class.text-ingreso]="tipoMovimiento() !== 'ingreso'" class="font-bold">↙</span>
                    <span>Ingreso</span>
                  </button>
                </div>
              </div>
            }

            <!-- 3. Descripción: Col 2 en escritorio, orden 3 en móvil -->
            <div class="order-3 lg:order-none lg:col-start-2 lg:row-start-1 flex flex-col gap-1.5">
              <label
                for="campo-descripcion"
                class="text-label-sm font-semibold text-texto-2"
              >
                Descripción
              </label>
              <div
                class="campo-compuesto relative flex items-center h-11 bg-tarjeta rounded-md px-3 border transition-colors"
                [class.border-destructivo]="descripcionTocadaYConError()"
                [class.border-borde]="!descripcionTocadaYConError() && modo() !== 'consulta'"
                [class.border-transparent]="modo() === 'consulta'"
                [class.bg-lienzo]="modo() === 'consulta'"
                [class.focus-within:border-2]="!descripcionTocadaYConError() && modo() !== 'consulta'"
                [class.focus-within:border-tinta]="!descripcionTocadaYConError() && modo() !== 'consulta'"
              >
                <input
                  id="campo-descripcion"
                  type="text"
                  maxlength="120"
                  formControlName="dscMovimiento"
                  name="dscMovimiento"
                  autocomplete="off"
                  [placeholder]="tipoMovimiento() === 'ingreso' ? '¿De qué es este ingreso?' : '¿En qué has gastado?'"
                  [readOnly]="modo() === 'consulta'"
                  class="w-full h-full bg-transparent border-none outline-none text-body-md text-tinta placeholder:text-texto-2 focus:ring-0 focus:outline-none disabled:cursor-default"
                  data-testid="input-descripcion"
                />
              </div>
              @if (descripcionTocadaYConError()) {
                <p
                  class="text-body-sm text-destructivo"
                  data-testid="error-descripcion"
                >
                  La descripción no puede estar vacía.
                </p>
              }
              @if (modo() === 'consulta' && movimientoActual()?.generadoPorRecurrente) {
                <p
                  class="inline-flex items-center gap-1.5 text-body-sm text-texto-2 mt-0.5"
                  data-testid="linea-registrado-por-recurrente"
                >
                  <app-icono nombre="recurrente" clase="size-4 shrink-0" />
                  <span>Registrado por un recurrente</span>
                </p>
              }
            </div>

            <!-- 4. Fecha: Col 1 fila 2 en escritorio, orden 4 en móvil -->
            <div class="order-4 lg:order-none lg:col-start-1 lg:row-start-2 flex flex-col gap-1.5">
              <label
                for="campo-fecha"
                class="text-label-sm font-semibold text-texto-2"
              >
                Fecha
              </label>
              <app-campo-fecha
                idCampo="campo-fecha"
                formControlName="fechaMovimiento"
                [max]="fechaHoy"
                [modoConsulta]="modo() === 'consulta'"
                [tieneError]="fechaTocadaYConError()"
                ariaLabel="Fecha"
                data-testid="input-fecha"
              />
              @if (fechaTocadaYConError()) {
                <p
                  class="text-body-sm text-destructivo"
                  data-testid="error-fecha"
                >
                  La fecha no puede ser posterior a hoy.
                </p>
              }
            </div>

            <!-- 5. Repetir (solo en alta, T301, RF-208, DESIGN.md §9.2): Col 1 fila 3 en escritorio, después de la fecha en móvil -->
            @if (modo() === 'alta') {
              <div
                class="order-5 lg:order-none lg:col-start-1 lg:row-start-3 flex flex-col gap-3"
                data-testid="bloque-repetir-movimiento"
              >
                <app-interruptor
                  etiqueta="Repetir"
                  (cambio)="alCambiarRepetir($event)"
                  data-testid="interruptor-repetir"
                />

                @if (repetirActivo()) {
                  <div class="flex flex-col gap-3 pt-1" data-testid="campos-repetir">
                    <div class="flex flex-col gap-1.5">
                      <span class="text-label-sm font-semibold text-texto-2">
                        Periodicidad
                      </span>
                      <div class="flex gap-2" role="radiogroup" aria-label="Periodicidad">
                        <button
                          type="button"
                          role="radio"
                          [attr.aria-checked]="periodicidadRepetir() === 'mensual'"
                          (click)="seleccionarPeriodicidadRepetir('mensual')"
                          class="flex-1 min-h-11 px-3.5 py-1.5 rounded-full text-label-md font-medium flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
                          [class.bg-tinta]="periodicidadRepetir() === 'mensual'"
                          [class.text-sobre-tinta]="periodicidadRepetir() === 'mensual'"
                          [class.bg-tarjeta]="periodicidadRepetir() !== 'mensual'"
                          [class.text-tinta]="periodicidadRepetir() !== 'mensual'"
                          [class.border]="periodicidadRepetir() !== 'mensual'"
                          [class.border-borde]="periodicidadRepetir() !== 'mensual'"
                          data-testid="chip-repetir-mensual"
                        >
                          Mensual
                        </button>
                        <button
                          type="button"
                          role="radio"
                          [attr.aria-checked]="periodicidadRepetir() === 'semanal'"
                          (click)="seleccionarPeriodicidadRepetir('semanal')"
                          class="flex-1 min-h-11 px-3.5 py-1.5 rounded-full text-label-md font-medium flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
                          [class.bg-tinta]="periodicidadRepetir() === 'semanal'"
                          [class.text-sobre-tinta]="periodicidadRepetir() === 'semanal'"
                          [class.bg-tarjeta]="periodicidadRepetir() !== 'semanal'"
                          [class.text-tinta]="periodicidadRepetir() !== 'semanal'"
                          [class.border]="periodicidadRepetir() !== 'semanal'"
                          [class.border-borde]="periodicidadRepetir() !== 'semanal'"
                          data-testid="chip-repetir-semanal"
                        >
                          Semanal
                        </button>
                      </div>
                    </div>

                    <div class="flex flex-col gap-1.5">
                      <div class="flex items-center justify-between gap-2">
                        <label
                          for="campo-fecha-fin-repetir"
                          class="text-label-sm font-semibold text-texto-2"
                        >
                          Fecha de fin (opcional)
                        </label>
                        @if (fechaFinRepetir()) {
                          <button
                            type="button"
                            (click)="quitarFechaFinRepetir()"
                            class="min-h-11 px-2 text-label-md font-medium text-tinta underline hover:text-texto-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-tinta rounded-sm"
                            data-testid="btn-quitar-fecha-fin-repetir"
                          >
                            Quitar
                          </button>
                        }
                      </div>
                      <app-campo-fecha
                        idCampo="campo-fecha-fin-repetir"
                        [formControl]="fechaFinRepetirControl"
                        marcador="Sin fecha de fin"
                        ariaLabel="Fecha de fin (opcional)"
                        [min]="fechaMovimientoActual()"
                        [tieneError]="fechaFinRepetirAnterior()"
                        data-testid="campo-fecha-fin-repetir"
                      />
                      @if (fechaFinRepetirAnterior()) {
                        <p
                          class="text-body-sm text-destructivo"
                          data-testid="error-fecha-fin-repetir"
                        >
                          La fecha de fin no puede ser anterior a la de inicio.
                        </p>
                      }
                    </div>

                    @if (ayudaRepetir(); as ayuda) {
                      <p
                        class="text-body-sm text-texto-2"
                        data-testid="ayuda-repetir"
                      >
                        {{ ayuda }}
                      </p>
                    }
                  </div>
                }
              </div>
            }

            <!-- 6. Niveles de categoría: Col 2 fila 2 en escritorio, orden 6 en móvil -->
            <div class="order-6 lg:order-none lg:col-start-2 lg:row-start-2 lg:row-span-2 flex flex-col gap-1.5">
              <app-categoria-selector
                formControlName="codCategoria"
                [tipo]="tipoMovimiento()"
                [deshabilitado]="modo() === 'consulta'"
                [soloConsulta]="modo() === 'consulta'"
                [activa]="movimientoActual()?.categoria?.activa ?? null"
                data-testid="selector-categoria"
              />
              @if (categoriaTocadaYConError()) {
                <p
                  class="text-body-sm text-destructivo -mt-1.5"
                  data-testid="error-categoria"
                >
                  Debes seleccionar al menos un {{ DENOMINACIONES[1].nombre.toLowerCase() }}.
                </p>
              }
            </div>
          </div>

          <!-- Botones de acción en el pie fijo de la ventana (DESIGN.md §8.9, §9.2, H-03) -->
          <ng-template appVentanaPie>
            @if (modo() === 'consulta') {
              <div class="flex items-center justify-end gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  (click)="confirmarYEliminar()"
                  class="w-full sm:w-auto min-h-11 px-5.5 rounded-full bg-tarjeta text-destructivo border border-destructivo text-label-md font-semibold hover:bg-melocoton-suave active:scale-98 transition-colors flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-destructivo"
                  data-testid="btn-eliminar-gasto"
                >
                  <app-icono nombre="eliminar" clase="w-4.5 h-4.5" />
                  <span>{{ tipoMovimiento() === 'ingreso' ? 'Eliminar ingreso' : 'Eliminar gasto' }}</span>
                </button>
                <button
                  type="button"
                  (click)="activarEdicion()"
                  class="w-full sm:w-auto min-h-11 px-5.5 rounded-full bg-tinta text-sobre-tinta text-label-md font-semibold hover:brightness-95 active:scale-98 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
                  data-testid="btn-activar-edicion"
                >
                  <app-icono nombre="editar" clase="w-4.5 h-4.5" />
                  <span>Editar</span>
                </button>
              </div>
            } @else if (modo() === 'edicion') {
              <div class="flex items-center justify-end gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  (click)="cancelar()"
                  class="w-full sm:w-auto min-h-11 px-5.5 py-2.5 rounded-full bg-tarjeta text-tinta border border-tinta hover:bg-melocoton-suave text-label-md font-semibold active:scale-98 transition-colors cursor-pointer flex items-center justify-center select-none"
                  data-testid="btn-cancelar"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  form="form-movimiento"
                  [disabled]="guardando()"
                  [attr.aria-disabled]="puedeGuardar() ? null : 'true'"
                  class="w-full sm:w-auto min-h-11 px-5.5 rounded-full bg-tinta text-sobre-tinta text-label-md font-semibold hover:brightness-95 active:scale-98 transition-colors shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  [class.opacity-50]="!puedeGuardar()"
                  [class.cursor-not-allowed]="!puedeGuardar()"
                  data-testid="btn-guardar-edicion"
                >
                  {{ guardando() ? 'Guardando…' : 'Guardar' }}
                </button>
              </div>
            } @else {
              <!-- Modo alta -->
              <div class="flex items-center justify-end gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  (click)="cancelar()"
                  class="w-full sm:w-auto min-h-11 px-5.5 py-2.5 rounded-full bg-tarjeta text-tinta border border-tinta hover:bg-melocoton-suave text-label-md font-semibold active:scale-98 transition-colors cursor-pointer flex items-center justify-center select-none"
                  data-testid="btn-cancelar"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  form="form-movimiento"
                  [disabled]="guardando()"
                  [attr.aria-disabled]="puedeGuardar() ? null : 'true'"
                  class="w-full sm:w-auto min-h-11 px-5.5 rounded-full bg-tinta text-sobre-tinta text-label-md font-semibold hover:brightness-95 active:scale-98 transition-colors shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  [class.opacity-50]="!puedeGuardar()"
                  [class.cursor-not-allowed]="!puedeGuardar()"
                  data-testid="btn-guardar-gasto"
                >
                  {{ guardando() ? 'Guardando…' : (tipoMovimiento() === 'ingreso' ? 'Guardar ingreso' : 'Guardar gasto') }}
                </button>
              </div>
            }
          </ng-template>
        </form>
      }
    </div>
  `,
})
export class FormularioComponent implements OnInit, TieneCambiosSinGuardar {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly movimientosStore = inject(MovimientosStore);
  private readonly authService = inject(AuthService);
  private readonly catalogosService = inject(CatalogosService);
  private readonly notificacionService = inject(NotificacionService);
  private readonly confirmService = inject(ConfirmService);
  private readonly importePipe = new ImportePipe();
  readonly DENOMINACIONES = DENOMINACIONES_NIVELES;

  get fechaHoy(): string {
    return obtenerFechaHoy();
  }

  readonly modo = signal<ModoFormulario>('alta');
  readonly codPublico = signal<string | null>(null);
  readonly origenEdicion = signal<string | null>(null);
  readonly movimientoActual = signal<Movimiento | null>(null);
  readonly tipoMovimiento = signal<TipoMovimiento>('gasto');
  /** Se ha pulsado «Guardar»: desde entonces se muestran los errores aunque el campo esté vacío (BU-010). */
  readonly intentoEnvio = signal(false);
  /** Aviso inmediato cuando se descarta lo que se intenta escribir en el importe (BU-006). */
  readonly avisoImporte = signal<string | null>(null);
  readonly cargandoDetalle = signal<boolean>(false);
  readonly guardando = signal<boolean>(false);
  readonly guardadoConExito = signal<boolean>(false);

  private tipoInicialAlta: TipoMovimiento = 'gasto';
  private readonly fechaInicialAlta = obtenerFechaHoy();
  private estadoInicialEdicion: {
    tipoMovimiento: TipoMovimiento;
    importe: string;
    dscMovimiento: string;
    fechaMovimiento: string;
    codCategoria: number | null;
  } | null = null;

  guardadoExitoso = (): boolean => this.guardadoConExito();

  readonly tituloVista = computed<string>(() => {
    switch (this.modo()) {
      case 'alta':
        return this.tipoMovimiento() === 'ingreso' ? 'Nuevo ingreso' : 'Nuevo gasto';
      case 'consulta':
        return this.tipoMovimiento() === 'ingreso' ? 'Detalle de ingreso' : 'Detalle de gasto';
      case 'edicion':
        return this.tipoMovimiento() === 'ingreso' ? 'Editar ingreso' : 'Editar gasto';
    }
  });
  readonly titulo = this.tituloVista;

  readonly marcaTipo = computed<{ tipo: 'gasto' | 'ingreso'; texto: string }>(() => ({
    tipo: this.tipoMovimiento(),
    texto: this.tipoMovimiento() === 'ingreso' ? 'Ingreso' : 'Gasto',
  }));

  readonly form: FormGroup = this.fb.group({
    importe: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, validadorImporteMayorQueCero],
    }),
    dscMovimiento: new FormControl<string>('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.maxLength(120),
        Validators.pattern(/^(?!\s*$).+/),
      ],
    }),
    fechaMovimiento: new FormControl<string>(obtenerFechaHoy(), {
      nonNullable: true,
      validators: [Validators.required, validadorFechaNoFutura],
    }),
    codCategoria: new FormControl<number | null>(null, {
      validators: [Validators.required],
    }),
  });

  readonly fechaFinRepetirControl = new FormControl<string | null>(null);
  readonly repetirActivo = signal<boolean>(false);
  readonly periodicidadRepetir = signal<Periodicidad>('mensual');
  readonly fechaMovimientoActual = toSignal(
    this.form.controls['fechaMovimiento'].valueChanges,
    { initialValue: this.fechaInicialAlta },
  );
  readonly fechaFinRepetir = toSignal(
    this.fechaFinRepetirControl.valueChanges,
    { initialValue: null as string | null },
  );
  readonly fechaFinRepetirAnterior = computed<boolean>(() => {
    if (!this.repetirActivo()) return false;
    const inicio = this.fechaMovimientoActual();
    const fin = this.fechaFinRepetir();
    return Boolean(inicio && fin && fin < inicio);
  });
  readonly ayudaRepetir = computed<string>(() =>
    formatearAyudaPeriodicidad(
      this.periodicidadRepetir(),
      this.fechaMovimientoActual() || this.fechaInicialAlta,
    ),
  );

  // Símbolo de la moneda: conserva la del movimiento si existe (RN-008), o la del usuario/almacén
  readonly simboloMoneda = computed<string>(() => {
    const cod =
      this.movimientoActual()?.codMoneda ??
      this.authService.usuarioActual()?.codMoneda ??
      this.movimientosStore.codMoneda();
    const monedaEncontrada = this.catalogosService.monedas().find((m) => m.codMoneda === cod);
    return monedaEncontrada?.simbolo ?? cod;
  });

  ngOnInit(): void {
    void this.catalogosService.cargarCatalogos();

    const tipoParam = this.route.snapshot.queryParamMap?.get('tipo');
    if (tipoParam === 'ingreso' || tipoParam === 'gasto') {
      this.tipoMovimiento.set(tipoParam);
      this.tipoInicialAlta = tipoParam;
    } else {
      this.tipoInicialAlta = 'gasto';
    }

    const esRutaEdicion =
      this.route.snapshot.routeConfig?.path?.endsWith('/editar') === true ||
      this.route.snapshot.url?.some((segment) => segment.path === 'editar') === true;

    const navegacionActual =
      this.router.getCurrentNavigation() ??
      (typeof this.router.lastSuccessfulNavigation === 'function'
        ? this.router.lastSuccessfulNavigation()
        : null);

    const estadoNavegacion =
      (navegacionActual?.extras?.state as { origen?: string } | undefined) ??
      (typeof history !== 'undefined' ? (history.state as { origen?: string } | undefined) : undefined);

    const idNavegacion =
      navegacionActual?.id ??
      (typeof history !== 'undefined'
        ? (history.state as { navigationId?: number } | undefined)?.navigationId
        : undefined) ??
      1;

    const esPrimeraNavegacion = idNavegacion === 1;

    const esRecarga =
      esPrimeraNavegacion &&
      typeof performance !== 'undefined' &&
      ((performance.getEntriesByType?.('navigation')?.[0] as PerformanceNavigationTiming | undefined)
        ?.type === 'reload' ||
        (performance as { navigation?: { type: number } }).navigation?.type === 1);

    if (!esRecarga && estadoNavegacion?.origen) {
      this.origenEdicion.set(estadoNavegacion.origen);
    }

    const param = this.route.snapshot.paramMap.get('codPublico') ?? this.route.snapshot.paramMap.get('id');
    if (param !== null) {
      if (!UUID_REGEX.test(param)) {
        this.notificacionService.mostrarError(
          'El movimiento solicitado no existe o no tienes acceso a él.',
        );
        void this.router.navigate(['/movimientos']);
        return;
      }
      this.codPublico.set(param);
      if (esRutaEdicion) {
        this.modo.set('edicion');
        void this.cargarMovimiento(param, true);
      } else {
        this.modo.set('consulta');
        void this.cargarMovimiento(param, false);
      }
    }
  }

  async cargarMovimiento(codPublico: string, enEdicion = this.modo() === 'edicion'): Promise<void> {
    this.cargandoDetalle.set(true);
    try {
      const movimiento = await this.movimientosStore.obtenerMovimientoPorCodPublico(codPublico);
      this.movimientoActual.set(movimiento);
      if (movimiento.tipoMovimiento) {
        this.tipoMovimiento.set(movimiento.tipoMovimiento);
      }
      const importeFormateado = ImportePipe.formatearCifra(movimiento.valueMovimiento);
      this.form.patchValue({
        importe: importeFormateado,
        dscMovimiento: movimiento.dscMovimiento,
        fechaMovimiento: movimiento.fechaMovimiento,
        codCategoria: movimiento.codCategoria,
      });
      if (enEdicion) {
        this.form.enable();
        this.estadoInicialEdicion = {
          tipoMovimiento: movimiento.tipoMovimiento ?? 'gasto',
          importe: importeFormateado,
          dscMovimiento: movimiento.dscMovimiento,
          fechaMovimiento: movimiento.fechaMovimiento,
          codCategoria: movimiento.codCategoria,
        };
      } else {
        this.form.disable();
        this.estadoInicialEdicion = null;
      }
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 404) {
        this.notificacionService.mostrarError(
          'El movimiento solicitado no existe o no tienes acceso a él.',
        );
      } else {
        this.notificacionService.mostrarError(
          'No se ha podido cargar el movimiento. Inténtalo de nuevo.',
        );
      }
      void this.router.navigate(['/movimientos']);
    } finally {
      this.cargandoDetalle.set(false);
    }
  }

  activarEdicion(): void {
    const codPublico = this.codPublico();
    if (codPublico) {
      void this.router.navigate(['/movimientos', codPublico, 'editar'], {
        state: { origen: 'detalle' },
      });
    }
  }

  /**
   * Cambia el tipo de movimiento durante la edición (RF-098, DP-71, DESIGN.md §8.11, §9.2, §11.1).
   * Al pasar al otro tipo se vacía la categoría y se pasa al árbol del nuevo tipo.
   * Si, sin guardar, se vuelve al tipo con el que estaba guardado el movimiento, se recupera
   * la categoría que tenía guardada originalmente (no la elegida antes del cambio).
   */
  cambiarTipo(nuevoTipo: TipoMovimiento): void {
    if (this.modo() !== 'edicion') return;
    if (this.tipoMovimiento() === nuevoTipo) return;
    this.tipoMovimiento.set(nuevoTipo);

    const movGuardado = this.movimientoActual();
    if (movGuardado && nuevoTipo === movGuardado.tipoMovimiento) {
      this.form.controls['codCategoria'].setValue(movGuardado.codCategoria);
    } else {
      this.form.controls['codCategoria'].setValue(null);
    }
    this.form.controls['codCategoria'].markAsUntouched();
  }

  cancelar(): void {
    if (this.modo() === 'edicion') {
      const codPublico = this.codPublico();
      if (this.origenEdicion() === 'detalle' && codPublico) {
        void this.router.navigate(['/movimientos', codPublico], { replaceUrl: true });
        return;
      }
    }
    void this.router.navigate(['/movimientos']);
  }

  async confirmarYEliminar(): Promise<void> {
    const movimiento = this.movimientoActual();
    const codPublico = this.codPublico();
    if (!movimiento || !codPublico) return;

    const importeFormateado = this.importePipe.transform(movimiento.valueMovimiento, movimiento.codMoneda);
    const esIngreso = this.tipoMovimiento() === 'ingreso';

    const confirmado = await this.confirmService.confirmar({
      titulo: esIngreso ? '¿Eliminar este ingreso?' : '¿Eliminar este gasto?',
      mensaje: `Se borrará «${movimiento.dscMovimiento}» de ${importeFormateado}. No podrás recuperarlo.`,
      textoConfirmar: 'Eliminar',
      textoCancelar: 'Cancelar',
      tipo: 'destructivo',
    });

    if (!confirmado) return;

    try {
      await this.movimientosStore.eliminarMovimiento(codPublico);
      this.notificacionService.mostrarExito(
        esIngreso ? 'Ingreso eliminado correctamente' : 'Gasto eliminado correctamente',
      );
      this.guardadoConExito.set(true);
      void this.router.navigate(['/movimientos']);
    } catch (error) {
      this.notificacionService.mostrarError(
        mensajeDeError(
          error,
          esIngreso
            ? 'No se ha podido eliminar el ingreso. Inténtalo de nuevo.'
            : 'No se ha podido eliminar el gasto. Inténtalo de nuevo.',
        ),
      );
    }
  }

  /**
   * Los cuatro campos siguen el criterio de debeMostrarError (BU-010, antes BU-006 para el importe):
   * error al salir del campo si tiene algo escrito, o al intentar guardar. Nunca mientras se escribe.
   */
  importeTocadoYConError(): boolean {
    const c = this.form.get('importe');
    return !!c && debeMostrarError(c, this.intentoEnvio());
  }

  alAntesDeEscribirImporte(evento: Event): void {
    const entrada = evento as InputEvent;
    if (entrada.inputType !== 'insertText' && entrada.inputType !== 'insertFromDrop') {
      if (entrada.inputType?.startsWith('delete')) this.avisoImporte.set(null);
      return;
    }
    this.comprobarInsercionImporte(
      evento,
      entrada.data ?? entrada.dataTransfer?.getData('text') ?? '',
    );
  }

  alPegarImporte(evento: Event): void {
    this.comprobarInsercionImporte(
      evento,
      (evento as ClipboardEvent).clipboardData?.getData('text') ?? '',
    );
  }

  /** Red de seguridad para teclados con composición, cuyo beforeinput no se puede cancelar. */
  alEscribirImporte(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const original = campo.value;
    let filtrado = original.replace(/[^0-9,]/g, '');
    const primeraComa = filtrado.indexOf(',');
    if (primeraComa >= 0) {
      filtrado = filtrado.slice(0, primeraComa + 1) + filtrado.slice(primeraComa + 1).replace(/,/g, '');
    }
    if (filtrado === original) return;

    const posicion = Math.max(
      0,
      (campo.selectionStart ?? original.length) - (original.length - filtrado.length),
    );
    campo.value = filtrado;
    campo.setSelectionRange(posicion, posicion);
    this.form.controls['importe'].setValue(filtrado);
    this.avisoImporte.set(
      original.includes('-')
        ? AVISO_IMPORTE_NEGATIVO
        : /[^0-9,]/.test(original)
          ? AVISO_IMPORTE_CARACTER
          : AVISO_IMPORTE_COMA,
    );
  }

  /** Al entrar se quitan los puntos de millares para editar solo con cifras y coma (BU-006). */
  alEntrarImporte(): void {
    if (this.modo() === 'consulta') return;
    const control = this.form.controls['importe'];
    const valor = control.value ?? '';
    if (PATRON_IMPORTE_MILLARES.test(valor)) control.setValue(valor.replace(/\./g, ''));
    this.avisoImporte.set(null);
  }

  alSalirImporte(): void {
    if (this.modo() === 'consulta') return;
    this.limpiarImporte();
    this.avisoImporte.set(null);
  }

  private limpiarImporte(): void {
    const control = this.form.controls['importe'];
    const limpio = limpiarImporteAlSalir(control.value ?? '');
    if (limpio !== control.value) control.setValue(limpio);
  }

  private comprobarInsercionImporte(evento: Event, texto: string): void {
    const campo = evento.target as HTMLInputElement;
    const actual = campo.value;
    const motivo = motivoRechazoEntradaImporte(
      texto,
      actual,
      campo.selectionStart ?? actual.length,
      campo.selectionEnd ?? actual.length,
    );
    if (motivo) evento.preventDefault();
    this.avisoImporte.set(motivo);
  }

  descripcionTocadaYConError(): boolean {
    const c = this.form.get('dscMovimiento');
    return !!c && debeMostrarError(c, this.intentoEnvio());
  }

  fechaTocadaYConError(): boolean {
    const c = this.form.get('fechaMovimiento');
    return !!c && debeMostrarError(c, this.intentoEnvio());
  }

  categoriaTocadaYConError(): boolean {
    const c = this.form.get('codCategoria');
    return !!c && debeMostrarError(c, this.intentoEnvio());
  }

  alCambiarRepetir(activo: boolean): void {
    this.repetirActivo.set(activo);
    if (!activo) {
      this.periodicidadRepetir.set('mensual');
      this.fechaFinRepetirControl.setValue(null);
    }
  }

  seleccionarPeriodicidadRepetir(periodicidad: Periodicidad): void {
    this.periodicidadRepetir.set(periodicidad);
  }

  quitarFechaFinRepetir(): void {
    this.fechaFinRepetirControl.setValue(null);
  }

  /**
   * El movimiento se puede guardar: todos los campos necesarios son válidos y no se está guardando (BU-009).
   * El importe se evalúa ya limpiado (12, → 12), como hace guardar(); si no, el botón se apagaría
   * mientras se escribe y haría falta un segundo clic. El botón inactivo sigue pudiéndose pulsar:
   * no guarda, pero marca los errores para que se vea qué falta.
   */
  puedeGuardar(): boolean {
    if (this.guardando()) return false;
    if (this.fechaFinRepetirAnterior()) return false;
    const controles = this.form.controls;
    const importeLimpio = limpiarImporteAlSalir(controles['importe'].value ?? '');
    if (validadorImporteMayorQueCero(new FormControl(importeLimpio)) !== null) return false;
    return Object.keys(controles).every((nombre) => nombre === 'importe' || controles[nombre].valid);
  }

  async guardar(): Promise<void> {
    if (this.guardando()) return;

    if (this.modo() === 'consulta') {
      return;
    }

    this.intentoEnvio.set(true);
    this.limpiarImporte();

    if (this.form.invalid || this.fechaFinRepetirAnterior()) {
      this.form.markAllAsTouched();
      return;
    }

    const { importe, dscMovimiento, fechaMovimiento, codCategoria } = this.form.getRawValue();
    const valueMovimiento = normalizarImporteCadena(importe);

    this.guardando.set(true);

    if (this.modo() === 'edicion') {
      const codPublico = this.codPublico();
      if (!codPublico) {
        this.guardando.set(false);
        return;
      }

      const cambios: MovimientoActualizacion = {
        dscMovimiento: dscMovimiento.trim(),
        valueMovimiento,
        fechaMovimiento,
        codCategoria: codCategoria!,
      };
      if (this.tipoMovimiento() !== this.movimientoActual()?.tipoMovimiento) {
        cambios.tipoMovimiento = this.tipoMovimiento();
      }

      try {
        await this.movimientosStore.actualizarMovimiento(codPublico, cambios);
        this.notificacionService.mostrarExito(
          this.tipoMovimiento() === 'ingreso'
            ? 'Ingreso modificado correctamente'
            : 'Gasto modificado correctamente',
        );
        this.guardadoConExito.set(true);
        void this.router.navigate(['/movimientos']);
      } catch (error) {
        this.notificacionService.mostrarError(
          mensajeDeError(
            error,
            this.tipoMovimiento() === 'ingreso'
              ? 'No se ha podido modificar el ingreso. Inténtalo de nuevo.'
              : 'No se ha podido modificar el gasto. Inténtalo de nuevo.',
          ),
        );
      } finally {
        this.guardando.set(false);
      }
      return;
    }

    const entrada: MovimientoEntrada = {
      tipoMovimiento: this.tipoMovimiento(),
      dscMovimiento: dscMovimiento.trim(),
      valueMovimiento,
      fechaMovimiento,
      codCategoria: codCategoria!,
      ...(this.repetirActivo()
        ? {
            repetir: {
              periodicidad: this.periodicidadRepetir(),
              fechaFin: this.fechaFinRepetir() ?? null,
            },
          }
        : {}),
    };

    try {
      await this.movimientosStore.crearMovimiento(entrada);
      this.notificacionService.mostrarExito(
        this.tipoMovimiento() === 'ingreso'
          ? 'Ingreso guardado correctamente'
          : 'Gasto guardado correctamente',
      );
      this.guardadoConExito.set(true);
      void this.router.navigate(['/movimientos']);
    } catch (error) {
      const esLimiteRecurrentes =
        error instanceof HttpErrorResponse &&
        error.status === 409 &&
        (error.error as Partial<ErrorRespuesta> | null)?.codigo === 'LIMITE_RECURRENTES';
      this.notificacionService.mostrarError(
        mensajeDeError(
          error,
          esLimiteRecurrentes
            ? 'Has alcanzado el máximo de 50 recurrentes activos o en pausa.'
            : this.tipoMovimiento() === 'ingreso'
              ? 'No se ha podido guardar el ingreso. Inténtalo de nuevo.'
              : 'No se ha podido guardar el gasto. Inténtalo de nuevo.',
        ),
      );
    } finally {
      this.guardando.set(false);
    }
  }

  /**
   * Comprueba si el formulario tiene cambios sin guardar conforme a RN-024 (RF-196, D-42).
   * - En alta: la fecha por defecto no cuenta; un campo modificado y devuelto al valor inicial no cuenta.
   * - En edición: compara contra el estado inicial guardado cargado del movimiento.
   */
  tieneCambiosSinGuardar(): boolean {
    if (this.guardadoConExito()) {
      return false;
    }
    if (this.modo() === 'consulta') {
      return false;
    }

    if (this.modo() === 'alta') {
      if (this.tipoMovimiento() !== this.tipoInicialAlta) {
        return true;
      }
      const importe = this.form.controls['importe'].value?.trim() ?? '';
      if (importe !== '') {
        return true;
      }
      const dsc = this.form.controls['dscMovimiento'].value?.trim() ?? '';
      if (dsc !== '') {
        return true;
      }
      const fecha = this.form.controls['fechaMovimiento'].value;
      if (fecha && fecha !== this.fechaInicialAlta) {
        return true;
      }
      const codCat = this.form.controls['codCategoria'].value;
      if (codCat !== null && codCat !== undefined) {
        return true;
      }
      if (this.repetirActivo()) {
        return true;
      }
      return false;
    }

    if (this.modo() === 'edicion') {
      if (!this.estadoInicialEdicion) {
        return false;
      }
      if (this.tipoMovimiento() !== this.estadoInicialEdicion.tipoMovimiento) {
        return true;
      }
      const importeActual = limpiarImporteAlSalir(this.form.controls['importe'].value ?? '').trim();
      const importeInicial = limpiarImporteAlSalir(this.estadoInicialEdicion.importe).trim();
      if (importeActual !== importeInicial) {
        return true;
      }
      const dscActual = (this.form.controls['dscMovimiento'].value ?? '').trim();
      const dscInicial = this.estadoInicialEdicion.dscMovimiento.trim();
      if (dscActual !== dscInicial) {
        return true;
      }
      const fechaActual = this.form.controls['fechaMovimiento'].value ?? '';
      if (fechaActual !== this.estadoInicialEdicion.fechaMovimiento) {
        return true;
      }
      const catActual = this.form.controls['codCategoria'].value ?? null;
      if (catActual !== this.estadoInicialEdicion.codCategoria) {
        return true;
      }
      return false;
    }

    return false;
  }
}
