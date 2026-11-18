import { describe, expect, it, vi, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { MEDIA_QUERY_ESCRITORIO, VistaService } from './vista.service';

type Listener = (e: MediaQueryListEvent) => void;

function configurarMatchMedia(matchesInicial: boolean) {
  let matchesActual = matchesInicial;
  const listeners: Listener[] = [];

  const mql: MediaQueryList = {
    get matches() {
      return matchesActual;
    },
    media: MEDIA_QUERY_ESCRITORIO,
    onchange: null,
    addListener: (fn: Listener) => listeners.push(fn),
    removeListener: (fn: Listener) => {
      const idx = listeners.indexOf(fn);
      if (idx >= 0) listeners.splice(idx, 1);
    },
    addEventListener: (_type: string, fn: EventListenerOrEventListenerObject) => {
      listeners.push(fn as Listener);
    },
    removeEventListener: (_type: string, fn: EventListenerOrEventListenerObject) => {
      const idx = listeners.indexOf(fn as Listener);
      if (idx >= 0) listeners.splice(idx, 1);
    },
    dispatchEvent: () => false,
  };

  const cambiarMatches = (siguienteMatches: boolean) => {
    matchesActual = siguienteMatches;
    const evento = {
      matches: siguienteMatches,
      media: MEDIA_QUERY_ESCRITORIO,
    } as MediaQueryListEvent;
    for (const fn of [...listeners]) {
      fn(evento);
    }
  };

  window.matchMedia = vi.fn().mockImplementation((query: string) => {
    if (query === MEDIA_QUERY_ESCRITORIO) {
      return mql;
    }
    return {
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    };
  });

  return { cambiarMatches };
}

describe('VistaService (T232, RF-134, D-43)', () => {
  const matchMediaOriginal = window.matchMedia;

  afterEach(() => {
    window.matchMedia = matchMediaOriginal;
  });

  it('vale false por debajo de 1024 px y cambia a true al cruzar a escritorio (móvil -> escritorio)', async () => {
    const { cambiarMatches } = configurarMatchMedia(false);

    TestBed.configureTestingModule({
      providers: [VistaService],
    });

    const servicio = TestBed.inject(VistaService);

    // Estado inicial en móvil
    expect(servicio.esEscritorio()).toBe(false);

    // Cruza el límite a escritorio (>= 1024px)
    cambiarMatches(true);
    await new Promise((r) => setTimeout(r, 20));
    expect(servicio.esEscritorio()).toBe(true);
  });

  it('vale true desde 1024 px y cambia a false al cruzar a móvil (escritorio -> móvil)', async () => {
    const { cambiarMatches } = configurarMatchMedia(true);

    TestBed.configureTestingModule({
      providers: [VistaService],
    });

    const servicio = TestBed.inject(VistaService);

    // Estado inicial en escritorio
    expect(servicio.esEscritorio()).toBe(true);

    // Cruza el límite a móvil (< 1024px)
    cambiarMatches(false);
    await new Promise((r) => setTimeout(r, 20));
    expect(servicio.esEscritorio()).toBe(false);
  });
});
