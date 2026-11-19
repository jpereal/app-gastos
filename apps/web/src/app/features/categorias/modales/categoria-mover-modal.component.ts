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
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

import type { CategoriaPropia } from '@gastos/shared';

import { CategoriaElemento, CategoriasService } from '../../../core/categorias.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { BotonComponent } from '../../../shared/boton/boton.component';
import { mensajeDeError } from '../../../shared/errores';
import { ICONOS_DEL_SISTEMA, ICONOS_GENERICOS } from '../../../shared/iconos';
import { MensajeComponent } from '../../../shared/mensaje/mensaje.component';
import { CategoriaMadreSelectorComponent } from '../categoria-madre-selector/categoria-madre-selector.component';

/**
 * Modal para mover una categoría propia a otra categoría madre o a nivel 1 (T171, T214, RF-161, RF-187, RN-018, RN-019).
 * - Usa el selector de madre en dos pasos (T212, RF-187, DESIGN.md §13.6).
 * - Solo ofrece destinos válidos: mismo tipo, activas, fuera de su propia subrama,
 *   y que no superen los 3 niveles de profundidad total.
 * - Si la categoría pasa a nivel 1 (era N2 o N3), pide elegir el icono antes de guardar.
 * - Si deja de ser de nivel 1 (era N1 y pasa a N2 o N3), avisa de que su icono se descarta.
 * - Botones según DESIGN.md §8: secundario primero (Cancelar), primario después (Mover).
 */
@Component({
  selector: 'app-categoria-mover-modal',
  standalone: true,
  imports: [BotonComponent, MensajeComponent, CategoriaMadreSelectorComponent],
  templateUrl: './categoria-mover-modal.component.html',
})
export class CategoriaMoverModalComponent implements OnInit {
  private readonly categoriasService = inject(CategoriasService);
  private readonly notificacionService = inject(NotificacionService);
  private readonly sanitizer = inject(DomSanitizer);

  readonly categoria = input.required<CategoriaPropia>();
  readonly cerrar = output<void>();
  readonly movido = output<void>();

  readonly guardando = signal<boolean>(false);
  readonly errorMensaje = signal<string | null>(null);

  /** Constantes de iconos agrupados según DESIGN.md §10 */
  readonly iconosDelSistema = ICONOS_DEL_SISTEMA;
  readonly iconosGenericos = ICONOS_GENERICOS;

  /** Destino seleccionado: null para categoría principal (Nivel 1) */
  readonly codPadreSeleccionado = signal<number | null>(null);
  /** Icono seleccionado si pasa a nivel 1 */
  readonly codIconoSeleccionado = signal<number | null>(null);

  ngOnInit(): void {
    // Inicializar con la madre actual (o null)
    this.codPadreSeleccionado.set(this.categoria().codPadre);
  }

  @HostListener('window:keydown.escape', ['$event'])
  alPulsarEscape(event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
      (event as unknown as { _escapeTratado?: boolean })._escapeTratado = true;
    }
    if (!this.guardando()) {
      this.cancelar();
    }
  }

  cancelar(): void {
    this.cerrar.emit();
  }

  /**
   * Identificadores de todas las categorías de la propia subrama (para evitar ciclos y destinos inválidos).
   */
  readonly ramaIds = computed<Set<number>>(() => {
    const propias = this.categoriasService.categoriasPropias();
    const catId = this.categoria().codCategoria;
    const resultado = new Set<number>([catId]);

    // Hijas
    const hijas = propias.filter((c) => c.codPadre === catId);
    for (const h of hijas) {
      resultado.add(h.codCategoria);
    }

    // Nietas
    const nietas = propias.filter((c) => c.codPadre !== null && resultado.has(c.codPadre));
    for (const n of nietas) {
      resultado.add(n.codCategoria);
    }

    return resultado;
  });

  /**
   * Altura de los descendientes de la categoría que se mueve (0: sin hijas, 1: con hijas, 2: con nietas).
   */
  readonly alturaSubarbol = computed<number>(() => {
    const propias = this.categoriasService.categoriasPropias();
    const catId = this.categoria().codCategoria;
    const hijas = propias.filter((c) => c.codPadre === catId);
    if (hijas.length === 0) return 0;

    const tieneNietas = propias.some(
      (c) => c.codPadre !== null && hijas.some((h) => h.codCategoria === c.codPadre),
    );
    return tieneNietas ? 2 : 1;
  });

  /**
   * Destinos válidos (RN-019):
   * - Mismo tipo de movimiento.
   * - Solo activas.
   * - No pertenecer a su propia subrama.
   * - dest.nivel + 1 + alturaSubarbol <= 3 (la rama no puede superar 3 niveles).
   */
  readonly destinosValidos = computed<readonly CategoriaElemento[]>(() => {
    const todas = this.categoriasService.todas();
    const tipo = this.categoria().tipoMovimiento;
    const idsExcluidos = this.ramaIds();
    const altura = this.alturaSubarbol();

    return todas
      .filter(
        (c) =>
          c.tipoMovimiento === tipo &&
          c.activo &&
          !idsExcluidos.has(c.codCategoria) &&
          c.nivel + 1 + altura <= 3,
      )
      .slice()
      .sort((a, b) => {
        const rutaA = this.categoriasService.obtenerRutaCategoria(a.codCategoria);
        const rutaB = this.categoriasService.obtenerRutaCategoria(b.codCategoria);
        return rutaA.localeCompare(rutaB, 'es', { sensitivity: 'base' });
      });
  });

  /**
   * Indica si la categoría pasa a ser de nivel 1 (siendo actualmente de nivel 2 o 3).
   * En este caso, el icono es obligatorio antes de guardar (RF-161).
   */
  readonly pasaANivel1 = computed<boolean>(() => {
    return this.categoria().nivel !== 1 && this.codPadreSeleccionado() === null;
  });

  /**
   * Indica si la categoría deja de ser de nivel 1 (siendo actualmente nivel 1 y pasando a tener madre).
   * En este caso, se avisa de que su icono se descarta (RF-161).
   */
  readonly dejaNivel1 = computed<boolean>(() => {
    return this.categoria().nivel === 1 && this.codPadreSeleccionado() !== null;
  });

  /**
   * Comprueba si la selección actual es idéntica a la posición que ya tiene la categoría.
   */
  readonly esMismaPosicion = computed<boolean>(() => {
    return this.codPadreSeleccionado() === this.categoria().codPadre;
  });

  seleccionarMadre(codPadre: number | null): void {
    this.codPadreSeleccionado.set(codPadre);
    this.errorMensaje.set(null);
  }

  seleccionarIcono(codIcono: number): void {
    this.codIconoSeleccionado.set(codIcono);
  }

  obtenerSvgIcono(paths: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(paths);
  }

  obtenerRuta(cat: CategoriaElemento): string {
    return this.categoriasService.obtenerRutaCategoria(cat.codCategoria);
  }

  async guardar(): Promise<void> {
    if (this.esMismaPosicion()) {
      this.cerrar.emit();
      return;
    }

    this.guardando.set(true);
    this.errorMensaje.set(null);

    const nuevoPadre = this.codPadreSeleccionado();
    const codIcono = this.pasaANivel1() ? this.codIconoSeleccionado() : undefined;

    try {
      await this.categoriasService.mover(this.categoria().codCategoria, nuevoPadre, codIcono);
      this.notificacionService.mostrarExito('Categoría movida correctamente.');
      this.movido.emit();
      this.cerrar.emit();
    } catch (err: unknown) {
      const msg = mensajeDeError(err, 'No se ha podido mover la categoría.');
      this.errorMensaje.set(msg);
    } finally {
      this.guardando.set(false);
    }
  }
}
