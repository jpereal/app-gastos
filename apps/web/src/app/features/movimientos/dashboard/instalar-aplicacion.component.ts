import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { BotonComponent } from '../../../shared/boton/boton.component';
import { PasosInstalacionContenidoComponent } from '../../../shared/pasos-instalacion/pasos-instalacion-contenido.component';
import { VentanaPieDirective } from '../../../shared/ventana';

/**
 * Contenido de la ruta hija `/instalar-aplicacion` sobre la pantalla principal
 * (RF-246, RF-235, D-72, DESIGN.md §8.1, §8.29, T374).
 *
 * No envuelve en otro `VentanaComponent`: la pantalla principal ya aporta la suya.
 */
@Component({
  selector: 'app-instalar-aplicacion',
  standalone: true,
  imports: [BotonComponent, PasosInstalacionContenidoComponent, VentanaPieDirective],
  template: `
    <app-pasos-instalacion-contenido />

    <ng-template appVentanaPie>
      <app-boton
        class="w-full lg:w-auto"
        variante="primario"
        [anchoCompleto]="false"
        clase="w-full lg:w-auto"
        data-testid="boton-entendido"
        (pulsado)="cerrar()"
      >
        Entendido
      </app-boton>
    </ng-template>
  `,
})
export class InstalarAplicacionComponent {
  private readonly router = inject(Router);

  cerrar(): void {
    void this.router.navigateByUrl('/movimientos');
  }
}
