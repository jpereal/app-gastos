import {
  Directive,
  inject,
  OnDestroy,
  TemplateRef,
} from '@angular/core';
import { VentanaPieService } from './ventana-pie.service';

/**
 * Directiva para registrar acciones en el pie fijo de VentanaComponent (DESIGN.md §8.9, H-03).
 * Registra la plantilla en VentanaPieService para que sea proyectada en el pie fijo de la ventana.
 */
@Directive({
  selector: '[appVentanaPie], [ventanaPie]',
  standalone: true,
})
export class VentanaPieDirective implements OnDestroy {
  private readonly templateRef = inject(TemplateRef);
  private readonly pieService = inject(VentanaPieService);

  constructor() {
    this.pieService.registrarPlantilla(this.templateRef);
  }

  ngOnDestroy(): void {
    this.pieService.limpiarPlantilla();
  }
}
