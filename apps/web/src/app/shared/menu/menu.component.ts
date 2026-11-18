import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  effect,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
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
 * Menú desplegable accesible según DESIGN.md §8.15 (T236, RF-135).
 * - Tarjeta con borde divisor, radio 12 px (rounded-md), sombra de menú (shadow-menu),
 *   relleno 6 px (p-1.5), ancho mínimo 150 px.
 * - Cada opción: alto mínimo 44 px, radio rounded-sm (8 px), texto body-md,
 *   icono opcional de 18 px en texto-2; activa con fondo melocoton-suave.
 * - Opción destructiva en destructivo y hover/focus en destructivo-suave.
 * - Patrón ARIA menu con navegación por flechas, Escape y foco devuelto al disparador.
 */
@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [IconoComponent],
  template: `
    <div class="relative inline-block text-left">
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

      <!-- Panel desplegable -->
      @if (abierto()) {
        <div
          #panelMenu
          role="menu"
          aria-orientation="vertical"
          tabindex="-1"
          [attr.data-testid]="dataTestIdPanel() || 'menu-desplegable'"
          (keydown)="alPulsarTecla($event)"
          [class]="clasesPanel()"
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
      }
    </div>
  `,
})
export class MenuComponent implements AfterViewInit {
  private readonly el = inject(ElementRef<HTMLElement>);

  readonly opciones = input<readonly OpcionMenu[]>([]);
  readonly iconoTrigger = input<string>('mas-acciones');
  readonly ariaLabelTrigger = input<string>('Acciones');
  readonly alineacion = input<'izquierda' | 'derecha'>('derecha');
  readonly dataTestIdPanel = input<string | undefined>(undefined);

  readonly seleccionado = output<string>();

  readonly abierto = model<boolean>(false);
  readonly indiceActivo = signal<number>(0);
  readonly abrirHaciaArriba = signal<boolean>(false);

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

  abrir(): void {
    const triggerEl = this.elementoDisparador || this.obtenerElementoTrigger();
    if (triggerEl) {
      const { espacioAbajo, espacioArriba } = this.calcularEspacioVertical(triggerEl);
      // El panel desplegable ocupa aproximadamente 150-160 px de alto.
      // Si hay menos de 170 px abajo y hay más espacio arriba, abrir hacia arriba para evitar recorte y solape con FAB.
      if (espacioAbajo < 170 && espacioArriba > espacioAbajo) {
        this.abrirHaciaArriba.set(true);
      } else {
        this.abrirHaciaArriba.set(false);
      }
    } else {
      this.abrirHaciaArriba.set(false);
    }

    this.abierto.set(true);
    this.sincronizarAtributosTrigger(true);
    this.indiceActivo.set(0);
    setTimeout(() => {
      this.enfocarOpcion(0);
    }, 0);
  }

  cerrar(devolverFoco = true): void {
    this.abierto.set(false);
    this.sincronizarAtributosTrigger(false);
    if (devolverFoco && this.elementoDisparador) {
      this.elementoDisparador.focus();
    }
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

  private calcularEspacioVertical(triggerEl: HTMLElement): { espacioAbajo: number; espacioArriba: number } {
    const rect = triggerEl.getBoundingClientRect();
    let limiteInferior = window.innerHeight;
    let limiteSuperior = 0;

    let parent = triggerEl.parentElement;
    while (parent && parent !== document.body) {
      const style = window.getComputedStyle(parent);
      const overflowY = style.overflowY;
      if (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'hidden') {
        const parentRect = parent.getBoundingClientRect();
        limiteInferior = Math.min(limiteInferior, parentRect.bottom);
        limiteSuperior = Math.max(limiteSuperior, parentRect.top);
        break;
      }
      parent = parent.parentElement;
    }

    const espacioAbajo = limiteInferior - rect.bottom;
    const espacioArriba = rect.top - limiteSuperior;
    return { espacioAbajo, espacioArriba };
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
        this.cerrar(false);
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
    const items = this.el.nativeElement.querySelectorAll('[role="menuitem"]') as NodeListOf<HTMLButtonElement>;
    if (items.length > indice && indice >= 0) {
      items[indice].focus();
    }
  }

  @HostListener('document:click', ['$event'])
  alHacerClickFuera(evento: MouseEvent): void {
    if (!this.abierto()) return;
    const target = evento.target as Node;
    if (!this.el.nativeElement.contains(target)) {
      this.cerrar(false);
    }
  }

  clasesPanel(): string {
    const posicionHorizontal = this.alineacion() === 'derecha' ? 'right-0' : 'left-0';
    const posicionVertical = this.abrirHaciaArriba() ? 'bottom-full mb-1' : 'top-full mt-1';
    return `absolute ${posicionHorizontal} ${posicionVertical} z-50 min-w-37.5 p-1.5 rounded-md bg-tarjeta border border-divisor shadow-menu flex flex-col focus:outline-none`;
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
