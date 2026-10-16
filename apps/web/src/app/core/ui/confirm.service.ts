import { Injectable, signal } from '@angular/core';

export interface ConfirmacionOpciones {
  titulo: string;
  mensaje: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  tipo?: 'destructivo' | 'normal';
}

export interface ConfirmacionEstado {
  titulo: string;
  mensaje: string;
  textoConfirmar: string;
  textoCancelar: string;
  tipo: 'destructivo' | 'normal';
  resolver: (confirmado: boolean) => void;
}

/**
 * Servicio centralizado para solicitar confirmaciones explícitas de usuario (T079, RF-095, CONVENTIONS.md §3).
 * Mantiene el estado reactivo del diálogo y devuelve una promesa con la decisión del usuario.
 */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private readonly estadoInterno = signal<ConfirmacionEstado | null>(null);

  readonly estadoActual = this.estadoInterno.asReadonly();

  /**
   * Abre el diálogo modal de confirmación y devuelve una promesa que se resuelve con la respuesta del usuario.
   */
  confirmar(opciones: ConfirmacionOpciones): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      this.estadoInterno.set({
        ...opciones,
        textoConfirmar: opciones.textoConfirmar ?? 'Eliminar',
        textoCancelar: opciones.textoCancelar ?? 'Cancelar',
        tipo: opciones.tipo ?? 'destructivo',
        resolver: (confirmado: boolean) => {
          this.estadoInterno.set(null);
          resolve(confirmado);
        },
      });
    });
  }

  /**
   * Cierra el diálogo activo enviando la respuesta seleccionada por el usuario.
   */
  cerrar(confirmado: boolean): void {
    const estado = this.estadoInterno();
    if (estado) {
      estado.resolver(confirmado);
    }
  }
}
