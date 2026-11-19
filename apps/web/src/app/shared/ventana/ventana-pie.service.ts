import { Injectable, signal, TemplateRef } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class VentanaPieService {
  private readonly ventanaHostActiva = signal<boolean>(false);
  readonly plantillaPie = signal<TemplateRef<unknown> | null>(null);

  hayVentanaHost(): boolean {
    return this.ventanaHostActiva();
  }

  registrarVentanaHost(): void {
    this.ventanaHostActiva.set(true);
  }

  desregistrarVentanaHost(): void {
    this.ventanaHostActiva.set(false);
    this.plantillaPie.set(null);
  }

  registrarPlantilla(tpl: TemplateRef<unknown> | null): void {
    this.plantillaPie.set(tpl);
  }

  limpiarPlantilla(): void {
    this.plantillaPie.set(null);
  }
}
