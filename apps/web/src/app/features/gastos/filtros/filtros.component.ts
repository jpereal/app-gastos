import {
  Component,
  computed,
  HostListener,
  inject,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import type { Categoria } from '@gastos/shared';

import { CatalogosService } from '../../../core/catalogos.service';
import { GastosStore } from '../gastos.store';

/**
 * Panel de filtros en hoja inferior (bottom sheet) (T088, RF-055, RF-063).
 * Ofrece rango de fechas y tres selectores de categoría dependientes en cascada,
 * resueltos íntegramente en memoria sobre el catálogo precargado (RF-063, design/screens/08-1-filtros.html).
 */
@Component({
  selector: 'app-filtros',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div
      class="fixed inset-0 bg-[#1c1b1a]/45 backdrop-blur-[2px] z-40 transition-opacity duration-300"
      (click)="cerrar()"
      data-testid="backdrop-filtros"
      aria-hidden="true"
    ></div>

    <aside
      aria-labelledby="sheet-title"
      aria-modal="true"
      role="dialog"
      class="fixed bottom-0 inset-x-0 z-50 flex flex-col bg-surface-container-lowest rounded-t-[24px] shadow-modal max-w-lg mx-auto w-full transition-transform ease-out duration-300 transform translate-y-0"
      data-testid="panel-filtros-sheet"
    >
      <!-- Asa táctil superior (tactile drag handle, DESIGN.md §8) -->
      <div class="w-full flex items-center justify-center pt-3 pb-1">
        <div aria-hidden="true" class="w-10 h-1 rounded-full bg-surface-container-high"></div>
      </div>

      <!-- Cabecera de la hoja con título y acción de limpiar -->
      <div class="flex items-center justify-between px-margin py-3 border-b border-surface-container">
        <h2
          id="sheet-title"
          class="font-headline-md text-headline-md text-on-surface font-semibold"
        >
          Filtrar gastos
        </h2>
        <button
          type="button"
          (click)="limpiar()"
          class="min-w-[44px] min-h-[44px] px-2 flex items-center justify-end font-body-md text-body-md font-medium text-primary hover:underline focus:outline-none focus:ring-2 focus:ring-primary rounded-lg"
          data-testid="btn-limpiar-filtros-panel"
        >
          Limpiar
        </button>
      </div>

      <!-- Cuerpo del formulario de filtros con desplazamiento -->
      <form
        [formGroup]="form"
        (ngSubmit)="aplicar()"
        class="px-margin pt-4 pb-6 flex flex-col gap-space-lg overflow-y-auto max-h-[72vh]"
        data-testid="form-filtros"
      >
        <!-- Sección 1: Rango de fechas (RF-055) -->
        <section class="flex flex-col gap-2">
          <span class="font-label-md text-label-md font-medium text-tertiary">
            Fechas
          </span>
          <div class="grid grid-cols-2 gap-3">
            <!-- Campo Desde -->
            <div class="flex flex-col gap-1">
              <label for="filtro-desde" class="font-caption text-caption text-tertiary font-medium">
                Desde
              </label>
              <div class="relative flex items-center h-12 bg-surface-container-lowest rounded-xl shadow-sm px-3 border border-outline focus-within:border-[1.5px] focus-within:border-primary transition-all">
                <input
                  id="filtro-desde"
                  type="date"
                  formControlName="desde"
                  class="w-full bg-transparent text-on-surface font-body-sm text-body-sm focus:outline-none cursor-pointer"
                  data-testid="input-filtro-desde"
                />
              </div>
            </div>

            <!-- Campo Hasta -->
            <div class="flex flex-col gap-1">
              <label for="filtro-hasta" class="font-caption text-caption text-tertiary font-medium">
                Hasta
              </label>
              <div class="relative flex items-center h-12 bg-surface-container-lowest rounded-xl shadow-sm px-3 border border-outline focus-within:border-[1.5px] focus-within:border-primary transition-all">
                <input
                  id="filtro-hasta"
                  type="date"
                  formControlName="hasta"
                  class="w-full bg-transparent text-on-surface font-body-sm text-body-sm focus:outline-none cursor-pointer"
                  data-testid="input-filtro-hasta"
                />
              </div>
            </div>
          </div>

          @if (errorRangoFechas()) {
            <p class="font-caption text-caption text-error font-medium mt-1" data-testid="error-rango-fechas">
              La fecha desde no puede ser posterior a la fecha hasta
            </p>
          }
        </section>

        <!-- Sección 2: Tres selectores de categoría en cascada (RF-055, RF-063) -->
        <section class="flex flex-col gap-4">
          <!-- Selector Nivel 1: Categoría principal -->
          <div class="flex flex-col gap-1.5">
            <div class="flex items-center gap-2">
              <label for="filtro-categoria-n1" class="font-label-md text-label-md font-medium text-on-surface">
                Categoría
              </label>
              <span class="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container text-tertiary font-caption text-caption">
                opcional
              </span>
            </div>
            <div class="relative flex items-center h-12 bg-surface-container-lowest rounded-xl shadow-sm px-4 border border-outline focus-within:border-[1.5px] focus-within:border-primary transition-all">
              <select
                id="filtro-categoria-n1"
                [value]="codN1() ?? ''"
                (change)="alCambiarNivel1($event)"
                class="w-full h-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface appearance-none focus:ring-0 cursor-pointer pr-8"
                data-testid="select-filtro-n1"
              >
                <option value="">Todas las categorías</option>
                @for (cat of categoriasN1(); track cat.codCategoria) {
                  <option [value]="cat.codCategoria">{{ cat.dscCategoria }}</option>
                }
              </select>
              <svg
                class="w-5 h-5 stroke-current fill-none stroke-[1.75] text-tertiary pointer-events-none absolute right-3"
                viewBox="0 0 24 24"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </div>
          </div>

          <!-- Selector Nivel 2: Subcategoría (RF-063) -->
          <div class="flex flex-col gap-1.5">
            <div class="flex items-center gap-2">
              <label for="filtro-categoria-n2" class="font-label-md text-label-md font-medium text-on-surface">
                Subcategoría
              </label>
              <span class="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container text-tertiary font-caption text-caption">
                opcional
              </span>
            </div>
            <div
              class="relative flex items-center h-12 bg-surface-container-lowest rounded-xl shadow-sm px-4 border border-outline focus-within:border-[1.5px] focus-within:border-primary transition-all"
              [class.opacity-45]="!codN1() || categoriasN2().length === 0"
              [class.pointer-events-none]="!codN1() || categoriasN2().length === 0"
            >
              <select
                id="filtro-categoria-n2"
                [disabled]="!codN1() || categoriasN2().length === 0"
                [value]="codN2() ?? ''"
                (change)="alCambiarNivel2($event)"
                class="w-full h-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface appearance-none focus:ring-0 cursor-pointer pr-8 disabled:cursor-not-allowed"
                data-testid="select-filtro-n2"
              >
                <option value="">
                  {{ !codN1() ? 'Selecciona primero una categoría' : (categoriasN2().length === 0 ? 'Sin subcategorías' : 'Todas las subcategorías') }}
                </option>
                @for (cat of categoriasN2(); track cat.codCategoria) {
                  <option [value]="cat.codCategoria">{{ cat.dscCategoria }}</option>
                }
              </select>
              <svg
                class="w-5 h-5 stroke-current fill-none stroke-[1.75] text-tertiary pointer-events-none absolute right-3"
                viewBox="0 0 24 24"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </div>
          </div>

          <!-- Selector Nivel 3: Detalle (RF-063) -->
          <div class="flex flex-col gap-1.5">
            <div class="flex items-center gap-2">
              <label for="filtro-categoria-n3" class="font-label-md text-label-md font-medium text-on-surface">
                Detalle
              </label>
              <span class="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container text-tertiary font-caption text-caption">
                opcional
              </span>
            </div>
            <div
              class="relative flex items-center h-12 bg-surface-container-lowest rounded-xl shadow-sm px-4 border border-outline focus-within:border-[1.5px] focus-within:border-primary transition-all"
              [class.opacity-45]="!codN2() || categoriasN3().length === 0"
              [class.pointer-events-none]="!codN2() || categoriasN3().length === 0"
            >
              <select
                id="filtro-categoria-n3"
                [disabled]="!codN2() || categoriasN3().length === 0"
                [value]="codN3() ?? ''"
                (change)="alCambiarNivel3($event)"
                class="w-full h-full bg-transparent border-none outline-none font-body-md text-body-md text-on-surface appearance-none focus:ring-0 cursor-pointer pr-8 disabled:cursor-not-allowed"
                data-testid="select-filtro-n3"
              >
                <option value="">
                  {{ !codN2() ? 'Selecciona primero una subcategoría' : (categoriasN3().length === 0 ? 'Sin más detalle' : 'Todo el detalle') }}
                </option>
                @for (cat of categoriasN3(); track cat.codCategoria) {
                  <option [value]="cat.codCategoria">{{ cat.dscCategoria }}</option>
                }
              </select>
              <svg
                class="w-5 h-5 stroke-current fill-none stroke-[1.75] text-tertiary pointer-events-none absolute right-3"
                viewBox="0 0 24 24"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </div>
          </div>
        </section>

        <!-- Botón primario de aplicación -->
        <div class="pt-2">
          <button
            type="submit"
            [disabled]="errorRangoFechas()"
            class="w-full min-h-[48px] rounded-xl bg-primary text-on-primary font-label-md font-semibold flex items-center justify-center shadow-sm hover:bg-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-45 disabled:cursor-not-allowed"
            data-testid="btn-aplicar-filtros"
          >
            Aplicar filtros
          </button>
        </div>
      </form>
    </aside>
  `,
})
export class FiltrosComponent implements OnInit {
  private readonly catalogosService = inject(CatalogosService);
  private readonly gastosStore = inject(GastosStore);

  readonly alCerrar = output<void>();

  readonly codN1 = signal<number | null>(null);
  readonly codN2 = signal<number | null>(null);
  readonly codN3 = signal<number | null>(null);

  readonly form = new FormGroup({
    desde: new FormControl<string>(''),
    hasta: new FormControl<string>(''),
  });

  // Categorías N1 en memoria ordenadas por orden
  readonly categoriasN1 = computed<readonly Categoria[]>(() => {
    return this.catalogosService
      .categorias()
      .filter((c) => c.nivel === 1 && c.codPadre === null)
      .slice()
      .sort((a, b) => a.orden - b.orden);
  });

  // Categorías N2 en memoria dependientes de N1 (RF-063)
  readonly categoriasN2 = computed<readonly Categoria[]>(() => {
    const padre = this.codN1();
    if (!padre) return [];
    return this.catalogosService
      .categorias()
      .filter((c) => c.nivel === 2 && c.codPadre === padre)
      .slice()
      .sort((a, b) => a.orden - b.orden);
  });

  // Categorías N3 en memoria dependientes de N2 (RF-063)
  readonly categoriasN3 = computed<readonly Categoria[]>(() => {
    const padre = this.codN2();
    if (!padre) return [];
    return this.catalogosService
      .categorias()
      .filter((c) => c.nivel === 3 && c.codPadre === padre)
      .slice()
      .sort((a, b) => a.orden - b.orden);
  });

  // Validación de rango de fechas
  errorRangoFechas(): boolean {
    const desde = this.form.controls.desde.value;
    const hasta = this.form.controls.hasta.value;
    return Boolean(desde && hasta && desde > hasta);
  }

  ngOnInit(): void {
    // Inicializar controles con los filtros vigentes en el store
    this.form.patchValue({
      desde: this.gastosStore.desde() ?? '',
      hasta: this.gastosStore.hasta() ?? '',
    });
    this.codN1.set(this.gastosStore.categoriaN1());
    this.codN2.set(this.gastosStore.categoriaN2());
    this.codN3.set(this.gastosStore.categoriaN3());
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.cerrar();
  }

  alCambiarNivel1(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const valor = select.value ? parseInt(select.value, 10) : null;
    this.codN1.set(valor);
    this.codN2.set(null);
    this.codN3.set(null);
  }

  alCambiarNivel2(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const valor = select.value ? parseInt(select.value, 10) : null;
    this.codN2.set(valor);
    this.codN3.set(null);
  }

  alCambiarNivel3(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const valor = select.value ? parseInt(select.value, 10) : null;
    this.codN3.set(valor);
  }

  limpiar(): void {
    this.form.reset({ desde: '', hasta: '' });
    this.codN1.set(null);
    this.codN2.set(null);
    this.codN3.set(null);
  }

  cerrar(): void {
    this.alCerrar.emit();
  }

  async aplicar(): Promise<void> {
    if (this.errorRangoFechas()) {
      return;
    }

    const desde = this.form.controls.desde.value?.trim() || null;
    const hasta = this.form.controls.hasta.value?.trim() || null;

    await this.gastosStore.establecerFiltros({
      desde,
      hasta,
      categoria_n1: this.codN1(),
      categoria_n2: this.codN2(),
      categoria_n3: this.codN3(),
    });

    this.cerrar();
  }
}
