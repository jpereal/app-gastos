import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Router } from '@angular/router';

import type { Gasto } from '@gastos/shared';

import { ConfirmService } from '../../../core/ui/confirm.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { ImportePipe } from '../../../shared/importe.pipe';
import { obtenerIconoCategoria } from '../categoria-iconos';
import { FiltrosComponent } from '../filtros/filtros.component';
import { GastosStore } from '../gastos.store';
import { BuscadorComponent } from './buscador.component';
import { VacioComponent } from './vacio.component';

/**
 * Componente de lista de gastos (T071, T072, RF-040 a RF-043, RF-050, RF-051, RF-061).
 * Presenta cada gasto con su icono de categoría de contorno, descripción, categoría e importe (DESIGN.md §8).
 * En estado vacío muestra la bienvenida con búsqueda y filtros deshabilitados (RF-040 a RF-043).
 * Diferencia visualmente el estado sin gastos del estado de búsqueda sin coincidencias (RF-043, RF-059).
 */
@Component({
  selector: 'app-lista-gastos',
  standalone: true,
  imports: [ImportePipe, VacioComponent, FiltrosComponent, BuscadorComponent],
  template: `
    <section aria-label="Últimos gastos" class="flex flex-col w-full">
      <!-- Cabecera de la sección con acciones de búsqueda y filtros -->
      <div class="flex items-center justify-between mb-space-md">
        <h3 class="font-headline-sm text-headline-sm text-on-surface font-semibold">
          Últimos gastos
        </h3>
        <div class="flex items-center gap-space-xs">
          <!-- Búsqueda textual (T089, RF-054) -->
          <button
            type="button"
            aria-label="Buscar gastos"
            [disabled]="estaVacio() || deshabilitarFiltros()"
            (click)="alternarBuscador()"
            [title]="estaVacio() ? 'Búsqueda no disponible en estado vacío' : 'Buscar gastos'"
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
            [disabled]="estaVacio() || deshabilitarFiltros()"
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

      <!-- Campo de búsqueda textual (T089, RF-054) -->
      @if (buscadorVisible()) {
        <app-buscador (alCerrar)="cerrarBuscador()" />
      }

      <!-- Estados de lista: error, vacía sin gastos, sin coincidencias o con elementos -->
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
        <!-- Estado vacío inicial de bienvenida (RF-040 a RF-043, DESIGN.md §8) -->
        <app-gastos-vacio />
      } @else if (gastos().length === 0) {
        <!-- Estado de búsqueda o filtro sin resultados: callejón sin salida (RF-043, RF-059, DESIGN.md §8) -->
        <div
          class="bg-surface-container-lowest rounded-xl shadow-sm px-6 py-12 flex flex-col items-center justify-center text-center"
          data-testid="estado-sin-coincidencias"
        >
          <div
            class="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center mb-4 text-tertiary"
            aria-hidden="true"
          >
            <svg
              class="w-8 h-8 stroke-current fill-none stroke-[1.75]"
              viewBox="0 0 24 24"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="11" cy="11" r="7"></circle>
              <line x1="21" x2="16.65" y1="21" y2="16.65"></line>
              <line x1="8" x2="14" y1="11" y2="11"></line>
            </svg>
          </div>
          <h4 class="font-headline-sm text-headline-sm text-on-surface font-semibold mb-1">
            Ningún gasto coincide
          </h4>
          <p class="font-body-md text-body-md text-tertiary max-w-xs leading-relaxed mb-4">
            No se han encontrado gastos que coincidan con los filtros aplicados.
          </p>
          <button
            type="button"
            (click)="limpiarFiltros()"
            class="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-4 font-label-md text-label-md text-primary hover:underline focus:outline-none"
            data-testid="btn-limpiar-filtros"
          >
            Limpiar filtros
          </button>
        </div>
      } @else if (gastos().length > 0) {
        <div
          class="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col divide-y divide-surface-container"
          role="list"
          data-testid="lista-gastos-contenedor"
        >
          @for (gasto of gastos(); track gasto.idGasto) {
            <article
              role="listitem"
              class="flex items-center px-space-md py-[14px] hover:bg-surface-container-low transition-colors group relative"
              [attr.data-testid]="'gasto-item-' + gasto.idGasto"
            >
              <!-- Botón principal de navegación al detalle del gasto (RF-061, DESIGN.md §9) -->
              <button
                type="button"
                (click)="irADetalle(gasto.idGasto)"
                class="flex-1 min-w-0 flex items-center text-left focus:outline-none focus:ring-2 focus:ring-primary rounded-lg -m-1 p-1"
                [attr.aria-label]="
                  'Ver detalle de ' + gasto.dscGasto + ', ' + (gasto.valueGasto | importe: gasto.codMoneda)
                "
              >
                <!-- Círculo de 40px con icono de contorno de categoría (RF-051, DESIGN.md §8, §10) -->
                <div
                  class="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-tertiary shrink-0"
                  aria-hidden="true"
                >
                  <svg
                    class="w-5 h-5 stroke-current fill-none stroke-[1.75]"
                    viewBox="0 0 24 24"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    [innerHTML]="sanitizarSvg(gasto.categoria.codN1)"
                  ></svg>
                </div>

                <!-- Descripción y categoría jerárquica -->
                <div class="flex-1 min-w-0 mx-space-sm">
                  <p class="font-body-md text-body-md font-medium text-on-surface truncate">
                    {{ gasto.dscGasto }}
                  </p>
                  <p class="font-body-sm text-body-sm text-tertiary truncate">
                    {{ descripcionCategoria(gasto) }}
                  </p>
                </div>

                <!-- Importe formateado con exactitud decimal (Principio III, RF-051) -->
                <span
                  class="font-numeric-md text-numeric-md font-semibold text-on-surface shrink-0 tabular-nums ml-2"
                >
                  {{ gasto.valueGasto | importe: gasto.codMoneda }}
                </span>
              </button>

              <!-- Menú de acciones ⋮ de 44x44px (RF-060, T082, C5, C6) -->
              <div class="relative shrink-0">
                <button
                  type="button"
                  (click)="alternarMenuAcciones(gasto.idGasto, $event)"
                  aria-label="Acciones de gasto"
                  [attr.aria-expanded]="menuAbiertoId() === gasto.idGasto"
                  class="w-11 h-11 -mr-2 ml-1 flex items-center justify-center text-tertiary hover:text-on-surface hover:bg-surface-container rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
                  [attr.data-testid]="'btn-acciones-' + gasto.idGasto"
                >
                  <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <circle cx="12" cy="5" r="1.5"></circle>
                    <circle cx="12" cy="12" r="1.5"></circle>
                    <circle cx="12" cy="19" r="1.5"></circle>
                  </svg>
                </button>

                @if (menuAbiertoId() === gasto.idGasto) {
                  <!-- Capa invisible para cerrar el menú con clic fuera (accesible con dedo y ratón) -->
                  <div
                    class="fixed inset-0 z-10"
                    (click)="cerrarMenuAcciones()"
                  ></div>

                  <div
                    class="absolute right-0 top-11 z-20 min-w-[140px] bg-surface-container-lowest rounded-xl shadow-modal py-1 overflow-hidden"
                    data-testid="menu-acciones-desplegable"
                  >
                    <button
                      type="button"
                      (click)="confirmarYEliminar(gasto, $event)"
                      class="w-full min-h-[44px] px-4 py-2.5 flex items-center gap-2.5 text-error hover:bg-error-container/20 text-left font-label-md text-label-md transition-colors focus:outline-none focus:bg-error-container/20"
                      [attr.data-testid]="'btn-eliminar-accion-' + gasto.idGasto"
                    >
                      <svg
                        class="w-4 h-4 stroke-current fill-none stroke-[1.75]"
                        viewBox="0 0 24 24"
                        stroke-linecap="round"
                        stroke-linejoin="round"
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

        <!-- Acción de carga del siguiente bloque (RF-053, C6) -->
        @if (tieneMas()) {
          <div class="mt-space-md flex justify-center">
            <button
              type="button"
              (click)="cargarSiguienteBloque()"
              [disabled]="cargando()"
              class="min-h-[44px] px-6 py-2 inline-flex items-center justify-center font-label-md text-label-md text-primary bg-surface-container-lowest hover:bg-surface-container rounded-xl shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-45"
            >
              {{ cargando() ? 'Cargando...' : 'Cargar más' }}
            </button>
          </div>
        }
      }

      <!-- Hoja inferior de filtros (T088, RF-055, RF-063) -->
      @if (mostrarFiltros()) {
        <app-filtros (alCerrar)="cerrarFiltros()" />
      }
    </section>
  `,
})
export class ListaComponent {
  private readonly router = inject(Router);
  private readonly gastosStore = inject(GastosStore);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly confirmService = inject(ConfirmService);
  private readonly notificacionService = inject(NotificacionService);
  private readonly importePipe = new ImportePipe();

  readonly menuAbiertoId = signal<number | null>(null);
  readonly mostrarFiltros = signal<boolean>(false);
  readonly buscadorVisible = signal<boolean>(false);

  // Permite sobreescribir la lista si se pasa desde un componente padre
  readonly gastosEntrada = input<readonly Gasto[] | null>(null);
  readonly deshabilitarFiltros = input<boolean>(false);

  readonly alBuscar = output<void>();
  readonly alFiltrar = output<void>();

  readonly busqueda = this.gastosStore.busqueda;

  busquedaActiva(): boolean {
    return this.busqueda().trim().length > 0;
  }

  alternarBuscador(): void {
    if (this.estaVacio() || this.deshabilitarFiltros()) return;
    this.buscadorVisible.update((v) => !v);
    if (this.buscadorVisible()) {
      this.alBuscar.emit();
    }
  }

  cerrarBuscador(): void {
    this.buscadorVisible.set(false);
  }

  readonly gastos = computed(() => {
    const entrada = this.gastosEntrada();
    return entrada ?? this.gastosStore.gastos();
  });

  readonly cargando = this.gastosStore.cargando;
  readonly tieneMas = this.gastosStore.tieneMas;
  readonly estaVacio = this.gastosStore.estaVacio;
  readonly tieneFiltrosActivos = this.gastosStore.tieneFiltrosActivos;
  readonly error = this.gastosStore.error;

  reintentar(): void {
    void this.gastosStore.reintentarPrimerBloque();
  }

  limpiarFiltros(): void {
    this.mostrarFiltros.set(false);
    this.buscadorVisible.set(false);
    void this.gastosStore.limpiarFiltros();
  }

  abrirFiltros(): void {
    if (this.estaVacio() || this.deshabilitarFiltros()) return;
    this.mostrarFiltros.set(true);
    this.alFiltrar.emit();
  }

  cerrarFiltros(): void {
    this.mostrarFiltros.set(false);
  }

  irADetalle(idGasto: number): void {
    void this.router.navigate(['/gastos', idGasto]);
  }

  cargarSiguienteBloque(): void {
    void this.gastosStore.cargarSiguienteBloque();
  }

  descripcionCategoria(gasto: Gasto): string {
    return (
      gasto.categoria.dscN3 ??
      gasto.categoria.dscN2 ??
      gasto.categoria.dscN1 ??
      'Sin categoría'
    );
  }

  sanitizarSvg(codCategoriaN1?: number | null): SafeHtml {
    const icono = obtenerIconoCategoria(codCategoriaN1);
    return this.sanitizer.bypassSecurityTrustHtml(icono.paths);
  }

  alternarMenuAcciones(idGasto: number, event: MouseEvent): void {
    event.stopPropagation();
    if (this.menuAbiertoId() === idGasto) {
      this.menuAbiertoId.set(null);
    } else {
      this.menuAbiertoId.set(idGasto);
    }
  }

  cerrarMenuAcciones(): void {
    this.menuAbiertoId.set(null);
  }

  async confirmarYEliminar(gasto: Gasto, event: MouseEvent): Promise<void> {
    event.stopPropagation();
    this.menuAbiertoId.set(null);

    const importeFormateado = this.importePipe.transform(
      gasto.valueGasto,
      gasto.codMoneda,
    );

    const confirmado = await this.confirmService.confirmar({
      titulo: '¿Eliminar este gasto?',
      mensaje: `Se borrará «${gasto.dscGasto}» de ${importeFormateado}. No podrás recuperarlo.`,
      textoConfirmar: 'Eliminar',
      textoCancelar: 'Cancelar',
      tipo: 'destructivo',
    });

    if (!confirmado) return;

    try {
      await this.gastosStore.eliminarGasto(gasto.idGasto);
      this.notificacionService.mostrarExito('Gasto eliminado correctamente');
    } catch {
      this.notificacionService.mostrarError(
        'No se ha podido eliminar el gasto. Inténtalo de nuevo.',
      );
    }
  }
}
