import { Injectable, signal } from '@angular/core';

import type { TipoMensaje } from '../../shared/mensaje/mensaje.component';

export interface NotificacionActiva {
  tipo: TipoMensaje;
  texto: string;
}

/**
 * Servicio único y consistente para mostrar mensajes de confirmación y de error
 * en toda la aplicación (T053, RF-130, RF-132).
 */
@Injectable({ providedIn: 'root' })
export class NotificacionService {
  private readonly notificacionInterna = signal<NotificacionActiva | null>(null);
  private temporizador: ReturnType<typeof setTimeout> | null = null;

  readonly notificacionActual = this.notificacionInterna.asReadonly();

  mostrarExito(texto: string, duracionMs = 4000): void {
    this.mostrar({ tipo: 'exito', texto }, duracionMs);
  }

  mostrarError(texto: string, duracionMs = 5000): void {
    this.mostrar({ tipo: 'error', texto }, duracionMs);
  }

  limpiar(): void {
    this.cancelarTemporizador();
    this.notificacionInterna.set(null);
  }

  private mostrar(notificacion: NotificacionActiva, duracionMs: number): void {
    this.cancelarTemporizador();
    this.notificacionInterna.set(notificacion);

    if (duracionMs > 0) {
      this.temporizador = setTimeout(() => {
        this.notificacionInterna.set(null);
        this.temporizador = null;
      }, duracionMs);
    }
  }

  private cancelarTemporizador(): void {
    if (this.temporizador !== null) {
      clearTimeout(this.temporizador);
      this.temporizador = null;
    }
  }
}
