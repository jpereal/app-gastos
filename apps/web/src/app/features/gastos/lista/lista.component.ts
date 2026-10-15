import {
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Router } from '@angular/router';

import type { Gasto } from '@gastos/shared';

import { ImportePipe } from '../../../shared/importe.pipe';
import { obtenerIconoCategoria } from '../categoria-iconos';
import { GastosStore } from '../gastos.store';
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
  imports: [ImportePipe, VacioComponent],
  template: `
    <section aria-label="Últimos gastos" class="flex flex-col w-full">
      <!-- Cabecera de la sección con acciones de búsqueda y filtros -->
      <div class="flex items-center justify-between mb-space-md">
        <h3 class="font-headline-sm text-headline-sm text-on-surface font-semibold">
          Últimos gastos
        </h3>
        <div class="flex items-center gap-space-xs">
          <!-- Búsqueda inactiva hasta Fase 5 (T088, C5) -->
          <button
            type="button"
            aria-label="Buscar gastos"
            disabled
            title="Búsqueda de gastos disponible en Fase 5 (T088)"
            class="w-11 h-11 rounded-full bg-surface-container-lowest flex items-center justify-center text-tertiary shadow-sm opacity-45 cursor-not-allowed focus:outline-none"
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
          <!-- Filtros inactivos hasta Fase 5 (T089, C5) -->
          <button
            type="button"
            aria-label="Filtrar lista"
            disabled
            title="Filtrado de gastos disponible en Fase 5 (T089)"
            class="w-11 h-11 rounded-full bg-surface-container-lowest flex items-center justify-center text-tertiary shadow-sm opacity-45 cursor-not-allowed focus:outline-none"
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
      } @else if (gastos().length === 0 && tieneFiltrosActivos()) {
        <!-- Estado de búsqueda o filtro sin resultados: callejón sin salida (RF-043, RF-059, DESIGN.md §8) -->
        <div
          class="bg-surface-container-lowest rounded-xl shadow-sm px-6 py-12 flex flex-col items-center justify-center text-center"
          data-testid="estado-sin-coincidencias"
        >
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

              <!-- Menú de acciones ⋮ de 44x44px inactivo hasta Fase 4 (RF-060, T082, C5, C6) -->
              <button
                type="button"
                disabled
                aria-label="Acciones de gasto"
                title="Acciones disponibles en Fase 4 (T082)"
                class="w-11 h-11 -mr-2 ml-1 flex items-center justify-center text-tertiary opacity-45 cursor-not-allowed rounded-full shrink-0"
                [attr.data-testid]="'btn-acciones-' + gasto.idGasto"
              >
                <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5"></circle>
                  <circle cx="12" cy="12" r="1.5"></circle>
                  <circle cx="12" cy="19" r="1.5"></circle>
                </svg>
              </button>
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
    </section>
  `,
})
export class ListaComponent {
  private readonly router = inject(Router);
  private readonly gastosStore = inject(GastosStore);
  private readonly sanitizer = inject(DomSanitizer);

  // Permite sobreescribir la lista si se pasa desde un componente padre
  readonly gastosEntrada = input<readonly Gasto[] | null>(null);
  readonly deshabilitarFiltros = input<boolean>(false);

  readonly alBuscar = output<void>();
  readonly alFiltrar = output<void>();
  readonly alAccion = output<Gasto>();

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
    void this.gastosStore.limpiarFiltros();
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
}
