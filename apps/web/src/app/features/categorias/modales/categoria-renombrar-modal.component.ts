import { Component, HostListener, inject, input, OnInit, output, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import type { CategoriaPropia } from '@gastos/shared';

import { CategoriasService } from '../../../core/categorias.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { BotonComponent } from '../../../shared/boton/boton.component';
import { mensajeDeError } from '../../../shared/errores';
import { FocoCampoDirective } from '../../../shared/foco-campo.directive';
import {
  FormFieldComponent,
  obtenerClasesControlFormulario,
} from '../../../shared/form-field/form-field.component';
import { TeclaAccionDirective } from '../../../shared/form-field/tecla-accion.directive';
import { MensajeComponent } from '../../../shared/mensaje/mensaje.component';
import { debeMostrarError, validarCampoNoVacio } from '../../../shared/validacion';

/**
 * Modal para renombrar una categoría propia (T170, RF-160, RN-016).
 * - Muestra el nombre actual en el campo de entrada.
 * - Si el nombre coincide con una hermana activa, el error (NOMBRE_REPETIDO) se explica en el propio diálogo.
 * - Los botones siguen DESIGN.md §8: secundario primero (Cancelar), primario después (Guardar).
 */
@Component({
  selector: 'app-categoria-renombrar-modal',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    BotonComponent,
    FormFieldComponent,
    TeclaAccionDirective,
    MensajeComponent,
    FocoCampoDirective,
  ],
  templateUrl: './categoria-renombrar-modal.component.html',
})
export class CategoriaRenombrarModalComponent implements OnInit {
  private readonly categoriasService = inject(CategoriasService);
  private readonly notificacionService = inject(NotificacionService);

  readonly categoria = input.required<CategoriaPropia>();
  readonly cerrar = output<void>();
  readonly renombrado = output<void>();

  readonly guardando = signal<boolean>(false);
  readonly intentoEnvio = signal<boolean>(false);
  readonly errorMensaje = signal<string | null>(null);

  readonly obtenerClasesControl = obtenerClasesControlFormulario;
  readonly mostrarError = (control: AbstractControl): boolean =>
    debeMostrarError(control, this.intentoEnvio());

  readonly form = new FormGroup({
    dscCategoria: new FormControl('', {
      nonNullable: true,
      validators: [validarCampoNoVacio, Validators.maxLength(60)],
    }),
  });

  ngOnInit(): void {
    this.form.controls.dscCategoria.setValue(this.categoria().dscCategoria);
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

  async guardar(): Promise<void> {
    this.intentoEnvio.set(true);
    if (this.form.invalid || this.guardando()) {
      this.form.markAllAsTouched();
      return;
    }

    const nuevoNombre = this.form.controls.dscCategoria.value.trim();
    if (!nuevoNombre) {
      this.form.controls.dscCategoria.setErrors({ required: true });
      return;
    }

    if (nuevoNombre === this.categoria().dscCategoria) {
      this.cerrar.emit();
      return;
    }

    this.guardando.set(true);
    this.errorMensaje.set(null);

    try {
      await this.categoriasService.renombrar(this.categoria().codCategoria, nuevoNombre);
      this.notificacionService.mostrarExito('Categoría renombrada.');
      this.renombrado.emit();
      this.cerrar.emit();
    } catch (err: unknown) {
      const msg = mensajeDeError(err, 'No se ha podido renombrar la categoría.');
      this.errorMensaje.set(msg);
    } finally {
      this.guardando.set(false);
    }
  }
}
