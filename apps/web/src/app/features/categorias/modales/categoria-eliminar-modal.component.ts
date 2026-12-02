import {
  Component,
  computed,
  HostListener,
  inject,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';

import type { CategoriaPropia, ResultadoEliminacionCategoria } from '@gastos/shared';

import { CategoriaElemento, CategoriasService } from '../../../core/categorias.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { BotonComponent } from '../../../shared/boton/boton.component';
import { mensajeDeError } from '../../../shared/errores';
import { MensajeComponent } from '../../../shared/mensaje/mensaje.component';
import { OpcionSelector, SelectorComponent } from '../../../shared/selector/selector.component';

export type PasoEliminacion = 'confirmacion-simple' | 'eleccion-con-movimientos' | 'recategorizar';

/**
 * Modal para eliminar una categoría propia (T172, RF-165 a RF-169, DESIGN.md §8.10, §12.11).
 * - Sin movimientos en la rama: diálogo normal de confirmación de 2 botones (Cancelar / Eliminar).
 * - Con movimientos en la rama: flujo en dos pasos:
 *   1. «Desactivar y conservar» (secundario) vs «Pasar a otra categoría» (primario).
 *   2. Selector de categoría destino válida + botones «Cancelar» (secundario) y «Pasar y eliminar» (destructivo,
 *      deshabilitado hasta elegir destino).
 * - El mensaje final indica si la rama se ha borrado o desactivado.
 */
@Component({
  selector: 'app-categoria-eliminar-modal',
  standalone: true,
  imports: [BotonComponent, MensajeComponent, SelectorComponent],
  templateUrl: './categoria-eliminar-modal.component.html',
})
export class CategoriaEliminarModalComponent implements OnInit {
  private readonly categoriasService = inject(CategoriasService);
  private readonly notificacionService = inject(NotificacionService);

  readonly categoria = input.required<CategoriaPropia>();
  readonly cerrar = output<void>();
  readonly eliminado = output<ResultadoEliminacionCategoria>();

  readonly paso = signal<PasoEliminacion>('confirmacion-simple');
  readonly destinoRecategorizar = signal<number | null>(null);
  readonly procesando = signal<boolean>(false);
  readonly errorMensaje = signal<string | null>(null);

  ngOnInit(): void {
    if (
      this.categoria().tieneMovimientosEnRama ||
      this.categoria().tieneRecurrentesEnRama
    ) {
      this.paso.set('eleccion-con-movimientos');
    } else {
      this.paso.set('confirmacion-simple');
    }
  }

  readonly textoPaso1 = computed<string>(() => {
    const movs = this.categoria().tieneMovimientosEnRama;
    const recs = this.categoria().tieneRecurrentesEnRama;
    if (movs && recs) {
      return 'Esta categoría o alguna de las que contiene la usan movimientos registrados y recurrentes.';
    }
    if (recs) {
      return 'Esta categoría o alguna de las que contiene la usa un recurrente.';
    }
    return 'Esta categoría o alguna de las que contiene tiene movimientos registrados. Puedes desactivarla para conservarlos en el historial o pasar todos sus movimientos a otra categoría y eliminarla definitivamente.';
  });

  readonly etiquetaSelectorDestino = computed<string>(() => {
    const movs = this.categoria().tieneMovimientosEnRama;
    const recs = this.categoria().tieneRecurrentesEnRama;
    if (movs && recs) {
      return 'Pasar los movimientos y recurrentes a';
    }
    if (recs) {
      return 'Pasar los recurrentes a';
    }
    return 'Pasar los movimientos a';
  });

  @HostListener('window:keydown.escape', ['$event'])
  alPulsarEscape(event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
      (event as unknown as { _escapeTratado?: boolean })._escapeTratado = true;
    }
    if (!this.procesando()) {
      this.cancelar();
    }
  }

  cancelar(): void {
    this.cerrar.emit();
  }

  /** Identificadores de toda la rama (raíz e hijas) para excluirlos del destino de recategorización */
  readonly ramaIds = computed<Set<number>>(() => {
    const propias = this.categoriasService.categoriasPropias();
    const catId = this.categoria().codCategoria;
    const ids = new Set<number>([catId]);

    const hijas = propias.filter((c) => c.codPadre === catId);
    for (const h of hijas) {
      ids.add(h.codCategoria);
    }
    const nietas = propias.filter((c) => c.codPadre !== null && ids.has(c.codPadre));
    for (const n of nietas) {
      ids.add(n.codCategoria);
    }
    return ids;
  });

  /** Destinos válidos para recategorizar: mismo tipo, activas y fuera de la propia rama (RF-167) */
  readonly destinosRecategorizar = computed<readonly CategoriaElemento[]>(() => {
    const todas = this.categoriasService.todas();
    const tipo = this.categoria().tipoMovimiento;
    const idsExcluidos = this.ramaIds();

    return todas
      .filter((c) => c.tipoMovimiento === tipo && c.activo && !idsExcluidos.has(c.codCategoria))
      .slice()
      .sort((a, b) => {
        const rutaA = this.categoriasService.obtenerRutaCategoria(a.codCategoria);
        const rutaB = this.categoriasService.obtenerRutaCategoria(b.codCategoria);
        return rutaA.localeCompare(rutaB, 'es', { sensitivity: 'base' });
      });
  });

  readonly opcionesDestino = computed<OpcionSelector[]>(() =>
    this.destinosRecategorizar().map((cat) => ({
      valor: cat.codCategoria,
      etiqueta: this.obtenerRuta(cat),
    })),
  );

  obtenerRuta(cat: CategoriaElemento): string {
    return this.categoriasService.obtenerRutaCategoria(cat.codCategoria);
  }

  seleccionarDestino(codCategoria: number | null): void {
    this.destinoRecategorizar.set(codCategoria);
    this.errorMensaje.set(null);
  }

  irARecategorizar(): void {
    this.paso.set('recategorizar');
    this.errorMensaje.set(null);
  }

  private notificarResultado(res: ResultadoEliminacionCategoria): void {
    if (res.resultado === 'desactivada') {
      this.notificacionService.mostrarExito('Categoría desactivada.');
    } else {
      this.notificacionService.mostrarExito(
        res.movimientosRecategorizados > 0
          ? 'Categoría eliminada y movimientos transferidos.'
          : 'Categoría eliminada.',
      );
    }
  }

  /**
   * Eliminación directa sin movimientos (RF-166).
   */
  async confirmarEliminacionSimple(): Promise<void> {
    this.procesando.set(true);
    this.errorMensaje.set(null);

    try {
      const res = await this.categoriasService.eliminar(this.categoria().codCategoria);
      this.notificarResultado(res);
      this.eliminado.emit(res);
      this.cerrar.emit();
    } catch (err: unknown) {
      const msg = mensajeDeError(err, 'No se ha podido eliminar la categoría.');
      this.errorMensaje.set(msg);
    } finally {
      this.procesando.set(false);
    }
  }

  /**
   * Desactivar y conservar movimientos (RF-168).
   */
  async desactivarYConservar(): Promise<void> {
    this.procesando.set(true);
    this.errorMensaje.set(null);

    try {
      const res = await this.categoriasService.eliminar(this.categoria().codCategoria);
      this.notificarResultado(res);
      this.eliminado.emit(res);
      this.cerrar.emit();
    } catch (err: unknown) {
      const msg = mensajeDeError(err, 'No se ha podido desactivar la categoría.');
      this.errorMensaje.set(msg);
    } finally {
      this.procesando.set(false);
    }
  }

  /**
   * Pasar movimientos a otra categoría y eliminar (RF-167, RF-168, RF-169).
   */
  async pasarYEliminar(): Promise<void> {
    const destino = this.destinoRecategorizar();
    if (!destino) return;

    this.procesando.set(true);
    this.errorMensaje.set(null);

    try {
      const res = await this.categoriasService.eliminar(this.categoria().codCategoria, destino);
      this.notificarResultado(res);
      this.eliminado.emit(res);
      this.cerrar.emit();
    } catch (err: unknown) {
      const msg = mensajeDeError(err, 'No se ha podido transferir los movimientos ni eliminar la categoría.');
      this.errorMensaje.set(msg);
    } finally {
      this.procesando.set(false);
    }
  }
}
