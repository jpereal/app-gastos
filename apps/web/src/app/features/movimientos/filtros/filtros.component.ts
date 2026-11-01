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
import { filtrarCategoriasPorPadre } from '../../../shared/iconos';
import { MovimientosStore } from '../movimientos.store';

/**
 * Panel de filtros en hoja inferior (bottom sheet) (T088, RF-055, RF-063).
 * Ofrece rango de fechas y tres selectores de categoría dependientes en cascada,
 * resueltos íntegramente en memoria sobre el catálogo precargado (RF-063, design/screens/08-1-filtros.html).
 */
@Component({
  selector: 'app-filtros',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './filtros.component.html',
})
export class FiltrosComponent implements OnInit {
  private readonly catalogosService = inject(CatalogosService);
  private readonly movimientosStore = inject(MovimientosStore);

  readonly alCerrar = output<void>();

  readonly codN1 = signal<number | null>(null);
  readonly codN2 = signal<number | null>(null);
  readonly codN3 = signal<number | null>(null);

  readonly form = new FormGroup({
    desde: new FormControl<string>(''),
    hasta: new FormControl<string>(''),
  });

  // Categorías N1 en memoria ordenadas por orden (reutilizando función compartida, H-06)
  readonly categoriasN1 = computed<readonly Categoria[]>(() => {
    return filtrarCategoriasPorPadre(this.catalogosService.categorias(), 1, null);
  });

  // Categorías N2 en memoria dependientes de N1 (RF-063)
  readonly categoriasN2 = computed<readonly Categoria[]>(() => {
    const padre = this.codN1();
    if (!padre) return [];
    return filtrarCategoriasPorPadre(this.catalogosService.categorias(), 2, padre);
  });

  // Categorías N3 en memoria dependientes de N2 (RF-063)
  readonly categoriasN3 = computed<readonly Categoria[]>(() => {
    const padre = this.codN2();
    if (!padre) return [];
    return filtrarCategoriasPorPadre(this.catalogosService.categorias(), 3, padre);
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
      desde: this.movimientosStore.desde() ?? '',
      hasta: this.movimientosStore.hasta() ?? '',
    });
    this.codN1.set(this.movimientosStore.categoriaN1());
    this.codN2.set(this.movimientosStore.categoriaN2());
    this.codN3.set(this.movimientosStore.categoriaN3());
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
