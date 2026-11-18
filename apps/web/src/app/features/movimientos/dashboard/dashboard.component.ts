import {
  Component,
  computed,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  Router,
  RouterOutlet,
  RoutesRecognized,
} from '@angular/router';
import { filter, map } from 'rxjs';

import type { TipoMovimiento } from '@gastos/shared';

import { AuthService } from '../../../core/auth/auth.service';
import { obtenerAnio, obtenerNombreMes } from '../../../shared/fechas';
import { ImportePipe } from '../../../shared/importe.pipe';
import { VentanaComponent } from '../../../shared/ventana/ventana.component';
import { MovimientosStore } from '../movimientos.store';
import { ListaComponent } from '../lista/lista.component';

/**
 * Pantalla principal y panel con indicadores de movimientos (T070, T129, T139, RF-030 a RF-036, RF-039).
 * Según DESIGN.md §12.5:
 * - Ingresos y gastos del mes sin signo en on-surface, precedidos de su flecha de color.
 * - Balance del mes como cifra protagonista con signo en on-surface.
 * - Fila del año con ingresos, gastos y balance del año.
 * - Si no hay movimientos en el periodo, muestra cero, nunca un hueco ni error (RF-032).
 */
function esRutaVentana(url: string): boolean {
  const rutaBase = (url || '').split('?')[0];
  return (
    rutaBase.startsWith('/movimientos/') ||
    rutaBase.startsWith('/perfil') ||
    rutaBase.startsWith('/categorias')
  );
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [ImportePipe, ListaComponent, RouterOutlet, VentanaComponent],
  template: `
    <div class="min-h-screen bg-surface font-body-md text-on-surface antialiased flex flex-col relative">
      <!-- Cabecera fija minimalista sin segundo avatar redundante (DESIGN.md §8) -->
      <header
        class="fixed top-0 inset-x-0 z-30 bg-surface/85 backdrop-blur-xl shadow-sm pt-safe"
      >
        <div class="h-16 px-margin flex items-center justify-between max-w-lg mx-auto">
          <h1 class="font-headline-sm text-headline-sm text-on-surface font-semibold">Cuentas claras</h1>
        </div>
      </header>

      <!-- Contenido principal centrado con margen mobile-first -->
      <main class="flex-1 flex flex-col relative w-full max-w-lg mx-auto px-margin pt-20 pb-safe">
        <!-- Saludo y acceso al menú de perfil (RF-034, RF-035, DESIGN.md §8) -->
        <section class="flex items-center justify-between py-space-sm mb-space-md relative">
          <div>
            <h2 class="font-headline-md text-headline-md text-on-surface">Hola, {{ nombre() }}</h2>
          </div>
          <div class="relative">
            <button
              type="button"
              aria-label="Menú de perfil"
              [attr.aria-expanded]="menuPerfilAbierto()"
              (click)="alternarMenuPerfil()"
              class="w-11 h-11 rounded-full bg-primary-fixed flex items-center justify-center text-primary font-headline-sm text-headline-sm transition-transform active:scale-95 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {{ inicial() }}
            </button>

            @if (menuPerfilAbierto()) {
              <div
                class="absolute right-0 mt-2 w-48 rounded-xl bg-surface-container-lowest shadow-lg py-1 z-50 border border-surface-container"
                role="menu"
              >
                <!-- Acceso a los datos personales del perfil (RF-034, RF-035, T100) -->
                <button
                  type="button"
                  (click)="irAPerfil()"
                  role="menuitem"
                  class="w-full text-left px-4 py-3 min-h-[44px] flex items-center text-body-md text-on-surface hover:bg-surface-container-low transition-colors"
                >
                  Mi perfil
                </button>
                <!-- Acceso a Mis categorías (RF-035, T166) -->
                <button
                  type="button"
                  (click)="irAMisCategorias()"
                  role="menuitem"
                  class="w-full text-left px-4 py-3 min-h-[44px] flex items-center text-body-md text-on-surface hover:bg-surface-container-low transition-colors"
                  data-testid="btn-mis-categorias"
                >
                  Mis categorías
                </button>
                <!-- Cerrar sesión: acción no destructiva (M2), tamaño táctil mínimo 44px (C6), navega a la landing (C4) -->
                <button
                  type="button"
                  (click)="cerrarSesion()"
                  role="menuitem"
                  class="w-full text-left px-4 py-3 min-h-[44px] flex items-center text-body-md text-on-surface hover:bg-surface-container-low transition-colors"
                >
                  Cerrar sesión
                </button>
              </div>
            }
          </div>
        </section>

        <!-- Tarjeta de indicadores de ingresos, gastos y balance (RF-030 a RF-033, RF-036, RF-039, DESIGN.md §12.5) -->
        <section
          aria-label="Indicadores de movimientos"
          class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md"
        >
          @if (errorResumen()) {
            <div class="flex flex-col items-center justify-center py-4 text-center gap-2">
              <p class="font-body-sm text-body-sm text-error">{{ errorResumen() }}</p>
              <button
                type="button"
                (click)="reintentarResumen()"
                class="min-h-[44px] min-w-[44px] inline-flex items-center justify-center px-4 font-label-md text-label-md text-primary underline focus:outline-none"
              >
                Reintentar
              </button>
            </div>
          } @else {
            <!-- Etiqueta del periodo (DESIGN.md §12.5) -->
            <span class="font-body-sm text-body-sm text-tertiary">
              {{ nombreMes() }}
            </span>

            <!-- Dos columnas separadas por divisor vertical (DESIGN.md §12.5) -->
            <div class="flex items-center justify-between">
              <!-- Columna izquierda: Ingresos arriba y Gastos debajo -->
              <div class="flex-1 flex flex-col gap-space-sm pr-space-md">
                <!-- Ingresos mes -->
                <div class="flex flex-col">
                  <span class="flex items-center gap-1 font-label-sm text-label-sm text-tertiary mb-space-xs">
                    <svg
                      class="w-3.5 h-3.5 text-secondary stroke-current fill-none stroke-[1.75]"
                      viewBox="0 0 24 24"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="17" y1="7" x2="7" y2="17" />
                      <polyline points="17 17 7 17 7 7" />
                    </svg>
                    Ingresos
                  </span>
                  <span
                    class="font-numeric-lg text-numeric-lg text-on-surface tabular-nums font-semibold"
                    data-testid="indicador-ingresos-mes"
                  >
                    {{ ingresosMes() | importe: moneda() }}
                  </span>
                </div>

                <!-- Gastos mes -->
                <div class="flex flex-col">
                  <span class="flex items-center gap-1 font-label-sm text-label-sm text-tertiary mb-space-xs">
                    <svg
                      class="w-3.5 h-3.5 text-primary stroke-current fill-none stroke-[1.75]"
                      viewBox="0 0 24 24"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="7" y1="17" x2="17" y2="7" />
                      <polyline points="7 7 17 7 17 17" />
                    </svg>
                    Gastos
                  </span>
                  <span
                    class="font-numeric-lg text-numeric-lg text-on-surface tabular-nums font-semibold"
                    data-testid="indicador-gastos-mes"
                  >
                    {{ gastosMes() | importe: moneda() }}
                  </span>
                </div>
              </div>

              <!-- Divisor vertical de 1px en surface-container -->
              <div class="w-[1px] bg-surface-container self-stretch"></div>

              <!-- Columna derecha: Balance como cifra protagonista con signo en on-surface (RF-030, RF-039) -->
              <div class="flex-1 flex flex-col items-end pl-space-md">
                <span class="font-label-sm text-label-sm text-tertiary mb-space-xs">
                  Balance
                </span>
                <span
                  class="font-display-lg text-display-lg text-on-surface tabular-nums font-semibold text-right"
                  data-testid="indicador-balance-mes"
                >
                  {{ balanceMes() | importe: moneda() : true }}
                </span>
              </div>
            </div>

            <!-- Divisor horizontal de 1px -->
            <div class="h-[1px] w-full bg-surface-container"></div>

            <!-- Fila del año (RF-036, DESIGN.md §12.5) -->
            <div class="flex items-center justify-between pt-space-xs">
              <div class="flex items-center gap-space-sm font-body-sm text-body-sm text-tertiary flex-wrap">
                <span class="font-medium text-tertiary">{{ anioActual() }}</span>
                <span class="flex items-center gap-1 tabular-nums" data-testid="indicador-ingresos-anio">
                  <svg
                    class="w-3 h-3 text-secondary stroke-current fill-none stroke-[1.75]"
                    viewBox="0 0 24 24"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="17" y1="7" x2="7" y2="17" />
                    <polyline points="17 17 7 17 7 7" />
                  </svg>
                  {{ ingresosAnio() | importe: moneda() }}
                </span>
                <span class="flex items-center gap-1 tabular-nums" data-testid="indicador-gastos-anio">
                  <svg
                    class="w-3 h-3 text-primary stroke-current fill-none stroke-[1.75]"
                    viewBox="0 0 24 24"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="7" y1="17" x2="17" y2="7" />
                    <polyline points="7 7 17 7 17 17" />
                  </svg>
                  {{ gastosAnio() | importe: moneda() }}
                </span>
              </div>
              <div class="text-right">
                <span
                  class="font-numeric-md text-numeric-md text-on-surface tabular-nums font-medium"
                  data-testid="indicador-balance-anio"
                >
                  {{ balanceAnio() | importe: moneda() : true }}
                </span>
              </div>
            </div>
          }
        </section>

        <!-- Contenedor para lista de movimientos y estados (RF-034, desarrollado en T071 y T072) -->
        <section aria-label="Lista de movimientos" class="mt-space-xl flex-1 flex flex-col pb-28">
          <app-lista-movimientos (cabeceraVisible)="alCambiarVisibilidadCabecera($event)" />
        </section>
      </main>

      <!-- Capa de fondo invisible para cerrar menú de alta al tocar fuera (DESIGN.md §12.7) -->
      @if (menuAltaAbierto()) {
        <div
          class="fixed inset-0 z-40 bg-transparent"
          (click)="cerrarMenuAlta()"
          data-testid="backdrop-menu-alta"
        ></div>
      }

      <!-- Contenedor del botón flotante y menú de opciones de alta (DESIGN.md §12.7, §13.3, RF-037, RF-177) -->
      <aside class="fixed right-5 bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] z-40 flex flex-col items-end">
        <!-- Botón de volver arriba (DESIGN.md §13.3, RF-177, RF-178, T207, H-03) -->
        @if (mostrarBotonVolverArriba()) {
          <button
            type="button"
            (click)="volverArriba()"
            aria-label="Volver arriba"
            class="w-11 h-11 rounded-full bg-surface-container-lowest shadow-lg flex items-center justify-center text-primary mb-3 mr-1.5 animate-fundido-150 motion-reduce:animate-none focus:outline-none focus:ring-2 focus:ring-primary z-50 active:scale-95"
            data-testid="btn-volver-arriba"
          >
            <svg
              class="w-5 h-5 stroke-current fill-none stroke-[1.75]"
              viewBox="0 0 24 24"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <line x1="12" y1="19" x2="12" y2="5"></line>
              <polyline points="5 12 12 5 19 12"></polyline>
            </svg>
          </button>
        }

        @if (menuAltaAbierto()) {
          <div
            class="flex flex-col items-end gap-[10px] mb-[10px] z-50"
            role="menu"
            aria-label="Opciones de alta"
            data-testid="menu-opciones-alta"
          >
            <!-- Píldora 1: Ingreso arriba (DESIGN.md §12.7) -->
            <button
              type="button"
              (click)="irAAlta('ingreso')"
              role="menuitem"
              class="min-h-[44px] h-11 px-5 rounded-full bg-surface-container-lowest shadow-lg flex items-center gap-2 font-label-md text-label-md text-on-surface hover:bg-surface-container-low transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary"
              data-testid="btn-alta-ingreso"
            >
              <svg
                class="w-4 h-4 text-secondary stroke-current fill-none stroke-[1.75]"
                viewBox="0 0 24 24"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <line x1="17" y1="7" x2="7" y2="17" />
                <polyline points="17 17 7 17 7 7" />
              </svg>
              Ingreso
            </button>

            <!-- Píldora 2: Gasto abajo, más cercana al pulgar (DESIGN.md §12.7) -->
            <button
              type="button"
              (click)="irAAlta('gasto')"
              role="menuitem"
              class="min-h-[44px] h-11 px-5 rounded-full bg-surface-container-lowest shadow-lg flex items-center gap-2 font-label-md text-label-md text-on-surface hover:bg-surface-container-low transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary"
              data-testid="btn-alta-gasto"
            >
              <svg
                class="w-4 h-4 text-primary stroke-current fill-none stroke-[1.75]"
                viewBox="0 0 24 24"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
              Gasto
            </button>
          </div>
        }

        <!-- Botón de acción flotante (FAB) (DESIGN.md §5, §12.7, RF-037) -->
        <button
          type="button"
          (click)="alternarMenuAlta()"
          [attr.aria-label]="menuAltaAbierto() ? 'Cerrar opciones de alta' : 'Añadir movimiento'"
          [attr.aria-expanded]="menuAltaAbierto()"
          aria-haspopup="menu"
          class="w-14 h-14 rounded-full bg-primary text-on-primary shadow-lg flex items-center justify-center transition-transform active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 z-50"
          data-testid="btn-fab-alta"
        >
          <svg
            class="w-7 h-7 stroke-current fill-none stroke-[1.75] transition-transform duration-200"
            viewBox="0 0 24 24"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            @if (menuAltaAbierto()) {
              <!-- Icono × al abrir (DESIGN.md §12.7) -->
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            } @else {
              <!-- Icono + al estar cerrado (DESIGN.md §12.7) -->
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            }
          </svg>
        </button>
      </aside>

      <!-- Salida de ventanas sobre la pantalla principal (RF-193, RF-194, RF-197, RF-198, D-41, T242) -->
      @if (rutaVentana()) {
        <app-ventana
          [titulo]="tituloVentana()"
          [ancho]="anchoVentana()"
          [mostrarVolver]="mostrarVolverVentana()"
          [textoVolver]="textoVolverVentana()"
          [focoEnPrimerCampo]="focoEnPrimerCampoVentana()"
          (cerrar)="cerrarVentana()"
          (volver)="volverVentana()"
          data-testid="ventana-modal"
        >
          <router-outlet (activate)="alActivarVentana($event)" (deactivate)="alDesactivarVentana()" />
        </app-ventana>
      }
    </div>
  `,
})
export class DashboardComponent implements OnInit, OnDestroy {
  private readonly authService = inject(AuthService);
  private readonly movimientosStore = inject(MovimientosStore);
  private readonly router = inject(Router);

  private readonly ventanaAbierta = signal<boolean>(esRutaVentana(this.router.url));

  private readonly subscripcionEnrutador = this.router.events.subscribe((e) => {
    if (e instanceof RoutesRecognized) {
      if (esRutaVentana(e.url)) {
        this.ventanaAbierta.set(true);
      }
    } else if (e instanceof NavigationEnd) {
      this.ventanaAbierta.set(esRutaVentana(e.urlAfterRedirects || e.url));
    } else if (e instanceof NavigationCancel) {
      this.ventanaAbierta.set(esRutaVentana(this.router.url));
    }
  });

  private readonly urlActual = toSignal(
    this.router.events.pipe(
      filter(
        (e): e is NavigationEnd | RoutesRecognized | NavigationCancel =>
          e instanceof NavigationEnd ||
          e instanceof RoutesRecognized ||
          e instanceof NavigationCancel,
      ),
      map((e) => {
        if (e instanceof NavigationCancel) return this.router.url;
        if (e instanceof RoutesRecognized) {
          if (esRutaVentana(e.url)) return e.url;
          return this.router.url;
        }
        return e.urlAfterRedirects || e.url;
      }),
    ),
    { initialValue: this.router.url },
  );

  readonly componenteActivo = signal<unknown>(null);

  readonly rutaVentana = computed<boolean>(() => this.ventanaAbierta());

  readonly tituloVentana = computed<string>(() => {
    const comp = this.componenteActivo() as {
      titulo?: () => string;
      tituloVista?: () => string;
    } | null;
    if (comp) {
      if (typeof comp.titulo === 'function') {
        const t = comp.titulo();
        if (t) return t;
      }
      if (typeof comp.tituloVista === 'function') {
        const t = comp.tituloVista();
        if (t) return t;
      }
    }
    const fullUrl = this.urlActual() || this.router.url || '';
    const url = fullUrl.split('?')[0];
    const params = fullUrl.split('?')[1] ?? '';

    if (url === '/categorias/nueva') {
      return 'Nueva categoría';
    }
    if (url.startsWith('/categorias')) {
      return 'Mis categorías';
    }
    if (url.startsWith('/perfil')) {
      return 'Mi perfil';
    }
    if (url === '/movimientos/nuevo') {
      const esIngreso = params.includes('tipo=ingreso');
      return esIngreso ? 'Nuevo ingreso' : 'Nuevo gasto';
    }
    return '';
  });

  readonly anchoVentana = computed<'normal' | 'ancho'>(() => {
    const url = (this.urlActual() || this.router.url || '').split('?')[0];
    return url.startsWith('/categorias') ? 'ancho' : 'normal';
  });

  readonly mostrarVolverVentana = computed<boolean>(() => {
    const url = (this.urlActual() || this.router.url || '').split('?')[0];
    return url === '/categorias/nueva';
  });

  readonly textoVolverVentana = computed<string>(() => {
    return 'Volver a Mis categorías';
  });

  readonly focoEnPrimerCampoVentana = computed<boolean>(() => {
    const url = (this.urlActual() || this.router.url || '').split('?')[0];
    return url === '/movimientos/nuevo' || url === '/categorias/nueva';
  });

  readonly menuPerfilAbierto = signal<boolean>(false);
  readonly menuAltaAbierto = signal<boolean>(false);
  readonly cabeceraListaVisible = signal<boolean>(true);
  readonly mostrarBotonVolverArriba = computed<boolean>(
    () => !this.cabeceraListaVisible() && !this.menuAltaAbierto(),
  );

  readonly usuario = this.authService.usuarioActual;
  readonly nombre = computed(() => this.usuario()?.nombre ?? 'Usuario');
  readonly inicial = computed(() =>
    (this.usuario()?.nombre?.trim().charAt(0) || 'U').toUpperCase(),
  );
  readonly moneda = computed(
    () => this.usuario()?.codMoneda ?? this.movimientosStore.codMoneda(),
  );

  readonly ingresosMes = this.movimientosStore.ingresosMes;
  readonly gastosMes = this.movimientosStore.gastosMes;
  readonly balanceMes = this.movimientosStore.balanceMes;
  readonly ingresosAnio = this.movimientosStore.ingresosAnio;
  readonly gastosAnio = this.movimientosStore.gastosAnio;
  readonly balanceAnio = this.movimientosStore.balanceAnio;
  readonly cargandoResumen = this.movimientosStore.cargandoResumen;
  readonly errorResumen = this.movimientosStore.errorResumen;

  readonly nombreMes = signal(obtenerNombreMes());
  readonly anioActual = signal(obtenerAnio());

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.rutaVentana()) {
      return;
    }
    this.cerrarMenuAlta();
    this.cerrarMenuPerfil();
  }

  alActivarVentana(componente: unknown): void {
    this.componenteActivo.set(componente);
  }

  alDesactivarVentana(): void {
    this.componenteActivo.set(null);
  }

  cerrarVentana(): void {
    void this.router.navigate(['/movimientos']);
  }

  volverVentana(): void {
    void this.router.navigate(['/categorias']);
  }

  ngOnInit(): void {
    void this.movimientosStore.cargarResumen();
    void this.movimientosStore.cargarPrimerBloque();
  }

  ngOnDestroy(): void {
    this.subscripcionEnrutador.unsubscribe();
  }

  alternarMenuPerfil(): void {
    this.cerrarMenuAlta();
    this.menuPerfilAbierto.update((abierto) => !abierto);
  }

  cerrarMenuPerfil(): void {
    this.menuPerfilAbierto.set(false);
  }

  alternarMenuAlta(): void {
    this.cerrarMenuPerfil();
    this.menuAltaAbierto.update((abierto) => !abierto);
  }

  cerrarMenuAlta(): void {
    this.menuAltaAbierto.set(false);
  }

  irAAlta(tipo: TipoMovimiento): void {
    this.cerrarMenuAlta();
    void this.router.navigate(['/movimientos/nuevo'], {
      queryParams: { tipo },
    });
  }

  irAPerfil(): void {
    this.cerrarMenuPerfil();
    void this.router.navigate(['/perfil']);
  }

  irAMisCategorias(): void {
    this.cerrarMenuPerfil();
    void this.router.navigate(['/categorias']);
  }

  cerrarSesion(): void {
    this.cerrarMenuPerfil();
    this.authService.cerrarSesion().subscribe(() => {
      void this.router.navigate(['/']);
    });
  }

  reintentarResumen(): void {
    void this.movimientosStore.reintentarResumen();
  }

  alCambiarVisibilidadCabecera(visible: boolean): void {
    this.cabeceraListaVisible.set(visible);
  }

  volverArriba(): void {
    const reducirMovimiento =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (typeof window !== 'undefined') {
      window.scrollTo({
        top: 0,
        behavior: reducirMovimiento ? 'auto' : 'smooth',
      });
    }
  }
}
