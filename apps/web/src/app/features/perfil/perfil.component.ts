import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { OPCIONES_SEXO, type PerfilActualizacion, type UsuarioPerfil } from '@gastos/shared';

import { AuthService } from '../../core/auth/auth.service';
import { CatalogosService } from '../../core/catalogos.service';
import { NotificacionService } from '../../core/ui/notificacion.service';
import { mensajeDeError } from '../../shared/errores';
import { BotonComponent } from '../../shared/boton/boton.component';
import {
  FormFieldComponent,
  obtenerClasesControlFormulario,
} from '../../shared/form-field/form-field.component';
import { MensajeComponent } from '../../shared/mensaje/mensaje.component';
import { debeMostrarError } from '../../shared/validacion';
import { FocoCampoDirective } from '../../shared/foco-campo.directive';
import { BajaCuentaModalComponent } from './baja/baja-cuenta-modal.component';
import { CambioPasswordModalComponent } from './password/cambio-password-modal.component';
import { PerfilService } from './perfil.service';

/**
 * Vista de perfil del usuario (RF-100 a RF-106, T096, T097, T098, T099).
 * Presenta los datos inicialmente en modo consulta, y permite activar el modo edición
 * donde la acción de guardar solo está visible cuando hay cambios pendientes (RF-105).
 */
@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    BotonComponent,
    FormFieldComponent,
    MensajeComponent,
    CambioPasswordModalComponent,
    BajaCuentaModalComponent,
    FocoCampoDirective,
  ],
  templateUrl: './perfil.component.html',
})
export class PerfilComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly catalogosService = inject(CatalogosService);
  private readonly perfilService = inject(PerfilService);
  private readonly notificacionService = inject(NotificacionService);
  private readonly destroyRef = inject(DestroyRef);

  readonly perfil = signal<UsuarioPerfil | null>(this.authService.usuarioActual());
  readonly modoEdicion = signal<boolean>(false);
  readonly guardando = signal<boolean>(false);
  /** Se ha pulsado «Guardar»: desde entonces se muestran los errores aunque el campo esté vacío (BU-010). */
  readonly intentoEnvio = signal<boolean>(false);
  readonly errorCarga = signal<string | null>(null);
  readonly errorEdicion = signal<string | null>(null);
  readonly mostrarModalPassword = signal<boolean>(false);
  readonly mostrarModalBaja = signal<boolean>(false);

  readonly opcionesSexo = OPCIONES_SEXO;
  readonly paisesDisponibles = this.catalogosService.paises;
  readonly obtenerClasesControl = obtenerClasesControlFormulario;
  readonly mostrarError = (control: AbstractControl): boolean =>
    debeMostrarError(control, this.intentoEnvio());

  readonly form = new FormGroup({
    nombre: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(80)],
    }),
    apellidos: new FormControl<string | null>('', {
      validators: [Validators.maxLength(120)],
    }),
    codSexo: new FormControl<number | null>(null),
    codPais: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^[A-Z]{2}$/)],
    }),
  });

  readonly valoresFormulario = signal(this.form.getRawValue());

  readonly inicial = computed(() => {
    const nombre = this.perfil()?.nombre?.trim();
    return nombre && nombre.length > 0 ? nombre[0].toUpperCase() : 'U';
  });

  readonly sexoDescripcion = computed(() => {
    const codigoSexo = this.perfil()?.codSexo;
    if (codigoSexo === null || codigoSexo === undefined) {
      return 'Sin indicar';
    }
    const opcion = OPCIONES_SEXO.find((s) => s.codigo === codigoSexo);
    return opcion?.descripcion ?? 'Sin indicar';
  });

  readonly paisNombre = computed(() => {
    const codPais = this.perfil()?.codPais;
    if (!codPais) {
      return '—';
    }
    const pais = this.catalogosService.paises().find((p) => p.codPais === codPais);
    return pais?.dscPais ?? codPais;
  });

  readonly monedaDescripcion = computed(() => {
    const codMoneda = this.perfil()?.codMoneda;
    if (!codMoneda) {
      return '—';
    }
    const moneda = this.catalogosService.monedas().find((m) => m.codMoneda === codMoneda);
    return moneda ? `${moneda.dscMoneda} (${moneda.simbolo})` : codMoneda;
  });

  readonly fechaAltaFormateada = computed(() => {
    const fecha = this.perfil()?.fechaRegistro;
    if (!fecha) {
      return '—';
    }
    try {
      return new Intl.DateTimeFormat('es-ES', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(fecha));
    } catch {
      return fecha;
    }
  });

  readonly hayCambiosPendientes = computed(() => {
    if (!this.modoEdicion()) {
      return false;
    }
    const actual = this.perfil();
    if (!actual) {
      return false;
    }
    const valores = this.valoresFormulario();
    const nombreCambio = valores.nombre.trim() !== actual.nombre.trim();
    const apellidosActual = (actual.apellidos ?? '').trim();
    const apellidosNuevo = (valores.apellidos ?? '').trim();
    const apellidosCambio = apellidosActual !== apellidosNuevo;
    const sexoActual = actual.codSexo ?? null;
    const sexoNuevo =
      valores.codSexo === null || valores.codSexo === undefined || String(valores.codSexo) === ''
        ? null
        : Number(valores.codSexo);
    const sexoCambio = sexoActual !== sexoNuevo;
    const paisCambio =
      (valores.codPais ?? '').trim().toUpperCase() !== actual.codPais.trim().toUpperCase();

    return nombreCambio || apellidosCambio || sexoCambio || paisCambio;
  });

  ngOnInit(): void {
    void this.catalogosService.cargarCatalogos();
    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.valoresFormulario.set(this.form.getRawValue());
    });
    this.perfilService.obtenerPerfil().subscribe({
      next: (perfil) => {
        this.perfil.set(perfil);
        this.errorCarga.set(null);
      },
      error: (err: unknown) => {
        const mensaje = mensajeDeError(err, 'No se ha podido cargar el perfil');
        this.errorCarga.set(mensaje);
        this.notificacionService.mostrarError(mensaje);
      },
    });
  }

  volver(): void {
    void this.router.navigate(['/movimientos']);
  }

  iniciarEdicion(): void {
    const perfilActual = this.perfil();
    if (perfilActual) {
      this.form.setValue({
        nombre: perfilActual.nombre,
        apellidos: perfilActual.apellidos ?? '',
        codSexo: perfilActual.codSexo ?? null,
        codPais: perfilActual.codPais,
      });
      this.valoresFormulario.set(this.form.getRawValue());
    }
    this.errorEdicion.set(null);
    this.intentoEnvio.set(false);
    this.modoEdicion.set(true);
  }

  cancelarEdicion(): void {
    const perfilActual = this.perfil();
    if (perfilActual) {
      this.form.setValue({
        nombre: perfilActual.nombre,
        apellidos: perfilActual.apellidos ?? '',
        codSexo: perfilActual.codSexo ?? null,
        codPais: perfilActual.codPais,
      });
      this.valoresFormulario.set(this.form.getRawValue());
    }
    this.errorEdicion.set(null);
    this.intentoEnvio.set(false);
    this.modoEdicion.set(false);
  }

  guardarEdicion(): void {
    this.intentoEnvio.set(true);
    if (!this.hayCambiosPendientes() || this.form.invalid || this.guardando()) {
      return;
    }
    this.guardando.set(true);
    this.errorEdicion.set(null);

    const valoresFormulario = this.form.getRawValue();
    const peticion: PerfilActualizacion = {
      nombre: valoresFormulario.nombre.trim(),
      apellidos: valoresFormulario.apellidos?.trim() || null,
      codSexo:
        valoresFormulario.codSexo === null ||
        valoresFormulario.codSexo === undefined ||
        String(valoresFormulario.codSexo) === ''
          ? null
          : Number(valoresFormulario.codSexo),
      codPais: valoresFormulario.codPais.trim().toUpperCase(),
    };

    this.perfilService.actualizarPerfil(peticion).subscribe({
      next: (perfilActualizado) => {
        this.perfil.set(perfilActualizado);
        this.guardando.set(false);
        this.modoEdicion.set(false);
        this.notificacionService.mostrarExito('Perfil actualizado correctamente');
      },
      error: (err: unknown) => {
        this.guardando.set(false);
        const mensaje = mensajeDeError(err, 'No se han podido guardar los cambios');
        this.errorEdicion.set(mensaje);
        this.notificacionService.mostrarError(mensaje);
      },
    });
  }

  abrirCambioPassword(): void {
    this.mostrarModalPassword.set(true);
  }

  cerrarModalPassword(): void {
    this.mostrarModalPassword.set(false);
  }

  abrirBajaCuenta(): void {
    this.mostrarModalBaja.set(true);
  }

  cerrarModalBaja(): void {
    this.mostrarModalBaja.set(false);
  }
}
