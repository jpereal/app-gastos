import {
  Component,
  DestroyRef,
  ElementRef,
  inject,
  OnInit,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';

import { GastosStore } from '../gastos.store';

/**
 * Componente buscador de gastos con retardo (debounce) (T089, RF-054).
 * Retarda 300ms la consulta antes de enviar la petición para no saturar con una llamada por tecla.
 * Permite limpiar el texto y cerrar la búsqueda volviendo a la lista completa.
 */
@Component({
  selector: 'app-buscador',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="flex flex-col w-full mb-space-md" data-testid="contenedor-buscador">
      <!-- Barra de búsqueda con campo de texto y botones táctiles accesibles (DESIGN.md §5, §8) -->
      <div class="flex items-center gap-2 w-full">
        <div
          class="flex-1 h-12 bg-surface-container-lowest rounded-full shadow-sm flex items-center px-4 border border-outline focus-within:border-[1.5px] focus-within:border-primary transition-all"
        >
          <!-- Icono de lupa de contorno -->
          <svg
            class="w-5 h-5 stroke-current fill-none stroke-[1.75] text-tertiary mr-2 shrink-0"
            viewBox="0 0 24 24"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7"></circle>
            <line x1="21" x2="16.65" y1="21" y2="16.65"></line>
          </svg>

          <!-- Campo de entrada de texto -->
          <input
            #inputBusqueda
            type="search"
            [formControl]="controlBusqueda"
            placeholder="Buscar por concepto o categoría..."
            aria-label="Buscar gastos"
            class="w-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface placeholder:text-tertiary focus:ring-0 pr-2"
            data-testid="input-buscador"
          />

          <!-- Botón para borrar el texto de búsqueda si hay contenido -->
          @if (textoBusqueda()) {
            <button
              type="button"
              (click)="limpiarTexto()"
              aria-label="Borrar texto de búsqueda"
              class="w-11 h-11 -mr-2 flex items-center justify-center text-tertiary hover:text-on-surface transition-colors focus:outline-none focus:ring-2 focus:ring-primary rounded-full"
              data-testid="btn-limpiar-busqueda"
            >
              <svg
                class="w-4 h-4 stroke-current fill-none stroke-2"
                viewBox="0 0 24 24"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          }
        </div>

        <!-- Botón para cerrar el buscador y limpiar la búsqueda activa -->
        <button
          type="button"
          (click)="cerrar()"
          aria-label="Cerrar buscador"
          class="min-h-[44px] min-w-[44px] px-3 flex items-center justify-center font-label-md text-label-md text-tertiary hover:text-on-surface rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
          data-testid="btn-cerrar-buscador"
        >
          Cancelar
        </button>
      </div>

      <!-- Resumen de coincidencias cuando la búsqueda está activa -->
      @if (busquedaActiva()) {
        <div class="px-2 pt-2">
          <p
            class="font-body-sm text-body-sm text-tertiary"
            data-testid="resumen-coincidencias-busqueda"
          >
            {{ total() }} {{ total() === 1 ? 'coincidencia' : 'coincidencias' }} para «{{ busqueda() }}»
          </p>
        </div>
      }
    </div>
  `,
})
export class BuscadorComponent implements OnInit {
  private readonly gastosStore = inject(GastosStore);
  private readonly destroyRef = inject(DestroyRef);

  readonly inputRef = viewChild<ElementRef<HTMLInputElement>>('inputBusqueda');
  readonly alCerrar = output<void>();

  readonly controlBusqueda = new FormControl<string>('', { nonNullable: true });
  readonly textoBusqueda = signal<string>('');

  readonly total = this.gastosStore.total;
  readonly busqueda = this.gastosStore.busqueda;

  busquedaActiva(): boolean {
    return this.busqueda().trim().length > 0;
  }

  ngOnInit(): void {
    // Sincronizar valor inicial con el store
    const valorInicial = this.gastosStore.busqueda();
    if (valorInicial) {
      this.controlBusqueda.setValue(valorInicial, { emitEvent: false });
      this.textoBusqueda.set(valorInicial);
    }

    // Actualizar signal inmediato para reflejar el estado del botón de limpiar
    this.controlBusqueda.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((texto) => {
        this.textoBusqueda.set(texto);
      });

    // Retardo (debounceTime 300ms) para no lanzar petición por tecla (T089 criterio ✓)
    this.controlBusqueda.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((texto) => {
        void this.gastosStore.establecerFiltros({
          busqueda: texto.trim(),
        });
      });
  }

  limpiarTexto(): void {
    this.controlBusqueda.setValue('');
    this.textoBusqueda.set('');
    void this.gastosStore.establecerFiltros({ busqueda: '' });
  }

  cerrar(): void {
    if (this.textoBusqueda() || this.busqueda()) {
      this.controlBusqueda.setValue('');
      this.textoBusqueda.set('');
      void this.gastosStore.establecerFiltros({ busqueda: '' });
    }
    this.alCerrar.emit();
  }
}
