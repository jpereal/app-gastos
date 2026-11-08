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

import type { Categoria, TipoMovimiento } from '@gastos/shared';

import { CatalogosService } from '../../../core/catalogos.service';
import { CategoriasService, type CategoriaElemento } from '../../../core/categorias.service';
import { filtrarCategoriasPorPadre } from '../../../shared/iconos';
import { DENOMINACIONES_NIVELES } from '../../../shared/niveles';
import { MovimientosStore } from '../movimientos.store';

/**
 * Panel de filtros en hoja inferior (bottom sheet) (T088, T141, T165, RF-055, RF-063, RF-172).
 * Ofrece rango de fechas y tres selectores de categoría dependientes en cascada,
 * resueltos íntegramente en memoria sobre el catálogo unificado (sistema y propias activas
 * más desactivadas con movimientos).
 * Si el filtro de tipo está activo en el store, muestra el árbol de ese tipo;
 * con «Todos», muestra ambos árboles distinguibles (RF-063, T141).
 */
@Component({
  selector: 'app-filtros',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './filtros.component.html',
})
export class FiltrosComponent implements OnInit {
  readonly DENOMINACIONES = DENOMINACIONES_NIVELES;
  private readonly categoriasService = inject(CategoriasService, { optional: true });
  private readonly catalogosService = inject(CatalogosService, { optional: true });
  private readonly movimientosStore = inject(MovimientosStore);

  readonly alCerrar = output<void>();

  readonly codN1 = signal<number | null>(null);
  readonly codN2 = signal<number | null>(null);
  readonly codN3 = signal<number | null>(null);

  readonly form = new FormGroup({
    desde: new FormControl<string>(''),
    hasta: new FormControl<string>(''),
  });

  readonly tipo = computed<TipoMovimiento | null>(() => this.movimientosStore.tipo());

  /** Categorías para filtros: activas + desactivadas con movimientos en rama (RF-172, RF-175). */
  private readonly categoriasFiltrosDisponibles = computed<readonly (CategoriaElemento | Categoria)[]>(() => {
    if (this.categoriasService) {
      return this.categoriasService.categoriasFiltros();
    }
    return this.catalogosService?.categorias() ?? [];
  });

  // Categorías N1 en memoria de gastos (tipoMovimiento = 'gasto')
  readonly categoriasN1Gastos = computed<readonly (CategoriaElemento | Categoria)[]>(() => {
    return filtrarCategoriasPorPadre(this.categoriasFiltrosDisponibles(), 1, null, 'gasto');
  });

  // Categorías N1 en memoria de ingresos (tipoMovimiento = 'ingreso')
  readonly categoriasN1Ingresos = computed<readonly (CategoriaElemento | Categoria)[]>(() => {
    return filtrarCategoriasPorPadre(this.categoriasFiltrosDisponibles(), 1, null, 'ingreso');
  });

  // Categorías N1 según el tipo activo en el store (RF-063, T141)
  readonly categoriasN1 = computed<readonly (CategoriaElemento | Categoria)[]>(() => {
    const t = this.tipo();
    if (t === 'ingreso') {
      return this.categoriasN1Ingresos();
    }
    if (t === 'gasto') {
      return this.categoriasN1Gastos();
    }
    return [...this.categoriasN1Gastos(), ...this.categoriasN1Ingresos()];
  });

  // Categorías N2 en memoria dependientes de N1 (RF-063)
  readonly categoriasN2 = computed<readonly (CategoriaElemento | Categoria)[]>(() => {
    const padre = this.codN1();
    if (!padre) return [];
    const catPadre = this.categoriasFiltrosDisponibles().find((c) => c.codCategoria === padre);
    const tipoCat = (catPadre?.tipoMovimiento ?? 'gasto') as 'gasto' | 'ingreso';
    return filtrarCategoriasPorPadre(this.categoriasFiltrosDisponibles(), 2, padre, tipoCat);
  });

  // Categorías N3 en memoria dependientes de N2 (RF-063)
  readonly categoriasN3 = computed<readonly (CategoriaElemento | Categoria)[]>(() => {
    const padre = this.codN2();
    if (!padre) return [];
    const catPadre = this.categoriasFiltrosDisponibles().find((c) => c.codCategoria === padre);
    const tipoCat = (catPadre?.tipoMovimiento ?? 'gasto') as 'gasto' | 'ingreso';
    return filtrarCategoriasPorPadre(this.categoriasFiltrosDisponibles(), 3, padre, tipoCat);
  });

  readonly catSeleccionadaN1 = computed(() => {
    const cod = this.codN1();
    if (!cod) return null;
    return this.categoriasFiltrosDisponibles().find((c) => c.codCategoria === cod) as CategoriaElemento | undefined;
  });

  readonly catSeleccionadaN2 = computed(() => {
    const cod = this.codN2();
    if (!cod) return null;
    return this.categoriasFiltrosDisponibles().find((c) => c.codCategoria === cod) as CategoriaElemento | undefined;
  });

  readonly catSeleccionadaN3 = computed(() => {
    const cod = this.codN3();
    if (!cod) return null;
    return this.categoriasFiltrosDisponibles().find((c) => c.codCategoria === cod) as CategoriaElemento | undefined;
  });

  esDesactivada(cat: Categoria | CategoriaElemento | undefined | null): boolean {
    if (!cat) return false;
    return 'activo' in cat && cat.activo === false;
  }

  // Validación de rango de fechas
  errorRangoFechas(): boolean {
    const desde = this.form.controls.desde.value;
    const hasta = this.form.controls.hasta.value;
    return Boolean(desde && hasta && desde > hasta);
  }

  ngOnInit(): void {
    void this.categoriasService?.cargarPropias?.();
    void this.categoriasService?.cargarSistema?.();
    // Inicializar controles con los filtros vigentes en el store
    this.form.patchValue({
      desde: this.movimientosStore.desde() ?? '',
      hasta: this.movimientosStore.hasta() ?? '',
    });
    const n1 = this.movimientosStore.categoriaN1();
    if (n1) {
      this.codN1.set(n1);
      this.codN2.set(this.movimientosStore.categoriaN2());
      this.codN3.set(this.movimientosStore.categoriaN3());
    } else {
      this.codN1.set(null);
      this.codN2.set(null);
      this.codN3.set(null);
    }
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

    await this.movimientosStore.establecerFiltros({
      desde,
      hasta,
      categoria_n1: this.codN1(),
      categoria_n2: this.codN2(),
      categoria_n3: this.codN3(),
    });

    this.cerrar();
  }
}
