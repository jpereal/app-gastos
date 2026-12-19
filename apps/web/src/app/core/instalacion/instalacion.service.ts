import { DOCUMENT } from '@angular/common';
import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { detectarInstalacion, type ModoInstalacion } from './detectar-instalacion';

export interface EventoInstalacionAntes extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface NavigatorConInstalacion extends Navigator {
  standalone?: boolean;
  getInstalledRelatedApps?: () => Promise<Array<{ platform?: string; url?: string }>>;
}

/**
 * Servicio raíz que escucha los eventos de instalación del navegador desde el arranque
 * de la aplicación y expone el modo del botón de instalación.
 */
@Injectable({ providedIn: 'root' })
export class InstalacionService {
  private readonly doc = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly win = this.doc.defaultView;

  private readonly eventoDiferido = signal<EventoInstalacionAntes | null>(null);
  private readonly constaInstalada = signal(false);
  private readonly usandoInstalada = signal(false);

  readonly modo = computed<ModoInstalacion>(() => {
    const nav = this.win?.navigator;
    return detectarInstalacion({
      agenteUsuario: nav?.userAgent ?? '',
      maxTouchPoints: nav?.maxTouchPoints ?? 0,
      usandoInstalada: this.usandoInstalada(),
      instalacionDisponible: this.eventoDiferido() !== null,
      constaInstalada: this.constaInstalada(),
    });
  });

  constructor() {
    const win = this.win;
    if (!win) {
      return;
    }

    const nav = win.navigator as NavigatorConInstalacion;
    const matchMediaStandalone = win.matchMedia?.('(display-mode: standalone)')?.matches ?? false;
    const safariStandalone = nav.standalone === true;
    this.usandoInstalada.set(matchMediaStandalone || safariStandalone);

    const alRecibirPrompt = (evento: Event) => {
      evento.preventDefault();
      this.eventoDiferido.set(evento as EventoInstalacionAntes);
    };

    const alInstalar = () => {
      this.eventoDiferido.set(null);
      this.constaInstalada.set(true);
    };

    win.addEventListener('beforeinstallprompt', alRecibirPrompt);
    win.addEventListener('appinstalled', alInstalar);

    this.destroyRef.onDestroy(() => {
      win.removeEventListener('beforeinstallprompt', alRecibirPrompt);
      win.removeEventListener('appinstalled', alInstalar);
    });

    if (typeof nav.getInstalledRelatedApps === 'function') {
      void this.consultarAplicacionesRelacionadas(nav.getInstalledRelatedApps.bind(nav));
    }
  }

  async instalar(): Promise<void> {
    const evento = this.eventoDiferido();
    if (!evento) {
      return;
    }

    this.eventoDiferido.set(null);

    try {
      await evento.prompt();
      const eleccion = await evento.userChoice;
      if (eleccion.outcome === 'accepted') {
        this.constaInstalada.set(true);
      }
    } catch {
      // Si prompt() falla, el evento queda descartado y el botón vuelve a los pasos que correspondan al navegador
    }
  }

  private async consultarAplicacionesRelacionadas(
    obtenerRelacionadas: () => Promise<Array<{ platform?: string; url?: string }>>,
  ): Promise<void> {
    try {
      const apps = await obtenerRelacionadas();
      if (Array.isArray(apps) && apps.length > 0) {
        this.constaInstalada.set(true);
      }
    } catch {
      // Si el navegador rechaza la consulta, se mantiene el estado por defecto
    }
  }
}
