import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { IconoComponent } from '../../shared/iconos';
import { LogoComponent } from '../../shared/logo/logo.component';

/**
 * Cabecera del inicio de sesión y del alta de cuenta según DESIGN.md §9.6 (AJ-05, AJ-06, AJ-07).
 * - Franja lienzo de 64 px a todo el ancho, sin borde.
 * - Logotipo y «Punto Claro» a la izquierda, como enlace a la portada (solo en estas dos pantallas).
 * - En móvil, antes del logotipo, el botón Volver de 44 × 44 px (RF-135); en escritorio no aparece.
 * - No repite el nombre de la pantalla: lo dice el título del formulario.
 */
@Component({
  selector: 'app-cabecera-acceso',
  standalone: true,
  imports: [RouterLink, IconoComponent, LogoComponent],
  template: `
    <!-- Móvil: franja lienzo de 64 px (AJ-05). Escritorio: sin franja, sobre el fondo de la página,
         con el logotipo en el mismo sitio que en la portada (DESIGN.md §9.6, AJ-16) -->
    <header class="w-full bg-lienzo lg:bg-transparent pt-safe lg:px-margen-escritorio">
      <div class="h-16 lg:h-21.5 px-margen-movil lg:px-0 max-w-md lg:max-w-360 mx-auto flex items-center gap-1">
        <button
          type="button"
          aria-label="Volver"
          class="lg:hidden min-w-11 min-h-11 -ml-2.5 flex items-center justify-center rounded-full text-tinta hover:bg-melocoton cursor-pointer transition-colors"
          (click)="volver()"
        >
          <app-icono nombre="volver" clase="w-5 h-5" />
        </button>
        <a
          routerLink="/"
          aria-label="Punto Claro, ir a la portada"
          class="min-h-11 flex items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
        >
          <app-logo />
        </a>
      </div>
    </header>
  `,
})
export class CabeceraAccesoComponent {
  private readonly router = inject(Router);

  volver(): void {
    void this.router.navigateByUrl('/');
  }
}
