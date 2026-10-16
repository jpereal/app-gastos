import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { OPCIONES_SEXO, type PerfilActualizacion, type UsuarioPerfil } from '@gastos/shared';

import { AuthService } from '../../core/auth/auth.service';
import { CatalogosService } from '../../core/catalogos.service';
import { NotificacionService } from '../../core/ui/notificacion.service';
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
  imports: [ReactiveFormsModule, CambioPasswordModalComponent, BajaCuentaModalComponent],
  templateUrl: './perfil.component.html',
})
export class PerfilComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly catalogosService = inject(CatalogosService);
  private readonly perfilService = inject(PerfilService);
  private readonly notificacionService = inject(NotificacionService);

  readonly perfil = signal<UsuarioPerfil | null>(this.authService.usuarioActual());
  readonly modoEdicion = signal<boolean>(false);
  readonly guardando = signal<boolean>(false);
  readonly errorEdicion = signal<string | null>(null);
  readonly mostrarModalPassword = signal<boolean>(false);
  readonly mostrarModalBaja = signal<boolean>(false);

  readonly opcionesSexo = OPCIONES_SEXO;
  readonly paisesDisponibles = this.catalogosService.paises;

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
    const cod = this.perfil()?.codSexo;
    if (cod === null || cod === undefined) {
      return 'Sin indicar';
    }
    const opcion = OPCIONES_SEXO.find((s) => s.codigo === cod);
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
    const val = this.valoresFormulario();
    const nombreCambio = val.nombre.trim() !== actual.nombre.trim();
    const apellidosActual = (actual.apellidos ?? '').trim();
    const apellidosNuevo = (val.apellidos ?? '').trim();
    const apellidosCambio = apellidosActual !== apellidosNuevo;
    const sexoActual = actual.codSexo ?? null;
    const sexoNuevo =
      val.codSexo === null || val.codSexo === undefined || String(val.codSexo) === ''
        ? null
        : Number(val.codSexo);
    const sexoCambio = sexoActual !== sexoNuevo;
    const paisCambio =
      (val.codPais ?? '').trim().toUpperCase() !== actual.codPais.trim().toUpperCase();

    return nombreCambio || apellidosCambio || sexoCambio || paisCambio;
  });

  ngOnInit(): void {
    void this.catalogosService.cargarCatalogos();
    this.form.valueChanges.subscribe(() => {
      this.valoresFormulario.set(this.form.getRawValue());
    });
    this.perfilService.obtenerPerfil().subscribe({
      next: (perfil) => {
        this.perfil.set(perfil);
      },
    });
  }

  volver(): void {
    void this.router.navigate(['/gastos']);
  }

  iniciarEdicion(): void {
    const p = this.perfil();
    if (p) {
      this.form.setValue({
        nombre: p.nombre,
        apellidos: p.apellidos ?? '',
        codSexo: p.codSexo ?? null,
        codPais: p.codPais,
      });
      this.valoresFormulario.set(this.form.getRawValue());
    }
    this.errorEdicion.set(null);
    this.modoEdicion.set(true);
  }

  cancelarEdicion(): void {
    const p = this.perfil();
    if (p) {
      this.form.setValue({
        nombre: p.nombre,
        apellidos: p.apellidos ?? '',
        codSexo: p.codSexo ?? null,
        codPais: p.codPais,
      });
      this.valoresFormulario.set(this.form.getRawValue());
    }
    this.errorEdicion.set(null);
    this.modoEdicion.set(false);
  }

  guardarEdicion(): void {
    if (!this.hayCambiosPendientes() || this.form.invalid || this.guardando()) {
      return;
    }
    this.guardando.set(true);
    this.errorEdicion.set(null);

    const raw = this.form.getRawValue();
    const peticion: PerfilActualizacion = {
      nombre: raw.nombre.trim(),
      apellidos: raw.apellidos?.trim() || null,
      codSexo:
        raw.codSexo === null || raw.codSexo === undefined || String(raw.codSexo) === ''
          ? null
          : Number(raw.codSexo),
      codPais: raw.codPais.trim().toUpperCase(),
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
        const mensaje =
          (err as { error?: { mensaje?: string } })?.error?.mensaje ??
          'No se han podido guardar los cambios';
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

  cerrarSesion(): void {
    this.authService.cerrarSesion().subscribe({
      next: () => {
        void this.router.navigate(['/']);
      },
      error: () => {
        void this.router.navigate(['/']);
      },
    });
  }
}
