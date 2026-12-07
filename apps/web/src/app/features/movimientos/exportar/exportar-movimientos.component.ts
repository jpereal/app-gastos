import { CdkTrapFocus } from '@angular/cdk/a11y';
import { HttpParams } from '@angular/common/http';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  output,
  signal,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { CategoriasService } from '../../../core/categorias.service';
import { DescargasService } from '../../../core/descargas.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { VistaService } from '../../../core/ui/vista.service';
import { BotonComponent } from '../../../shared/boton/boton.component';
import { CampoFechaComponent } from '../../../shared/campo-fecha/campo-fecha.component';
import { obtenerFechaHoy } from '../../../shared/fechas';
import { IconoComponent } from '../../../shared/iconos';
import { AnalisisStore } from '../analisis.store';
import { MovimientosStore } from '../movimientos.store';

/**
 * Ventana de exportación de la lista de movimientos a Excel (T327, RF-226, RF-227, RF-232, DESIGN.md §8.27, §11.4).
 * Hoja desde abajo en móvil y diálogo centrado de 480 px en escritorio.
 * Se cierra también tocando el velo, con Cerrar o con Escape.
 */
@Component({
  selector: 'app-exportar-movimientos',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    CdkTrapFocus,
    BotonComponent,
    CampoFechaComponent,
    IconoComponent,
  ],
  template: `
    <button
      type="button"
      tabindex="-1"
      aria-label="Cerrar ventana de exportación"
      class="fixed inset-0 bg-velo z-40 transition-opacity duration-300 w-full h-full border-none cursor-default"
      (click)="cerrar()"
      data-testid="backdrop-exportar"
    ></button>

    <aside
      aria-labelledby="exportar-movimientos-titulo"
      aria-modal="true"
      role="dialog"
      cdkTrapFocus
      [cdkTrapFocusAutoCapture]="false"
      class="fixed bottom-0 inset-x-0 z-50 flex flex-col bg-tarjeta rounded-t-hoja shadow-hoja max-w-lg mx-auto w-full transition-transform ease-out duration-300 transform translate-y-0 lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:max-w-120 lg:rounded-ventana lg:shadow-ventana"
      data-testid="ventana-exportar-movimientos"
    >
      <!-- Cabecera (§8.27, §11.4) -->
      <div class="flex items-center gap-2 px-5 py-3 border-b border-divisor">
        <button
          type="button"
          (click)="cerrar()"
          aria-label="Cerrar"
          class="w-11 h-11 -ml-2 rounded-full border border-borde flex items-center justify-center text-tinta hover:bg-melocoton-suave focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta cursor-pointer transition-colors"
          data-testid="btn-cerrar-exportar"
        >
          <app-icono nombre="cerrar" clase="w-4.5 h-4.5 pointer-events-none" />
        </button>
        <h2
          #tituloRef
          id="exportar-movimientos-titulo"
          tabindex="-1"
          class="text-headline-md font-bold text-tinta outline-none"
        >
          Exportar movimientos
        </h2>
      </div>

      <!-- Cuerpo -->
      <form
        [formGroup]="formulario"
        (ngSubmit)="descargar()"
        class="px-5 pt-4 pb-5 flex flex-col gap-5 overflow-y-auto max-h-[72vh]"
        data-testid="form-exportar-movimientos"
      >
        <!-- Desde y Hasta en dos columnas con 12 px entre ellas (§8.27, §11.4) -->
        <section class="flex flex-col gap-2">
          <div class="grid grid-cols-2 gap-3">
            <div class="flex flex-col gap-1.5">
              <label
                for="exportar-desde"
                class="text-label-sm font-semibold text-texto-2"
              >
                Desde
              </label>
              <app-campo-fecha
                idCampo="exportar-desde"
                [formControl]="controlDesde"
                [max]="hoy"
                marcador="Desde"
                data-testid="input-exportar-desde"
              />
            </div>

            <div class="flex flex-col gap-1.5" data-testid="columna-exportar-hasta">
              <label
                for="exportar-hasta"
                class="text-label-sm font-semibold text-texto-2"
              >
                Hasta
              </label>
              <app-campo-fecha
                idCampo="exportar-hasta"
                [formControl]="controlHasta"
                [max]="hoy"
                [tieneError]="hayErrorOrden()"
                [ariaDescribedby]="hayErrorOrden() ? 'error-exportar-orden' : null"
                marcador="Hasta"
                data-testid="input-exportar-hasta"
              />
              @if (hayErrorOrden()) {
                <p
                  id="error-exportar-orden"
                  role="alert"
                  class="text-body-sm text-destructivo font-medium"
                  data-testid="error-exportar-orden"
                >
                  La fecha «Hasta» no puede ser anterior a «Desde».
                </p>
              }
            </div>
          </div>
        </section>

        <!-- Filtros que se aplican (§8.27, §11.4, RF-227) -->
        <section
          class="bg-melocoton-suave rounded-md p-3 flex flex-col gap-1"
          data-testid="bloque-filtros-exportar"
        >
          <p class="text-label-sm font-semibold text-tinta">
            Se aplican los filtros de la lista
          </p>
          @if (lineasFiltros().length > 0) {
            <ul class="flex flex-col gap-0.5">
              @for (linea of lineasFiltros(); track linea) {
                <li class="text-body-sm text-tinta">{{ linea }}</li>
              }
            </ul>
          } @else {
            <p class="text-body-sm text-texto-2">
              Se exportarán todos los movimientos del periodo.
            </p>
          }
        </section>

        <!-- Pie (§8.27, §11.4, RF-232) -->
        <div
          class="flex items-center justify-end pt-2 border-t border-divisor pb-safe"
        >
          <app-boton
            tipo="submit"
            variante="primario"
            icono="descargar"
            [anchoCompleto]="!vistaService.esEscritorio()"
            [class.w-full]="!vistaService.esEscritorio()"
            [enCurso]="exportando()"
            textoEnCurso="Preparando…"
            [estaDeshabilitado]="!puedeDescargar()"
            data-testid="btn-descargar-excel"
          >
            Descargar Excel
          </app-boton>
        </div>
      </form>
    </aside>
  `,
})
export class ExportarMovimientosComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly movimientosStore = inject(MovimientosStore);
  private readonly analisisStore = inject(AnalisisStore);
  private readonly categoriasService = inject(CategoriasService);
  private readonly descargasService = inject(DescargasService);
  private readonly notificacionService = inject(NotificacionService);
  protected readonly vistaService = inject(VistaService);

  readonly alCerrar = output<void>();

  @ViewChild('tituloRef') private readonly tituloRef?: ElementRef<HTMLElement>;

  private elementoPrevio: HTMLElement | null = null;
  private readonly elementosInert = new Set<HTMLElement>();
  private overflowOriginal = '';

  readonly hoy = obtenerFechaHoy();
  readonly controlDesde = new FormControl<string>('', { nonNullable: true });
  readonly controlHasta = new FormControl<string>('', { nonNullable: true });
  readonly formulario = new FormGroup({
    desde: this.controlDesde,
    hasta: this.controlHasta,
  });

  readonly desdeValor = signal<string>('');
  readonly hastaValor = signal<string>('');
  readonly exportando = signal<boolean>(false);

  readonly hayErrorOrden = computed<boolean>(() => {
    const d = this.desdeValor();
    const h = this.hastaValor();
    return Boolean(d && h && h < d);
  });

  readonly puedeDescargar = computed<boolean>(() => {
    const d = this.desdeValor();
    const h = this.hastaValor();
    return Boolean(d && h && h >= d && h <= this.hoy);
  });

  readonly lineasFiltros = computed<readonly string[]>(() => {
    const lineas: string[] = [];
    const tipo = this.movimientosStore.tipo();
    if (tipo === 'gasto') {
      lineas.push('Tipo: Gastos');
    } else if (tipo === 'ingreso') {
      lineas.push('Tipo: Ingresos');
    }

    const todasCategorias = this.categoriasService.todas();
    const buscarNombre = (cod: number | null): string | null => {
      if (cod === null) return null;
      return (
        todasCategorias.find((c) => c.codCategoria === cod)?.dscCategoria ??
        null
      );
    };

    const nombreN1 = buscarNombre(this.movimientosStore.categoriaN1());
    if (nombreN1) {
      lineas.push(`Grupo: ${nombreN1}`);
    }

    const nombreN2 = buscarNombre(this.movimientosStore.categoriaN2());
    if (nombreN2) {
      lineas.push(`Categoría: ${nombreN2}`);
    }

    const nombreN3 = buscarNombre(this.movimientosStore.categoriaN3());
    if (nombreN3) {
      lineas.push(`Subcategoría: ${nombreN3}`);
    }

    const busqueda = this.movimientosStore.busqueda().trim();
    if (busqueda.length > 0) {
      lineas.push(`Búsqueda: «${busqueda}»`);
    }

    return lineas;
  });

  constructor() {
    this.controlDesde.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((val) => {
        this.desdeValor.set(val);
      });

    this.controlHasta.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((val) => {
        this.hastaValor.set(val);
      });
  }

  ngOnInit(): void {
    const fechaInicial = this.analisisStore.fechaMasAntigua() ?? this.hoy;
    this.desdeValor.set(fechaInicial);
    this.hastaValor.set(this.hoy);
    this.controlDesde.setValue(fechaInicial, { emitEvent: false });
    this.controlHasta.setValue(this.hoy, { emitEvent: false });

    if (this.analisisStore.fechaMasAntigua() === null) {
      void this.analisisStore.cargarFechaMasAntigua().then(() => {
        const cargada = this.analisisStore.fechaMasAntigua();
        if (cargada && !this.controlDesde.dirty) {
          this.desdeValor.set(cargada);
          this.controlDesde.setValue(cargada, { emitEvent: false });
        }
      });
    }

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
      document.querySelector(
        '.cdk-overlay-container .cdk-overlay-pane:not(:empty)',
      ) !== null
    );
  }

  async descargar(): Promise<void> {
    if (this.exportando()) return;

    const desde = this.desdeValor();
    const hasta = this.hastaValor();
    if (!desde || !hasta || hasta < desde || hasta > this.hoy) {
      if (this.hayErrorOrden() && typeof document !== 'undefined') {
        const campoHasta = this.elementRef.nativeElement.querySelector(
          '#exportar-hasta',
        ) as HTMLElement | null;
        campoHasta?.focus();
      }
      return;
    }

    this.exportando.set(true);
    try {
      let params = new HttpParams().set('desde', desde).set('hasta', hasta);

      const tipo = this.movimientosStore.tipo();
      if (tipo !== null) {
        params = params.set('tipo', tipo);
      }
      const n1 = this.movimientosStore.categoriaN1();
      if (n1 !== null) {
        params = params.set('categoria_n1', String(n1));
      }
      const n2 = this.movimientosStore.categoriaN2();
      if (n2 !== null) {
        params = params.set('categoria_n2', String(n2));
      }
      const n3 = this.movimientosStore.categoriaN3();
      if (n3 !== null) {
        params = params.set('categoria_n3', String(n3));
      }
      const busqueda = this.movimientosStore.busqueda().trim();
      if (busqueda.length > 0) {
        params = params.set('busqueda', busqueda);
      }

      const resultado = await this.descargasService.descargar(
        '/movimientos/exportacion',
        params,
        `movimientos_${desde}_${hasta}.xlsx`,
      );

      if (resultado.estado === 'descargado') {
        this.cerrar();
      } else if (resultado.estado === 'sin_datos') {
        this.notificacionService.mostrarError(
          'No hay movimientos que exportar en este periodo.',
        );
      } else {
        this.notificacionService.mostrarError(
          'No se ha podido exportar. Inténtalo de nuevo.',
        );
      }
    } finally {
      this.exportando.set(false);
    }
  }

  cerrar(): void {
    const previo = this.elementoPrevio;
    this.alCerrar.emit();
    if (previo && typeof previo.focus === 'function') {
      queueMicrotask(() => previo.focus());
    }
  }
}
