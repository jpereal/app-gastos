import { DomPortalOutlet, TemplatePortal } from '@angular/cdk/portal';
import { NgTemplateOutlet } from '@angular/common';
import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  forwardRef,
  HostListener,
  inject,
  Injector,
  input,
  OnDestroy,
  signal,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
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

import { VistaService } from '../../core/ui/vista.service';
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

const MARGEN_PANTALLA_PX = 16;
const SEPARACION_ESCRITORIO_PX = 4;

/** Cierre de la única instancia de calendario abierta a la vez en el documento. */
let cerrarInstanciaAbierta: (() => void) | null = null;

/**
 * Campo de fecha propio según DESIGN.md §8.13 (T239, RF-199, RF-077, D-40, M-22).
 * Construido sobre BrnCalendar de Spartan Brain, sin capas de estilos helm.
 * - ControlValueAccessor: recibe y emite cadenas en formato ISO 'YYYY-MM-DD'.
 *   Convierte sin pasar por UTC (sin toISOString()) para evitar desfases de día.
 * - Móvil (< 1024 px): se despliega dentro del bloque (no flotando), empujando el contenido
 *   posterior. Cuando «Desde» y «Hasta» comparten una fila de dos columnas, ocupa todo el ancho
 *   debajo de la fila. Tarjeta `tarjeta`, borde 1 px `divisor`, `rounded-xl`, relleno 10 px, a 8 px.
 * - Escritorio (≥ 1024 px): flota con celdas de 40 px y estilo de menú (§8.15), alineado con el
 *   borde izquierdo o derecho del campo según su posición en la fila, a 4 px (debajo o encima si no
 *   cabe), siempre contenido en su ventana/diálogo y pantalla (16 px de margen).
 * - Se cierra al elegir un día, con «Hoy», con Escape y (en escritorio) al pulsar fuera; devuelve
 *   el foco al campo al cerrarse por acción directa.
 */
@Component({
  selector: 'app-campo-fecha',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTemplateOutlet,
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
    <div [class]="anchoCompleto() ? 'block w-full' : 'inline-block'">
      <button
        #triggerRef
        type="button"
        [id]="idCampo()"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-labelledby]="ariaLabelledby()"
        [attr.aria-describedby]="ariaDescribedby()"
        [attr.aria-invalid]="tieneError() ? 'true' : null"
        [attr.aria-expanded]="abierto() ? 'true' : 'false'"
        aria-haspopup="dialog"
        [attr.data-valor]="valor()"
        [disabled]="deshabilitado()"
        [class]="clasesTrigger()"
        (click)="alternar()"
        (blur)="marcarTocado()"
        (keydown.arrowDown)="$event.preventDefault(); abrir()"
        (keydown.space)="$event.preventDefault(); alternar()"
        (keydown.enter)="$event.preventDefault(); alternar()"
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

      <!-- En móvil fuera de fila de dos columnas, se despliega directamente debajo del campo -->
      @if (abierto() && !vistaService.esEscritorio() && !usaPortalFila()) {
        <div
          #panelInlineRef
          brnpopovercontent=""
          data-testid="calendario-panel-movil"
          class="mt-2 w-full rounded-xl border border-divisor bg-tarjeta p-2.5"
        >
          <ng-container *ngTemplateOutlet="contenidoCalendarioTpl" />
        </div>
      }
    </div>

    <!-- Plantilla para el portal de fila completa en móvil (cuando Desde y Hasta van en la misma fila) -->
    <ng-template #portalFilaTpl>
      <div
        #panelFilaRef
        brnpopovercontent=""
        data-testid="calendario-panel-movil"
        class="w-full rounded-xl border border-divisor bg-tarjeta p-2.5"
      >
        <ng-container *ngTemplateOutlet="contenidoCalendarioTpl" />
      </div>
    </ng-template>

    <!-- Plantilla para el portal flotante en escritorio (contenido en ventana/diálogo y pantalla) -->
    <ng-template #portalEscritorioTpl>
      <div
        #panelFlotanteRef
        brnpopovercontent=""
        data-testid="calendario-panel-escritorio"
        class="fixed z-60 rounded-md border border-divisor bg-tarjeta p-3 shadow-menu w-auto"
        [style.top.px]="posicionFlotante().top"
        [style.left.px]="posicionFlotante().left"
        [style.visibility]="posicionFlotante().lista ? 'visible' : 'hidden'"
      >
        <ng-container *ngTemplateOutlet="contenidoCalendarioTpl" />
      </div>
    </ng-template>

    <!-- Contenido compartido de BrnCalendar -->
    <ng-template #contenidoCalendarioTpl>
      <div
        brnCalendar
        #calendar="brnCalendar"
        [date]="fechaDate()"
        (dateChange)="alSeleccionarFecha($event)"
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

        <table brnCalendarGrid class="border-collapse w-full lg:w-auto">
          <thead aria-hidden="true">
            <tr>
              <th
                *brnCalendarWeekday="let d"
                scope="col"
                class="h-8 lg:w-10 text-center text-caption font-normal text-texto-2"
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
                    class="size-10 mx-auto rounded-md text-body-md text-tinta flex items-center justify-center transition-colors cursor-pointer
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
            (click)="seleccionarHoy()"
            class="text-label-md text-tinta font-medium hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta px-4 min-h-11 flex items-center justify-center rounded-sm cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:pointer-events-none"
          >
            Hoy
          </button>
        </div>
      </div>
    </ng-template>
  `,
})
export class CampoFechaComponent implements ControlValueAccessor, OnDestroy {
  protected readonly i18n = injectBrnCalendarI18n();
  protected readonly adaptador = injectDateAdapter<Date>();
  protected readonly vistaService = inject(VistaService);
  private readonly hostRef = inject(ElementRef<HTMLElement>);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(Injector);

  @ViewChild('triggerRef') private triggerRef?: ElementRef<HTMLButtonElement>;
  @ViewChild('panelInlineRef') private panelInlineRef?: ElementRef<HTMLElement>;
  @ViewChild('portalFilaTpl') private portalFilaTpl?: TemplateRef<unknown>;
  @ViewChild('portalEscritorioTpl') private portalEscritorioTpl?: TemplateRef<unknown>;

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
  protected readonly abierto = signal<boolean>(false);
  protected readonly usaPortalFila = signal<boolean>(false);
  protected readonly posicionFlotante = signal<{ top: number; left: number; lista: boolean }>({
    top: 0,
    left: 0,
    lista: false,
  });

  private readonly estadoDeshabilitadoFormulario = signal<boolean>(false);
  private portalOutlet: DomPortalOutlet | null = null;
  private contenedorPortal: HTMLElement | null = null;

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

    const abierto = this.abierto();
    const borde = this.tieneError()
      ? abierto
        ? 'border-2 border-destructivo focus:border-2 focus:border-destructivo'
        : 'border border-destructivo focus:border-2 focus:border-destructivo'
      : abierto
        ? 'border-2 border-tinta focus:border-2 focus:border-tinta'
        : 'border border-borde focus:border-2 focus:border-tinta';

    const extra = this.clase().trim();
    return extra ? `${base} ${borde} ${extra}` : `${base} ${borde}`;
  });

  constructor() {
    // Reacciona al cambio entre móvil y escritorio mientras el calendario está abierto
    effect(() => {
      const estaAbierto = this.abierto();
      const esEscritorio = this.vistaService.esEscritorio();

      this.desmontarPortal();
      if (!estaAbierto) {
        this.usaPortalFila.set(false);
        return;
      }

      if (esEscritorio) {
        this.usaPortalFila.set(false);
        this.posicionFlotante.set({ top: 0, left: 0, lista: false });
        queueMicrotask(() => {
          if (!this.abierto() || !this.vistaService.esEscritorio()) return;
          this.montarPortalEscritorio();
        });
        return;
      }

      const filaDosColumnas = this.buscarFilaDosColumnas();
      if (filaDosColumnas) {
        this.usaPortalFila.set(true);
        queueMicrotask(() => {
          if (!this.abierto() || this.vistaService.esEscritorio()) return;
          this.montarPortalFila(filaDosColumnas);
        });
      } else {
        this.usaPortalFila.set(false);
        queueMicrotask(() => {
          if (!this.abierto() || this.vistaService.esEscritorio()) return;
          const panel = this.panelInlineRef?.nativeElement ?? null;
          this.desplazarVistaAlPanel(panel);
          this.enfocarCeldaInicial(panel);
        });
      }
    });
  }

  private readonly cerrarEstaInstancia = (): void => {
    this.cerrar(false);
  };

  ngOnDestroy(): void {
    this.desmontarPortal();
    if (cerrarInstanciaAbierta === this.cerrarEstaInstancia) {
      cerrarInstanciaAbierta = null;
    }
  }

  protected abrir(): void {
    if (this.deshabilitado() || this.abierto()) return;
    if (cerrarInstanciaAbierta && cerrarInstanciaAbierta !== this.cerrarEstaInstancia) {
      cerrarInstanciaAbierta();
    }
    cerrarInstanciaAbierta = this.cerrarEstaInstancia;
    this.abierto.set(true);
  }

  protected alternar(): void {
    if (this.deshabilitado()) return;
    if (this.abierto()) {
      this.cerrar(true);
    } else {
      this.abrir();
    }
  }

  protected cerrar(devolverFoco: boolean): void {
    if (!this.abierto()) return;
    this.abierto.set(false);
    this.desmontarPortal();
    if (cerrarInstanciaAbierta === this.cerrarEstaInstancia) {
      cerrarInstanciaAbierta = null;
    }
    if (devolverFoco) {
      this.triggerRef?.nativeElement.focus();
    }
  }

  @HostListener('document:keydown.escape', ['$event'])
  protected alPulsarEscape(event: Event): void {
    if (!this.abierto()) return;
    event.preventDefault();
    event.stopPropagation();
    (event as unknown as { _escapeTratado?: boolean })._escapeTratado = true;
    this.cerrar(true);
  }

  @HostListener('document:pointerdown', ['$event'])
  protected alPulsarFuera(event: Event): void {
    if (!this.abierto() || !this.vistaService.esEscritorio()) return;
    const objetivo = event.target as Node | null;
    if (!objetivo) return;
    if (this.hostRef.nativeElement.contains(objetivo)) return;
    if (this.contenedorPortal?.contains(objetivo)) return;
    this.cerrar(false);
  }

  @HostListener('window:resize')
  @HostListener('window:scroll')
  protected alRedimensionarODesplazar(): void {
    if (this.abierto() && this.vistaService.esEscritorio()) {
      this.recalcularPosicionFlotante();
    }
  }

  protected marcarTocado(): void {
    this.onTouched();
  }

  protected cabeceraMes(fecha: Date): string {
    return this.i18n.config().formatHeader(fecha.getMonth(), fecha.getFullYear());
  }

  protected alSeleccionarFecha(nuevaFecha: Date | undefined): void {
    if (!nuevaFecha) return;
    const iso = fechaLocalAIso(nuevaFecha);
    this.valor.set(iso);
    this.onChange(iso);
    this.onTouched();
    this.cerrar(true);
  }

  protected seleccionarHoy(): void {
    if (this.hoyDeshabilitado()) return;
    const hoyIso = obtenerFechaHoy();
    this.valor.set(hoyIso);
    this.onChange(hoyIso);
    this.onTouched();
    this.cerrar(true);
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

  private buscarFilaDosColumnas(): HTMLElement | null {
    const el = this.hostRef.nativeElement as HTMLElement;
    const fila = el.closest('.grid.grid-cols-2') as HTMLElement | null;
    if (!fila) return null;
    // Comprueba que la fila realmente contiene dos columnas (ej. Desde y Hasta)
    return fila.children.length >= 2 ? fila : null;
  }

  private montarPortalFila(fila: HTMLElement): void {
    if (!this.portalFilaTpl || typeof document === 'undefined') return;
    const contenedor = document.createElement('div');
    contenedor.className = 'col-span-2 mt-2';
    contenedor.setAttribute('data-calendario-fila-host', '');
    fila.appendChild(contenedor);

    this.contenedorPortal = contenedor;
    this.portalOutlet = new DomPortalOutlet(contenedor, this.appRef, this.injector);
    const viewRef = this.portalOutlet.attach(
      new TemplatePortal(this.portalFilaTpl, this.viewContainerRef),
    );
    viewRef.detectChanges();

    this.desplazarVistaAlPanel(contenedor);
    this.enfocarCeldaInicial(contenedor);
  }

  private montarPortalEscritorio(): void {
    if (!this.portalEscritorioTpl || typeof document === 'undefined') return;
    const contenedor = document.createElement('div');
    contenedor.setAttribute('data-calendario-flotante-host', '');
    const dialogo = this.triggerRef?.nativeElement.closest<HTMLElement>(
      '[role="dialog"], [data-testid="ventana-modal"]',
    );
    (dialogo ?? document.body).appendChild(contenedor);

    this.contenedorPortal = contenedor;
    this.portalOutlet = new DomPortalOutlet(contenedor, this.appRef, this.injector);
    const viewRef = this.portalOutlet.attach(
      new TemplatePortal(this.portalEscritorioTpl, this.viewContainerRef),
    );
    viewRef.detectChanges();

    this.recalcularPosicionFlotante();
    viewRef.detectChanges();
    this.enfocarCeldaInicial(contenedor);
    requestAnimationFrame(() => {
      if (this.abierto() && this.vistaService.esEscritorio()) {
        this.recalcularPosicionFlotante();
        if (this.contenedorPortal && !this.contenedorPortal.contains(document.activeElement)) {
          this.enfocarCeldaInicial(this.contenedorPortal);
        }
      }
    });
  }

  private desmontarPortal(): void {
    if (this.portalOutlet) {
      this.portalOutlet.dispose();
      this.portalOutlet = null;
    }
    if (this.contenedorPortal) {
      this.contenedorPortal.remove();
      this.contenedorPortal = null;
    }
  }

  private recalcularPosicionFlotante(): void {
    if (typeof window === 'undefined') return;
    const trigger = this.triggerRef?.nativeElement;
    const panel = this.contenedorPortal?.querySelector<HTMLElement>(
      '[data-testid="calendario-panel-escritorio"]',
    );
    if (!trigger || !panel) return;

    const triggerRect = trigger.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const anchoPanel = panelRect.width || 306;
    const altoPanel = panelRect.height || 388;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dialogo = trigger.closest<HTMLElement>('[role="dialog"], [data-testid="ventana-modal"]');
    const dialogoRect = dialogo?.getBoundingClientRect() ?? null;

    // Límites horizontales y verticales: intersección de la pantalla (margen 16 px) con la ventana/diálogo
    const limIzq = dialogoRect
      ? Math.max(MARGEN_PANTALLA_PX, dialogoRect.left + 8)
      : MARGEN_PANTALLA_PX;
    const limDer = dialogoRect
      ? Math.min(vw - MARGEN_PANTALLA_PX, dialogoRect.right - 8)
      : vw - MARGEN_PANTALLA_PX;
    const limSup = dialogoRect
      ? Math.max(MARGEN_PANTALLA_PX, dialogoRect.top + 8)
      : MARGEN_PANTALLA_PX;
    const limInf = dialogoRect
      ? Math.min(vh - MARGEN_PANTALLA_PX, dialogoRect.bottom - 8)
      : vh - MARGEN_PANTALLA_PX;

    // Alineación horizontal: borde derecho si el campo está en la mitad derecha de su fila/diálogo
    const fila = this.buscarFilaDosColumnas();
    const refFila = fila?.getBoundingClientRect() ?? dialogoRect;
    const centroTrigger = (triggerRect.left + triggerRect.right) / 2;
    const enMitadDerecha =
      refFila !== null &&
      triggerRect.width < refFila.width * 0.75 &&
      centroTrigger > (refFila.left + refFila.right) / 2 + 4;

    let left = enMitadDerecha ? triggerRect.right - anchoPanel : triggerRect.left;
    const maxLeft = Math.max(limIzq, limDer - anchoPanel);
    left = Math.min(Math.max(left, limIzq), maxLeft);

    // Posición vertical: debajo a 4 px; si no cabe en el diálogo, encima a 4 px; nunca fuera de pantalla
    const topAbajo = triggerRect.bottom + SEPARACION_ESCRITORIO_PX;
    const topArriba = triggerRect.top - SEPARACION_ESCRITORIO_PX - altoPanel;
    let top: number;

    if (topAbajo + altoPanel <= limInf) {
      top = topAbajo;
    } else if (topArriba >= limSup) {
      top = topArriba;
    } else if (altoPanel <= limInf - limSup) {
      top = Math.min(Math.max(topAbajo, limSup), limInf - altoPanel);
    } else if (topAbajo + altoPanel <= vh - MARGEN_PANTALLA_PX) {
      top = topAbajo;
    } else if (topArriba >= MARGEN_PANTALLA_PX) {
      top = topArriba;
    } else {
      top = Math.min(
        Math.max(topAbajo, MARGEN_PANTALLA_PX),
        Math.max(MARGEN_PANTALLA_PX, vh - MARGEN_PANTALLA_PX - altoPanel),
      );
    }

    const bloqueContenedor = this.buscarBloqueContenedorFixed(panel);
    if (bloqueContenedor) {
      const bloqueRect = bloqueContenedor.getBoundingClientRect();
      top -= bloqueRect.top;
      left -= bloqueRect.left;
    }

    this.posicionFlotante.set({
      top: Math.round(top),
      left: Math.round(left),
      lista: true,
    });
  }

  private buscarBloqueContenedorFixed(panel: HTMLElement): HTMLElement | null {
    let actual = panel.parentElement;
    while (actual && actual !== document.body && actual !== document.documentElement) {
      const estilo = window.getComputedStyle(actual);
      const transform = estilo.transform;
      const perspective = estilo.perspective;
      const filter = estilo.filter;
      const backdropFilter = estilo.backdropFilter;
      const contain = estilo.contain;
      if (
        (transform && transform !== 'none') ||
        (perspective && perspective !== 'none') ||
        (filter && filter !== 'none') ||
        (backdropFilter && backdropFilter !== 'none') ||
        (contain && (contain.includes('paint') || contain.includes('layout')))
      ) {
        return actual;
      }
      actual = actual.parentElement;
    }
    return null;
  }

  private enfocarCeldaInicial(raiz: HTMLElement | null): void {
    if (!raiz) return;
    const objetivo =
      raiz.querySelector<HTMLButtonElement>(
        'button[brnCalendarCellButton][data-selected-single]:not([disabled]), button[brnCalendarCellButton][data-selected]:not([disabled])',
      ) ??
      raiz.querySelector<HTMLButtonElement>(
        'button[brnCalendarCellButton][data-today]:not([data-outside]):not([disabled])',
      ) ??
      raiz.querySelector<HTMLButtonElement>(
        'button[brnCalendarCellButton][tabindex="0"]:not([disabled])',
      ) ??
      raiz.querySelector<HTMLButtonElement>(
        'button[brnCalendarCellButton]:not([data-outside]):not([disabled])',
      ) ??
      raiz.querySelector<HTMLButtonElement>('button[brnCalendarPreviousButton]');
    objetivo?.focus({ preventScroll: true });
  }

  private desplazarVistaAlPanel(panel: HTMLElement | null): void {
    if (!panel || typeof panel.scrollIntoView !== 'function') return;
    try {
      panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } catch {
      panel.scrollIntoView();
    }
  }
}
