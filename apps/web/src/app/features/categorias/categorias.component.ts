import {
  Component,
  computed,
  HostListener,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Router } from '@angular/router';

import type { Categoria, CategoriaPropia } from '@gastos/shared';

import { CategoriasService } from '../../core/categorias.service';
import { NotificacionService } from '../../core/ui/notificacion.service';
import { BotonComponent } from '../../shared/boton/boton.component';
import { mensajeDeError } from '../../shared/errores';
import { IconoComponent, obtenerIcono } from '../../shared/iconos';
import { MensajeComponent } from '../../shared/mensaje/mensaje.component';
import { VentanaPieDirective } from '../../shared/ventana';
import { CategoriaEliminarModalComponent } from './modales/categoria-eliminar-modal.component';
import { CategoriaMoverModalComponent } from './modales/categoria-mover-modal.component';
import { CategoriaReactivarModalComponent } from './modales/categoria-reactivar-modal.component';
import { CategoriaRenombrarModalComponent } from './modales/categoria-renombrar-modal.component';

/**
 * Elemento preparado para renderizar en la lista de «Mis categorías».
 * Cada fila lleva el icono del nivel 1 de su rama (sea del sistema o propio),
 * la ruta completa de sus superiores (para nivel 2 o 3, sin sangrado) y si tiene hijas (DESIGN.md §13.8, RF-185, RF-186).
 */
export interface CategoriaFila {
  categoria: CategoriaPropia;
  esRaizPropia: boolean;
  ruta: string | null;
  codIcono: number | null;
  tieneHijas: boolean;
}

/**
 * Pantalla «Mis categorías» (T167, RF-150, RF-151, DESIGN.md §12.10, §12.11).
 * Accesible desde el menú de perfil (RF-035).
 * - Secciones separadas de Gastos e Ingresos con sus flechas de tipo.
 * - Una sección sin categorías propias no se muestra.
 * - No aparece ninguna categoría del sistema como fila (solo como ruta encima de la raíz propia).
 * - Icono del nivel 1 de su rama en todas las filas, ruta encima en los niveles 2 y 3, sin sangrado y con árbol plegable (DESIGN.md §13.8).
 * - Píldora «Desactivada» en surface-container para categorías inactivas.
 * - Menú contextual ⋮ de 44×44px con Renombrar, Mover, Eliminar y Reactivar (si está desactivada).
 * - Botón primario «Crear categoría personalizada».
 */
@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [
    BotonComponent,
    IconoComponent,
    MensajeComponent,
    CategoriaRenombrarModalComponent,
    CategoriaMoverModalComponent,
    CategoriaEliminarModalComponent,
    CategoriaReactivarModalComponent,
    VentanaPieDirective,
  ],
  templateUrl: './categorias.component.html',
})
export class CategoriasComponent implements OnInit {
  readonly titulo = signal('Mis categorías');
  readonly categoriasService = inject(CategoriasService);
  private readonly router = inject(Router);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly notificacionService = inject(NotificacionService);

  /** Código de la categoría cuyo menú ⋮ está desplegado actualmente */
  readonly menuAbiertoCod = signal<number | null>(null);
  readonly cargando = computed<boolean>(() => this.categoriasService.cargandoPropias());

  /** Conjunto de códigos de categorías desplegadas en la vista actual (RF-183, DESIGN.md §13.8) */
  readonly categoriasDesplegadas = signal<ReadonlySet<number>>(new Set<number>());

  /** Categoría seleccionada para renombrar (T170, RF-160) */
  readonly categoriaParaRenombrar = signal<CategoriaPropia | null>(null);

  /** Categoría seleccionada para mover (T171, RF-161) */
  readonly categoriaParaMover = signal<CategoriaPropia | null>(null);

  /** Categoría seleccionada para eliminar (T172, RF-165 a RF-169) */
  readonly categoriaParaEliminar = signal<CategoriaPropia | null>(null);

  /** Categoría seleccionada para reactivar con nuevo nombre ante NOMBRE_REPETIDO (T173, RF-173) */
  readonly categoriaParaReactivarConNombre = signal<CategoriaPropia | null>(null);

  /** Cierra el menú al pulsar Escape */
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.cerrarMenu();
  }

  ngOnInit(): void {
    void this.categoriasService.cargarSistema();
    void this.categoriasService.cargarPropias();
    this.comprobarDespliegueTrasCrear();
  }

  /**
   * Al volver de crear una categoría, despliega sus superiores para que quede a la vista (RF-184, DP-68).
   */
  comprobarDespliegueTrasCrear(): void {
    const navegacion = this.router.getCurrentNavigation();
    const estado = (navegacion?.extras?.state ??
      (typeof history !== 'undefined' ? history.state : undefined)) as
      | { codCategoriaCreada?: number }
      | undefined;
    const codCreada = estado?.codCategoriaCreada;
    if (codCreada) {
      this.desplegarSuperiores(codCreada);
      if (typeof history !== 'undefined' && history.state) {
        const restoEstado = { ...history.state };
        delete restoEstado.codCategoriaCreada;
        history.replaceState(restoEstado, '');
      }
    }
  }

  /**
   * Al mover una categoría con éxito, despliega sus superiores en su nueva ubicación (RF-184, DP-68).
   */
  alMoverCategoria(codCategoria: number): void {
    this.desplegarSuperiores(codCategoria);
  }

  /**
   * Despliega todos los antepasados propios de una categoría para que quede visible en el árbol (RF-184).
   */
  desplegarSuperiores(codCategoria: number): void {
    const todas = this.categoriasService.todas();
    const desplegar = new Set(this.categoriasDesplegadas());
    let actual: CategoriaPropia | Categoria | undefined =
      todas.find((c) => c.codCategoria === codCategoria) ??
      this.categoriasService.categoriasPropias().find((c) => c.codCategoria === codCategoria);

    while (actual && actual.codPadre !== null) {
      const padre =
        todas.find((c) => c.codCategoria === actual!.codPadre) ??
        this.categoriasService.categoriasPropias().find((c) => c.codCategoria === actual!.codPadre);
      if (!padre) break;
      const esPropia = 'esPropia' in padre ? padre.esPropia : true;
      if (esPropia) {
        desplegar.add(padre.codCategoria);
      }
      actual = padre;
    }
    this.categoriasDesplegadas.set(desplegar);
  }

  reintentarCargaPropias(): void {
    void this.categoriasService.cargarPropias(true);
  }

  volver(): void {
    void this.router.navigate(['/movimientos']);
  }

  abrirAlta(): void {
    void this.router.navigate(['/categorias/nueva']);
  }

  abrirRenombrar(cat: CategoriaPropia): void {
    this.cerrarMenu();
    this.categoriaParaRenombrar.set(cat);
  }

  cerrarRenombrar(): void {
    this.categoriaParaRenombrar.set(null);
  }

  abrirMover(cat: CategoriaPropia): void {
    this.cerrarMenu();
    this.categoriaParaMover.set(cat);
  }

  cerrarMover(): void {
    this.categoriaParaMover.set(null);
  }

  abrirEliminar(cat: CategoriaPropia): void {
    this.cerrarMenu();
    this.categoriaParaEliminar.set(cat);
  }

  cerrarEliminar(): void {
    this.categoriaParaEliminar.set(null);
  }

  /**
   * Solo se ofrece reactivar si la categoría está desactivada y su madre está activa (T173, RF-173, RN-019).
   */
  puedeReactivar(cat: CategoriaPropia): boolean {
    if (cat.activo) return false;
    if (cat.codPadre === null) return true;
    const madre = this.categoriasService.todas().find((c) => c.codCategoria === cat.codPadre);
    return madre ? madre.activo : false;
  }

  /**
   * Reactiva una categoría. Si el servidor responde NOMBRE_REPETIDO (409), pide un nuevo nombre (T173, RF-173).
   */
  async reactivar(cat: CategoriaPropia): Promise<void> {
    this.cerrarMenu();
    try {
      await this.categoriasService.reactivar(cat.codCategoria);
      this.notificacionService.mostrarExito('Categoría reactivada.');
    } catch (err: unknown) {
      const codigoError = (err as { error?: { codigo?: string } })?.error?.codigo;
      if (codigoError === 'NOMBRE_REPETIDO') {
        this.categoriaParaReactivarConNombre.set(cat);
      } else {
        this.notificacionService.mostrarError(
          mensajeDeError(err, 'No se ha podido reactivar la categoría.'),
        );
      }
    }
  }

  cerrarReactivar(): void {
    this.categoriaParaReactivarConNombre.set(null);
  }

  alternarMenu(codCategoria: number, event: MouseEvent): void {
    event.stopPropagation();
    if (this.menuAbiertoCod() === codCategoria) {
      this.menuAbiertoCod.set(null);
    } else {
      this.menuAbiertoCod.set(codCategoria);
    }
  }

  cerrarMenu(): void {
    this.menuAbiertoCod.set(null);
  }

  sanitizarSvg(codIcono?: number | null): SafeHtml {
    const icono = obtenerIcono(codIcono);
    return this.sanitizer.bypassSecurityTrustHtml(icono.paths);
  }

  // ────────────────────────────────────────────────────────────
  // Plegado y desplegado de categorías (RF-183, DESIGN.md §13.8)
  // ────────────────────────────────────────────────────────────

  estaDesplegada(codCategoria: number): boolean {
    return this.categoriasDesplegadas().has(codCategoria);
  }

  alternarDesplegado(codCategoria: number, event?: MouseEvent): void {
    event?.stopPropagation();
    const actuales = new Set(this.categoriasDesplegadas());
    if (actuales.has(codCategoria)) {
      this.removerDescendientes(codCategoria, actuales);
    } else {
      actuales.add(codCategoria);
    }
    this.categoriasDesplegadas.set(actuales);
  }

  private removerDescendientes(codCategoria: number, set: Set<number>): void {
    set.delete(codCategoria);
    const propias = this.categoriasService.categoriasPropias();
    const hijas = propias.filter((c) => c.codPadre === codCategoria);
    for (const hija of hijas) {
      this.removerDescendientes(hija.codCategoria, set);
    }
  }

  ariaLabelChevron(cat: CategoriaPropia): string {
    const accion = this.estaDesplegada(cat.codCategoria) ? 'Ocultar' : 'Mostrar';
    return `${accion} lo que contiene «${cat.dscCategoria}»`;
  }

  // ────────────────────────────────────────────────────────────
  // Transformación en árbol jerárquico plano para la vista
  // ────────────────────────────────────────────────────────────

  private aplanarRamas(
    propias: readonly CategoriaPropia[],
    tipo: 'gasto' | 'ingreso',
  ): readonly CategoriaFila[] {
    const desplegadas = this.categoriasDesplegadas();
    const propiasDelTipo = propias.filter((c) => c.tipoMovimiento === tipo);
    const codsPropias = new Set(propiasDelTipo.map((c) => c.codCategoria));
    const resultado: CategoriaFila[] = [];

    // Raíces de categorías propias: las que no tienen codPadre o su codPadre es del sistema
    const raices = propiasDelTipo
      .filter((c) => c.codPadre === null || !codsPropias.has(c.codPadre))
      .slice()
      .sort((a, b) => {
        if (a.orden !== b.orden) return a.orden - b.orden;
        return a.dscCategoria.localeCompare(b.dscCategoria, 'es', { sensitivity: 'base' });
      });

    const agregarConDescendientes = (
      cat: CategoriaPropia,
      esRaizPropia: boolean,
    ): void => {
      const ruta =
        cat.nivel > 1 && cat.codPadre !== null
          ? this.categoriasService.obtenerRutaCategoria(cat.codPadre) || null
          : null;
      const codIcono = this.obtenerIconoRama(cat);
      const tieneHijas = propiasDelTipo.some((h) => h.codPadre === cat.codCategoria);

      resultado.push({
        categoria: cat,
        esRaizPropia,
        ruta,
        codIcono,
        tieneHijas,
      });

      // Hijas que cuelgan de esta categoría propia (solo si esta fila está desplegada)
      if (desplegadas.has(cat.codCategoria)) {
        const hijas = propiasDelTipo
          .filter((h) => h.codPadre === cat.codCategoria)
          .slice()
          .sort((a, b) => {
            if (a.orden !== b.orden) return a.orden - b.orden;
            return a.dscCategoria.localeCompare(b.dscCategoria, 'es', { sensitivity: 'base' });
          });

        for (const hija of hijas) {
          agregarConDescendientes(hija, false);
        }
      }
    };

    for (const raiz of raices) {
      agregarConDescendientes(raiz, true);
    }

    return resultado;
  }

  private obtenerIconoRama(cat: CategoriaPropia): number | null {
    if (cat.codPadre === null && cat.codIcono !== null) {
      return cat.codIcono;
    }
    const todas = this.categoriasService.todas();
    let actual: CategoriaPropia | Categoria | undefined = todas.find(
      (c) => c.codCategoria === cat.codCategoria,
    ) ?? cat;
    while (actual && actual.codPadre !== null) {
      const padre: CategoriaPropia | Categoria | undefined = todas.find(
        (c) => c.codCategoria === actual!.codPadre,
      );
      if (!padre) break;
      actual = padre;
    }
    return actual?.codIcono ?? cat.codIcono ?? null;
  }

  /** Filas de gastos estructuradas en jerarquía */
  readonly filasGastos = computed<readonly CategoriaFila[]>(() =>
    this.aplanarRamas(this.categoriasService.categoriasPropias(), 'gasto'),
  );

  /** Filas de ingresos estructuradas en jerarquía */
  readonly filasIngresos = computed<readonly CategoriaFila[]>(() =>
    this.aplanarRamas(this.categoriasService.categoriasPropias(), 'ingreso'),
  );

  /** True si no existe ninguna categoría propia */
  readonly sinCategorias = computed<boolean>(
    () => this.categoriasService.categoriasPropias().length === 0,
  );
}
