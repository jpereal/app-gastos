import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Pantalla principal de «Mis categorías» (T166, T167, RF-035, RF-150..RF-152).
 */
@Component({
  selector: 'app-categorias',
  standalone: true,
  templateUrl: './categorias.component.html',
})
export class CategoriasComponent {
  private readonly router = inject(Router);

  volver(): void {
    void this.router.navigate(['/movimientos']);
  }
}
