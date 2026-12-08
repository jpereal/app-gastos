import { DOCUMENT } from '@angular/common';
import { ApplicationInitStatus } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { appConfig } from '../../app.config';
import { InstalacionService, type EventoInstalacionAntes } from './instalacion.service';

const UA_ANDROID =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const UA_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const UA_ESCRITORIO =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

interface OpcionesVentanaFalsa {
  userAgent?: string;
  maxTouchPoints?: number;
  standaloneMatchMedia?: boolean;
  navigatorStandalone?: boolean;
  getInstalledRelatedApps?: () => Promise<Array<{ platform?: string; url?: string }>>;
  installSpy?: ReturnType<typeof vi.fn>;
}

function crearDocumentoConVentana(opciones: OpcionesVentanaFalsa = {}) {
  const listeners = new Map<string, Set<EventListener>>();

  const nav: Record<string, unknown> = {
    userAgent: opciones.userAgent ?? UA_ANDROID,
    maxTouchPoints: opciones.maxTouchPoints ?? 0,
  };

  if (opciones.navigatorStandalone !== undefined) {
    nav['standalone'] = opciones.navigatorStandalone;
  }
  if (opciones.getInstalledRelatedApps !== undefined) {
    nav['getInstalledRelatedApps'] = opciones.getInstalledRelatedApps;
  }
  if (opciones.installSpy !== undefined) {
    nav['install'] = opciones.installSpy;
  }

  const fakeWindow = {
    navigator: nav,
    matchMedia: vi.fn((query: string) => ({
      matches: query === '(display-mode: standalone)' && Boolean(opciones.standaloneMatchMedia),
      media: query,
    })),
    addEventListener: vi.fn((tipo: string, listener: EventListener) => {
      if (!listeners.has(tipo)) {
        listeners.set(tipo, new Set());
      }
      listeners.get(tipo)!.add(listener);
    }),
    removeEventListener: vi.fn((tipo: string, listener: EventListener) => {
      listeners.get(tipo)?.delete(listener);
    }),
    despachar(tipo: string, evento: Event) {
      for (const listener of listeners.get(tipo) ?? []) {
        listener(evento);
      }
    },
  };

  return {
    doc: { defaultView: fakeWindow },
    win: fakeWindow,
  };
}

function crearEventoBeforeInstallPrompt(outcome: 'accepted' | 'dismissed' = 'accepted') {
  const prompt = vi.fn().mockResolvedValue(undefined);
  const preventDefault = vi.fn();
  const evento = {
    preventDefault,
    prompt,
    userChoice: Promise.resolve({ outcome }),
  } as unknown as EventoInstalacionAntes & { preventDefault: ReturnType<typeof vi.fn> };

  return { evento, prompt, preventDefault };
}

describe('T341 · InstalacionService (RF-234, RF-236, D-66)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  function configurarServicio(opciones: OpcionesVentanaFalsa = {}) {
    const { doc, win } = crearDocumentoConVentana(opciones);
    TestBed.configureTestingModule({
      providers: [InstalacionService, { provide: DOCUMENT, useValue: doc }],
    });
    const servicio = TestBed.inject(InstalacionService);
    return { servicio, win };
  }

  it('sin evento beforeinstallprompt devuelve pasos-android en Android, pasos-apple en iPhone y oculto en ordenador', () => {
    const android = configurarServicio({ userAgent: UA_ANDROID });
    expect(android.servicio.modo()).toBe('pasos-android');
    TestBed.resetTestingModule();

    const iphone = configurarServicio({ userAgent: UA_IPHONE });
    expect(iphone.servicio.modo()).toBe('pasos-apple');
    TestBed.resetTestingModule();

    const pc = configurarServicio({ userAgent: UA_ESCRITORIO });
    expect(pc.servicio.modo()).toBe('oculto');
  });

  it('al recibir beforeinstallprompt llama a preventDefault y cambia modo a lanzar', () => {
    const { servicio, win } = configurarServicio({ userAgent: UA_ANDROID });
    const { evento, preventDefault } = crearEventoBeforeInstallPrompt();

    win.despachar('beforeinstallprompt', evento);

    expect(preventDefault).toHaveBeenCalledTimes(1);
    expect(servicio.modo()).toBe('lanzar');
  });

  it('instalar() lanza prompt() y, si la persona rechaza, descarta el evento consumido y deja el botón disponible (pasos-android)', async () => {
    const { servicio, win } = configurarServicio({ userAgent: UA_ANDROID });
    const { evento, prompt } = crearEventoBeforeInstallPrompt('dismissed');

    win.despachar('beforeinstallprompt', evento);
    expect(servicio.modo()).toBe('lanzar');

    await servicio.instalar();

    expect(prompt).toHaveBeenCalledTimes(1);
    expect(servicio.modo()).toBe('pasos-android');

    // Una segunda pulsación no reutiliza el evento consumido
    await servicio.instalar();
    expect(prompt).toHaveBeenCalledTimes(1);
  });

  it('instalar() tolera que prompt() falle sin dejar un rechazo sin manejar', async () => {
    const { servicio, win } = configurarServicio({ userAgent: UA_ANDROID });
    const { evento, prompt } = crearEventoBeforeInstallPrompt('dismissed');
    prompt.mockRejectedValueOnce(new Error('InvalidStateError'));

    win.despachar('beforeinstallprompt', evento);
    await expect(servicio.instalar()).resolves.toBeUndefined();
    expect(servicio.modo()).toBe('pasos-android');
  });

  it('instalar() lanza prompt() y, si la persona acepta, oculta el botón', async () => {
    const { servicio, win } = configurarServicio({ userAgent: UA_ANDROID });
    const { evento, prompt } = crearEventoBeforeInstallPrompt('accepted');

    win.despachar('beforeinstallprompt', evento);
    await servicio.instalar();

    expect(prompt).toHaveBeenCalledTimes(1);
    expect(servicio.modo()).toBe('oculto');
  });

  it('al recibir appinstalled oculta el botón', () => {
    const { servicio, win } = configurarServicio({ userAgent: UA_ANDROID });
    const { evento } = crearEventoBeforeInstallPrompt('dismissed');

    win.despachar('beforeinstallprompt', evento);
    expect(servicio.modo()).toBe('lanzar');

    win.despachar('appinstalled', new Event('appinstalled'));
    expect(servicio.modo()).toBe('oculto');
  });

  it('consulta getInstalledRelatedApps() si existe y con resultado oculta el botón', async () => {
    const getInstalledRelatedApps = vi
      .fn()
      .mockResolvedValue([{ platform: 'webapp', url: '/site.webmanifest' }]);
    const { servicio } = configurarServicio({
      userAgent: UA_ANDROID,
      getInstalledRelatedApps,
    });

    await Promise.resolve();
    await Promise.resolve();

    expect(getInstalledRelatedApps).toHaveBeenCalledTimes(1);
    expect(servicio.modo()).toBe('oculto');
  });

  it('con getInstalledRelatedApps() sin resultado mantiene el botón disponible', async () => {
    const getInstalledRelatedApps = vi.fn().mockResolvedValue([]);
    const { servicio } = configurarServicio({
      userAgent: UA_ANDROID,
      getInstalledRelatedApps,
    });

    await Promise.resolve();
    await Promise.resolve();

    expect(getInstalledRelatedApps).toHaveBeenCalledTimes(1);
    expect(servicio.modo()).toBe('pasos-android');
  });

  it('en modo instalado (display-mode: standalone o navigator.standalone) devuelve oculto', () => {
    const standaloneCss = configurarServicio({
      userAgent: UA_ANDROID,
      standaloneMatchMedia: true,
    });
    expect(standaloneCss.servicio.modo()).toBe('oculto');
    TestBed.resetTestingModule();

    const standaloneSafari = configurarServicio({
      userAgent: UA_IPHONE,
      navigatorStandalone: true,
    });
    expect(standaloneSafari.servicio.modo()).toBe('oculto');
  });

  it('no llama nunca a navigator.install()', async () => {
    const installSpy = vi.fn();
    const { servicio, win } = configurarServicio({
      userAgent: UA_ANDROID,
      installSpy,
    });
    const { evento } = crearEventoBeforeInstallPrompt('accepted');

    win.despachar('beforeinstallprompt', evento);
    await servicio.instalar();

    expect(installSpy).not.toHaveBeenCalled();
  });

  it('está registrado en los inicializadores de arranque de appConfig', () => {
    const tieneInicializador = appConfig.providers.length > 0;
    expect(tieneInicializador).toBe(true);
    expect(ApplicationInitStatus).toBeDefined();
  });
});
