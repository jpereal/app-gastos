import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Router } from '@angular/router';

import type { Movimiento, TipoMovimiento } from '@gastos/shared';

import { CatalogosService } from '../../../core/catalogos.service';
import { ConfirmService } from '../../../core/ui/confirm.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { ImportePipe } from '../../../shared/importe.pipe';
import { formatearCabeceraDia, obtenerFechaHoy } from '../../../shared/fechas';
import { IconoComponent, obtenerIcono } from '../../../shared/iconos';
import { FiltrosComponent } from '../filtros/filtros.component';
import { mensajeDeError } from '../../../shared/errores';
import { MovimientosStore } from '../movimientos.store';
import { BuscadorComponent } from './buscador.component';
import { VacioComponent } from './vacio.component';

export interface GrupoMovimientosDia {
  readonly fecha: string;
  readonly fechaFormateada: string;
  readonly movimientos: readonly Movimiento[];
}

/**
 * Componente de lista de movimientos (T071, T072, T129, RF-040 a RF-043, RF-050, RF-051, RF-061).
 * Presenta cada movimiento con su icono de categoría, descripción, categoría e importe (DESIGN.md §8.5).
 * En estado vacío muestra la bienvenida con búsqueda y filtros deshabilitados (RF-040 a RF-043, §8.18).
 * Diferencia visualmente el estado sin movimientos del estado de búsqueda sin coincidencias (RF-043, RF-059).
 */
@Component({
  selector: 'app-lista-movimientos',
  standalone: true,
  imports: [ImportePipe, VacioComponent, FiltrosComponent, BuscadorComponent, IconoComponent],
  host: {
    class: 'flex-1 flex flex-col min-h-0 lg:h-full',
  },
  template: `
    <section aria-label="Últimos movimientos" class="flex flex-col w-full lg:h-full lg:min-h-0">
      <div #bloqueCabecera class="flex flex-col w-full lg:shrink-0 lg:px-6 lg:pt-6 lg:pb-2">
        <!-- Cabecera de la sección con acciones de búsqueda y filtros (DESIGN.md §8.5) -->
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-headline-md font-bold text-tinta">
            Últimos movimientos
          </h2>
          <div class="flex items-center gap-2">
            <!-- Búsqueda textual (T089, RF-054, DESIGN.md §8.5) -->
            <button
              type="button"
              aria-label="Buscar movimientos"
              [disabled]="estaVacio()"
              (click)="alternarBuscador()"
              [title]="estaVacio() ? 'Búsqueda no disponible en estado vacío' : 'Buscar movimientos'"
              class="w-11 h-11 rounded-full flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta disabled:opacity-40 disabled:cursor-not-allowed border"
              [class.bg-tinta]="buscadorVisible() || busquedaActiva()"
              [class.text-sobre-tinta]="buscadorVisible() || busquedaActiva()"
              [class.border-tinta]="buscadorVisible() || busquedaActiva()"
              [class.bg-tarjeta]="!buscadorVisible() && !busquedaActiva()"
              [class.text-tinta]="!buscadorVisible() && !busquedaActiva()"
              [class.border-borde]="!buscadorVisible() && !busquedaActiva()"
              [class.hover:bg-melocoton-suave]="!buscadorVisible() && !busquedaActiva() && !estaVacio()"
              data-testid="btn-buscar-gastos"
            >
              <app-icono nombre="buscar" clase="size-[19px]" />
            </button>
            <!-- Filtros de lista (T088, RF-055, RF-063, DESIGN.md §8.5) -->
            <button
              type="button"
              aria-label="Filtrar lista"
              [disabled]="estaVacio()"
              (click)="abrirFiltros()"
              [title]="estaVacio() ? 'Filtros no disponibles en estado vacío' : 'Filtrar lista'"
              class="w-11 h-11 rounded-full flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta disabled:opacity-40 disabled:cursor-not-allowed border"
              [class.bg-tinta]="tieneFiltrosActivos()"
              [class.text-sobre-tinta]="tieneFiltrosActivos()"
              [class.border-tinta]="tieneFiltrosActivos()"
              [class.bg-tarjeta]="!tieneFiltrosActivos()"
              [class.text-tinta]="!tieneFiltrosActivos()"
              [class.border-borde]="!tieneFiltrosActivos()"
              [class.hover:bg-melocoton-suave]="!tieneFiltrosActivos() && !estaVacio()"
              data-testid="btn-filtrar-gastos"
            >
              <app-icono nombre="filtros" clase="size-[19px]" />
            </button>
          </div>
        </div>

        <!-- Filtro rápido de tipo: Tres chips encima de la lista y fuera de la hoja de filtros (DESIGN.md §8.5, §8.11, RF-055, Principio VI: >= 44x44px) -->
        <div class="flex items-center gap-2 mb-4" role="group" aria-label="Filtro de tipo de movimiento">
          <button
            type="button"
            [disabled]="estaVacio()"
            (click)="cambiarTipo(null)"
            [attr.aria-pressed]="tipo() === null ? 'true' : 'false'"
            class="min-h-[44px] min-w-[44px] px-3.5 py-1.5 rounded-full text-label-md flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta disabled:opacity-40 disabled:cursor-not-allowed border"
            [class.bg-tinta]="tipo() === null"
            [class.text-sobre-tinta]="tipo() === null"
            [class.border-transparent]="tipo() === null"
            [class.font-semibold]="tipo() === null"
            [class.bg-tarjeta]="tipo() !== null"
            [class.text-tinta]="tipo() !== null"
            [class.border-borde]="tipo() !== null"
            [class.font-medium]="tipo() !== null"
            [class.hover:bg-melocoton-suave]="tipo() !== null && !estaVacio()"
            data-testid="chip-tipo-todos"
          >
            Todos
          </button>
          <button
            type="button"
            [disabled]="estaVacio()"
            (click)="cambiarTipo('ingreso')"
            [attr.aria-pressed]="tipo() === 'ingreso' ? 'true' : 'false'"
            class="min-h-[44px] min-w-[44px] px-3.5 py-1.5 rounded-full text-label-md flex items-center gap-1.5 justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta disabled:opacity-40 disabled:cursor-not-allowed border"
            [class.bg-tinta]="tipo() === 'ingreso'"
            [class.text-sobre-tinta]="tipo() === 'ingreso'"
            [class.border-transparent]="tipo() === 'ingreso'"
            [class.font-semibold]="tipo() === 'ingreso'"
            [class.bg-tarjeta]="tipo() !== 'ingreso'"
            [class.text-tinta]="tipo() !== 'ingreso'"
            [class.border-borde]="tipo() !== 'ingreso'"
            [class.font-medium]="tipo() !== 'ingreso'"
            [class.hover:bg-melocoton-suave]="tipo() !== 'ingreso' && !estaVacio()"
            data-testid="chip-tipo-ingresos"
          >
            <app-icono
              nombre="ingreso"
              clase="size-3.5 shrink-0"
              [class.text-sobre-tinta]="tipo() === 'ingreso'"
              [class.text-ingreso]="tipo() !== 'ingreso'"
            />
            Ingresos
          </button>
          <button
            type="button"
            [disabled]="estaVacio()"
            (click)="cambiarTipo('gasto')"
            [attr.aria-pressed]="tipo() === 'gasto' ? 'true' : 'false'"
            class="min-h-[44px] min-w-[44px] px-3.5 py-1.5 rounded-full text-label-md flex items-center gap-1.5 justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta disabled:opacity-40 disabled:cursor-not-allowed border"
            [class.bg-tinta]="tipo() === 'gasto'"
            [class.text-sobre-tinta]="tipo() === 'gasto'"
            [class.border-transparent]="tipo() === 'gasto'"
            [class.font-semibold]="tipo() === 'gasto'"
            [class.bg-tarjeta]="tipo() !== 'gasto'"
            [class.text-tinta]="tipo() !== 'gasto'"
            [class.border-borde]="tipo() !== 'gasto'"
            [class.font-medium]="tipo() !== 'gasto'"
            [class.hover:bg-melocoton-suave]="tipo() !== 'gasto' && !estaVacio()"
            data-testid="chip-tipo-gastos"
          >
            <app-icono
              nombre="gasto"
              clase="size-3.5 shrink-0"
              [class.text-sobre-tinta]="tipo() === 'gasto'"
              [class.text-gasto]="tipo() !== 'gasto'"
            />
            Gastos
          </button>
        </div>

        <!-- Campo de búsqueda textual (T089, RF-054) -->
        @if (buscadorVisible()) {
          <app-buscador (alCerrar)="cerrarBuscador()" />
        }
      </div>

      <!-- Contenedor con scroll interno en escritorio (RF-191, DESIGN.md §8.5, §9.1, §8.21) -->
      <div
        #contenedorScroll
        (scroll)="alHacerScrollInterno()"
        class="flex flex-col lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:px-6 lg:pb-20"
        data-testid="contenedor-scroll-lista"
      >
        <!-- Estados de lista: error, vacía sin movimientos, sin coincidencias o con elementos -->
        @if (error()) {
          <!-- Estado de error al cargar la lista con acción de reintento (C1, DESIGN.md §8) -->
          <div
            class="bg-tarjeta rounded-xl border border-destructivo/40 p-6 flex flex-col items-center justify-center text-center"
            data-testid="estado-error-lista"
          >
            <p class="text-body-md text-destructivo max-w-xs leading-relaxed mb-4">
              {{ error() }}
            </p>
            <button
              type="button"
              (click)="reintentar()"
              class="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-4 text-label-md text-tinta underline focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
              data-testid="btn-reintentar-lista"
            >
              Reintentar
            </button>
          </div>
        } @else if (estaVacio()) {
          <!-- Estado vacío cuando no hay ningún movimiento registrado (RF-040 a RF-043, §8.18) -->
          <app-movimientos-vacio />
        } @else if (tieneFiltrosActivos() && movimientos().length === 0) {
          <!-- Estado sin coincidencias cuando hay filtros o búsqueda activos (RF-043, RF-059, DESIGN.md §8.18) -->
          <div
            class="bg-tarjeta rounded-xl border border-divisor px-6 py-12 flex flex-col items-center justify-center text-center"
            data-testid="estado-sin-coincidencias"
          >
            <h4 class="text-headline-sm text-tinta font-semibold mb-2">
              Sin coincidencias
            </h4>
            <p class="text-body-md text-texto-2 max-w-xs leading-relaxed mb-6">
              No se han encontrado movimientos con los filtros o la búsqueda aplicados.
            </p>
            <button
              type="button"
              (click)="limpiarFiltros()"
              class="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-6 py-2 rounded-full bg-transparent text-tinta hover:bg-melocoton-suave transition-colors text-label-md font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
              data-testid="btn-limpiar-filtros"
            >
              Restablecer filtros
            </button>
          </div>
        } @else {
          <!-- Bloque de lista con movimientos agrupados por día (T151, RF-068, RF-069, DESIGN.md §8.5, §12.4, T209, DP-59, D-34) -->
          <div class="flex flex-col">
            @for (grupo of movimientosPorDia(); track grupo.fecha) {
              <section class="mb-5 last:mb-0" [attr.data-testid]="'grupo-dia-' + grupo.fecha">
                <h3
                  class="text-label-sm text-texto-2 font-semibold px-1 mb-2"
                  [attr.data-testid]="'cabecera-dia-' + grupo.fecha"
                >
                  {{ grupo.fechaFormateada }}
                </h3>
                <div class="bg-tarjeta rounded-lg border border-divisor divide-y divide-divisor overflow-hidden">
                  @for (movimiento of grupo.movimientos; track movimiento.codPublico) {
                    <article
                      class="min-h-14 py-2.5 px-3 flex items-center justify-between hover:bg-melocoton-suave/30 transition-colors relative"
                      [attr.data-testid]="'movimiento-item-' + movimiento.codPublico"
                    >
                      <!-- Zona pulsable para ver detalle de movimiento (RF-061, RF-136, DESIGN.md §8.5) -->
                      <button
                        type="button"
                        (click)="irADetalle(movimiento.codPublico)"
                        class="flex-1 min-w-0 flex items-center text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta rounded-lg -m-1 p-1"
                        [attr.aria-label]="
                          'Ver detalle de ' + movimiento.dscMovimiento + ', ' + (movimiento.valueMovimiento | importe: movimiento.codMoneda)
                        "
                      >
                        <!-- Cuadrado de 38 px con radio 11 px y fondo melocoton-suave con icono de 20 px en tinta (DESIGN.md §8.5) -->
                        <div
                          class="size-[38px] rounded-[11px] bg-melocoton-suave flex items-center justify-center text-tinta shrink-0"
                          aria-hidden="true"
                        >
                          <app-icono [codIcono]="movimiento.categoria.codIcono" clase="size-5 text-tinta" />
                        </div>

                        <!-- Descripción y categoría jerárquica -->
                        <div class="flex-1 min-w-0 mx-3">
                          <p class="text-body-md font-semibold text-tinta truncate">
                            {{ movimiento.dscMovimiento }}
                          </p>
                          <p class="text-body-sm text-texto-2 truncate">
                            {{ descripcionCategoria(movimiento) }}
                          </p>
                        </div>

                        <!-- Columna derecha: importe sin signo y, debajo, señal de tipo (DESIGN.md §8.5, §12.3, RF-051) -->
                        <div class="flex flex-col items-end shrink-0 ml-2">
                          <span
                            class="text-numeric-md font-medium text-tinta tabular-nums"
                          >
                            {{ movimiento.valueMovimiento | importe: movimiento.codMoneda }}
                          </span>
                          @if (movimiento.tipoMovimiento === 'ingreso') {
                            <span
                              class="flex items-center gap-0.5 text-caption text-texto-2 font-medium"
                              data-testid="senal-tipo-ingreso"
                            >
                              <app-icono
                                nombre="ingreso"
                                clase="size-3.5 text-ingreso shrink-0"
                                class="text-ingreso"
                              />
                              Ingreso
                            </span>
                          } @else {
                            <span
                              class="flex items-center gap-0.5 text-caption text-texto-2 font-medium"
                              data-testid="senal-tipo-gasto"
                            >
                              <app-icono
                                nombre="gasto"
                                clase="size-3.5 text-gasto shrink-0"
                                class="text-gasto"
                              />
                              Gasto
                            </span>
                          }
                        </div>
                      </button>

                      <!-- Menú de acciones ⋮ de 44x44px (RF-060, T082, DESIGN.md §8.15, §8.16) -->
                      <div class="relative shrink-0">
                        <button
                          type="button"
                          (click)="alternarMenuAcciones(movimiento.codPublico, $event)"
                          [attr.aria-label]="'Acciones de ' + movimiento.dscMovimiento"
                          [attr.aria-expanded]="menuAbiertoCodPublico() === movimiento.codPublico"
                          class="w-11 h-11 size-11 -mr-1.5 ml-1 flex items-center justify-center text-texto-2 hover:text-tinta hover:bg-melocoton-suave rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
                          [attr.data-testid]="'btn-acciones-' + movimiento.codPublico"
                        >
                          <app-icono nombre="mas-acciones" clase="size-[18px]" />
                        </button>

                        @if (menuAbiertoCodPublico() === movimiento.codPublico) {
                          <!-- Capa invisible para cerrar el menú con clic fuera (accesible con dedo y ratón) -->
                          <div
                            class="fixed inset-0 z-10"
                            (click)="cerrarMenuAcciones()"
                          ></div>

                          <div
                            class="absolute right-0 top-11 z-20 min-w-[150px] bg-tarjeta border border-divisor rounded-xl shadow-menu p-1.5 overflow-hidden"
                            data-testid="menu-acciones-desplegable"
                          >
                            <!-- Opción Editar (RF-060, RF-180, DESIGN.md §8.15, §8.16) -->
                            <button
                              type="button"
                              (click)="editar(movimiento, $event)"
                              class="w-full min-h-[44px] px-3 py-2 flex items-center gap-2.5 text-tinta hover:bg-melocoton-suave rounded-sm text-left text-body-md transition-colors focus:outline-none focus:bg-melocoton-suave"
                              [attr.data-testid]="'btn-editar-accion-' + movimiento.codPublico"
                            >
                              <app-icono nombre="editar" clase="size-[18px] w-[18px] h-[18px] text-texto-2 shrink-0" />
                              <span>Editar</span>
                            </button>

                            <!-- Opción Duplicar (RF-060, RF-140, RF-143, DESIGN.md §8.15, §8.16) -->
                            <div class="flex flex-col">
                              <button
                                type="button"
                                [disabled]="!movimiento.categoria.activa || estaDuplicando(movimiento.codPublico)"
                                (click)="duplicar(movimiento, $event)"
                                class="w-full min-h-[44px] px-3 py-2 flex items-center gap-2.5 text-tinta hover:bg-melocoton-suave rounded-sm text-left text-body-md transition-colors focus:outline-none focus:bg-melocoton-suave disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                                [attr.aria-disabled]="!movimiento.categoria.activa ? 'true' : null"
                                [attr.data-testid]="'btn-duplicar-accion-' + movimiento.codPublico"
                              >
                                <svg
                                  class="size-[18px] w-[18px] h-[18px] text-texto-2 stroke-current fill-none stroke-[1.75] shrink-0"
                                  viewBox="0 0 24 24"
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                  aria-hidden="true"
                                >
                                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                                </svg>
                                <span>Duplicar</span>
                              </button>
                              @if (!movimiento.categoria.activa) {
                                <span
                                  class="px-3 pb-1 text-body-sm text-texto-2"
                                  data-testid="motivo-duplicar-deshabilitado"
                                >
                                  Su categoría está desactivada
                                </span>
                              }
                            </div>

                            <!-- Opción Eliminar (RF-060, DESIGN.md §8.15, §8.16) -->
                            <button
                              type="button"
                              (click)="confirmarYEliminar(movimiento, $event)"
                              class="w-full min-h-[44px] px-3 py-2 flex items-center gap-2.5 text-destructivo hover:bg-destructivo-suave rounded-sm text-left text-body-md transition-colors focus:outline-none focus:bg-destructivo-suave"
                              [attr.data-testid]="'btn-eliminar-accion-' + movimiento.codPublico"
                            >
                              <app-icono nombre="eliminar" clase="size-[18px] w-[18px] h-[18px] text-destructivo shrink-0" />
                              <span>Eliminar</span>
                            </button>
                          </div>
                        }
                      </div>
                    </article>
                  }
                </div>
              </section>
            }
          </div>

          <!-- Centinela para carga continua con IntersectionObserver (T149, RF-053, H-03) -->
          @if (tieneMas()) {
            <div
              #centinela
              data-testid="centinela-carga-continua"
              class="min-h-[44px] flex items-center justify-center my-3"
            >
              @if (cargando()) {
                <span class="text-body-sm text-texto-2">Cargando...</span>
              } @else if (errorSiguienteBloque()) {
                <div class="flex items-center gap-2" data-testid="error-siguiente-bloque">
                  <span class="text-body-sm text-destructivo">
                    {{ errorSiguienteBloque() }}
                  </span>
                  <button
                    type="button"
                    (click)="reintentarSiguienteBloque()"
                    class="min-h-[44px] min-w-[44px] px-2 text-label-md text-tinta underline focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
                    data-testid="btn-reintentar-siguiente-bloque"
                  >
                    Reintentar
                  </button>
                </div>
              }
            </div>
          }
        }
      </div>

      <!-- Hoja inferior de filtros (T088, RF-055, RF-063) -->
      @if (mostrarFiltros()) {
        <app-filtros (alCerrar)="cerrarFiltros()" />
      }
    </section>
  `,
})
export class ListaComponent {
  private readonly router = inject(Router);
  private readonly movimientosStore = inject(MovimientosStore);
  private readonly catalogosService = inject(CatalogosService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly confirmService = inject(ConfirmService);
  private readonly notificacionService = inject(NotificacionService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly importePipe = new ImportePipe();

  readonly centinelaRef = viewChild<ElementRef<HTMLElement>>('centinela');
  readonly bloqueCabecera = viewChild<ElementRef<HTMLElement>>('bloqueCabecera');
  readonly contenedorScroll = viewChild<ElementRef<HTMLElement>>('contenedorScroll');
  readonly cabeceraVisible = output<boolean>();
  private observer: IntersectionObserver | null = null;
  private observerCabecera: IntersectionObserver | null = null;

  constructor() {
    if (typeof IntersectionObserver !== 'undefined') {
      this.observerCabecera = new IntersectionObserver(
        (entries) => {
          const visible = entries[0]?.isIntersecting ?? true;
          this.cabeceraVisible.emit(visible);
        },
        { threshold: 0 },
      );

      this.observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (
              entry.isIntersecting &&
              this.tieneMas() &&
              !this.cargando() &&
              !this.errorSiguienteBloque()
            ) {
              void this.movimientosStore.cargarSiguienteBloque();
            }
          }
        },
        { rootMargin: '100px', threshold: 0 },
      );

      effect((onCleanup) => {
        const elemento = this.centinelaRef()?.nativeElement;
        if (elemento && this.observer) {
          this.observer.observe(elemento);
          onCleanup(() => {
            this.observer?.unobserve(elemento);
          });
        }
      });

      effect((onCleanup) => {
        const elemento = this.bloqueCabecera()?.nativeElement;
        if (elemento && this.observerCabecera) {
          this.observerCabecera.observe(elemento);
          onCleanup(() => {
            this.observerCabecera?.unobserve(elemento);
          });
        }
      });

      this.destroyRef.onDestroy(() => {
        this.observer?.disconnect();
        this.observer = null;
        this.observerCabecera?.disconnect();
        this.observerCabecera = null;
      });
    }
  }

  readonly menuAbiertoCodPublico = signal<string | null>(null);
  readonly mostrarFiltros = signal<boolean>(false);
  readonly buscadorVisible = signal<boolean>(false);

  readonly tipo = this.movimientosStore.tipo;
  readonly busqueda = this.movimientosStore.busqueda;

  async cambiarTipo(nuevoTipo: TipoMovimiento | null): Promise<void> {
    const catActual = this.movimientosStore.categoriaN1();
    let limpiarCat = false;
    if (nuevoTipo !== null && catActual !== null) {
      const cat = this.catalogosService.categorias().find((c) => c.codCategoria === catActual);
      if (cat && cat.tipoMovimiento && cat.tipoMovimiento !== nuevoTipo) {
        limpiarCat = true;
      }
    }
    await this.movimientosStore.establecerFiltros({
      tipo: nuevoTipo,
      ...(limpiarCat ? { categoria_n1: null, categoria_n2: null, categoria_n3: null } : {}),
    });
  }

  busquedaActiva(): boolean {
    return this.busqueda().trim().length > 0;
  }

  alternarBuscador(): void {
    if (this.estaVacio()) return;
    this.buscadorVisible.update((v) => !v);
  }

  cerrarBuscador(): void {
    this.buscadorVisible.set(false);
  }

  readonly movimientos = this.movimientosStore.movimientos;

  /** Agrupa los movimientos consecutivos por fecha para renderizar una tarjeta por día (T151, RF-068, RF-069, D-28). */
  readonly movimientosPorDia = computed<readonly GrupoMovimientosDia[]>(() => {
    const lista = this.movimientos();
    if (lista.length === 0) return [];

    const grupos: { fecha: string; fechaFormateada: string; movimientos: Movimiento[] }[] = [];
    let grupoActual: { fecha: string; fechaFormateada: string; movimientos: Movimiento[] } | null = null;

    for (const mov of lista) {
      if (!grupoActual || grupoActual.fecha !== mov.fechaMovimiento) {
        grupoActual = {
          fecha: mov.fechaMovimiento,
          fechaFormateada: formatearCabeceraDia(mov.fechaMovimiento),
          movimientos: [mov],
        };
        grupos.push(grupoActual);
      } else {
        grupoActual.movimientos.push(mov);
      }
    }

    return grupos;
  });

  readonly cargando = this.movimientosStore.cargando;
  readonly tieneMas = this.movimientosStore.tieneMas;
  readonly estaVacio = this.movimientosStore.estaVacio;
  readonly tieneFiltrosActivos = this.movimientosStore.tieneFiltrosActivos;
  readonly error = this.movimientosStore.error;
  readonly errorSiguienteBloque = this.movimientosStore.errorSiguienteBloque;

  reintentar(): void {
    void this.movimientosStore.reintentarPrimerBloque();
  }

  /** Desplaza el contenedor interno de la lista al principio en escritorio (T252, RF-178, RF-191). */
  desplazarAlPrincipio(): void {
    const el = this.contenedorScroll()?.nativeElement;
    if (el) {
      const reducirMovimiento =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
      el.scrollTo({
        top: 0,
        behavior: reducirMovimiento ? 'auto' : 'smooth',
      });
    }
  }

  /** Detecta cuando los primeros movimientos salen o vuelven a la vista en escritorio (T252, RF-177). */
  alHacerScrollInterno(): void {
    const el = this.contenedorScroll()?.nativeElement;
    if (el) {
      const visible = el.scrollTop <= 30;
      this.cabeceraVisible.emit(visible);
    }
  }

  reintentarSiguienteBloque(): void {
    void this.movimientosStore.reintentarSiguienteBloque();
  }

  limpiarFiltros(): void {
    this.mostrarFiltros.set(false);
    this.buscadorVisible.set(false);
    void this.movimientosStore.limpiarFiltros();
  }

  abrirFiltros(): void {
    if (this.estaVacio()) return;
    this.mostrarFiltros.set(true);
  }

  cerrarFiltros(): void {
    this.mostrarFiltros.set(false);
  }

  irADetalle(codPublico: string): void {
    void this.router.navigate(['/movimientos', codPublico]);
  }

  descripcionCategoria(movimiento: Movimiento): string {
    return (
      movimiento.categoria.dscN3 ??
      movimiento.categoria.dscN2 ??
      movimiento.categoria.dscN1 ??
      'Sin categoría'
    );
  }

  sanitizarSvg(codIcono?: number | null): SafeHtml {
    const icono = obtenerIcono(codIcono);
    return this.sanitizer.bypassSecurityTrustHtml(icono.paths);
  }

  alternarMenuAcciones(codPublico: string, event: MouseEvent): void {
    event.stopPropagation();
    if (this.menuAbiertoCodPublico() === codPublico) {
      this.menuAbiertoCodPublico.set(null);
    } else {
      this.menuAbiertoCodPublico.set(codPublico);
    }
  }

  cerrarMenuAcciones(): void {
    this.menuAbiertoCodPublico.set(null);
  }

  editar(movimiento: Movimiento, event: MouseEvent): void {
    event.stopPropagation();
    this.cerrarMenuAcciones();
    void this.router.navigate(['/movimientos', movimiento.codPublico, 'editar'], {
      state: { origen: 'lista' },
    });
  }

  readonly duplicando = signal<Set<string>>(new Set());

  estaDuplicando(codPublico: string): boolean {
    return this.duplicando().has(codPublico);
  }

  async duplicar(movimiento: Movimiento, event: MouseEvent): Promise<void> {
    event.stopPropagation();
    const codPublico = movimiento.codPublico;
    if (this.duplicando().has(codPublico)) {
      return; // RF-144: Ignorar segunda pulsación mientras la primera sigue en curso
    }
    this.cerrarMenuAcciones();

    this.duplicando.update((s) => new Set(s).add(codPublico));
    const esIngreso = movimiento.tipoMovimiento === 'ingreso';

    try {
      const hoy = obtenerFechaHoy();
      await this.movimientosStore.duplicarMovimiento(codPublico, hoy);
      this.notificacionService.mostrarExito(
        esIngreso ? 'Ingreso duplicado correctamente' : 'Gasto duplicado correctamente',
      );
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 409) {
        this.notificacionService.mostrarError(
          'No se puede duplicar el movimiento porque su categoría está desactivada.',
        );
        void this.movimientosStore.cargarPrimerBloque();
      } else {
        this.notificacionService.mostrarError(
          mensajeDeError(
            error,
            `No se ha podido duplicar el ${esIngreso ? 'ingreso' : 'gasto'}. Inténtalo de nuevo.`,
          ),
        );
      }
    } finally {
      this.duplicando.update((s) => {
        const nuevo = new Set(s);
        nuevo.delete(codPublico);
        return nuevo;
      });
    }
  }

  async confirmarYEliminar(movimiento: Movimiento, event: MouseEvent): Promise<void> {
    event.stopPropagation();
    this.menuAbiertoCodPublico.set(null);

    const esIngreso = movimiento.tipoMovimiento === 'ingreso';
    const entidad = esIngreso ? 'ingreso' : 'gasto';

    const importeFormateado = this.importePipe.transform(
      movimiento.valueMovimiento,
      movimiento.codMoneda,
    );

    const confirmado = await this.confirmService.confirmar({
      titulo: `¿Eliminar este ${entidad}?`,
      mensaje: `Se borrará «${movimiento.dscMovimiento}» de ${importeFormateado}. No podrás recuperarlo.`,
      textoConfirmar: 'Eliminar',
      textoCancelar: 'Cancelar',
      tipo: 'destructivo',
    });

    if (!confirmado) return;

    try {
      await this.movimientosStore.eliminarMovimiento(movimiento.codPublico);
      this.notificacionService.mostrarExito(
        esIngreso ? 'Ingreso eliminado correctamente' : 'Gasto eliminado correctamente',
      );
    } catch (error) {
      this.notificacionService.mostrarError(
        mensajeDeError(
          error,
          `No se ha podido eliminar el ${entidad}. Inténtalo de nuevo.`,
        ),
      );
    }
  }
}
