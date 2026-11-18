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
import { obtenerIcono } from '../../../shared/iconos';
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
 * Presenta cada movimiento con su icono de categoría de contorno, descripción, categoría e importe (DESIGN.md §8).
 * En estado vacío muestra la bienvenida con búsqueda y filtros deshabilitados (RF-040 a RF-043).
 * Diferencia visualmente el estado sin movimientos del estado de búsqueda sin coincidencias (RF-043, RF-059).
 */
@Component({
  selector: 'app-lista-movimientos',
  standalone: true,
  imports: [ImportePipe, VacioComponent, FiltrosComponent, BuscadorComponent],
  host: {
    class: 'flex-1 flex flex-col min-h-0 lg:h-full',
  },
  template: `
    <section aria-label="Últimos movimientos" class="flex flex-col w-full lg:h-full lg:min-h-0">
      <div #bloqueCabecera class="flex flex-col w-full lg:shrink-0 lg:px-6 lg:pt-6 lg:pb-2">
        <!-- Cabecera de la sección con acciones de búsqueda y filtros -->
      <div class="flex items-center justify-between mb-space-sm">
        <h2 class="font-headline-sm text-headline-sm text-on-surface font-semibold">
          Últimos movimientos
        </h2>
        <div class="flex items-center gap-space-xs">
          <!-- Búsqueda textual (T089, RF-054) -->
          <button
            type="button"
            aria-label="Buscar movimientos"
            [disabled]="estaVacio()"
            (click)="alternarBuscador()"
            [title]="estaVacio() ? 'Búsqueda no disponible en estado vacío' : 'Buscar movimientos'"
            class="w-11 h-11 rounded-full bg-surface-container-lowest flex items-center justify-center shadow-sm focus:outline-none focus:ring-2 focus:ring-primary transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            [class.text-primary]="buscadorVisible() || busquedaActiva()"
            [class.text-tertiary]="!buscadorVisible() && !busquedaActiva()"
            [class.bg-primary-fixed]="buscadorVisible() || busquedaActiva()"
            data-testid="btn-buscar-gastos"
          >
            <svg
              class="w-5 h-5 stroke-current fill-none stroke-[1.75]"
              stroke-linecap="round"
              stroke-linejoin="round"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="7"></circle>
              <line x1="21" x2="16.65" y1="21" y2="16.65"></line>
            </svg>
          </button>
          <!-- Filtros de lista (T088, RF-055, RF-063) -->
          <button
            type="button"
            aria-label="Filtrar lista"
            [disabled]="estaVacio()"
            (click)="abrirFiltros()"
            [title]="estaVacio() ? 'Filtros no disponibles en estado vacío' : 'Filtrar lista'"
            class="w-11 h-11 rounded-full bg-surface-container-lowest flex items-center justify-center shadow-sm focus:outline-none focus:ring-2 focus:ring-primary transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
            [class.text-primary]="tieneFiltrosActivos()"
            [class.text-tertiary]="!tieneFiltrosActivos()"
            [class.bg-primary-fixed]="tieneFiltrosActivos()"
            data-testid="btn-filtrar-gastos"
          >
            <svg
              class="w-5 h-5 stroke-current fill-none stroke-[1.75]"
              stroke-linecap="round"
              stroke-linejoin="round"
              viewBox="0 0 24 24"
            >
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
            </svg>
          </button>
        </div>
      </div>

      <!-- Filtro rápido de tipo: Tres chips encima de la lista y fuera de la hoja de filtros (DESIGN.md §6, §12.6, RF-055, Principio VI: >= 44x44px) -->
      <div class="flex items-center gap-2 mb-space-md" role="group" aria-label="Filtro de tipo de movimiento">
        <button
          type="button"
          [disabled]="estaVacio()"
          (click)="cambiarTipo(null)"
          class="min-h-[44px] min-w-[44px] px-4 rounded-full font-label-sm text-label-sm flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-45 disabled:cursor-not-allowed shadow-sm"
          [class.bg-primary-fixed]="tipo() === null"
          [class.text-on-primary-fixed-variant]="tipo() === null"
          [class.font-semibold]="tipo() === null"
          [class.bg-surface-container-lowest]="tipo() !== null"
          [class.text-tertiary]="tipo() !== null"
          [class.font-medium]="tipo() !== null"
          data-testid="chip-tipo-todos"
        >
          Todos
        </button>
        <button
          type="button"
          [disabled]="estaVacio()"
          (click)="cambiarTipo('ingreso')"
          class="min-h-[44px] min-w-[44px] px-4 rounded-full font-label-sm text-label-sm flex items-center gap-1.5 justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-45 disabled:cursor-not-allowed shadow-sm"
          [class.bg-primary-fixed]="tipo() === 'ingreso'"
          [class.text-on-primary-fixed-variant]="tipo() === 'ingreso'"
          [class.font-semibold]="tipo() === 'ingreso'"
          [class.bg-surface-container-lowest]="tipo() !== 'ingreso'"
          [class.text-tertiary]="tipo() !== 'ingreso'"
          [class.font-medium]="tipo() !== 'ingreso'"
          data-testid="chip-tipo-ingresos"
        >
          <svg
            class="w-3.5 h-3.5 text-secondary stroke-current fill-none stroke-[1.75]"
            viewBox="0 0 24 24"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <line x1="17" y1="7" x2="7" y2="17" />
            <polyline points="17 17 7 17 7 7" />
          </svg>
          Ingresos
        </button>
        <button
          type="button"
          [disabled]="estaVacio()"
          (click)="cambiarTipo('gasto')"
          class="min-h-[44px] min-w-[44px] px-4 rounded-full font-label-sm text-label-sm flex items-center gap-1.5 justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-45 disabled:cursor-not-allowed shadow-sm"
          [class.bg-primary-fixed]="tipo() === 'gasto'"
          [class.text-on-primary-fixed-variant]="tipo() === 'gasto'"
          [class.font-semibold]="tipo() === 'gasto'"
          [class.bg-surface-container-lowest]="tipo() !== 'gasto'"
          [class.text-tertiary]="tipo() !== 'gasto'"
          [class.font-medium]="tipo() !== 'gasto'"
          data-testid="chip-tipo-gastos"
        >
          <svg
            class="w-3.5 h-3.5 text-primary stroke-current fill-none stroke-[1.75]"
            viewBox="0 0 24 24"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="7 7 17 7 17 17" />
          </svg>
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
        class="flex flex-col lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:px-6 lg:pb-20"
        data-testid="contenedor-scroll-lista"
      >
        <!-- Estados de lista: error, vacía sin movimientos, sin coincidencias o con elementos -->
      @if (error()) {
        <!-- Estado de error al cargar la lista con acción de reintento (C1, DESIGN.md §8) -->
        <div
          class="bg-surface-container-lowest rounded-xl shadow-sm px-6 py-8 flex flex-col items-center justify-center text-center border border-error-container"
          data-testid="estado-error-lista"
        >
          <p class="font-body-md text-body-md text-error max-w-xs leading-relaxed mb-4">
            {{ error() }}
          </p>
          <button
            type="button"
            (click)="reintentar()"
            class="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-4 font-label-md text-label-md text-primary underline focus:outline-none"
            data-testid="btn-reintentar-lista"
          >
            Reintentar
          </button>
        </div>
      } @else if (estaVacio()) {
        <!-- Estado vacío cuando no hay ningún movimiento registrado (RF-040 a RF-043) -->
        <app-movimientos-vacio />
      } @else if (tieneFiltrosActivos() && movimientos().length === 0) {
        <!-- Estado sin coincidencias cuando hay filtros o búsqueda activos (RF-043, RF-059, DESIGN.md §8) -->
        <div
          class="bg-surface-container-lowest rounded-xl shadow-sm px-6 py-12 flex flex-col items-center justify-center text-center"
          data-testid="estado-sin-coincidencias"
        >
          <div
            class="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-tertiary mb-4"
            aria-hidden="true"
          >
            <svg
              class="w-8 h-8 stroke-current fill-none stroke-[1.75]"
              stroke-linecap="round"
              stroke-linejoin="round"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="7"></circle>
              <line x1="21" x2="16.65" y1="21" y2="16.65"></line>
              <line x1="8" y1="8" x2="14" y2="14"></line>
              <line x1="14" y1="8" x2="8" y2="14"></line>
            </svg>
          </div>
          <h4 class="font-headline-sm text-headline-sm text-on-surface font-semibold mb-2">
            Sin coincidencias
          </h4>
          <p class="font-body-md text-body-md text-tertiary max-w-xs leading-relaxed mb-6">
            No se han encontrado movimientos con los filtros o la búsqueda aplicados.
          </p>
          <button
            type="button"
            (click)="limpiarFiltros()"
            class="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-space-lg py-space-sm rounded-xl bg-surface-container text-on-surface font-label-md text-label-md hover:bg-surface-container-high transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
            data-testid="btn-limpiar-filtros"
          >
            Restablecer filtros
          </button>
        </div>
      } @else {
        <!-- Bloque de lista con movimientos agrupados por día (T151, RF-068, RF-069, DESIGN.md §12.4, T209, DP-59, D-34) -->
        <div class="flex flex-col">
          @for (grupo of movimientosPorDia(); track grupo.fecha) {
            <section class="mb-5 last:mb-0" [attr.data-testid]="'grupo-dia-' + grupo.fecha">
              <h3
                class="font-label-md text-label-md text-tertiary px-1 mb-2 font-medium"
                [attr.data-testid]="'cabecera-dia-' + grupo.fecha"
              >
                {{ grupo.fechaFormateada }}
              </h3>
              <div class="bg-surface-container-lowest rounded-xl shadow-sm divide-y divide-surface-container">
                @for (movimiento of grupo.movimientos; track movimiento.codPublico) {
                  <article
                    class="h-16 px-space-md flex items-center justify-between first:rounded-t-xl last:rounded-b-xl hover:bg-surface-container-lowest/80 transition-all relative"
                    [attr.data-testid]="'movimiento-item-' + movimiento.codPublico"
                  >
                    <!-- Zona pulsable para ver detalle de movimiento (RF-061, RF-136) -->
                    <button
                      type="button"
                      (click)="irADetalle(movimiento.codPublico)"
                      class="flex-1 min-w-0 flex items-center text-left focus:outline-none focus:ring-2 focus:ring-primary rounded-lg -m-1 p-1"
                      [attr.aria-label]="
                        'Ver detalle de ' + movimiento.dscMovimiento + ', ' + (movimiento.valueMovimiento | importe: movimiento.codMoneda)
                      "
                    >
                      <!-- Círculo de 40px con icono de contorno de categoría (RF-051, DESIGN.md §8, §10) -->
                      <div
                        class="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-tertiary shrink-0"
                        aria-hidden="true"
                      >
                        <svg
                          class="w-5 h-5 fill-current"
                          viewBox="0 0 256 256"
                          [innerHTML]="sanitizarSvg(movimiento.categoria.codIcono)"
                        ></svg>
                      </div>

                      <!-- Descripción y categoría jerárquica -->
                      <div class="flex-1 min-w-0 mx-space-sm">
                        <p class="font-body-md text-body-md font-medium text-on-surface truncate">
                          {{ movimiento.dscMovimiento }}
                        </p>
                        <p class="font-body-sm text-body-sm text-tertiary truncate">
                          {{ descripcionCategoria(movimiento) }}
                        </p>
                      </div>

                      <!-- Columna derecha: importe sin signo y, debajo, señal de tipo (DESIGN.md §12.3, RF-051) -->
                      <div class="flex flex-col items-end shrink-0 ml-2">
                        <span
                          class="font-numeric-md text-numeric-md font-medium text-on-surface tabular-nums"
                        >
                          {{ movimiento.valueMovimiento | importe: movimiento.codMoneda }}
                        </span>
                        @if (movimiento.tipoMovimiento === 'ingreso') {
                          <span
                            class="flex items-center gap-0.5 font-caption text-caption text-secondary font-medium"
                            data-testid="senal-tipo-ingreso"
                          >
                            <svg
                              class="w-[13px] h-[13px] stroke-current fill-none stroke-[1.75]"
                              viewBox="0 0 24 24"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              aria-hidden="true"
                            >
                              <line x1="17" y1="7" x2="7" y2="17" />
                              <polyline points="17 17 7 17 7 7" />
                            </svg>
                            Ingreso
                          </span>
                        } @else {
                          <span
                            class="flex items-center gap-0.5 font-caption text-caption text-primary font-medium"
                            data-testid="senal-tipo-gasto"
                          >
                            <svg
                              class="w-[13px] h-[13px] stroke-current fill-none stroke-[1.75]"
                              viewBox="0 0 24 24"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              aria-hidden="true"
                            >
                              <line x1="7" y1="17" x2="17" y2="7" />
                              <polyline points="7 7 17 7 17 17" />
                            </svg>
                            Gasto
                          </span>
                        }
                      </div>
                    </button>

                    <!-- Menú de acciones ⋮ de 44x44px (RF-060, T082, C5, C6) -->
                    <div class="relative shrink-0">
                      <button
                        type="button"
                        (click)="alternarMenuAcciones(movimiento.codPublico, $event)"
                        aria-label="Acciones de movimiento"
                        [attr.aria-expanded]="menuAbiertoCodPublico() === movimiento.codPublico"
                        class="w-11 h-11 -mr-2 ml-1 flex items-center justify-center text-tertiary hover:text-on-surface hover:bg-surface-container rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
                        [attr.data-testid]="'btn-acciones-' + movimiento.codPublico"
                      >
                        <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24">
                          <circle cx="12" cy="5" r="1.5"></circle>
                          <circle cx="12" cy="12" r="1.5"></circle>
                          <circle cx="12" cy="19" r="1.5"></circle>
                        </svg>
                      </button>

                      @if (menuAbiertoCodPublico() === movimiento.codPublico) {
                        <!-- Capa invisible para cerrar el menú con clic fuera (accesible con dedo y ratón) -->
                        <div
                          class="fixed inset-0 z-10"
                          (click)="cerrarMenuAcciones()"
                        ></div>

                        <div
                          class="absolute right-0 top-11 z-20 min-w-[160px] bg-surface-container-lowest rounded-xl shadow-modal py-1 overflow-hidden"
                          data-testid="menu-acciones-desplegable"
                        >
                          <!-- Opción Editar (RF-060, RF-180, DESIGN.md §13.2) -->
                          <button
                            type="button"
                            (click)="editar(movimiento, $event)"
                            class="w-full min-h-[44px] px-4 py-2.5 flex items-center gap-2.5 text-on-surface hover:bg-surface-container text-left font-body-md text-body-md transition-colors focus:outline-none focus:bg-surface-container"
                            [attr.data-testid]="'btn-editar-accion-' + movimiento.codPublico"
                          >
                            <svg
                              class="w-[18px] h-[18px] text-tertiary stroke-current fill-none stroke-[1.75] shrink-0"
                              viewBox="0 0 24 24"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                            </svg>
                            <span>Editar</span>
                          </button>

                          <!-- Opción Duplicar (RF-060, RF-140, RF-143, DESIGN.md §12.9, §13.2) -->
                          <div class="flex flex-col">
                            <button
                              type="button"
                              [disabled]="!movimiento.categoria.activa || estaDuplicando(movimiento.codPublico)"
                              (click)="duplicar(movimiento, $event)"
                              class="w-full min-h-[44px] px-4 py-2.5 flex items-center gap-2.5 text-on-surface hover:bg-surface-container text-left font-body-md text-body-md transition-colors focus:outline-none focus:bg-surface-container disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                              [attr.aria-disabled]="!movimiento.categoria.activa ? 'true' : null"
                              [attr.data-testid]="'btn-duplicar-accion-' + movimiento.codPublico"
                            >
                              <svg
                                class="w-[18px] h-[18px] text-tertiary stroke-current fill-none stroke-[1.75] shrink-0"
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
                                class="px-4 pb-2 font-body-sm text-body-sm text-tertiary"
                                data-testid="motivo-duplicar-deshabilitado"
                              >
                                Su categoría está desactivada
                              </span>
                            }
                          </div>

                          <button
                            type="button"
                            (click)="confirmarYEliminar(movimiento, $event)"
                            class="w-full min-h-[44px] px-4 py-2.5 flex items-center gap-2.5 text-error hover:bg-error-container/20 text-left font-body-md text-body-md transition-colors focus:outline-none focus:bg-error-container/20"
                            [attr.data-testid]="'btn-eliminar-accion-' + movimiento.codPublico"
                          >
                            <svg
                              class="w-[18px] h-[18px] text-error stroke-current fill-none stroke-[1.75] shrink-0"
                              viewBox="0 0 24 24"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              aria-hidden="true"
                            >
                              <polyline points="3 6 5 6 21 6"></polyline>
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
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
            class="min-h-[44px] flex items-center justify-center my-space-sm"
          >
            @if (cargando()) {
              <span class="font-body-sm text-body-sm text-tertiary">Cargando...</span>
            } @else if (errorSiguienteBloque()) {
              <div class="flex items-center gap-2" data-testid="error-siguiente-bloque">
                <span class="font-body-sm text-body-sm text-error">
                  {{ errorSiguienteBloque() }}
                </span>
                <button
                  type="button"
                  (click)="reintentarSiguienteBloque()"
                  class="min-h-[44px] min-w-[44px] px-2 font-label-md text-label-md text-primary underline focus:outline-none"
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
