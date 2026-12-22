import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  BrnCalendar,
  BrnCalendarCell,
  BrnCalendarCellButton,
  BrnCalendarGrid,
  BrnCalendarHeader,
  BrnCalendarNextButton,
  BrnCalendarPreviousButton,
  BrnCalendarWeek,
  BrnCalendarWeekday,
  injectBrnCalendarI18n,
  provideBrnCalendarI18n,
} from '@spartan-ng/brain/calendar';
import { injectDateAdapter, provideNativeDateAdapter } from '@spartan-ng/brain/date-time';
import { BrnPopover, BrnPopoverContent, BrnPopoverTrigger } from '@spartan-ng/brain/popover';
import {
  fechaLocalAIso,
  formatearCabeceraDia,
  isoAFechaLocal,
  obtenerFechaHoy,
} from '../fechas';
import { IconoComponent } from '../iconos';

const MESES = new Intl.DateTimeFormat('es-ES', { month: 'long' });
const DIA_CORTO = new Intl.DateTimeFormat('es-ES', { weekday: 'short' });
const DIA_LARGO = new Intl.DateTimeFormat('es-ES', { weekday: 'long' });
// 2024-01-07 es domingo (índice 0 en Spartan).
const fechaDiaSemana = (i: number) => new Date(2024, 0, 7 + i);

/**
 * Campo de fecha propio según DESIGN.md §8.13 (T239, RF-199, RF-077, D-40).
 * Construido sobre BrnCalendar dentro de BrnPopover de Spartan Brain, sin capas de estilos helm.
 * - ControlValueAccessor: recibe y emite cadenas en formato ISO 'YYYY-MM-DD'.
 *   Convierte sin pasar por UTC (sin toISOString()) para evitar desfases de día.
 * - Aspecto §8.13: campo cerrado de 44 px, fondo tarjeta, borde 1 px borde, radio rounded-md,
 *   icono de calendario en texto-2 a la derecha. Panel con mes en label-md, navegación en castellano,
 *   semana de lunes a domingo, celdas de 40 px en body-md.
 * - Hoy con borde 1 px tinta; día seleccionado con fondo tinta y texto sobre-tinta.
 * - Días posteriores a max deshabilitados (RF-077).
 * - Botón de texto «Hoy» que selecciona el día de hoy.
 * - Navegación accesible: flechas, Inicio, Fin, Re Pág, Av Pág y Escape.
 */
@Component({
  selector: 'app-campo-fecha',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    BrnPopover,
    BrnPopoverTrigger,
    BrnPopoverContent,
    BrnCalendar,
    BrnCalendarHeader,
    BrnCalendarPreviousButton,
    BrnCalendarNextButton,
    BrnCalendarGrid,
    BrnCalendarWeekday,
    BrnCalendarWeek,
    BrnCalendarCell,
    BrnCalendarCellButton,
    IconoComponent,
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CampoFechaComponent),
      multi: true,
    },
    provideNativeDateAdapter(),
    provideBrnCalendarI18n({
      firstDayOfWeek: () => 1,
      formatWeekdayName: (i: number) => DIA_CORTO.format(fechaDiaSemana(i)),
      labelWeekday: (i: number) => DIA_LARGO.format(fechaDiaSemana(i)),
      formatHeader: (m: number, y: number) => `${MESES.format(new Date(y, m, 1))} de ${y}`,
      labelPrevious: () => 'Mes anterior',
      labelNext: () => 'Mes siguiente',
    }),
  ],
  template: `
    <div
      brnPopover
      #popover="brnPopover"
      [class]="anchoCompleto() ? 'block w-full' : 'inline-block'"
    >
      <button
        brnPopoverTrigger
        #triggerRef
        type="button"
        [id]="idCampo()"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-labelledby]="ariaLabelledby()"
        [attr.aria-describedby]="ariaDescribedby()"
        [attr.aria-invalid]="tieneError() ? 'true' : null"
        [attr.data-valor]="valor()"
        [disabled]="deshabilitado()"
        [class]="clasesTrigger()"
        (blur)="marcarTocado()"
        (keydown.arrowDown)="$event.preventDefault(); popover.open()"
        (keydown.space)="$event.preventDefault(); popover.toggle()"
        (keydown.enter)="$event.preventDefault(); popover.toggle()"
      >
        <span
          class="truncate text-body-lg lg:text-body-md font-normal"
          [class.text-tinta]="valor()"
          [class.text-texto-2]="!valor()"
        >
          {{ textoMostrar() }}
        </span>
        @if (!modoConsulta()) {
          <app-icono
            nombre="fecha"
            clase="w-4.5 h-4.5 text-texto-2 shrink-0 ml-2 pointer-events-none"
          />
        }
      </button>

      <div
        *brnPopoverContent
        class="z-50 rounded-md border border-divisor bg-tarjeta p-3 shadow-menu w-auto"
      >
        <div
          brnCalendar
          #calendar="brnCalendar"
          [date]="fechaDate()"
          (dateChange)="alSeleccionarFecha($event, popover)"
          [min]="minDate()"
          [max]="maxDate()"
          [weekStartsOn]="1"
          class="flex flex-col gap-3 select-none"
        >
          <div class="flex items-center justify-between">
            <button
              brnCalendarPreviousButton
              type="button"
              class="flex items-center justify-center size-11 rounded-sm text-texto-2 hover:bg-melocoton-suave hover:text-tinta focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <app-icono nombre="anterior" clase="w-4 h-4 pointer-events-none" />
            </button>
            <div brnCalendarHeader class="text-label-md font-medium text-tinta">
              {{ cabeceraMes(calendar.focusedDate()) }}
            </div>
            <button
              brnCalendarNextButton
              type="button"
              class="flex items-center justify-center size-11 rounded-sm text-texto-2 hover:bg-melocoton-suave hover:text-tinta focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <app-icono nombre="ir-a" clase="w-4 h-4 pointer-events-none" />
            </button>
          </div>

          <table brnCalendarGrid class="border-collapse">
            <thead aria-hidden="true">
              <tr>
                <th
                  *brnCalendarWeekday="let d"
                  scope="col"
                  class="w-10 h-8 text-center text-caption font-normal text-texto-2"
                >
                  {{ i18n.config().formatWeekdayName(d) }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr *brnCalendarWeek="let semana">
                @for (dia of semana; track adaptador.getTime(dia)) {
                  <td brnCalendarCell class="p-0 text-center">
                    <button
                      brnCalendarCellButton
                      [date]="dia"
                      class="size-10 rounded-md text-body-md text-tinta flex items-center justify-center transition-colors cursor-pointer
                             hover:bg-melocoton-suave focus:outline-none focus:ring-2 focus:ring-tinta
                             data-[today]:border data-[today]:border-tinta data-[today]:font-semibold
                             data-[selected-single]:bg-tinta data-[selected-single]:text-sobre-tinta data-[selected-single]:font-semibold
                             data-[outside]:opacity-30
                             data-[disabled]:opacity-30 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none"
                    >
                      {{ adaptador.getDate(dia) }}
                    </button>
                  </td>
                }
              </tr>
            </tbody>
          </table>

          <div class="mt-1 pt-2 border-t border-divisor flex justify-center">
            <button
              type="button"
              [disabled]="hoyDeshabilitado()"
              (click)="seleccionarHoy(popover)"
              class="text-label-md text-tinta font-medium hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta px-4 min-h-11 flex items-center justify-center rounded-sm cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:pointer-events-none"
            >
              Hoy
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class CampoFechaComponent implements ControlValueAccessor {
  protected readonly i18n = injectBrnCalendarI18n();
  protected readonly adaptador = injectDateAdapter<Date>();

  readonly marcador = input<string>('Selecciona una fecha');
  readonly min = input<string | null>(null);
  readonly max = input<string | null>(null);
  readonly idCampo = input<string>('');
  readonly ariaLabel = input<string | null>(null);
  readonly ariaLabelledby = input<string | null>(null);
  readonly ariaDescribedby = input<string | null>(null);
  readonly tieneError = input<boolean>(false);
  readonly estaDeshabilitado = input<boolean>(false);
  readonly modoConsulta = input<boolean>(false);
  readonly anchoCompleto = input<boolean>(true);
  readonly clase = input<string>('');

  protected readonly valor = signal<string | null>(null);
  private readonly estadoDeshabilitadoFormulario = signal<boolean>(false);

  protected readonly deshabilitado = computed(
    () => this.modoConsulta() || this.estaDeshabilitado() || this.estadoDeshabilitadoFormulario(),
  );

  protected readonly fechaDate = computed(() => isoAFechaLocal(this.valor()) ?? undefined);
  protected readonly minDate = computed(() => isoAFechaLocal(this.min()) ?? undefined);
  protected readonly maxDate = computed(() => isoAFechaLocal(this.max()) ?? undefined);

  protected readonly textoMostrar = computed(() => {
    const v = this.valor();
    return v ? formatearCabeceraDia(v) : this.marcador();
  });

  protected readonly hoyDeshabilitado = computed(() => {
    const hoy = isoAFechaLocal(obtenerFechaHoy());
    if (!hoy) return false;
    const max = this.maxDate();
    if (max && hoy > max) return true;
    const min = this.minDate();
    if (min && hoy < min) return true;
    return false;
  });

  private onChange: (valor: string | null) => void = () => {};
  private onTouched: () => void = () => {};

  readonly clasesTrigger = computed(() => {
    if (this.modoConsulta()) {
      const base = [
        'flex items-center justify-between w-full h-11 px-3 rounded-md',
        'bg-lienzo text-body-lg lg:text-body-md text-tinta select-none pointer-events-none border border-transparent',
      ].join(' ');
      const extra = this.clase().trim();
      return extra ? `${base} ${extra}` : base;
    }

    const base = [
      'campo-foco flex items-center justify-between w-full h-11 px-3 rounded-md',
      'bg-tarjeta text-body-lg lg:text-body-md text-tinta transition-colors cursor-pointer select-none',
      'focus:outline-none focus:border-2 focus:border-tinta',
      'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
    ].join(' ');

    const borde = this.tieneError()
      ? 'border border-destructivo focus:border-2 focus:border-destructivo'
      : 'border border-borde focus:border-2 focus:border-tinta';

    const extra = this.clase().trim();
    return extra ? `${base} ${borde} ${extra}` : `${base} ${borde}`;
  });

  protected marcarTocado(): void {
    this.onTouched();
  }

  protected cabeceraMes(fecha: Date): string {
    return this.i18n.config().formatHeader(fecha.getMonth(), fecha.getFullYear());
  }

  protected alSeleccionarFecha(nuevaFecha: Date | undefined, popover: BrnPopover): void {
    if (!nuevaFecha) return;
    const iso = fechaLocalAIso(nuevaFecha);
    this.valor.set(iso);
    this.onChange(iso);
    this.onTouched();
    popover.close();
  }

  protected seleccionarHoy(popover: BrnPopover): void {
    if (this.hoyDeshabilitado()) return;
    const hoyIso = obtenerFechaHoy();
    this.valor.set(hoyIso);
    this.onChange(hoyIso);
    this.onTouched();
    popover.close();
  }

  writeValue(valor: string | null): void {
    this.valor.set(valor);
  }

  registerOnChange(fn: (valor: string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(estaDeshabilitado: boolean): void {
    this.estadoDeshabilitadoFormulario.set(estaDeshabilitado);
  }
}
