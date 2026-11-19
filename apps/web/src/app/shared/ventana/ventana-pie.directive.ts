import {
  Directive,
  effect,
  EmbeddedViewRef,
  inject,
  OnDestroy,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { VentanaPieService } from './ventana-pie.service';

/**
 * Directiva para registrar acciones en el pie fijo de VentanaComponent (DESIGN.md §8.9, H-03).
 * Si la pantalla está dentro de una ventana activa, teletransporta la plantilla al pie fijo de Ventana.
 * Si se ejecuta en aislamiento (pruebas unitarias sin app-ventana), renderiza la plantilla en línea
 * para que las pruebas existentes sigan encontrando los botones de acción sin cambios.
 */
@Directive({
  selector: '[appVentanaPie], [ventanaPie]',
  standalone: true,
})
export class VentanaPieDirective implements OnDestroy {
  private readonly templateRef = inject(TemplateRef);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly pieService = inject(VentanaPieService);

  private vistaIncrustada: EmbeddedViewRef<unknown> | null = null;

  constructor() {
    effect(() => {
      const enVentana = this.pieService.hayVentanaHost();
      if (enVentana) {
        if (this.vistaIncrustada) {
          this.vistaIncrustada.destroy();
          this.vistaIncrustada = null;
        }
        this.pieService.registrarPlantilla(this.templateRef);
      } else {
        this.pieService.limpiarPlantilla();
        if (!this.vistaIncrustada) {
          this.vistaIncrustada = this.viewContainer.createEmbeddedView(this.templateRef);
        }
      }
    });
  }

  ngOnDestroy(): void {
    if (this.vistaIncrustada) {
      this.vistaIncrustada.destroy();
      this.vistaIncrustada = null;
    }
    this.pieService.limpiarPlantilla();
  }
}
