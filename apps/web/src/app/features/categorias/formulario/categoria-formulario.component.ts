import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';

import type {
  CategoriaPropiaEntrada,
  SubcategoriaEntrada,
  TipoMovimiento,
} from '@gastos/shared';

import {
  CategoriaElemento,
  CategoriasService,
} from '../../../core/categorias.service';
import { TieneCambiosSinGuardar } from '../../../core/ui/descarte.guard';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import {
  IconoComponent,
  ICONOS_DEL_SISTEMA,
  ICONOS_GENERICOS,
} from '../../../shared/iconos';
import { ChipComponent } from '../../../shared/chip/chip.component';
import {
  type ConductaTeclaAccion,
  TeclaAccionDirective,
} from '../../../shared/form-field/tecla-accion.directive';
import { CategoriaMadreSelectorComponent } from '../categoria-madre-selector/categoria-madre-selector.component';
import { VentanaPieDirective } from '../../../shared/ventana';

export interface FormSubcategoriaNieta {
  dscCategoria: FormControl<string>;
}

export interface FormSubcategoria {
  dscCategoria: FormControl<string>;
  subcategorias: FormArray<FormGroup<FormSubcategoriaNieta>>;
}

export interface FormCategoria {
  tipoMovimiento: FormControl<TipoMovimiento>;
  dscCategoria: FormControl<string>;
  codPadre: FormControl<number | null>;
  codIcono: FormControl<number | null>;
  subcategorias: FormArray<FormGroup<FormSubcategoria>>;
}

/**
 * Formulario de alta de una rama de categorías propias (T169, RF-155 a RF-159, DESIGN.md §12.11).
 * - Pide: 1. Tipo (gasto/ingreso), 2. Nombre, 3. Madre opcional, 4. Icono (solo nivel 1).
 * - Rejilla de 34 iconos en dos grupos («Del sistema» y «Genéricos») solo visible si la raíz es de nivel 1.
 * - Subcategorías con FormArray anidado ofreciendo solo los niveles que caben (máximo 3 niveles).
 * - Manejo de errores del servidor: NOMBRE_REPETIDO y LIMITE_CATEGORIAS bajo el campo afectado sin perder datos.
 */
@Component({
  selector: 'app-categoria-formulario',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CategoriaMadreSelectorComponent,
    VentanaPieDirective,
    ChipComponent,
    TeclaAccionDirective,
    IconoComponent,
  ],
  templateUrl: './categoria-formulario.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoriaFormularioComponent implements OnInit, TieneCambiosSinGuardar {
  readonly titulo = signal('Nueva categoría');
  private readonly fb = inject(FormBuilder);
  readonly categoriasService = inject(CategoriasService);
  private readonly notificacionService = inject(NotificacionService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly sanitizer = inject(DomSanitizer);

  /** Constantes de iconos agrupados según DESIGN.md §10 */
  readonly iconosDelSistema = ICONOS_DEL_SISTEMA;
  readonly iconosGenericos = ICONOS_GENERICOS;

  /** Estado reactivo del formulario */
  readonly guardando = signal<boolean>(false);
  readonly guardadoConExito = signal<boolean>(false);
  readonly tipoSeleccionado = signal<TipoMovimiento>('gasto');

  guardadoExitoso = (): boolean => this.guardadoConExito();

  conductaTeclaRaiz(): ConductaTeclaAccion {
    this.versionSubcategorias();
    return this.form.controls.subcategorias.length === 0 ? 'cerrar' : 'siguiente';
  }

  conductaTeclaSubcategoria(indice: number): ConductaTeclaAccion {
    this.versionSubcategorias();
    const subs = this.form.controls.subcategorias;
    const esUltimaSub = indice === subs.length - 1;
    const tieneNietas = subs.at(indice).controls.subcategorias.length > 0;
    return esUltimaSub && !tieneNietas ? 'cerrar' : 'siguiente';
  }

  conductaTeclaNieta(indicePadre: number, indiceNieta: number): ConductaTeclaAccion {
    this.versionSubcategorias();
    const subs = this.form.controls.subcategorias;
    const esUltimaSub = indicePadre === subs.length - 1;
    const nietas = subs.at(indicePadre).controls.subcategorias;
    const esUltimaNieta = indiceNieta === nietas.length - 1;
    return esUltimaSub && esUltimaNieta ? 'cerrar' : 'siguiente';
  }
  readonly codPadreSeleccionado = signal<number | null>(null);
  readonly codIconoSeleccionado = signal<number>(1);
  readonly versionSubcategorias = signal<number>(0);

  /** Errores específicos del servidor */
  readonly errorNombreRaiz = signal<string | null>(null);
  readonly errorLimite = signal<string | null>(null);
  readonly errorGeneral = signal<string | null>(null);
  readonly erroresSubcategorias = signal<Record<string, string>>({});

  /** Formulario reactivo principal */
  readonly form: FormGroup<FormCategoria> = this.fb.group<FormCategoria>({
    tipoMovimiento: this.fb.control<TipoMovimiento>('gasto', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    dscCategoria: this.fb.control<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(60)],
    }),
    codPadre: this.fb.control<number | null>(null),
    codIcono: this.fb.control<number | null>(1),
    subcategorias: this.fb.array<FormGroup<FormSubcategoria>>([]),
  });

  get subcategorias(): FormArray<FormGroup<FormSubcategoria>> {
    return this.form.controls.subcategorias;
  }

  /** Determina si la categoría raíz queda en nivel 1 (sin madre seleccionada) */
  readonly esNivel1 = computed<boolean>(() => this.codPadreSeleccionado() === null);

  /** Categorías activas del tipo de movimiento actualmente seleccionado */
  readonly categoriasDelTipo = computed<readonly CategoriaElemento[]>(() =>
    this.tipoSeleccionado() === 'gasto'
      ? this.categoriasService.categoriasAltaEdicionGastos()
      : this.categoriasService.categoriasAltaEdicionIngresos(),
  );

  /** Obtiene la categoría madre seleccionada de entre las activas */
  readonly madreSeleccionada = computed<CategoriaElemento | null>(() => {
    const cod = this.codPadreSeleccionado();
    if (cod === null) return null;
    return (
      this.categoriasDelTipo()
        .find((c) => c.codCategoria === cod) ?? null
    );
  });

  /** Nivel en el que quedará la categoría raíz */
  readonly nivelRaiz = computed<number>(() => {
    const madre = this.madreSeleccionada();
    return madre ? madre.nivel + 1 : 1;
  });

  /**
   * Profundidad de subcategorías actualmente añadidas en el formulario:
   * 0 = sin subcategorías
   * 1 = tiene subcategorías directas (hijas)
   * 2 = tiene subcategorías nietas
   */
  readonly profundidadSubcategorias = computed<number>(() => {
    this.versionSubcategorias();
    const subs = this.subcategorias.controls;
    if (subs.length === 0) return 0;
    const tieneNietas = subs.some(
      (sub) => sub.controls.subcategorias.length > 0,
    );
    return tieneNietas ? 2 : 1;
  });

  /** Puede añadir subcategorías directas a la raíz (si nivelRaiz < 3) */
  readonly puedeAnadirSubcategoria = computed<boolean>(
    () => this.nivelRaiz() < 3,
  );

  /** Puede añadir subcategorías a una hija (solo si nivelRaiz === 1) */
  readonly puedeAnadirNieta = computed<boolean>(() => this.nivelRaiz() === 1);

  /**
   * Textos dinámicos para la sección de hijas según el nivel en que queda la raíz (DESIGN.md §13.7).
   * - Grupo (nivel 1): Sección «Categorías», botón «+ Añadir categoría», placeholder «Nombre de la categoría», quitar «Quitar categoría».
   *   Sus hijas admiten nietas con botón «+ Añadir subcategoría a «…»», placeholder «Nombre de la subcategoría», quitar «Quitar subcategoría».
   * - Categoría (nivel 2): Sección «Subcategorías», botón «+ Añadir subcategoría», placeholder «Nombre de la subcategoría», quitar «Quitar subcategoría».
   *   No admite nietas.
   * - Subcategoría (nivel 3): No hay sección de hijas. Se muestra el aviso «Una subcategoría no admite más niveles.»
   */
  readonly tituloSeccionHijas = computed<string>(() =>
    this.nivelRaiz() === 1 ? 'Categorías' : 'Subcategorías',
  );

  readonly textoBotonAnadirHija = computed<string>(() =>
    this.nivelRaiz() === 1 ? '+ Añadir categoría' : '+ Añadir subcategoría',
  );

  readonly placeholderHija = computed<string>(() =>
    this.nivelRaiz() === 1 ? 'Nombre de la categoría' : 'Nombre de la subcategoría',
  );

  readonly ariaLabelQuitarHija = computed<string>(() =>
    this.nivelRaiz() === 1 ? 'Quitar categoría' : 'Quitar subcategoría',
  );

  ngOnInit(): void {
    void this.categoriasService?.cargarPropias?.();
    void this.categoriasService?.cargarSistema?.();
  }

  /**
   * Cambia el tipo de movimiento (gasto / ingreso).
   * Al cambiar de tipo, se resetea la categoría madre (RF-098, RF-156).
   */
  seleccionarTipo(tipo: TipoMovimiento): void {
    if (this.tipoSeleccionado() === tipo) return;
    this.tipoSeleccionado.set(tipo);
    this.form.controls.tipoMovimiento.setValue(tipo);
    this.seleccionarMadre(null);
    this.limpiarErrores();
  }

  /**
   * Selecciona una categoría madre o ninguna.
   */
  seleccionarMadre(codPadre: number | null): void {
    this.codPadreSeleccionado.set(codPadre);
    this.form.controls.codPadre.setValue(codPadre);

    if (codPadre === null) {
      // Al volver a nivel 1, se asigna el icono seleccionado
      this.form.controls.codIcono.setValue(this.codIconoSeleccionado());
    } else {
      // Si pasa a nivel 2 o 3, no lleva icono propio (RN-018)
      this.form.controls.codIcono.setValue(null);
    }

    const nivel = this.nivelRaiz();
    if (nivel === 2) {
      // Si pasa a nivel 2, las subcategorías no admiten nietas
      for (const sub of this.subcategorias.controls) {
        if (sub.controls.subcategorias.length > 0) {
          sub.controls.subcategorias.clear();
        }
      }
      this.versionSubcategorias.update((v) => v + 1);
    } else if (nivel === 3) {
      // Si pasa a nivel 3, no admite más niveles
      if (this.subcategorias.length > 0) {
        this.subcategorias.clear();
        this.versionSubcategorias.update((v) => v + 1);
      }
    }

    this.limpiarErrores();
  }

  /**
   * Selecciona un icono de la rejilla.
   */
  seleccionarIcono(codIcono: number): void {
    this.codIconoSeleccionado.set(codIcono);
    this.form.controls.codIcono.setValue(codIcono);
  }

  /**
   * Añade una subcategoría directa (nivel hijo).
   */
  anadirSubcategoria(): void {
    if (!this.puedeAnadirSubcategoria()) return;

    const grupoHijo = this.fb.group<FormSubcategoria>({
      dscCategoria: this.fb.control<string>('', {
        nonNullable: true,
        validators: [Validators.required, Validators.maxLength(60)],
      }),
      subcategorias: this.fb.array<FormGroup<FormSubcategoriaNieta>>([]),
    });

    this.subcategorias.push(grupoHijo);
    this.versionSubcategorias.update((v) => v + 1);
    this.cdr.markForCheck();
  }

  /**
   * Elimina una subcategoría directa.
   */
  eliminarSubcategoria(indice: number): void {
    this.subcategorias.removeAt(indice);
    this.versionSubcategorias.update((v) => v + 1);
    this.limpiarErrores();
    this.cdr.markForCheck();
  }

  /**
   * Añade una subcategoría nieta a una subcategoría directa.
   */
  anadirSubcategoriaNieta(indicePadre: number): void {
    if (!this.puedeAnadirNieta()) return;
    const padre = this.subcategorias.at(indicePadre);
    if (!padre) return;

    const grupoNieta = this.fb.group<FormSubcategoriaNieta>({
      dscCategoria: this.fb.control<string>('', {
        nonNullable: true,
        validators: [Validators.required, Validators.maxLength(60)],
      }),
    });

    padre.controls.subcategorias.push(grupoNieta);
    this.versionSubcategorias.update((v) => v + 1);
    this.cdr.markForCheck();
  }

  /**
   * Elimina una subcategoría nieta.
   */
  eliminarSubcategoriaNieta(indicePadre: number, indiceNieta: number): void {
    const padre = this.subcategorias.at(indicePadre);
    if (!padre) return;
    padre.controls.subcategorias.removeAt(indiceNieta);
    this.versionSubcategorias.update((v) => v + 1);
    this.limpiarErrores();
    this.cdr.markForCheck();
  }

  /**
   * Sanitiza el SVG para renderizado seguro en plantilla.
   */
  obtenerSvgIcono(paths: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(paths);
  }

  /**
   * Envía el formulario para crear la rama de categorías (RF-155 a RF-159).
   */
  async guardar(): Promise<void> {
    if (this.guardando()) {
      return;
    }

    this.limpiarErrores();

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const valor = this.form.getRawValue();
    const dscLimpia = valor.dscCategoria.trim();

    if (!dscLimpia) {
      this.form.controls.dscCategoria.setErrors({ required: true });
      return;
    }

    const subcategoriasSerializadas = this.serializarSubcategorias(
      valor.subcategorias,
    );

    const payload: CategoriaPropiaEntrada = {
      tipoMovimiento: valor.tipoMovimiento,
      dscCategoria: dscLimpia,
    };

    if (valor.codPadre !== null && valor.codPadre !== undefined) {
      payload.codPadre = Number(valor.codPadre);
    } else {
      payload.codIcono = valor.codIcono ?? this.codIconoSeleccionado();
    }

    if (subcategoriasSerializadas.length > 0) {
      payload.subcategorias = subcategoriasSerializadas;
    }

    try {
      this.guardando.set(true);
      const creadas = await this.categoriasService.crear(payload);
      const raizCreada = creadas?.[0];
      this.notificacionService.mostrarExito('Categoría creada correctamente');
      this.guardadoConExito.set(true);
      await this.router.navigate(['/categorias'], {
        state: { codCategoriaCreada: raizCreada?.codCategoria },
      });
    } catch (err: unknown) {
      this.gestionarErrorServidor(err);
    } finally {
      this.guardando.set(false);
    }
  }

  /**
   * Transforma la estructura de FormArray en la estructura jerárquica SubcategoriaEntrada[].
   */
  private serializarSubcategorias(
    subs: Array<{
      dscCategoria: string;
      subcategorias?: Array<{ dscCategoria: string }>;
    }>,
  ): SubcategoriaEntrada[] {
    const resultado: SubcategoriaEntrada[] = [];
    for (const sub of subs) {
      const nombreLimpio = sub.dscCategoria.trim();
      if (!nombreLimpio) continue;

      const entrada: SubcategoriaEntrada = {
        dscCategoria: nombreLimpio,
      };

      if (sub.subcategorias && sub.subcategorias.length > 0) {
        const nietasLimpia: SubcategoriaEntrada[] = [];
        for (const nieta of sub.subcategorias) {
          const nombreNieta = nieta.dscCategoria.trim();
          if (nombreNieta) {
            nietasLimpia.push({ dscCategoria: nombreNieta });
          }
        }
        if (nietasLimpia.length > 0) {
          entrada.subcategorias = nietasLimpia;
        }
      }
      resultado.push(entrada);
    }
    return resultado;
  }

  /**
   * Mapea el error del servidor al campo correspondiente sin perder lo escrito (RF-158, RF-159).
   */
  private gestionarErrorServidor(err: unknown): void {
    if (err instanceof HttpErrorResponse && err.status === 409) {
      const codigo = (err.error as { codigo?: string } | null)?.codigo;
      const mensaje =
        (err.error as { mensaje?: string } | null)?.mensaje ??
        'Conflicto al crear la categoría';

      if (codigo === 'NOMBRE_REPETIDO') {
        const posicion = /\(posición ([1-9]\d*(?:\.[1-9]\d*)*)\)/.exec(mensaje)?.[1];
        if (!posicion) {
          this.errorNombreRaiz.set(mensaje);
          return;
        }

        const indices = posicion.split('.').map((indice) => Number(indice) - 1);
        const [indiceSub, indiceNieta] = indices;
        const mapaErrores: Record<string, string> = {};

        if (
          indices.length === 1 &&
          indiceSub >= 0 &&
          indiceSub < this.subcategorias.length
        ) {
          mapaErrores[`sub-${indiceSub}`] = mensaje;
        } else if (
          indices.length === 2 &&
          indiceSub >= 0 &&
          indiceSub < this.subcategorias.length &&
          indiceNieta >= 0 &&
          indiceNieta < this.subcategorias.at(indiceSub).controls.subcategorias.length
        ) {
          mapaErrores[`nieta-${indiceSub}-${indiceNieta}`] = mensaje;
        } else {
          this.errorGeneral.set(mensaje);
          return;
        }

        this.erroresSubcategorias.set(mapaErrores);
        return;
      }

      if (codigo === 'LIMITE_CATEGORIAS') {
        this.errorLimite.set(mensaje);
        return;
      }
    }

    if (err instanceof HttpErrorResponse && err.status === 400) {
      const mensaje =
        (err.error as { mensaje?: string } | null)?.mensaje ??
        'Datos de categoría no válidos';
      this.errorGeneral.set(mensaje);
      return;
    }

    this.errorGeneral.set(
      'Ha ocurrido un error al crear la categoría. Inténtalo de nuevo.',
    );
  }

  limpiarErrores(): void {
    this.errorNombreRaiz.set(null);
    this.errorLimite.set(null);
    this.errorGeneral.set(null);
    this.erroresSubcategorias.set({});
  }

  /**
   * Resuelve la ruta legible de una categoría para el selector de madre.
   */
  obtenerRutaCategoria(c: CategoriaElemento): string {
    return this.categoriasService.obtenerRutaCategoria(c.codCategoria);
  }

  /**
   * Comprueba si el alta de categoría tiene cambios sin guardar conforme a RN-024 (RF-196, D-42).
   * Si los valores vuelven a los iniciales, no cuenta como cambio.
   */
  tieneCambiosSinGuardar(): boolean {
    if (this.guardadoConExito()) {
      return false;
    }
    if (this.tipoSeleccionado() !== 'gasto') {
      return true;
    }
    const dsc = this.form.controls.dscCategoria.value?.trim() ?? '';
    if (dsc !== '') {
      return true;
    }
    if (this.codPadreSeleccionado() !== null) {
      return true;
    }
    if (this.codIconoSeleccionado() !== 1) {
      return true;
    }
    if (this.subcategorias.length > 0) {
      return true;
    }
    return false;
  }
}
