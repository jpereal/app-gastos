import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  signal,
  ViewChild,
} from '@angular/core';
import { Router } from '@angular/router';

import { IconoComponent } from '../../../shared/iconos';
import { VentanaComponent } from '../../../shared/ventana/ventana.component';

/** Rutas únicas de los ficheros del vídeo de demostración (D-84, plan.md §9.1, T427). */
export const VIDEO_DEMO = {
  src: '/demo/punto-claro-demo-1.mp4',
  poster: '/demo/punto-claro-demo-1.jpg',
} as const;

let secuenciaIdDescripcion = 0;

/**
 * Ventana modal del vídeo de demostración en la portada (RF-263 a RF-265, D-84,
 * DESIGN.md §8.32, §11.7, §13.2, T427).
 *
 * - Sin pie, hoja desde 24 px del borde superior en móvil y diálogo centrado ajustado
 *   al ancho del vídeo (mínimo 360 px) en escritorio.
 * - Reproduce automáticamente al abrirse salvo si `prefers-reduced-motion: reduce`;
 *   si el navegador rechaza `play()`, queda parado con sus controles sin error.
 * - Al cerrar (botón, Escape o Atrás) pausa el vídeo, quita la fuente y recarga vacío
 *   para cortar la descarga.
 */
@Component({
  selector: 'app-video-demo',
  standalone: true,
  imports: [VentanaComponent, IconoComponent],
  template: `
    <app-ventana
      titulo="Punto Claro en 30 segundos"
      ancho="contenido"
      altoMovil="demo"
      [sinPie]="true"
      (cerrar)="cerrar()"
    >
      @if (errorCarga()) {
        <div
          class="flex flex-col items-center justify-center text-center py-8 px-4 gap-3"
          aria-live="polite"
          data-testid="video-demo-error"
        >
          <app-icono nombre="aviso" clase="size-7.5 text-texto-2" />
          <p class="text-body-md text-texto-2">
            No se ha podido cargar el vídeo. Inténtalo más tarde.
          </p>
        </div>
      } @else {
        <video
          #videoRef
          controls
          playsinline
          preload="auto"
          [src]="fuenteActiva()"
          [attr.poster]="videoDemo.poster"
          aria-label="Demo de Punto Claro"
          [attr.aria-describedby]="idDescripcion"
          class="block max-w-full max-h-full w-auto h-auto rounded-xl"
          (error)="alErrorVideo()"
        ></video>
        <p [id]="idDescripcion" class="sr-only">
          Vídeo de unos 30 segundos, con música y sin voz, que muestra Punto Claro en un teléfono:
          la lista de movimientos con el resumen del mes, cómo se apunta un gasto, la búsqueda, el
          análisis por grupo con su detalle y los movimientos que se repiten.
        </p>
      }
    </app-ventana>
  `,
})
export class VideoDemoComponent implements AfterViewInit, OnDestroy {
  private readonly router = inject(Router);

  protected readonly videoDemo = VIDEO_DEMO;
  protected readonly idDescripcion = `video-demo-descripcion-${++secuenciaIdDescripcion}`;
  protected readonly fuenteActiva = signal<string | null>(VIDEO_DEMO.src);
  protected readonly errorCarga = signal(false);

  @ViewChild('videoRef') videoRef?: ElementRef<HTMLVideoElement>;

  ngAfterViewInit(): void {
    const video = this.videoRef?.nativeElement;
    if (!video || this.errorCarga()) {
      return;
    }

    const reduceMovimiento =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMovimiento) {
      return;
    }

    const promesa = video.play();
    if (promesa && typeof promesa.catch === 'function') {
      promesa.catch(() => {
        // Si el navegador bloquea la reproducción automática, el vídeo permanece parado con sus controles (RF-264, D-84).
      });
    }
  }

  ngOnDestroy(): void {
    this.detenerYLimpiarVideo();
  }

  alErrorVideo(): void {
    this.errorCarga.set(true);
  }

  cerrar(): void {
    this.detenerYLimpiarVideo();
    void this.router.navigateByUrl('/');
  }

  private detenerYLimpiarVideo(): void {
    const video = this.videoRef?.nativeElement;
    this.fuenteActiva.set(null);
    if (!video) {
      return;
    }
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
}
