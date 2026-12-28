import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  inject,
  input,
  OnDestroy,
  OnInit,
  output,
  ViewChild,
} from '@angular/core';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { NgTemplateOutlet } from '@angular/common';

import { VistaService } from '../../core/ui/vista.service';
import { ConfirmService } from '../../core/ui/confirm.service';
import { IconoComponent } from '../iconos';
import { VentanaPieService } from './ventana-pie.service';

export { VentanaPieDirective } from './ventana-pie.directive';
export { VentanaPieService } from './ventana-pie.service';

let secuenciaIdVentana = 0;

/**
 * Componente marco de ventana modal según DESIGN.md §8.9 (RF-193, RF-195, D-41, D-43).
 *
 * Características:
 * - Estructura común: cabecera con título (y volver opcional), cuerpo con desplazamiento propio
 *   (`overscroll-behavior: contain`) y pie fijo con botones alineados a la derecha.
 * - Accesibilidad: role="dialog", aria-modal="true", aria-labelledby, foco atrapado con CDK FocusTrap.
 * - Foco inicial: en escritorio y con focoEnPrimerCampo activado (alta), en el primer campo;
 *   en móvil o por defecto, en el título con tabindex="-1" para no abrir el teclado virtual.
 * - Foco devuelto al elemento previo al cerrarse.
 * - Salidas: Escape emite cerrar; botón visible de cerrar emite cerrar; pulsar en el velo NO cierra.
 * - El contenido de detrás queda marcado como inert y sin desplazamiento en body.
 * - Responsive: centrada en escritorio (≥1024 px) y hoja desde abajo en móvil (<1024 px).
 */
@Component({
  selector: 'app-ventana',
  standalone: true,
  imports: [CdkTrapFocus, IconoComponent, NgTemplateOutlet],
  template: `
    <!-- Velo de fondo (DESIGN.md §3.1, §8.9: el velo NO cierra la ventana) -->
    <div class="fixed inset-0 z-ventana-velo bg-velo animate-fundido-150" aria-hidden="true"></div>

    <!-- Contenedor de posicionamiento: hoja desde abajo en móvil, centrado en escritorio -->
    <div
      class="fixed inset-0 z-ventana flex flex-col justify-end lg:items-center lg:justify-center lg:p-8 pointer-events-none"
    >
      <!-- Marco de la ventana / hoja -->
      <div
        role="dialog"
        data-ventana="true"
        aria-modal="true"
        [attr.aria-labelledby]="idTitulo()"
        cdkTrapFocus
        [cdkTrapFocusAutoCapture]="false"
        class="pointer-events-auto flex flex-col w-full bg-tarjeta overflow-hidden rounded-t-hoja lg:rounded-ventana shadow-hoja lg:shadow-ventana lg:max-h-ventana animate-hoja-200 lg:animate-fundido-150"
        [class.max-h-hoja-movil]="!altoNatural() && altoMovil() === 'normal'"
        [class.max-h-dvh]="altoNatural() || altoMovil() === 'natural'"
        [class.max-h-hoja-demo]="altoMovil() === 'demo'"
        [class.lg:w-auto]="ancho() === 'contenido'"
        [class.lg:min-w-90]="ancho() === 'contenido'"
        [class.lg:max-w-120]="ancho() === 'estrecho'"
        [class.lg:max-w-190]="ancho() === 'normal'"
        [class.lg:max-w-215]="ancho() === 'ancho'"
      >
        <!-- Cabecera fija (DESIGN.md §8.9: 18x22 px, divisor inferior) -->
        <header
          class="flex-none flex items-center justify-between px-5.5 py-4.5 border-b border-divisor"
        >
          @if (mostrarVolver()) {
            <button
              type="button"
              [attr.aria-label]="textoVolver()"
              (click)="alVolver()"
              class="relative size-9.5 rounded-full border border-borde flex items-center justify-center text-tinta hover:bg-melocoton-suave transition-colors flex-none mr-3 after:absolute after:-inset-1"
            >
              <app-icono nombre="volver" clase="size-4.5" />
            </button>
          }

          <div class="flex items-center gap-2 flex-1 min-w-0 mr-3">
            <h2
              #tituloRef
              [id]="idTitulo()"
              tabindex="-1"
              class="text-headline-md text-tinta outline-none truncate"
            >
              {{ titulo() }}
            </h2>
            @if (marcaTipo(); as marca) {
              <span
                class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-melocoton-suave text-caption text-tinta font-medium shrink-0"
                data-testid="marca-tipo-ventana"
              >
                @if (marca.tipo === 'ingreso') {
                  <span class="text-ingreso font-bold">↙</span>
                  <span>{{ marca.texto || 'Ingreso' }}</span>
                } @else {
                  <span class="text-gasto font-bold">↗</span>
                  <span>{{ marca.texto || 'Gasto' }}</span>
                }
              </span>
            }
          </div>

          <button
            type="button"
            aria-label="Cerrar"
            (click)="alCerrar()"
            class="relative size-9.5 rounded-full border border-borde flex items-center justify-center text-tinta hover:bg-melocoton-suave transition-colors flex-none ml-3 after:absolute after:-inset-1"
          >
            <app-icono nombre="cerrar" clase="size-4.5" />
          </button>
        </header>

        <!-- Cuerpo con desplazamiento propio (DESIGN.md §8.9: 20x22 px, overscroll contain; §8.32 sin pie: 16 px) -->
        <div
          class="flex-1 min-h-0 overflow-y-auto overscroll-contain bg-tarjeta"
          [class.px-5.5]="!sinPie()"
          [class.py-5]="!sinPie()"
          [class.p-4]="sinPie()"
          [class.pb-cuerpo-sin-pie]="sinPie()"
          [class.lg:pb-4]="sinPie()"
          [class.flex]="sinPie()"
          [class.flex-col]="sinPie()"
          [class.items-center]="sinPie()"
          [class.justify-center]="sinPie()"
        >
          <ng-content />
        </div>

        <!-- Pie fijo siempre visible (DESIGN.md §8.9: 14x22 px, divisor superior, botones a la derecha) -->
        @if (!sinPie()) {
          @if (ventanaPieService.plantillaPie(); as tpl) {
            <footer
              class="flex-none px-5.5 py-3.5 pb-pie-ventana lg:pb-3.5 border-t border-divisor flex items-center justify-end gap-3"
              data-testid="ventana-pie"
            >
              <ng-container *ngTemplateOutlet="tpl" />
            </footer>
          } @else {
            <footer
              class="flex-none px-5.5 py-3.5 pb-pie-ventana lg:pb-3.5 border-t border-divisor flex items-center justify-end gap-3 empty:hidden"
            >
              <ng-content select="[pie]" />
            </footer>
          }
        }
      </div>
    </div>
  `,
})
export class VentanaComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly vistaService = inject(VistaService);
  private readonly confirmService = inject(ConfirmService);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  protected readonly ventanaPieService = inject(VentanaPieService);

  readonly titulo = input.required<string>();
  readonly marcaTipo = input<{ tipo: 'gasto' | 'ingreso'; texto?: string } | null>(null);
  readonly mostrarVolver = input<boolean>(false);
  readonly textoVolver = input<string>('Volver');
  readonly ancho = input<'normal' | 'ancho' | 'estrecho' | 'contenido'>('normal');
  readonly altoNatural = input<boolean>(false);
  readonly altoMovil = input<'normal' | 'natural' | 'demo'>('normal');
  readonly sinPie = input<boolean>(false);
  readonly focoEnPrimerCampo = input<boolean>(false);
  readonly idTitulo = input<string>(`ventana-titulo-${++secuenciaIdVentana}`);

  readonly cerrar = output<void>();
  readonly volver = output<void>();

  @ViewChild('tituloRef') tituloRef?: ElementRef<HTMLElement>;

  private elementoPrevio: HTMLElement | null = null;
  private overflowOriginal = '';
  private readonly elementosInert = new Set<HTMLElement>();

  @HostListener('window:keydown.escape', ['$event'])
  alPulsarEscape(event: Event): void {
    // Si Escape ya lo ha tratado otra capa (por ejemplo un menú o diálogo), o hay una capa superior activa, no cerrar (H-01)
    if (
      event.defaultPrevented ||
      (event as unknown as { _escapeTratado?: boolean })._escapeTratado ||
      this.confirmService.estadoActual() !== null ||
      this.hayCapaSuperiorAbierta() ||
      (typeof document !== 'undefined' && Boolean(document.fullscreenElement))
    ) {
      return;
    }
    event.preventDefault();
    this.alCerrar();
  }

  private hayCapaSuperiorAbierta(): boolean {
    if (typeof document === 'undefined') {
      return false;
    }
    const hayDialogoModalAbierto =
      document.querySelector('[role="dialog"]:not([data-ventana]), [role="alertdialog"]') !== null;
    const hayMenuAbierto = document.querySelector('[role="menu"]') !== null;
    const hayOverlayAbierto =
      document.querySelector('.cdk-overlay-container .cdk-overlay-pane') !== null;
    return hayDialogoModalAbierto || hayMenuAbierto || hayOverlayAbierto;
  }

  ngOnInit(): void {
    this.ventanaPieService.registrarVentanaHost();
    this.capturarFocoPrevio();
    this.bloquearDesplazamientoDetras();
    this.aplicarInertDetras();
  }

  ngAfterViewInit(): void {
    this.establecerFocoInicial();
  }

  ngOnDestroy(): void {
    this.ventanaPieService.desregistrarVentanaHost();
    this.restaurarInertDetras();
    this.restaurarDesplazamientoDetras();
    this.restaurarFocoPrevio();
  }

  alCerrar(): void {
    this.cerrar.emit();
  }

  alVolver(): void {
    this.volver.emit();
  }

  private capturarFocoPrevio(): void {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      this.elementoPrevio = document.activeElement;
    }
  }

  establecerFocoInicial(): void {
    // Si estamos en escritorio y la ventana es un alta con focoEnPrimerCampo, busca el primer campo editable
    if (this.focoEnPrimerCampo() && this.vistaService.esEscritorio()) {
      const campo = this.elementRef.nativeElement.querySelector(
        'input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
      ) as HTMLElement | null;
      if (campo) {
        campo.focus();
        return;
      }
    }

    // En móvil o en cualquier otra ventana, el foco entra en el título para no abrir el teclado (DESIGN.md §8.9)
    this.tituloRef?.nativeElement.focus();
  }

  private restaurarFocoPrevio(): void {
    if (this.elementoPrevio && typeof this.elementoPrevio.focus === 'function') {
      this.elementoPrevio.focus();
    }
  }

  private bloquearDesplazamientoDetras(): void {
    if (typeof document !== 'undefined' && document.body) {
      this.overflowOriginal = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
  }

  private restaurarDesplazamientoDetras(): void {
    if (typeof document !== 'undefined' && document.body) {
      document.body.style.overflow = this.overflowOriginal;
    }
  }

  private aplicarInertDetras(): void {
    if (typeof document === 'undefined') {
      return;
    }

    const elementoActual = this.elementRef.nativeElement;

    // Recorre los ancestros hacia document.body y marca a sus hermanos como inert
    // Excluyendo explícitamente el contenedor de overlays del CDK (.cdk-overlay-container) (H-02)
    let actual: HTMLElement | null = elementoActual;
    while (actual && actual !== document.body) {
      const padre: HTMLElement | null = actual.parentElement;
      if (padre) {
        for (const hijo of Array.from(padre.children)) {
          if (
            hijo instanceof HTMLElement &&
            hijo !== actual &&
            !hijo.contains(elementoActual) &&
            !this.esExcluidoDeInert(hijo) &&
            !hijo.hasAttribute('inert')
          ) {
            hijo.setAttribute('inert', '');
            this.elementosInert.add(hijo);
          }
        }
      }
      actual = padre;
    }

    // Si existe un contenedor <main> o similar fuera de la ventana, asegurar que queda inert
    const main = document.querySelector('main');
    if (main && !main.contains(elementoActual) && !main.hasAttribute('inert')) {
      main.setAttribute('inert', '');
      this.elementosInert.add(main);
    }
  }

  private esExcluidoDeInert(elemento: HTMLElement): boolean {
    return (
      elemento.classList.contains('cdk-overlay-container') ||
      elemento.id === 'cdk-overlay-container' ||
      elemento.querySelector('.cdk-overlay-container') !== null
    );
  }

  private restaurarInertDetras(): void {
    for (const elemento of this.elementosInert) {
      elemento.removeAttribute('inert');
    }
    this.elementosInert.clear();
  }
}
