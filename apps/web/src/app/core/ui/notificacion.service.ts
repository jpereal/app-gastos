import { Injectable, signal } from '@angular/core';

import type { TipoMensaje } from '../../shared/mensaje/mensaje.component';

export interface NotificacionActiva {
  tipo: TipoMensaje;
  texto: string;
}

/**
 * Servicio único y consistente para mostrar notificaciones de confirmación y de error
 * en toda la aplicación (T053, RF-130, RF-132).
 *
 * Frontera arquitectónica de mensajes (Hallazgo 1 de revisión F2):
 * 1. Notificaciones transversales (operaciones asíncronas, éxitos globales, incidencias de sistema o conexión):
 *    Se gestionan a través de este NotificacionService y se proyectan en el banner flotante superior de app.component.html.
 * 2. Mensajes contextuales o de validación de formulario (errores de campo, credenciales inválidas en login,
 *    email duplicado en registro): se gestionan de forma anclada al formulario mediante FormFieldComponent o
 *    MensajeComponent en la propia vista para preservar la proximidad visual con los controles afectados.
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
