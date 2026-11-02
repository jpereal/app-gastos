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
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import type {
  CategoriaPropiaEntrada,
  SubcategoriaEntrada,
  TipoMovimiento,
} from '@gastos/shared';

import {
  CategoriaElemento,
  CategoriasService,
} from '../../../core/categorias.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import {
  ICONOS_DEL_SISTEMA,
  ICONOS_GENERICOS,
} from '../../../shared/iconos';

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
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './categoria-formulario.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoriaFormularioComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly categoriasService = inject(CategoriasService);
  private readonly notificacionService = inject(NotificacionService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly sanitizer = inject(DomSanitizer);

  /** Constantes de iconos agrupados según DESIGN.md §10 */
  readonly iconosDelSistema = ICONOS_DEL_SISTEMA;
  readonly iconosGenericos = ICONOS_GENERICOS;

  /** Estado reactivo del formulario */
  readonly guardando = signal<boolean>(false);
  readonly tipoSeleccionado = signal<TipoMovimiento>('gasto');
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

  /** Obtiene la categoría madre seleccionada de entre las activas */
  readonly madreSeleccionada = computed<CategoriaElemento | null>(() => {
    const cod = this.codPadreSeleccionado();
    if (cod === null) return null;
    return (
      this.categoriasService
        .categoriasActivas()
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

  /**
   * Categorías candidatas a madre disponibles (RF-156):
   * - Activas del mismo tipo.
   * - Dejan la rama como mucho en nivel 3: madre.nivel + 1 + profundidad <= 3.
   * - Como mucho madre de nivel 2.
   */
  readonly madresDisponibles = computed<readonly CategoriaElemento[]>(() => {
    const tipo = this.tipoSeleccionado();
    const activasTipo =
      tipo === 'gasto'
        ? this.categoriasService.categoriasAltaEdicionGastos()
        : this.categoriasService.categoriasAltaEdicionIngresos();

    const maxNivelMadre = 2 - this.profundidadSubcategorias();
    return activasTipo.filter(
      (c) => c.nivel <= Math.max(0, maxNivelMadre) && c.nivel <= 2,
    );
  });

  /** Puede añadir subcategorías directas a la raíz (si nivelRaiz < 3) */
  readonly puedeAnadirSubcategoria = computed<boolean>(
    () => this.nivelRaiz() < 3,
  );

  /** Puede añadir subcategorías a una hija (solo si nivelRaiz === 1) */
  readonly puedeAnadirNieta = computed<boolean>(() => this.nivelRaiz() === 1);

  ngOnInit(): void {
    void this.categoriasService?.cargarPropias?.();
    void this.categoriasService?.cargarSistema?.();
    // Si viene por queryParam tipo=ingreso, preseleccionar ingreso
    const paramTipo = this.route.snapshot.queryParamMap.get('tipo');
    if (paramTipo === 'ingreso' || paramTipo === 'gasto') {
      this.seleccionarTipo(paramTipo);
    }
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
      await this.categoriasService.crear(payload);
      this.notificacionService.mostrarExito('Categoría creada correctamente');
      await this.router.navigate(['/categorias']);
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
        // Intenta extraer el nombre conflictivo entre comillas «...»
        const coincidencia = /«([^»]+)»/.exec(mensaje);
        const nombreFallido = coincidencia ? coincidencia[1].toLowerCase() : null;

        let asignado = false;
        if (nombreFallido) {
          // Comprobar si coincide con la raíz
          if (
            this.form.controls.dscCategoria.value.trim().toLowerCase() ===
            nombreFallido
          ) {
            this.errorNombreRaiz.set(mensaje);
            asignado = true;
          } else {
            // Comprobar si coincide con alguna subcategoría
            const mapaErrores: Record<string, string> = {};
            this.subcategorias.controls.forEach((sub, i) => {
              if (
                sub.controls.dscCategoria.value.trim().toLowerCase() ===
                nombreFallido
              ) {
                mapaErrores[`sub-${i}`] = mensaje;
                asignado = true;
              }
              sub.controls.subcategorias.controls.forEach((nieta, j) => {
                if (
                  nieta.controls.dscCategoria.value.trim().toLowerCase() ===
                  nombreFallido
                ) {
                  mapaErrores[`nieta-${i}-${j}`] = mensaje;
                  asignado = true;
                }
              });
            });
            if (asignado) {
              this.erroresSubcategorias.set(mapaErrores);
            }
          }
        }

        if (!asignado) {
          // Si no se puede determinar exactamente la subcategoría, se muestra en la raíz
          this.errorNombreRaiz.set(mensaje);
        }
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
}
