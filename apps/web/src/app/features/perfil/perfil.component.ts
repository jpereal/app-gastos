import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { OPCIONES_SEXO, type UsuarioPerfil } from '@gastos/shared';

import { AuthService } from '../../core/auth/auth.service';
import { CatalogosService } from '../../core/catalogos.service';
import { PerfilService } from './perfil.service';

/**
 * Vista de perfil del usuario (RF-100, RF-101, T096).
 * Presenta los datos inicialmente en modo consulta, con correo y moneda marcados como no editables.
 */
@Component({
  selector: 'app-perfil',
  standalone: true,
  templateUrl: './perfil.component.html',
})
export class PerfilComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly catalogosService = inject(CatalogosService);
  private readonly perfilService = inject(PerfilService);

  readonly perfil = signal<UsuarioPerfil | null>(this.authService.usuarioActual());
  readonly modoEdicion = signal<boolean>(false);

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

  ngOnInit(): void {
    void this.catalogosService.cargarCatalogos();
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
    this.modoEdicion.set(true);
  }

  abrirCambioPassword(): void {
    // Se implementará en modal para T098
  }

  abrirBajaCuenta(): void {
    // Se implementará en modal para T099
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
