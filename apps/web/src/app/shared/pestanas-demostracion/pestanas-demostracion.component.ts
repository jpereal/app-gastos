import {
  afterNextRender,
  AfterViewInit,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  OnInit,
  QueryList,
  signal,
  ViewChild,
  ViewChildren,
} from '@angular/core';

import { VistaService } from '../../core/ui/vista.service';
import { IconoComponent } from '../iconos';

/** Elemento de una pestaña de demostración (DESIGN.md §8.32, plan.md §9.1). */
export interface PestanaDemostracion {
  readonly id: string;
  readonly titulo: string;
  readonly texto: string;
  readonly icono: string;
  readonly clip: string;
  readonly imagen: string;
}

let secuenciaIdDemostracion = 0;

/**
 * Pestañas de demostración de «Descubre Punto Claro» (8.1, RF-264, RF-265, D-84, DESIGN.md §8.32).
 * - Un `tablist` con las cuatro pestañas (cuatro columnas con icono y palabra en móvil;
 *   columna de tarjetas con descripción siempre visible en escritorio, elegida en `melocoton-suave`)
 *   y el teléfono limpio (sin píldora superior) como `tabpanel` de la pestaña elegida.
 * - Admite ranuras `[encabezado]` y `[acciones]` para situarlos en la columna izquierda en escritorio
 *   y antes/después del teléfono en móvil (§9.10).
 * - Solo el clip de la pestaña elegida tiene fuente en el `<video>` nativo (sin sonido, `playsinline`,
 *   `poster`, sin `controls`).
 * - Avance automático por `ended` (sin barra de progreso); al pulsar o enfocar una pestaña,
 *   deja de avanzar y el clip se repite en bucle.
 * - Control circular de pausa/reproducción de 44 px. Respeta `prefers-reduced-motion: reduce`.
 */
@Component({
  selector: 'app-pestanas-demostracion',
  standalone: true,
  imports: [IconoComponent],
  template: `
    <div
      data-testid="pestanas-demostracion"
      class="w-full lg:max-w-300 mx-auto flex flex-col items-center lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-28"
    >
      <!-- Columna izquierda en escritorio (encabezado + pestañas + acciones); en móvil los hijos se ordenan en la columna principal (§9.10) -->
      <div class="contents lg:flex lg:flex-col lg:items-start lg:w-full lg:min-w-0">
        <div class="order-1 w-full lg:order-none">
          <ng-content select="[encabezado]" />
        </div>

        <!-- Columna / fila de pestañas (DESIGN.md §8.32) -->
        <div class="order-2 w-full min-w-0 mt-6 lg:order-none lg:mt-8">
          <div
            role="tablist"
            [attr.aria-label]="ariaLabelPestanas()"
            [attr.aria-orientation]="vistaService.esEscritorio() ? 'vertical' : 'horizontal'"
            data-testid="lista-pestanas"
            class="grid grid-cols-4 w-full border-b border-divisor lg:flex lg:flex-col lg:gap-2.5 lg:border-b-0"
          >
            @for (pestana of pestanas(); track pestana.id; let i = $index) {
              <button
                #botonPestana
                type="button"
                role="tab"
                [attr.id]="idPestana(i)"
                [attr.aria-selected]="indiceActivo() === i ? 'true' : 'false'"
                [attr.aria-controls]="idPanel"
                [attr.tabindex]="indiceActivo() === i ? 0 : -1"
                [attr.data-testid]="'pestana-' + pestana.id"
                [class]="clasesPestana(i)"
                (click)="alPulsarPestana(i)"
                (focus)="alEnfocarPestana()"
                (keydown)="alPulsarTecla($event, i)"
              >
                <app-icono
                  [nombre]="pestana.icono"
                  aria-hidden="true"
                  data-testid="icono-pestana-movil"
                  clase="size-5 shrink-0 lg:hidden"
                />

                <span
                  data-testid="titulo-pestana"
                  class="text-body-sm lg:text-headline-sm lg:text-tinta"
                  [class]="
                    indiceActivo() === i
                      ? 'font-extrabold text-tinta lg:font-bold'
                      : 'font-normal text-texto-2 lg:font-semibold'
                  "
                >
                  {{ pestana.titulo }}
                </span>

                <span
                  data-testid="texto-pestana-escritorio"
                  class="hidden lg:block mt-1 text-body-md font-normal text-texto-2"
                >
                  {{ pestana.texto }}
                </span>
              </button>
            }
          </div>

          <!-- Texto de la pestaña elegida en móvil (DESIGN.md §8.32: centrado entre la fila y el teléfono, 30 px arriba y 30 px abajo) -->
          @if (pestanaActiva(); as activa) {
            <p
              data-testid="texto-pestana-movil"
              class="lg:hidden mt-7.5 text-center text-body-md text-texto-2 min-h-11"
            >
              {{ activa.texto }}
            </p>
          }
        </div>

        <div class="order-4 w-full mt-10 lg:order-none lg:mt-8">
          <ng-content select="[acciones]" />
        </div>
      </div>

      <!-- Teléfono con el clip (tabpanel) -->
      @if (pestanaActiva(); as activa) {
        <div
          role="tabpanel"
          [attr.id]="idPanel"
          [attr.aria-labelledby]="idPestana(indiceActivo())"
          data-testid="panel-demostracion"
          class="order-3 mt-1.5 lg:order-none lg:mt-0 relative flex items-center justify-center shrink-0 py-6 lg:pt-0 lg:pb-3"
        >
          <!-- Círculo decorativo detrás del teléfono (360 px móvil, 440 px escritorio, melocoton-suave) -->
          <div
            aria-hidden="true"
            data-testid="circulo-telefono"
            class="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-90 lg:size-110 rounded-full bg-melocoton-suave"
          ></div>

          <!-- Marco del teléfono (260 px móvil, 290 px escritorio, radio 46 px, relleno 10 px, sombra de ventana) -->
          <div
            data-testid="telefono-marco"
            class="relative z-10 w-65 lg:w-72.5 rounded-[46px] bg-tinta p-2.5 shadow-ventana"
          >
            <!-- Pantalla limpia sin píldora superior (radio 36 px, proporción 390 × 844) -->
            <div class="relative w-full aspect-[390/844] rounded-[36px] overflow-hidden bg-lienzo">
              @if (errorCarga()) {
                <div
                  data-testid="clip-error"
                  class="flex flex-col items-center justify-center gap-3 w-full h-full bg-lienzo px-6 text-center"
                >
                  <app-icono
                    nombre="aviso"
                    aria-hidden="true"
                    clase="size-7.5 text-texto-2 shrink-0"
                  />
                  <p class="text-body-sm text-texto-2">No se ha podido cargar el vídeo.</p>
                </div>
              } @else {
                <video
                  #videoRef
                  data-testid="clip-demostracion"
                  class="block w-full h-full object-cover"
                  [src]="activa.clip"
                  [attr.poster]="activa.imagen"
                  [muted]="true"
                  muted
                  playsinline
                  [loop]="!avanceAutomatico()"
                  [attr.aria-label]="'Demostración: ' + activa.titulo"
                  (ended)="alTerminarClip()"
                  (error)="alErrorClip()"
                ></video>
              }
            </div>

            <!-- Control de pausa/reproducción (44 px, fondo tarjeta, borde 1 px borde, solapando 12 px) -->
            <button
              type="button"
              data-testid="boton-pausa-demostracion"
              [attr.aria-label]="
                reproduciendo() ? 'Pausar la demostración' : 'Reanudar la demostración'
              "
              (click)="alternarPausa()"
              class="absolute -bottom-3 -right-3 z-20 size-11 rounded-full bg-tarjeta border border-borde shadow-sm flex items-center justify-center text-tinta hover:bg-melocoton-suave transition-colors cursor-pointer"
            >
              <app-icono
                [nombre]="reproduciendo() ? 'pausar' : 'reanudar'"
                aria-hidden="true"
                clase="size-4.5 text-tinta"
              />
            </button>
          </div>
        </div>
      }
    </div>
  `,
})
export class PestanasDemostracionComponent implements OnInit, AfterViewInit {
  protected readonly vistaService = inject(VistaService);
  private readonly injector = inject(Injector);

  readonly pestanas = input.required<readonly PestanaDemostracion[]>();
  readonly ariaLabelPestanas = input<string>('Funciones de Punto Claro');

  @ViewChild('videoRef') private videoRef?: ElementRef<HTMLVideoElement>;
  @ViewChildren('botonPestana') private botonesPestana?: QueryList<ElementRef<HTMLButtonElement>>;

  private readonly prefijoId = `demo-${++secuenciaIdDemostracion}`;
  protected readonly idPanel = `${this.prefijoId}-panel`;

  protected readonly indiceActivo = signal(0);
  protected readonly avanceAutomatico = signal(true);
  protected readonly enPausa = signal(false);
  protected readonly reproduciendo = signal(false);
  protected readonly errorCarga = signal(false);

  private movimientoReducido = false;

  protected readonly pestanaActiva = computed<PestanaDemostracion | null>(() => {
    const lista = this.pestanas();
    return lista[this.indiceActivo()] ?? lista[0] ?? null;
  });

  ngOnInit(): void {
    this.movimientoReducido = this.detectarMovimientoReducido();
    if (this.movimientoReducido) {
      this.avanceAutomatico.set(false);
      this.enPausa.set(true);
      this.reproduciendo.set(false);
    }
  }

  ngAfterViewInit(): void {
    if (!this.movimientoReducido && !this.enPausa()) {
      this.reproducirClip();
    }
  }

  protected idPestana(indice: number): string {
    return `${this.prefijoId}-tab-${indice}`;
  }

  protected clasesPestana(indice: number): string {
    const base = [
      'relative overflow-hidden flex flex-col items-center justify-center gap-1',
      'min-h-14 py-2 px-1 bg-transparent border-0 text-center transition-colors cursor-pointer select-none',
      'lg:w-full lg:items-start lg:justify-start lg:gap-0 lg:min-h-0 lg:rounded-xl lg:py-4 lg:px-4.5 lg:text-left lg:border lg:bg-tarjeta',
    ].join(' ');

    if (this.indiceActivo() === indice) {
      return `${base} text-tinta lg:border-tinta lg:ring-1 lg:ring-inset lg:ring-tinta`;
    }

    return `${base} text-texto-2 hover:text-tinta lg:text-tinta lg:border-divisor lg:hover:border-borde`;
  }

  protected alPulsarPestana(indice: number): void {
    this.cambiarPestana(indice, true);
  }

  protected alEnfocarPestana(): void {
    this.avanceAutomatico.set(false);
  }

  protected alPulsarTecla(event: KeyboardEvent, indiceActual: number): void {
    const total = this.pestanas().length;
    if (total <= 1) {
      return;
    }

    let nuevoIndice: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nuevoIndice = (indiceActual + 1) % total;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nuevoIndice = (indiceActual - 1 + total) % total;
    } else if (event.key === 'Home') {
      nuevoIndice = 0;
    } else if (event.key === 'End') {
      nuevoIndice = total - 1;
    }

    if (nuevoIndice === null) {
      return;
    }

    event.preventDefault();
    this.cambiarPestana(nuevoIndice, true);
    this.botonesPestana?.get(nuevoIndice)?.nativeElement.focus();
  }

  protected alTerminarClip(): void {
    if (!this.avanceAutomatico() || this.enPausa()) {
      return;
    }
    const total = this.pestanas().length;
    if (total <= 1) {
      return;
    }
    const siguiente = (this.indiceActivo() + 1) % total;
    this.cambiarPestana(siguiente, false);
  }

  protected alErrorClip(): void {
    this.errorCarga.set(true);
    this.reproduciendo.set(false);
  }

  protected alternarPausa(): void {
    if (this.errorCarga()) {
      return;
    }

    if (this.reproduciendo()) {
      this.enPausa.set(true);
      this.reproduciendo.set(false);
      this.videoRef?.nativeElement.pause();
      return;
    }

    this.enPausa.set(false);
    this.reproducirClip();
  }

  private cambiarPestana(indice: number, detenerAvance: boolean): void {
    if (detenerAvance) {
      this.avanceAutomatico.set(false);
    }

    const cambio = indice !== this.indiceActivo();
    this.indiceActivo.set(indice);

    if (cambio) {
      this.errorCarga.set(false);
      if (!this.enPausa() && !this.movimientoReducido) {
        afterNextRender(
          () => {
            if (!this.enPausa() && !this.movimientoReducido && !this.errorCarga()) {
              this.reproducirClip();
            }
          },
          { injector: this.injector },
        );
      }
    }
  }

  private reproducirClip(): void {
    const video = this.videoRef?.nativeElement;
    if (!video) {
      return;
    }

    video.muted = true;
    const resultado = video.play();
    if (resultado && typeof resultado.then === 'function') {
      this.reproduciendo.set(true);
      resultado.catch(() => {
        this.reproduciendo.set(false);
        this.enPausa.set(true);
      });
    } else {
      this.reproduciendo.set(true);
    }
  }

  private detectarMovimientoReducido(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }
}
