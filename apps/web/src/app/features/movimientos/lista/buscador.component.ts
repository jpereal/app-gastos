import {
  Component,
  DestroyRef,
  effect,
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

import { IconoComponent } from '../../../shared/iconos';
import { TeclaAccionDirective } from '../../../shared/form-field/tecla-accion.directive';
import { MovimientosStore } from '../movimientos.store';

/**
 * Componente buscador de movimientos con retardo (debounce) (T089, T129, RF-054).
 * Retarda 300ms la consulta antes de enviar la petición para no saturar con una llamada por tecla.
 * Permite limpiar el texto y cerrar la búsqueda volviendo a la lista completa.
 */
@Component({
  selector: 'app-buscador',
  standalone: true,
  imports: [ReactiveFormsModule, IconoComponent, TeclaAccionDirective],
  templateUrl: './buscador.component.html',
})
export class BuscadorComponent implements OnInit {
  private readonly movimientosStore = inject(MovimientosStore);
  private readonly destroyRef = inject(DestroyRef);

  readonly inputRef = viewChild<ElementRef<HTMLInputElement>>('inputBusqueda');
  readonly alCerrar = output<void>();

  readonly controlBusqueda = new FormControl<string>('', { nonNullable: true });
  readonly textoBusqueda = signal<string>('');

  constructor() {
    // Sincronizar el input cuando la búsqueda se resetea externamente (H-03, RF-066)
    effect(() => {
      const busquedaStore = this.movimientosStore.busqueda();
      if (this.controlBusqueda.value.trim() !== busquedaStore) {
        this.controlBusqueda.setValue(busquedaStore, { emitEvent: false });
        this.textoBusqueda.set(busquedaStore);
      }
    });
  }

  ngOnInit(): void {
    // Sincronizar valor inicial si ya existía en el store
    const valorInicial = this.movimientosStore.busqueda();
    if (valorInicial && this.controlBusqueda.value !== valorInicial) {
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
        void this.movimientosStore.establecerFiltros({
          busqueda: texto.trim(),
        });
      });
  }

  limpiarTexto(): void {
    this.controlBusqueda.setValue('', { emitEvent: false });
    this.textoBusqueda.set('');
    void this.movimientosStore.establecerFiltros({ busqueda: '' });
  }

  cerrar(): void {
    if (this.textoBusqueda() || this.movimientosStore.busqueda()) {
      this.controlBusqueda.setValue('', { emitEvent: false });
      this.textoBusqueda.set('');
      void this.movimientosStore.establecerFiltros({ busqueda: '' });
    }
    this.alCerrar.emit();
  }
}
