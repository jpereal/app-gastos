import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { ScrollDispatcher } from '@angular/cdk/scrolling';
import {
  CdkConnectedOverlay,
  CdkOverlayOrigin,
  ConnectedOverlayPositionChange,
  ConnectedPosition,
  FlexibleConnectedPositionStrategy,
  Overlay,
  ScrollStrategy,
} from '@angular/cdk/overlay';
import { IconoComponent } from '../iconos';

export interface OpcionMenu {
  id: string;
  etiqueta: string;
  icono?: string;
  destructivo?: boolean;
  deshabilitado?: boolean;
  subtexto?: string;
  testId?: string;
  accion?: () => void;
}

/**
 * Menú desplegable accesible según DESIGN.md §8.15 (T236, T251, RF-135).
 * - Desplegado en superposición mediante @angular/cdk/overlay conectada al disparador.
 * - Tarjeta con borde divisor, radio 12 px (rounded-md), sombra de menú (shadow-menu),
 *   relleno 6 px (p-1.5), ancho mínimo 150 px.
 * - Cada opción: alto mínimo 44 px, radio rounded-sm (8 px), texto body-md,
 *   icono opcional de 18 px en texto-2; activa con fondo melocoton-suave.
 * - Opción destructiva en destructivo y hover/focus en destructivo-suave.
 * - Patrón ARIA menu con navegación por flechas, Escape y foco devuelto al disparador.
 * - Sincroniza aria-haspopup="menu" y aria-expanded en el disparador (por defecto o proyectado).
 * - Posicionamiento hacia abajo o hacia arriba según el espacio disponible en la ventana.
 */
@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [IconoComponent, CdkOverlayOrigin, CdkConnectedOverlay],
  template: `
    <div
      class="relative inline-block text-left"
      cdkOverlayOrigin
      #origen="cdkOverlayOrigin"
    >
      <!-- Disparador -->
      <div (click)="alternar($event)">
        <ng-content select="[trigger]">
          <button
            type="button"
            #triggerPorDefecto
            [attr.aria-label]="ariaLabelTrigger()"
            [attr.aria-expanded]="abierto()"
            [attr.aria-haspopup]="'menu'"
            class="min-w-11 min-h-11 p-2 flex items-center justify-center rounded-full text-texto-2 hover:text-tinta hover:bg-melocoton-suave transition-colors cursor-pointer active:scale-95 focus-visible:outline-2 focus-visible:outline-tinta"
          >
            <app-icono [nombre]="iconoTrigger()" clase="w-5 h-5" />
          </button>
        </ng-content>
      </div>

      <!-- Panel desplegable en superposición de CDK Overlay -->
      <ng-template
        cdkConnectedOverlay
        [cdkConnectedOverlayOrigin]="origen"
        [cdkConnectedOverlayOpen]="abierto()"
        [cdkConnectedOverlayPositions]="posicionesOverlay()"
        [cdkConnectedOverlayScrollStrategy]="estrategiaDesplazamiento"
        [cdkConnectedOverlayPush]="true"
        (attach)="alAbrirOverlay()"
        (overlayOutsideClick)="alHacerClickFuera($event)"
        (positionChange)="alCambiarPosicion($event)"
        (detach)="alCerrarOverlay()"
      >
        <div
          #panelMenu
          role="menu"
          aria-orientation="vertical"
          tabindex="-1"
          [attr.data-testid]="dataTestIdPanel() || 'menu-desplegable'"
          (keydown)="alPulsarTecla($event)"
          class="min-w-37.5 p-1.5 rounded-md bg-tarjeta border border-divisor shadow-menu flex flex-col focus:outline-none"
        >
          @for (opcion of opciones(); track opcion.id; let i = $index) {
            <button
              type="button"
              role="menuitem"
              [id]="'menu-item-' + opcion.id"
              [attr.data-testid]="opcion.testId || ('menu-item-' + opcion.id)"
              [disabled]="opcion.deshabilitado"
              [attr.aria-disabled]="opcion.deshabilitado ? 'true' : null"
              [tabindex]="indiceActivo() === i ? 0 : -1"
              (click)="ejecutarOpcion(opcion, $event)"
              (mouseenter)="indiceActivo.set(i)"
              [class]="clasesOpcion(opcion, i)"
            >
              @if (opcion.icono) {
                <app-icono
                  [nombre]="opcion.icono"
                  [clase]="'size-4.5 shrink-0 ' + (opcion.destructivo ? 'text-destructivo' : 'text-texto-2')"
                />
              }
              <div class="flex flex-col text-left">
                <span class="font-normal leading-tight">{{ opcion.etiqueta }}</span>
                @if (opcion.subtexto) {
                  <span
                    class="text-body-sm text-texto-2 mt-0.5 leading-tight"
                    data-testid="motivo-duplicar-deshabilitado"
                  >
                    {{ opcion.subtexto }}
                  </span>
                }
              </div>
            </button>
          }
          <ng-content />
        </div>
      </ng-template>
    </div>
  `,
})
export class MenuComponent implements AfterViewInit, OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly overlay = inject(Overlay);
  private readonly scrollDispatcher = inject(ScrollDispatcher);

  readonly directivaOverlay = viewChild(CdkConnectedOverlay);
  readonly panelMenu = viewChild<ElementRef<HTMLElement>>('panelMenu');

  private suscripcionScroll: Subscription | null = null;
  private contenedorScrollActivo: HTMLElement | null = null;
  private readonly alHacerScrollContenedor = () => {
    this.comprobarDisparadorVisible();
  };

  readonly opciones = input<readonly OpcionMenu[]>([]);
  readonly iconoTrigger = input<string>('mas-acciones');
  readonly ariaLabelTrigger = input<string>('Acciones');
  readonly alineacion = input<'izquierda' | 'derecha'>('derecha');
  readonly dataTestIdPanel = input<string | undefined>(undefined);

  readonly seleccionado = output<string>();

  readonly abierto = model<boolean>(false);
  readonly indiceActivo = signal<number>(0);

  readonly estrategiaDesplazamiento: ScrollStrategy = this.overlay.scrollStrategies.reposition({
    autoClose: true,
  });

  readonly posicionesOverlay = computed<ConnectedPosition[]>(() => {
    const esDerecha = this.alineacion() === 'derecha';
    const x = esDerecha ? 'end' : 'start';
    return [
      // 1. Preferente: abajo con desplazamiento vertical de 4 px
      {
        originX: x,
        originY: 'bottom',
        overlayX: x,
        overlayY: 'top',
        offsetY: 4,
      },
      // 2. Si no cabe abajo: arriba con desplazamiento vertical de -4 px
      {
        originX: x,
        originY: 'top',
        overlayX: x,
        overlayY: 'bottom',
        offsetY: -4,
      },
    ];
  });

  private elementoDisparador: HTMLElement | null = null;

  constructor() {
    effect(() => {
      const estaAbierto = this.abierto();
      this.sincronizarAtributosTrigger(estaAbierto);
    });
  }

  ngAfterViewInit(): void {
    this.sincronizarAtributosTrigger(this.abierto());
  }

  ngOnDestroy(): void {
    this.suscripcionScroll?.unsubscribe();
    this.contenedorScrollActivo?.removeEventListener('scroll', this.alHacerScrollContenedor);
    this.contenedorScrollActivo = null;
  }

  alternar(evento?: MouseEvent): void {
    if (evento) {
      evento.stopPropagation();
      this.elementoDisparador = (evento.target as HTMLElement).closest('button, [role="button"]') || (evento.target as HTMLElement);
    }
    if (this.abierto()) {
      this.cerrar(true);
    } else {
      this.abrir();
    }
  }

  abrir(elemento?: HTMLElement): void {
    if (elemento) {
      this.elementoDisparador = elemento;
    } else if (!this.elementoDisparador) {
      this.elementoDisparador = this.obtenerElementoTrigger();
    }

    this.abierto.set(true);
    this.sincronizarAtributosTrigger(true);
    this.indiceActivo.set(0);

    this.suscripcionScroll?.unsubscribe();
    this.suscripcionScroll = this.scrollDispatcher.scrolled(0).subscribe(() => {
      this.comprobarDisparadorVisible();
    });

    this.contenedorScrollActivo?.removeEventListener('scroll', this.alHacerScrollContenedor);
    this.contenedorScrollActivo = this.obtenerContenedorScroll();
    this.contenedorScrollActivo?.addEventListener('scroll', this.alHacerScrollContenedor, { passive: true });

    setTimeout(() => {
      this.enfocarOpcion(0);
    }, 0);
  }

  cerrar(devolverFoco = true): void {
    this.suscripcionScroll?.unsubscribe();
    this.suscripcionScroll = null;
    this.contenedorScrollActivo?.removeEventListener('scroll', this.alHacerScrollContenedor);
    this.contenedorScrollActivo = null;
    this.abierto.set(false);
    this.sincronizarAtributosTrigger(false);
    if (devolverFoco && this.elementoDisparador) {
      this.elementoDisparador.focus();
    }
  }

  alAbrirOverlay(): void {
    if (this.elementoDisparador) {
      const scrollables = this.scrollDispatcher.getAncestorScrollContainers(this.elementoDisparador);
      const strategy = this.directivaOverlay()?.overlayRef?.getConfig().positionStrategy as
        | FlexibleConnectedPositionStrategy
        | undefined;
      if (strategy && typeof strategy.withScrollableContainers === 'function') {
        strategy.withScrollableContainers(scrollables);
      }
    }
  }

  alCerrarOverlay(): void {
    if (this.abierto()) {
      this.cerrar(true);
    }
  }

  alCambiarPosicion(cambio: ConnectedOverlayPositionChange): void {
    if (cambio.scrollableViewProperties?.isOriginOutsideView) {
      this.cerrar(false);
      return;
    }
    this.comprobarDisparadorVisible();
  }

  private comprobarDisparadorVisible(): void {
    if (!this.abierto() || !this.elementoDisparador) return;
    const contenedor = this.obtenerContenedorScroll();
    if (contenedor) {
      const contRect = contenedor.getBoundingClientRect();
      const trigRect = this.elementoDisparador.getBoundingClientRect();
      if (contRect.height > 0 && trigRect.height > 0) {
        if (trigRect.bottom < contRect.top || trigRect.top > contRect.bottom) {
          this.cerrar(false);
          return;
        }
      } else {
        const alturaCont = contenedor.clientHeight || parseInt(contenedor.style.height, 10) || 0;
        if (alturaCont > 0) {
          const offTop = this.elementoDisparador.offsetTop;
          if (contenedor.scrollTop > offTop + 100 || offTop > contenedor.scrollTop + alturaCont) {
            this.cerrar(false);
            return;
          }
        }
      }
    } else if (typeof window !== 'undefined') {
      const trigRect = this.elementoDisparador.getBoundingClientRect();
      if (trigRect.height > 0 && (trigRect.bottom < 0 || trigRect.top > window.innerHeight)) {
        this.cerrar(false);
      }
    }
  }

  private obtenerContenedorScroll(): HTMLElement | null {
    if (!this.elementoDisparador) return null;
    let actual = this.elementoDisparador.parentElement;
    while (actual && actual !== document.body) {
      if (
        actual.hasAttribute('cdkscrollable') ||
        actual.hasAttribute('cdk-scrollable') ||
        actual.getAttribute('data-testid') === 'contenedor-scroll-lista'
      ) {
        return actual;
      }
      const style = window.getComputedStyle(actual);
      if (/(auto|scroll)/.test(style.overflowY + style.overflow)) {
        return actual;
      }
      actual = actual.parentElement;
    }
    return null;
  }

  alHacerClickFuera(evento: MouseEvent): void {
    if (!this.abierto()) return;
    const target = evento.target as Node;
    if (this.el.nativeElement.contains(target)) {
      return;
    }
    this.cerrar(false);
  }

  private sincronizarAtributosTrigger(estaAbierto: boolean): void {
    const triggerEl = this.obtenerElementoTrigger();
    if (triggerEl) {
      triggerEl.setAttribute('aria-haspopup', 'menu');
      triggerEl.setAttribute('aria-expanded', String(estaAbierto));
    }
  }

  private obtenerElementoTrigger(): HTMLElement | null {
    return (
      this.el.nativeElement.querySelector('[trigger]') ||
      this.el.nativeElement.querySelector('button')
    );
  }

  ejecutarOpcion(opcion: OpcionMenu, evento?: MouseEvent): void {
    if (evento) {
      evento.stopPropagation();
    }
    if (opcion.deshabilitado) return;

    if (opcion.accion) {
      opcion.accion();
    }
    this.seleccionado.emit(opcion.id);
    this.cerrar(true);
  }

  alPulsarTecla(evento: KeyboardEvent): void {
    const total = this.opciones().length;
    if (total === 0) return;

    switch (evento.key) {
      case 'ArrowDown':
        evento.preventDefault();
        this.moverIndice((this.indiceActivo() + 1) % total);
        break;
      case 'ArrowUp':
        evento.preventDefault();
        this.moverIndice((this.indiceActivo() - 1 + total) % total);
        break;
      case 'Home':
        evento.preventDefault();
        this.moverIndice(0);
        break;
      case 'End':
        evento.preventDefault();
        this.moverIndice(total - 1);
        break;
      case 'Escape':
        evento.preventDefault();
        evento.stopPropagation();
        (evento as unknown as { _escapeTratado?: boolean })._escapeTratado = true;
        this.cerrar(true);
        break;
      case 'Tab':
        evento.preventDefault();
        this.cerrar(true);
        break;
      case 'Enter':
      case ' ': {
        evento.preventDefault();
        const actual = this.opciones()[this.indiceActivo()];
        if (actual && !actual.deshabilitado) {
          this.ejecutarOpcion(actual);
        }
        break;
      }
    }
  }

  private moverIndice(nuevoIndice: number): void {
    this.indiceActivo.set(nuevoIndice);
    this.enfocarOpcion(nuevoIndice);
  }

  private enfocarOpcion(indice: number): void {
    const panel =
      this.panelMenu()?.nativeElement ||
      document.querySelector(`[data-testid="${this.dataTestIdPanel() || 'menu-desplegable'}"]`);
    if (!panel) return;
    const items = panel.querySelectorAll('[role="menuitem"]') as NodeListOf<HTMLButtonElement>;
    if (items.length > indice && indice >= 0) {
      items[indice].focus();
    }
  }

  clasesOpcion(opcion: OpcionMenu, indice: number): string {
    const base =
      'min-h-11 px-3 py-2 rounded-sm flex items-center gap-2.5 w-full text-left text-body-md transition-colors cursor-pointer select-none';

    if (opcion.deshabilitado) {
      return `${base} opacity-50 cursor-not-allowed text-texto-2 pointer-events-none`;
    }

    if (opcion.destructivo) {
      const activo = this.indiceActivo() === indice ? 'bg-destructivo-suave' : '';
      return `${base} text-destructivo hover:bg-destructivo-suave focus:bg-destructivo-suave focus:outline-none ${activo}`;
    }

    const activo = this.indiceActivo() === indice ? 'bg-melocoton-suave' : '';
    return `${base} text-tinta hover:bg-melocoton-suave focus:bg-melocoton-suave focus:outline-none ${activo}`;
  }
}
