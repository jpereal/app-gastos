import { CdkTrapFocus } from '@angular/cdk/a11y';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  HostListener,
  inject,
  input,
  OnDestroy,
  OnInit,
  output,
  signal,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { CampoFechaComponent } from '../../../../shared/campo-fecha/campo-fecha.component';
import { ChipComponent } from '../../../../shared/chip/chip.component';
import { obtenerFechaHoy } from '../../../../shared/fechas';
import { IconoComponent } from '../../../../shared/iconos';
import {
  type OpcionSelector,
  SelectorComponent,
} from '../../../../shared/selector/selector.component';
import {
  formatearAyudaPeriodo,
  listarPeriodosDisponibles,
  obtenerLimitesPeriodo,
  obtenerPeriodoPorDefecto,
  type RangoPeriodo,
  type Temporalidad,
  validarPeriodoAnalisis,
} from '../../../../shared/ventanas-analisis';

export interface PeriodoAplicado {
  temporalidad: Temporalidad;
  desde: string;
  hasta: string;
}

/**
 * Panel de filtro de periodo en hoja inferior (móvil) o diálogo centrado de 480 px (escritorio)
 * (T322, RF-219 a RF-222, RN-026, RN-031, DESIGN.md §8.25, §11.4).
 */
@Component({
  selector: 'app-panel-periodo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    CdkTrapFocus,
    CampoFechaComponent,
    ChipComponent,
    IconoComponent,
    SelectorComponent,
  ],
  template: `
    <button
      type="button"
      tabindex="-1"
      aria-label="Cerrar panel de periodo"
      class="fixed inset-0 bg-velo z-40 transition-opacity duration-300 w-full h-full border-none cursor-default"
      (click)="cerrar()"
      data-testid="backdrop-periodo"
    ></button>

    <aside
      aria-labelledby="panel-periodo-titulo"
      aria-modal="true"
      role="dialog"
      cdkTrapFocus
      [cdkTrapFocusAutoCapture]="false"
      class="fixed bottom-0 inset-x-0 z-50 flex flex-col bg-tarjeta rounded-t-hoja shadow-hoja max-w-lg mx-auto w-full transition-transform ease-out duration-300 transform translate-y-0 lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:max-w-120 lg:rounded-ventana lg:shadow-ventana"
      data-testid="panel-periodo"
    >
      <!-- Cabecera (§8.25, §11.4) -->
      <div class="flex items-center gap-2 px-5 py-3 border-b border-divisor">
        <button
          type="button"
          (click)="cerrar()"
          aria-label="Cerrar"
          class="w-11 h-11 -ml-2 rounded-full border border-borde flex items-center justify-center text-tinta hover:bg-melocoton-suave focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta cursor-pointer transition-colors"
          data-testid="btn-cerrar-periodo"
        >
          <app-icono nombre="cerrar" clase="w-4.5 h-4.5 pointer-events-none" />
        </button>
        <h2
          #tituloRef
          id="panel-periodo-titulo"
          tabindex="-1"
          class="text-headline-md font-bold text-tinta outline-none"
        >
          Periodo
        </h2>
      </div>

      <!-- Cuerpo -->
      <form
        (ngSubmit)="aplicar()"
        class="px-5 pt-4 pb-5 flex flex-col gap-5 overflow-y-auto max-h-[72vh]"
        data-testid="form-periodo"
      >
        <!-- Temporalidad (§8.11, §8.25, §11.4) -->
        <section class="flex flex-col gap-2">
          <span class="text-label-sm font-semibold text-texto-2">Temporalidad</span>
          <div
            role="radiogroup"
            aria-label="Temporalidad"
            class="flex items-center gap-2 flex-wrap"
            data-testid="grupo-temporalidad-panel"
          >
            <app-chip
              rol="radio"
              [seleccionado]="temporalidadBorrador() === 'trimestral'"
              (pulsado)="seleccionarTemporalidad('trimestral')"
              data-testid="chip-temporalidad-trimestral"
            >
              Trimestral
            </app-chip>
            <app-chip
              rol="radio"
              [seleccionado]="temporalidadBorrador() === 'mensual'"
              (pulsado)="seleccionarTemporalidad('mensual')"
              data-testid="chip-temporalidad-mensual"
            >
              Mensual
            </app-chip>
            <app-chip
              rol="radio"
              [seleccionado]="temporalidadBorrador() === 'diaria'"
              (pulsado)="seleccionarTemporalidad('diaria')"
              data-testid="chip-temporalidad-diaria"
            >
              Diario
            </app-chip>
          </div>
        </section>

        <!-- Desde y Hasta en dos columnas con 12 px entre ellas (§8.25) -->
        <section class="flex flex-col gap-2">
          <div class="grid grid-cols-2 gap-3">
            <div class="flex flex-col gap-1.5">
              <label for="periodo-desde" class="text-label-sm font-semibold text-texto-2">
                Desde
              </label>
              @if (temporalidadBorrador() === 'diaria') {
                <app-campo-fecha
                  idCampo="periodo-desde"
                  [formControl]="controlDesde"
                  [min]="limitesDiaria().min"
                  [max]="limitesDiaria().max"
                  [tieneError]="hayErrorEnCampos()"
                  [ariaDescribedby]="idMensajePeriodo()"
                  marcador="Desde"
                  data-testid="input-periodo-desde"
                />
              } @else {
                <app-selector
                  idCampo="periodo-desde"
                  [opciones]="opcionesPeriodo()"
                  [formControl]="controlDesde"
                  [tieneError]="hayErrorEnCampos()"
                  [ariaDescribedby]="idMensajePeriodo()"
                  ariaLabel="Desde"
                  clase="px-2.5 text-body-sm lg:px-3 lg:text-body-md"
                  data-testid="select-periodo-desde"
                />
              }
            </div>

            <div class="flex flex-col gap-1.5">
              <label for="periodo-hasta" class="text-label-sm font-semibold text-texto-2">
                Hasta
              </label>
              @if (temporalidadBorrador() === 'diaria') {
                <app-campo-fecha
                  idCampo="periodo-hasta"
                  [formControl]="controlHasta"
                  [min]="limitesDiaria().min"
                  [max]="limitesDiaria().max"
                  [tieneError]="hayErrorEnCampos()"
                  [ariaDescribedby]="idMensajePeriodo()"
                  marcador="Hasta"
                  data-testid="input-periodo-hasta"
                />
              } @else {
                <app-selector
                  idCampo="periodo-hasta"
                  [opciones]="opcionesPeriodo()"
                  [formControl]="controlHasta"
                  [tieneError]="hayErrorEnCampos()"
                  [ariaDescribedby]="idMensajePeriodo()"
                  ariaLabel="Hasta"
                  clase="px-2.5 text-body-sm lg:px-3 lg:text-body-md"
                  data-testid="select-periodo-hasta"
                />
              }
            </div>
          </div>

          <!-- Ayuda o error debajo (§8.25, §11.4) -->
          @if (mensajeError(); as err) {
            <p
              id="error-periodo"
              role="alert"
              class="text-body-sm text-destructivo font-medium"
              data-testid="error-periodo"
            >
              {{ err }}
            </p>
          } @else if (mensajeAyuda(); as ayuda) {
            <p
              id="ayuda-periodo"
              class="text-body-sm text-texto-2"
              data-testid="ayuda-periodo"
            >
              {{ ayuda }}
            </p>
          }
        </section>

        <!-- Pie: Restablecer a la izquierda, Aplicar a la derecha (§8.25, §11.4) -->
        <div class="flex items-center justify-between gap-3 pt-2 border-t border-divisor pb-safe">
          <button
            type="button"
            (click)="restablecer()"
            class="min-h-11 px-3 -ml-3 inline-flex items-center justify-center text-label-md font-medium text-tinta hover:bg-melocoton-suave rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta cursor-pointer transition-colors"
            data-testid="btn-restablecer-periodo"
          >
            Restablecer
          </button>

          <button
            type="button"
            (click)="aplicar()"
            class="min-h-11 flex-1 sm:flex-none px-6 rounded-full bg-tinta text-sobre-tinta text-label-md font-semibold hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta focus-visible:ring-offset-2 cursor-pointer transition-opacity"
            data-testid="btn-aplicar-periodo"
          >
            Aplicar
          </button>
        </div>
      </form>
    </aside>
  `,
})
export class PanelPeriodoComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly elementRef = inject(ElementRef<HTMLElement>);

  readonly temporalidadInicial = input.required<Temporalidad>();
  readonly periodoInicial = input.required<RangoPeriodo>();
  readonly fechaMasAntigua = input<string | null>(null);
  readonly diaDispositivo = input<string>(obtenerFechaHoy());

  readonly alCerrar = output<void>();
  readonly alAplicar = output<PeriodoAplicado>();

  @ViewChild('tituloRef') private readonly tituloRef?: ElementRef<HTMLElement>;

  private elementoPrevio: HTMLElement | null = null;
  private readonly elementosInert = new Set<HTMLElement>();
  private overflowOriginal = '';

  readonly temporalidadBorrador = signal<Temporalidad>('mensual');
  readonly desdeBorrador = signal<string>('');
  readonly hastaBorrador = signal<string>('');
  readonly intentoAplicar = signal<boolean>(false);

  readonly controlDesde = new FormControl<string>('', { nonNullable: true });
  readonly controlHasta = new FormControl<string>('', { nonNullable: true });

  readonly opcionesPeriodo = computed<readonly OpcionSelector<string>[]>(() => {
    const temp = this.temporalidadBorrador();
    if (temp === 'diaria') return [];
    return listarPeriodosDisponibles(
      temp,
      this.fechaMasAntigua(),
      this.diaDispositivo(),
    );
  });

  readonly limitesDiaria = computed(() =>
    obtenerLimitesPeriodo(
      'diaria',
      this.fechaMasAntigua(),
      this.diaDispositivo(),
    ),
  );

  readonly validacion = computed(() =>
    validarPeriodoAnalisis(
      this.temporalidadBorrador(),
      this.desdeBorrador(),
      this.hastaBorrador(),
      this.fechaMasAntigua(),
      this.diaDispositivo(),
    ),
  );

  readonly mensajeError = computed<string | null>(() => {
    const v = this.validacion();
    if (v.valido) return null;
    return v.mensajeError ?? null;
  });

  readonly mensajeAyuda = computed<string | null>(() => {
    const v = this.validacion();
    if (!v.valido || v.cantidad === undefined) return null;
    return formatearAyudaPeriodo(this.temporalidadBorrador(), v.cantidad);
  });

  readonly hayErrorEnCampos = computed(() => this.mensajeError() !== null);

  readonly idMensajePeriodo = computed(() => {
    if (this.mensajeError()) return 'error-periodo';
    if (this.mensajeAyuda()) return 'ayuda-periodo';
    return null;
  });

  constructor() {
    this.controlDesde.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((val) => {
        this.desdeBorrador.set(val);
      });

    this.controlHasta.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((val) => {
        this.hastaBorrador.set(val);
      });
  }

  ngOnInit(): void {
    const temp = this.temporalidadInicial();
    const rango = this.periodoInicial();
    this.temporalidadBorrador.set(temp);
    this.desdeBorrador.set(rango.desde);
    this.hastaBorrador.set(rango.hasta);
    this.controlDesde.setValue(rango.desde, { emitEvent: false });
    this.controlHasta.setValue(rango.hasta, { emitEvent: false });

    if (typeof document !== 'undefined') {
      this.elementoPrevio = document.activeElement as HTMLElement | null;
      this.overflowOriginal = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const host = this.elementRef.nativeElement;
      for (const hijo of Array.from(document.body.children)) {
        if (
          hijo instanceof HTMLElement &&
          !hijo.contains(host) &&
          !hijo.hasAttribute('inert') &&
          !hijo.classList.contains('cdk-overlay-container')
        ) {
          hijo.setAttribute('inert', '');
          this.elementosInert.add(hijo);
        }
      }
    }
  }

  ngAfterViewInit(): void {
    queueMicrotask(() => {
      this.tituloRef?.nativeElement.focus();
    });
  }

  ngOnDestroy(): void {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = this.overflowOriginal;
      for (const el of this.elementosInert) {
        el.removeAttribute('inert');
      }
      this.elementosInert.clear();
    }
  }

  @HostListener('document:keydown.escape', ['$event'])
  alPulsarEscape(event?: KeyboardEvent | Event): void {
    if (
      event?.defaultPrevented ||
      (event as unknown as { _escapeTratado?: boolean })?._escapeTratado ||
      this.hayCapaSuperiorAbierta()
    ) {
      return;
    }
    event?.preventDefault();
    this.cerrar();
  }

  private hayCapaSuperiorAbierta(): boolean {
    if (typeof document === 'undefined') {
      return false;
    }
    return (
      document.querySelector('[role="listbox"]') !== null ||
      document.querySelector('[brnselectcontent]') !== null ||
      document.querySelector('[brnpopovercontent]') !== null ||
      document.querySelector('[role="menu"]') !== null ||
      document.querySelector('.cdk-overlay-container .cdk-overlay-pane:not(:empty)') !== null
    );
  }

  seleccionarTemporalidad(temp: Temporalidad): void {
    if (temp === this.temporalidadBorrador()) return;
    const defecto = obtenerPeriodoPorDefecto(temp, this.diaDispositivo());
    this.temporalidadBorrador.set(temp);
    this.desdeBorrador.set(defecto.desde);
    this.hastaBorrador.set(defecto.hasta);
    this.controlDesde.setValue(defecto.desde, { emitEvent: false });
    this.controlHasta.setValue(defecto.hasta, { emitEvent: false });
    this.intentoAplicar.set(false);
  }

  restablecer(): void {
    const temp = this.temporalidadBorrador();
    const defecto = obtenerPeriodoPorDefecto(temp, this.diaDispositivo());
    this.desdeBorrador.set(defecto.desde);
    this.hastaBorrador.set(defecto.hasta);
    this.controlDesde.setValue(defecto.desde, { emitEvent: false });
    this.controlHasta.setValue(defecto.hasta, { emitEvent: false });
    this.intentoAplicar.set(false);
  }

  aplicar(): void {
    this.intentoAplicar.set(true);
    const val = this.validacion();
    if (!val.valido) {
      if (typeof document !== 'undefined') {
        const campoHasta = this.elementRef.nativeElement.querySelector(
          '#periodo-hasta',
        ) as HTMLElement | null;
        campoHasta?.focus();
      }
      return;
    }

    this.alAplicar.emit({
      temporalidad: this.temporalidadBorrador(),
      desde: this.desdeBorrador(),
      hasta: this.hastaBorrador(),
    });
  }

  cerrar(): void {
    const previo = this.elementoPrevio;
    this.alCerrar.emit();
    if (previo && typeof previo.focus === 'function') {
      queueMicrotask(() => previo.focus());
    }
  }
}
