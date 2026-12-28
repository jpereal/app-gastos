import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import { VIDEO_DEMO, VideoDemoComponent } from './video-demo.component';

describe('VideoDemoComponent (T427, RF-263 a RF-265, DESIGN.md §8.32, §11.7)', () => {
  let playSpy: ReturnType<typeof vi.spyOn>;
  let pauseSpy: ReturnType<typeof vi.spyOn>;
  let loadSpy: ReturnType<typeof vi.spyOn>;
  let reduceMovimiento = false;

  beforeEach(async () => {
    reduceMovimiento = false;
    playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    pauseSpy = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
    loadSpy = vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => undefined);

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)' ? reduceMovimiento : false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    await TestBed.configureTestingModule({
      imports: [VideoDemoComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('usa la variante de ventana de §8.32: sin pie, hoja desde 24 px en móvil y ajustada al vídeo (mín. 360 px) en escritorio', () => {
    const fixture = TestBed.createComponent(VideoDemoComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const dialogo = el.querySelector('[role="dialog"]') as HTMLElement;

    expect(dialogo).not.toBeNull();
    expect(dialogo.className).toContain('max-h-hoja-demo');
    expect(dialogo.className).toContain('lg:w-auto');
    expect(dialogo.className).toContain('lg:min-w-90');
    expect(el.querySelector('footer')).toBeNull();
    expect(el.querySelector('header h2')?.textContent?.trim()).toBe('Punto Claro en 30 segundos');
  });

  it('configura el elemento <video> con controles, playsinline, poster, preload y descripción accesible de §11.7', () => {
    const fixture = TestBed.createComponent(VideoDemoComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const video = el.querySelector('video') as HTMLVideoElement;

    expect(video).not.toBeNull();
    expect(video.hasAttribute('controls')).toBe(true);
    expect(video.hasAttribute('playsinline')).toBe(true);
    expect(video.getAttribute('preload')).toBe('auto');
    expect(video.getAttribute('poster')).toBe(VIDEO_DEMO.poster);
    expect(video.getAttribute('src')).toBe(VIDEO_DEMO.src);
    expect(video.getAttribute('aria-label')).toBe('Demo de Punto Claro');

    const idDesc = video.getAttribute('aria-describedby');
    expect(idDesc).toBeTruthy();
    const descripcion = el.querySelector(`#${idDesc}`) as HTMLElement;
    expect(descripcion).not.toBeNull();
    expect(descripcion.className).toContain('sr-only');
    expect(descripcion.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Vídeo de unos 30 segundos, con música y sin voz, que muestra Punto Claro en un teléfono: la lista de movimientos con el resumen del mes, cómo se apunta un gasto, la búsqueda, el análisis por grupo con su detalle y los movimientos que se repiten.',
    );
  });

  it('llama a play() al abrirse cuando no hay movimiento reducido', () => {
    const fixture = TestBed.createComponent(VideoDemoComponent);
    fixture.detectChanges();

    expect(playSpy).toHaveBeenCalledTimes(1);
  });

  it('no llama a play() cuando prefers-reduced-motion es reduce (RF-264)', () => {
    reduceMovimiento = true;
    const fixture = TestBed.createComponent(VideoDemoComponent);
    fixture.detectChanges();

    expect(playSpy).not.toHaveBeenCalled();
  });

  it('si el navegador rechaza play(), no muestra error ni rompe (RF-264, D-84)', async () => {
    playSpy.mockImplementationOnce(() => Promise.reject(new DOMException('NotAllowedError')));
    const fixture = TestBed.createComponent(VideoDemoComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="video-demo-error"]')).toBeNull();
    expect(el.querySelector('video')).not.toBeNull();
  });

  it('al cerrar con el botón pausa el vídeo, quita la fuente, recarga vacío y vuelve a /', () => {
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const fixture = TestBed.createComponent(VideoDemoComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const video = el.querySelector('video') as HTMLVideoElement;
    const btnCerrar = el.querySelector('button[aria-label="Cerrar"]') as HTMLButtonElement;

    btnCerrar.click();

    expect(pauseSpy).toHaveBeenCalled();
    expect(video.hasAttribute('src')).toBe(false);
    expect(loadSpy).toHaveBeenCalled();
    expect(navSpy).toHaveBeenCalledWith('/');
  });

  it('al cerrar con Escape pausa el vídeo y quita la fuente; no cierra si está en pantalla completa', () => {
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const fixture = TestBed.createComponent(VideoDemoComponent);
    fixture.detectChanges();
    const video = (fixture.nativeElement as HTMLElement).querySelector('video') as HTMLVideoElement;

    Object.defineProperty(document, 'fullscreenElement', {
      configurable: true,
      value: video,
    });
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    expect(navSpy).not.toHaveBeenCalled();

    Object.defineProperty(document, 'fullscreenElement', {
      configurable: true,
      value: null,
    });
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    expect(pauseSpy).toHaveBeenCalled();
    expect(video.hasAttribute('src')).toBe(false);
    expect(loadSpy).toHaveBeenCalled();
    expect(navSpy).toHaveBeenCalledWith('/');
  });

  it('al destruir la vista (botón Atrás) pausa el vídeo y quita la fuente', () => {
    const fixture = TestBed.createComponent(VideoDemoComponent);
    fixture.detectChanges();
    const video = (fixture.nativeElement as HTMLElement).querySelector('video') as HTMLVideoElement;

    fixture.destroy();

    expect(pauseSpy).toHaveBeenCalled();
    expect(video.hasAttribute('src')).toBe(false);
    expect(loadSpy).toHaveBeenCalled();
  });

  it('si el vídeo falla al cargar, muestra el mensaje de §11.7 con aria-live="polite" (RF-265)', () => {
    const fixture = TestBed.createComponent(VideoDemoComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const video = el.querySelector('video') as HTMLVideoElement;
    video.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(el.querySelector('video')).toBeNull();
    const errorEl = el.querySelector('[data-testid="video-demo-error"]') as HTMLElement;
    expect(errorEl).not.toBeNull();
    expect(errorEl.getAttribute('aria-live')).toBe('polite');
    expect(errorEl.textContent?.trim()).toBe(
      'No se ha podido cargar el vídeo. Inténtalo más tarde.',
    );
  });
});
