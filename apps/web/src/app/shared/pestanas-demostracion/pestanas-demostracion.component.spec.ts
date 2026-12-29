import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  PestanaDemostracion,
  PestanasDemostracionComponent,
} from './pestanas-demostracion.component';

const PESTANAS_PRUEBA: readonly PestanaDemostracion[] = [
  {
    id: 'apunta',
    titulo: 'Registra',
    texto: 'Registra un movimiento en segundos: importe, descripción y categoría, y ya está en tu lista.',
    icono: 'anadir',
    clip: '/videos/descubre-apunta-1.mp4',
    imagen: '/videos/descubre-apunta-1.jpg',
  },
  {
    id: 'encuentra',
    titulo: 'Encuentra',
    texto: 'Busca por palabra o filtra por tipo para dar con cualquier movimiento.',
    icono: 'buscar',
    clip: '/videos/descubre-encuentra-1.mp4',
    imagen: '/videos/descubre-encuentra-1.jpg',
  },
  {
    id: 'analiza',
    titulo: 'Analiza',
    texto: 'Mira en qué grupos se va tu dinero y entra al detalle de cada uno.',
    icono: 'reparto-sin-datos',
    clip: '/videos/descubre-analiza-1.mp4',
    imagen: '/videos/descubre-analiza-1.jpg',
  },
  {
    id: 'automatiza',
    titulo: 'Automatiza',
    texto: 'El alquiler, la nómina o las suscripciones se apuntan solos cada mes o cada semana.',
    icono: 'recurrente',
    clip: '/videos/descubre-automatiza-1.mp4',
    imagen: '/videos/descubre-automatiza-1.jpg',
  },
];

describe('PestanasDemostracionComponent (T433, RF-264, RF-265, D-84, DESIGN.md §8.32, §11.7)', () => {
  let fixture: ComponentFixture<PestanasDemostracionComponent>;
  let element: HTMLElement;
  let playSpy: ReturnType<typeof vi.spyOn>;
  let pauseSpy: ReturnType<typeof vi.spyOn>;
  let movimientoReducido = false;
  let matchMediaOriginal: typeof window.matchMedia;

  function crearComponente(): void {
    fixture = TestBed.createComponent(PestanasDemostracionComponent);
    fixture.componentRef.setInput('pestanas', PESTANAS_PRUEBA);
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
  }

  beforeEach(async () => {
    movimientoReducido = false;
    matchMediaOriginal = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)' ? movimientoReducido : false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    pauseSpy = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);

    await TestBed.configureTestingModule({
      imports: [PestanasDemostracionComponent],
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: matchMediaOriginal,
    });
  });

  it('muestra tablist con los cuatro tab en orden, tabpanel enlazado y estructura de móvil y escritorio (§8.32, §11.7)', () => {
    crearComponente();

    const tablist = element.querySelector('[role="tablist"]') as HTMLElement;
    expect(tablist).not.toBeNull();
    expect(tablist.getAttribute('aria-label')).toBe('Funciones de Punto Claro');
    expect(tablist.className).toContain('grid-cols-4');
    expect(tablist.className).toContain('border-b');
    expect(tablist.className).toContain('border-divisor');
    expect(tablist.className).not.toContain('overflow-x-auto');

    const tabs = Array.from(element.querySelectorAll('[role="tab"]')) as HTMLButtonElement[];
    expect(tabs.length).toBe(4);
    expect(
      tabs.map((t) => t.querySelector('[data-testid="titulo-pestana"]')?.textContent?.trim()),
    ).toEqual(['Registra', 'Encuentra', 'Analiza', 'Automatiza']);
    for (const tab of tabs) {
      expect(tab.className).toContain('min-h-14');
      expect(tab.querySelector('[data-testid="icono-pestana-movil"] svg')).not.toBeNull();
    }
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[0].getAttribute('tabindex')).toBe('0');
    expect(tabs[0].className).toContain('lg:bg-tarjeta');
    expect(tabs[0].className).toContain('lg:border-tinta');
    expect(tabs[0].className).toContain('lg:ring-1');
    expect(tabs[0].className).not.toContain('lg:bg-melocoton-suave');
    const tituloActivo = tabs[0].querySelector('[data-testid="titulo-pestana"]') as HTMLElement;
    expect(tituloActivo.className).toContain('font-extrabold');
    expect(tituloActivo.className).toContain('lg:font-bold');

    expect(tabs[1].getAttribute('aria-selected')).toBe('false');
    expect(tabs[1].getAttribute('tabindex')).toBe('-1');
    expect(tabs[1].className).toContain('lg:bg-tarjeta');
    expect(tabs[1].className).toContain('lg:border-divisor');
    const tituloInactivo = tabs[1].querySelector('[data-testid="titulo-pestana"]') as HTMLElement;
    expect(tituloInactivo.className).toContain('font-normal');
    expect(tituloInactivo.className).toContain('text-texto-2');
    expect(tituloInactivo.className).toContain('lg:font-semibold');

    const contenedor = element.querySelector('[data-testid="pestanas-demostracion"]') as HTMLElement;
    expect(contenedor.className).toContain('lg:max-w-300');
    expect(contenedor.className).toContain('lg:gap-28');

    const panel = element.querySelector('[role="tabpanel"]') as HTMLElement;
    expect(panel).not.toBeNull();
    expect(panel.getAttribute('aria-labelledby')).toBe(tabs[0].id);
    expect(tabs[0].getAttribute('aria-controls')).toBe(panel.id);

    // En escritorio las cuatro tarjetas muestran siempre su texto; en móvil va centrado entre fila y teléfono (30 px arriba y abajo)
    expect(element.querySelectorAll('[data-testid="texto-pestana-escritorio"]').length).toBe(4);
    const textoMovil = element.querySelector('[data-testid="texto-pestana-movil"]') as HTMLElement;
    expect(textoMovil.textContent?.trim()).toBe(PESTANAS_PRUEBA[0].texto);
    expect(textoMovil.className).toContain('mt-7.5');
    expect(panel.className).toContain('mt-7.5');
    expect(panel.className).toContain('lg:mt-0');
    expect(panel.className).not.toContain('py-6');
    expect(panel.className).not.toContain('pb-6');
    expect(panel.className).toContain('lg:pb-3');
    const acciones = element.querySelector('.order-4') as HTMLElement;
    expect(acciones.className).toContain('mt-10');

    // Sin barra de progreso en ninguna vista ni píldora superior sobre la pantalla del teléfono
    expect(element.querySelector('[data-testid="barra-progreso"]')).toBeNull();

    // Teléfono de 260 y 290 px con círculo detrás de 360 y 440 px en melocoton-suave
    const marco = element.querySelector('[data-testid="telefono-marco"]') as HTMLElement;
    expect(marco.className).toContain('w-65');
    expect(marco.className).toContain('lg:w-72.5');
    expect(marco.querySelector('.w-19.h-5')).toBeNull();

    const circulo = element.querySelector('[data-testid="circulo-telefono"]') as HTMLElement;
    expect(circulo.className).toContain('size-90');
    expect(circulo.className).toContain('lg:size-110');
    expect(circulo.className).toContain('bg-melocoton-suave');
    expect(circulo.getAttribute('aria-hidden')).toBe('true');
  });

  it('solo el clip elegido tiene fuente, con muted, playsinline, poster, aria-label y sin controls (RF-264, RF-265, D-84)', () => {
    crearComponente();

    const videos = element.querySelectorAll('video');
    expect(videos.length).toBe(1);

    const video = videos[0] as HTMLVideoElement;
    expect(video.getAttribute('src')).toBe('/videos/descubre-apunta-1.mp4');
    expect(video.getAttribute('poster')).toBe('/videos/descubre-apunta-1.jpg');
    expect(video.muted).toBe(true);
    expect(video.hasAttribute('playsinline')).toBe(true);
    expect(video.hasAttribute('controls')).toBe(false);
    expect(video.loop).toBe(false);
    expect(video.getAttribute('aria-label')).toBe('Demostración: Registra');

    // Al abrirse llama a play() y no muestra barra de progreso (§8.32)
    expect(playSpy).toHaveBeenCalledTimes(1);
    expect(element.querySelector('[data-testid="barra-progreso"]')).toBeNull();
  });

  it('navega con flechas, Inicio y Fin entre las pestañas y detiene el avance automático (§8.32)', () => {
    crearComponente();

    const tabs = Array.from(element.querySelectorAll('[role="tab"]')) as HTMLButtonElement[];
    const focusSpies = tabs.map((t) => vi.spyOn(t, 'focus'));

    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(focusSpies[1]).toHaveBeenCalledTimes(1);

    tabs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    fixture.detectChanges();
    expect(tabs[3].getAttribute('aria-selected')).toBe('true');
    expect(focusSpies[3]).toHaveBeenCalledTimes(1);

    tabs[3].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(focusSpies[0]).toHaveBeenCalledTimes(1);

    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    fixture.detectChanges();
    expect(tabs[3].getAttribute('aria-selected')).toBe('true');

    tabs[3].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(focusSpies[0]).toHaveBeenCalledTimes(2);
  });

  it('avanza a la siguiente pestaña con ended y de la última vuelve a la primera (RF-264)', async () => {
    crearComponente();

    const video = element.querySelector('video') as HTMLVideoElement;

    // Termina pestaña 0 -> pasa a 1
    video.dispatchEvent(new Event('ended'));
    fixture.detectChanges();
    await Promise.resolve();
    expect(video.getAttribute('src')).toBe('/videos/descubre-encuentra-1.mp4');

    // Termina 1 -> 2 -> 3 -> vuelve a 0
    video.dispatchEvent(new Event('ended'));
    fixture.detectChanges();
    video.dispatchEvent(new Event('ended'));
    fixture.detectChanges();
    expect(video.getAttribute('src')).toBe('/videos/descubre-automatiza-1.mp4');

    video.dispatchEvent(new Event('ended'));
    fixture.detectChanges();
    expect(video.getAttribute('src')).toBe('/videos/descubre-apunta-1.mp4');
  });

  it('elegir una pestaña o enfocar con teclado detiene el avance y pone loop (RF-264)', async () => {
    crearComponente();

    const tabs = Array.from(element.querySelectorAll('[role="tab"]')) as HTMLButtonElement[];
    tabs[2].click();
    fixture.detectChanges();
    await Promise.resolve();

    const video = element.querySelector('video') as HTMLVideoElement;
    expect(video.getAttribute('src')).toBe('/videos/descubre-analiza-1.mp4');
    expect(video.loop).toBe(true);

    // Un ended posterior no cambia de pestaña
    video.dispatchEvent(new Event('ended'));
    fixture.detectChanges();
    expect(tabs[2].getAttribute('aria-selected')).toBe('true');

    // También detener el avance al enfocar cualquier pestaña con teclado
    crearComponente();
    expect((element.querySelector('video') as HTMLVideoElement).loop).toBe(false);
    const primeraPestana = element.querySelector('[role="tab"]') as HTMLButtonElement;
    primeraPestana.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect((element.querySelector('video') as HTMLVideoElement).loop).toBe(true);
  });

  it('control de pausa de 44 px pausa y reanuda el clip y el avance; cambiar de pestaña en pausa mantiene el clip parado (RF-264)', async () => {
    crearComponente();

    const btnPausa = element.querySelector(
      '[data-testid="boton-pausa-demostracion"]',
    ) as HTMLButtonElement;
    expect(btnPausa.className).toContain('size-11');
    expect(btnPausa.getAttribute('aria-label')).toBe('Pausar la demostración');

    // Pausar
    btnPausa.click();
    fixture.detectChanges();
    expect(pauseSpy).toHaveBeenCalledTimes(1);
    expect(btnPausa.getAttribute('aria-label')).toBe('Reanudar la demostración');

    // Con pausa, ended no avanza
    const video = element.querySelector('video') as HTMLVideoElement;
    video.dispatchEvent(new Event('ended'));
    fixture.detectChanges();
    expect(video.getAttribute('src')).toBe('/videos/descubre-apunta-1.mp4');

    // Cambiar de pestaña mientras está en pausa no reproduce hasta reanudar (spec §5)
    playSpy.mockClear();
    const tabs = Array.from(element.querySelectorAll('[role="tab"]')) as HTMLButtonElement[];
    tabs[1].click();
    fixture.detectChanges();
    await Promise.resolve();
    expect(video.getAttribute('src')).toBe('/videos/descubre-encuentra-1.mp4');
    expect(playSpy).not.toHaveBeenCalled();

    // Reanudar
    btnPausa.click();
    fixture.detectChanges();
    expect(playSpy).toHaveBeenCalledTimes(1);
    expect(btnPausa.getAttribute('aria-label')).toBe('Pausar la demostración');
  });

  it('con movimiento reducido no empieza ni avanza solo y el control empieza en «Reanudar la demostración» (RF-264)', () => {
    movimientoReducido = true;
    crearComponente();

    expect(playSpy).not.toHaveBeenCalled();
    expect(element.querySelector('[data-testid="barra-progreso"]')).toBeNull();

    const video = element.querySelector('video') as HTMLVideoElement;
    expect(video.loop).toBe(true);

    const btnPausa = element.querySelector(
      '[data-testid="boton-pausa-demostracion"]',
    ) as HTMLButtonElement;
    expect(btnPausa.getAttribute('aria-label')).toBe('Reanudar la demostración');

    // Al pulsar reproducir, reproduce el clip
    btnPausa.click();
    fixture.detectChanges();
    expect(playSpy).toHaveBeenCalledTimes(1);
    expect(btnPausa.getAttribute('aria-label')).toBe('Pausar la demostración');
  });

  it('si play() es rechazado por el navegador, deja el control en «Reanudar la demostración» sin mostrar error (RF-264, D-84)', async () => {
    playSpy.mockImplementationOnce(() => Promise.reject(new Error('Autoplay blocked')));
    crearComponente();

    await Promise.resolve();
    fixture.detectChanges();

    const btnPausa = element.querySelector(
      '[data-testid="boton-pausa-demostracion"]',
    ) as HTMLButtonElement;
    expect(btnPausa.getAttribute('aria-label')).toBe('Reanudar la demostración');
    expect(element.querySelector('[data-testid="clip-error"]')).toBeNull();
  });

  it('si el clip falla al cargar, muestra el aviso de §11.7 y las pestañas siguen funcionando (RF-265)', async () => {
    crearComponente();

    const video = element.querySelector('video') as HTMLVideoElement;
    video.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    const errorEl = element.querySelector('[data-testid="clip-error"]') as HTMLElement;
    expect(errorEl).not.toBeNull();
    expect(errorEl.textContent?.trim()).toBe('No se ha podido cargar el vídeo.');
    expect(errorEl.querySelector('app-icono svg')).not.toBeNull();

    // Cambiar de pestaña limpia el error y vuelve a mostrar el clip de la nueva pestaña
    const tabs = Array.from(element.querySelectorAll('[role="tab"]')) as HTMLButtonElement[];
    tabs[1].click();
    fixture.detectChanges();
    await Promise.resolve();

    expect(element.querySelector('[data-testid="clip-error"]')).toBeNull();
    expect((element.querySelector('video') as HTMLVideoElement).getAttribute('src')).toBe(
      '/videos/descubre-encuentra-1.mp4',
    );
  });
});
