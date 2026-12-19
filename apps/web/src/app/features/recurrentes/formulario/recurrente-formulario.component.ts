import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import type {
  ErrorRespuesta,
  Periodicidad,
  Recurrente,
  RecurrenteActualizacion,
  RecurrenteEntrada,
  TipoMovimiento,
} from '@gastos/shared';

import { AuthService } from '../../../core/auth/auth.service';
import { CatalogosService } from '../../../core/catalogos.service';
import { TieneCambiosSinGuardar } from '../../../core/ui/descarte.guard';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { CampoFechaComponent } from '../../../shared/campo-fecha/campo-fecha.component';
import { ChipComponent } from '../../../shared/chip/chip.component';
import { TeclaAccionDirective } from '../../../shared/form-field/tecla-accion.directive';
import { mensajeDeError } from '../../../shared/errores';
import { obtenerFechaHoy } from '../../../shared/fechas';
import { MensajeComponent } from '../../../shared/mensaje/mensaje.component';
import { formatearAyudaPeriodicidad } from '../../../shared/periodicidad';
import { debeMostrarError } from '../../../shared/validacion';
import { VentanaPieDirective } from '../../../shared/ventana';
import { CategoriaSelectorComponent } from '../../movimientos/categoria-selector/categoria-selector.component';
import {
  limpiarImporteAlSalir,
  motivoRechazoEntradaImporte,
  normalizarImporteCadena,
  validadorImporteMayorQueCero,
} from '../../movimientos/formulario/formulario.component';
import { RecurrentesStore } from '../recurrentes.store';

interface EstadoFormularioRecurrente {
  tipoMovimiento: TipoMovimiento;
  importe: string;
  dscRecurrente: string;
  codCategoria: number | null;
  periodicidad: Periodicidad;
  fechaInicio: string;
  fechaFin: string | null;
}

/**
 * Formulario de alta y edición de un recurrente dentro de «Mis recurrentes»
 * (T300, RF-209, RF-211, RF-212, RF-213, RF-217, RN-030, DESIGN.md §8.24, §11.3).
 */
@Component({
  selector: 'app-recurrente-formulario',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CategoriaSelectorComponent,
    CampoFechaComponent,
    ChipComponent,
    TeclaAccionDirective,
    MensajeComponent,
    VentanaPieDirective,
  ],
  templateUrl: './recurrente-formulario.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecurrenteFormularioComponent
  implements OnInit, TieneCambiosSinGuardar
{
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly store = inject(RecurrentesStore);
  private readonly authService = inject(AuthService);
  private readonly catalogosService = inject(CatalogosService);
  private readonly notificacionService = inject(NotificacionService);

  readonly codPublico = signal<string | null>(
    this.route.snapshot.paramMap.get('codPublico'),
  );
  readonly esEdicion = computed<boolean>(() => this.codPublico() !== null);
  readonly titulo = computed<string>(() =>
    this.esEdicion() ? 'Editar recurrente' : 'Nuevo recurrente',
  );
  readonly tipoEdicion = signal<TipoMovimiento | null>(null);
  readonly marcaTipo = computed<{ tipo: TipoMovimiento; texto: string } | null>(
    () => {
      if (!this.esEdicion()) return null;
      const tipo = this.tipoEdicion();
      if (!tipo) return null;
      return { tipo, texto: tipo === 'ingreso' ? 'Ingreso' : 'Gasto' };
    },
  );

  readonly cargando = signal<boolean>(false);
  readonly guardando = signal<boolean>(false);
  readonly guardadoConExito = signal<boolean>(false);
  readonly intentoEnviar = signal<boolean>(false);
  readonly avisoImporte = signal<string | null>(null);
  readonly errorGeneral = signal<string | null>(null);
  readonly modoReanudar = signal<boolean>(false);
  readonly recurrenteActual = signal<Recurrente | null>(null);

  private readonly hoy = obtenerFechaHoy();
  private estadoInicial: EstadoFormularioRecurrente = {
    tipoMovimiento: 'gasto',
    importe: '',
    dscRecurrente: '',
    codCategoria: null,
    periodicidad: 'mensual',
    fechaInicio: this.hoy,
    fechaFin: null,
  };

  readonly form: FormGroup<{
    tipoMovimiento: FormControl<TipoMovimiento>;
    importe: FormControl<string>;
    dscRecurrente: FormControl<string>;
    codCategoria: FormControl<number | null>;
    periodicidad: FormControl<Periodicidad>;
    fechaInicio: FormControl<string>;
    fechaFin: FormControl<string | null>;
  }> = this.fb.group({
    tipoMovimiento: this.fb.control<TipoMovimiento>('gasto', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    importe: this.fb.control<string>('', {
      nonNullable: true,
      validators: [Validators.required, validadorImporteMayorQueCero],
    }),
    dscRecurrente: this.fb.control<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(120)],
    }),
    codCategoria: this.fb.control<number | null>(null, {
      validators: [Validators.required],
    }),
    periodicidad: this.fb.control<Periodicidad>('mensual', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    fechaInicio: this.fb.control<string>(this.hoy, {
      nonNullable: true,
      validators: [Validators.required],
    }),
    fechaFin: this.fb.control<string | null>(null),
  });

  private readonly valoresForm = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });

  readonly tipoActual = computed<TipoMovimiento>(
    () => this.valoresForm().tipoMovimiento ?? 'gasto',
  );
  readonly periodicidadActual = computed<Periodicidad>(
    () => this.valoresForm().periodicidad ?? 'mensual',
  );
  readonly fechaInicioActual = computed<string>(
    () => this.valoresForm().fechaInicio ?? this.hoy,
  );
  readonly fechaFinActual = computed<string | null>(
    () => this.valoresForm().fechaFin ?? null,
  );

  readonly fechaFinAnteriorAInicio = computed<boolean>(() => {
    const inicio = this.fechaInicioActual();
    const fin = this.fechaFinActual();
    return Boolean(inicio && fin && fin < inicio);
  });

  readonly ayudaPeriodicidad = computed<string>(() =>
    formatearAyudaPeriodicidad(
      this.periodicidadActual(),
      this.fechaInicioActual(),
    ),
  );

  readonly simboloMoneda = computed<string>(() => {
    const cod = this.authService.usuarioActual()?.codMoneda ?? 'EUR';
    const moneda = this.catalogosService
      .monedas()
      .find((m) => m.codMoneda === cod);
    return moneda?.simbolo ?? cod;
  });

  guardadoExitoso = (): boolean => this.guardadoConExito();

  tieneCambiosSinGuardar(): boolean {
    if (this.cargando() || this.guardadoConExito()) {
      return false;
    }
    const v = this.form.getRawValue();
    return (
      v.tipoMovimiento !== this.estadoInicial.tipoMovimiento ||
      normalizarImporteCadena(v.importe) !==
        normalizarImporteCadena(this.estadoInicial.importe) ||
      v.dscRecurrente.trim() !== this.estadoInicial.dscRecurrente.trim() ||
      (v.codCategoria ?? null) !== this.estadoInicial.codCategoria ||
      v.periodicidad !== this.estadoInicial.periodicidad ||
      v.fechaInicio !== this.estadoInicial.fechaInicio ||
      (v.fechaFin ?? null) !== this.estadoInicial.fechaFin
    );
  }

  async ngOnInit(): Promise<void> {
    void this.catalogosService.cargarCatalogos();
    const cod = this.codPublico();
    if (!cod) return;

    this.cargando.set(true);
    try {
      const encontrado = await this.store.buscarPorCodPublico(cod);
      if (!encontrado) {
        this.notificacionService.mostrarError(
          'El recurrente solicitado no existe o no tienes acceso a él.',
        );
        void this.router.navigate(['/recurrentes']);
        return;
      }

      this.recurrenteActual.set(encontrado);
      this.tipoEdicion.set(encontrado.tipoMovimiento);

      const quiereReanudar =
        this.route.snapshot.queryParamMap.get('reanudar') === '1' &&
        encontrado.enPausa &&
        (encontrado.motivoPausa === 'categoria_desactivada' ||
          !encontrado.categoria.activa);
      this.modoReanudar.set(quiereReanudar);

      const importeFormateado = limpiarImporteAlSalir(
        encontrado.valueRecurrente.replace('.', ','),
      );
      const codCategoriaInicial = quiereReanudar
        ? null
        : encontrado.codCategoria;

      this.estadoInicial = {
        tipoMovimiento: encontrado.tipoMovimiento,
        importe: importeFormateado,
        dscRecurrente: encontrado.dscRecurrente,
        codCategoria: codCategoriaInicial,
        periodicidad: encontrado.periodicidad,
        fechaInicio: encontrado.fechaInicio,
        fechaFin: encontrado.fechaFin,
      };

      this.form.setValue({
        tipoMovimiento: encontrado.tipoMovimiento,
        importe: importeFormateado,
        dscRecurrente: encontrado.dscRecurrente,
        codCategoria: codCategoriaInicial,
        periodicidad: encontrado.periodicidad,
        fechaInicio: encontrado.fechaInicio,
        fechaFin: encontrado.fechaFin,
      });
      this.form.markAsPristine();
    } catch {
      this.notificacionService.mostrarError(
        'No se ha podido cargar el recurrente. Inténtalo de nuevo.',
      );
      void this.router.navigate(['/recurrentes']);
    } finally {
      this.cargando.set(false);
    }
  }

  seleccionarTipo(tipo: TipoMovimiento): void {
    if (this.esEdicion()) return;
    if (this.form.controls.tipoMovimiento.value === tipo) return;
    this.form.patchValue({
      tipoMovimiento: tipo,
      codCategoria: null,
    });
  }

  seleccionarPeriodicidad(periodicidad: Periodicidad): void {
    this.form.controls.periodicidad.setValue(periodicidad);
  }

  quitarFechaFin(): void {
    this.form.controls.fechaFin.setValue(null);
  }

  alAntesDeEscribirImporte(evento: InputEvent): void {
    const datos = evento.data;
    if (!datos || evento.inputType.startsWith('delete')) return;
    const input = evento.target as HTMLInputElement;
    const actual = input.value;
    const inicio = input.selectionStart ?? actual.length;
    const fin = input.selectionEnd ?? actual.length;
    const rechazo = motivoRechazoEntradaImporte(datos, actual, inicio, fin);
    if (rechazo) {
      evento.preventDefault();
      this.avisoImporte.set(rechazo);
    } else {
      this.avisoImporte.set(null);
    }
  }

  alPegarImporte(evento: ClipboardEvent): void {
    const pegado = evento.clipboardData?.getData('text') ?? '';
    if (!pegado) return;
    const input = evento.target as HTMLInputElement;
    const actual = input.value;
    const inicio = input.selectionStart ?? actual.length;
    const fin = input.selectionEnd ?? actual.length;
    const rechazo = motivoRechazoEntradaImporte(pegado, actual, inicio, fin);
    if (rechazo) {
      evento.preventDefault();
      this.avisoImporte.set(rechazo);
    } else {
      this.avisoImporte.set(null);
    }
  }

  alEscribirImporte(_evento: Event): void {
    if (this.avisoImporte()) {
      this.avisoImporte.set(null);
    }
  }

  alEntrarImporte(): void {
    this.avisoImporte.set(null);
  }

  alSalirImporte(): void {
    this.avisoImporte.set(null);
    const ctrl = this.form.controls.importe;
    const limpio = limpiarImporteAlSalir(ctrl.value);
    if (limpio !== ctrl.value) {
      ctrl.setValue(limpio);
    }
  }

  importeTocadoYConError(): boolean {
    return debeMostrarError(
      this.form.controls.importe,
      this.intentoEnviar(),
    );
  }

  descripcionTocadaYConError(): boolean {
    const ctrl = this.form.controls.dscRecurrente;
    if (debeMostrarError(ctrl, this.intentoEnviar())) {
      return true;
    }
    return (
      (ctrl.touched || this.intentoEnviar()) && ctrl.value.trim().length === 0
    );
  }

  categoriaTocadaYConError(): boolean {
    return debeMostrarError(
      this.form.controls.codCategoria,
      this.intentoEnviar(),
    );
  }

  fechaInicioTocadaYConError(): boolean {
    return debeMostrarError(
      this.form.controls.fechaInicio,
      this.intentoEnviar(),
    );
  }

  cancelar(): void {
    void this.router.navigate(['/recurrentes']);
  }

  async guardar(): Promise<void> {
    this.intentoEnviar.set(true);
    this.errorGeneral.set(null);
    this.form.markAllAsTouched();

    const v = this.form.getRawValue();
    if (
      this.form.invalid ||
      v.dscRecurrente.trim().length === 0 ||
      v.codCategoria === null ||
      this.fechaFinAnteriorAInicio()
    ) {
      return;
    }

    this.guardando.set(true);
    const importeNormalizado = normalizarImporteCadena(v.importe);

    try {
      if (this.esEdicion()) {
        const cod = this.codPublico()!;
        const datos: RecurrenteActualizacion = {
          dscRecurrente: v.dscRecurrente.trim(),
          valueRecurrente: importeNormalizado,
          codCategoria: v.codCategoria,
          periodicidad: v.periodicidad,
          fechaInicio: v.fechaInicio,
          fechaFin: v.fechaFin ?? null,
        };
        if (this.modoReanudar()) {
          datos.enPausa = false;
        }
        await this.store.actualizar(cod, datos);
        this.guardadoConExito.set(true);
        if (this.modoReanudar()) {
          this.notificacionService.mostrarExito('Recurrente reanudado');
        }
      } else {
        const entrada: RecurrenteEntrada = {
          tipoMovimiento: v.tipoMovimiento,
          dscRecurrente: v.dscRecurrente.trim(),
          valueRecurrente: importeNormalizado,
          codCategoria: v.codCategoria,
          periodicidad: v.periodicidad,
          fechaInicio: v.fechaInicio,
          fechaFin: v.fechaFin ?? null,
        };
        await this.store.crear(entrada);
        this.guardadoConExito.set(true);
      }

      void this.router.navigate(['/recurrentes']);
    } catch (error) {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 409 &&
        (error.error as Partial<ErrorRespuesta> | null)?.codigo ===
          'LIMITE_RECURRENTES'
      ) {
        this.errorGeneral.set(
          mensajeDeError(
            error,
            'Has alcanzado el máximo de 50 recurrentes activos o en pausa.',
          ),
        );
        return;
      }
      this.errorGeneral.set(
        mensajeDeError(error, 'No se ha podido guardar el recurrente.'),
      );
    } finally {
      this.guardando.set(false);
    }
  }
}
