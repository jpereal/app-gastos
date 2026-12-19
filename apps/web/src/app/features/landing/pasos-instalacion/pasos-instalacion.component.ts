import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { BotonComponent } from '../../../shared/boton/boton.component';
import { PasosInstalacionContenidoComponent } from '../../../shared/pasos-instalacion/pasos-instalacion-contenido.component';
import { VentanaComponent } from '../../../shared/ventana/ventana.component';

/**
 * Ventana modal con los pasos de instalación manual por navegador
 * (RF-234, RF-235, D-66, D-72, DESIGN.md §8.29, §11.5, T345, T373).
 *
 * - Usa `VentanaComponent` con alto natural en móvil y ancho estrecho (480 px) en escritorio.
 * - El contenido con las cinco variantes vive en `PasosInstalacionContenidoComponent`.
 * - Se cierra con cerrar, «Entendido», Escape y Atrás, nunca con el velo.
 */
@Component({
  selector: 'app-pasos-instalacion',
  standalone: true,
  imports: [VentanaComponent, BotonComponent, PasosInstalacionContenidoComponent],
  template: `
    <app-ventana
      titulo="Instalar Punto Claro"
      [altoNatural]="true"
      ancho="estrecho"
      (cerrar)="cerrar()"
    >
      <app-pasos-instalacion-contenido />

      <app-boton
        pie
        class="w-full lg:w-auto"
        variante="primario"
        [anchoCompleto]="false"
        clase="w-full lg:w-auto"
        data-testid="boton-entendido"
        (pulsado)="cerrar()"
      >
        Entendido
      </app-boton>
    </app-ventana>
  `,
})
export class PasosInstalacionComponent {
  private readonly router = inject(Router);

  cerrar(): void {
    void this.router.navigateByUrl('/');
  }
}
