import {
  Component,
  computed,
  effect,
  ElementRef,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  signal,
  viewChild,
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
import type { EChartsCoreOption } from 'echarts/core';

import { AuthService } from '../../../core/auth/auth.service';
import { VistaService } from '../../../core/ui/vista.service';
import { obtenerAnio, obtenerNombreMes } from '../../../shared/fechas';
import { GraficoComponent } from '../../../shared/grafico/grafico.component';
import { IconoComponent } from '../../../shared/iconos';
import { ImportePipe } from '../../../shared/importe.pipe';
import { LogoComponent } from '../../../shared/logo/logo.component';
import { MenuComponent, type OpcionMenu } from '../../../shared/menu/menu.component';
import { VentanaComponent } from '../../../shared/ventana/ventana.component';
import { MovimientosStore } from '../movimientos.store';
import { AnalisisStore } from '../analisis.store';
import { ListaComponent } from '../lista/lista.component';
import { AnalisisMovimientosComponent } from './analisis-movimientos.component';

/**
 * Pantalla principal y panel con indicadores de movimientos (T070, T129, T139, T246, RF-030 a RF-036, RF-039, RF-188).
 * Cabecera según DESIGN.md §8.1 con logotipo de Punto Claro, saludo y avatar con menú de la cuenta (§8.15).
 */
function esRutaVentana(url: string): boolean {
  const rutaBase = (url || '').split('?')[0];
  return (
    rutaBase.startsWith('/movimientos/') ||
    rutaBase.startsWith('/perfil') ||
    rutaBase.startsWith('/categorias') ||
    rutaBase.startsWith('/recurrentes')
  );
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    AnalisisMovimientosComponent,
    GraficoComponent,
    IconoComponent,
    ImportePipe,
    ListaComponent,
    LogoComponent,
    MenuComponent,
    RouterOutlet,
    VentanaComponent,
  ],
  template: `
    <!-- En escritorio ocupa el alto de la ventana y solo se desplaza si las columnas no caben con su mínimo (DESIGN.md §9.1, AJ-14) -->
    <div data-testid="pantalla-principal" class="min-h-screen lg:h-screen lg:overflow-y-auto bg-lienzo lg:bg-fondo-escritorio text-body-md text-tinta antialiased flex flex-col relative">
      <!-- Cabecera de DESIGN.md §8.1 en las dos vistas (RF-188, RF-035, T246) -->
      <!-- lg:max-w-[1440px]: anchura máxima de contenido en escritorio según DESIGN.md §5.3 -->
      <header class="w-full max-w-lg lg:max-w-[1440px] mx-auto px-4 lg:px-10 pt-safe pt-2 flex-none">
        <!-- Arriba, centrados: logotipo de 26 px (móvil) / 30 px (escritorio) y «Punto Claro» -->
        <div class="flex items-center justify-center py-2 lg:py-3">
          <app-logo />
        </div>

        <!-- Debajo: a la izquierda «Hola, {nombre}» en headline-sm y a la derecha el avatar -->
        <div class="flex items-center justify-between py-1 lg:py-2">
          <h1 class="text-headline-sm font-semibold text-tinta">Hola, {{ nombre() }}</h1>
          <app-menu
            [opciones]="opcionesMenuCuenta"
            alineacion="derecha"
          >
            <button
              trigger
              type="button"
              aria-label="Menú de la cuenta"
              class="w-11 h-11 min-w-11 min-h-11 rounded-full bg-melocoton flex items-center justify-center text-label-md font-bold text-tinta transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-tinta cursor-pointer"
            >
              {{ inicial() }}
            </button>
          </app-menu>
        </div>
      </header>

      <!-- Contenido principal: centrado en móvil, 1440px en escritorio (DESIGN.md §5.3) -->
      <main class="flex-1 flex flex-col relative w-full max-w-lg lg:max-w-[1440px] mx-auto px-4 lg:px-10 pt-2 pb-safe lg:pt-3 lg:pb-5">
        <!-- Tarjeta de indicadores de movimientos (RF-030, RF-031, RF-032, RF-036, RF-038, RF-039, T247, DESIGN.md §8.2) -->
        <section
          aria-label="Indicadores de movimientos"
          class="bg-tarjeta rounded-xl border border-divisor overflow-hidden flex flex-col flex-none"
        >
          @if (errorResumen()) {
            <div class="flex flex-col items-center justify-center py-6 px-4 text-center gap-2">
              <p class="text-body-sm text-texto-2">{{ errorResumen() }}</p>
              <button
                type="button"
                (click)="reintentarResumen()"
                class="min-h-11 min-w-11 inline-flex items-center justify-center px-4 text-label-md text-tinta underline focus-visible:outline-2 focus-visible:outline-tinta cursor-pointer"
              >
                Reintentar
              </button>
            </div>
          } @else {
            <!-- Parte superior: Año (con más peso visual que el mes) -->
            <div class="p-4 lg:py-4 lg:px-6 flex flex-col gap-2">
              <span class="text-label-sm text-texto-2 font-semibold">{{ anioActual() }}</span>

              <div class="flex items-center justify-between lg:justify-start lg:gap-6">
                <!-- Cifras del año: Ingresos y Gastos -->
                <div class="flex flex-col gap-2 lg:pr-6">
                  <!-- Ingresos año -->
                  <div class="flex flex-col">
                    <span class="inline-flex items-center gap-1 text-label-sm text-texto-2 font-semibold">
                      <app-icono nombre="ingreso" clase="size-3.5 text-ingreso shrink-0" />
                      Ingresos
                    </span>
                    <span
                      class="text-numeric-lg text-tinta tabular-nums font-semibold"
                      data-testid="indicador-ingresos-anio"
                    >
                      {{ ingresosAnio() | importe: moneda() }}
                    </span>
                  </div>

                  <!-- Gastos año -->
                  <div class="flex flex-col">
                    <span class="inline-flex items-center gap-1 text-label-sm text-texto-2 font-semibold">
                      <app-icono nombre="gasto" clase="size-3.5 text-gasto shrink-0" />
                      Gastos
                    </span>
                    <span
                      class="text-numeric-lg text-tinta tabular-nums font-semibold"
                      data-testid="indicador-gastos-anio"
                    >
                      {{ gastosAnio() | importe: moneda() }}
                    </span>
                  </div>
                </div>

                <!-- Divisor vertical en escritorio -->
                <div class="hidden lg:block w-px bg-divisor self-stretch"></div>

                <!-- Balance año -->
                <div class="flex flex-col items-end lg:items-start pl-4 lg:pl-0">
                  <span class="text-label-sm text-texto-2 font-semibold">
                    Balance
                  </span>
                  <span
                    class="text-display-md lg:text-display-lg text-tinta tabular-nums font-bold text-right lg:text-left"
                    data-testid="indicador-balance-anio"
                  >
                    {{ balanceAnio() | importe: moneda() : true }}
                  </span>
                </div>

                <!-- Minigráfico del año (solo en escritorio, RF-206, DESIGN.md §8.22) -->
                @if (vistaService.esEscritorio()) {
                  <div
                    class="hidden lg:flex items-center justify-center flex-1 min-w-[160px] max-w-[260px] h-[72px]"
                    data-testid="minigrafico-anio"
                    aria-hidden="true"
                  >
                    @if (cargandoMinigrafico()) {
                      <div
                        class="w-full h-full bg-lienzo rounded-md border border-divisor/30"
                        data-testid="marcador-minigrafico"
                        aria-hidden="true"
                      ></div>
                    } @else if (!errorMinigrafico()) {
                      @defer (on viewport) {
                        @if (opcionesMinigrafico(); as opciones) {
                          <app-grafico
                            [opciones]="opciones"
                            [conFoco]="false"
                            class="w-full h-full"
                          />
                        }
                      } @placeholder {
                        <div class="w-full h-full" aria-hidden="true"></div>
                      }
                    }
                  </div>
                }

                <!-- Divisor vertical en escritorio para el ranking (DESIGN.md §8.2, §8.3) -->
                <div class="hidden lg:block w-px bg-divisor self-stretch"></div>

                <!-- Grupos con más gasto (solo en escritorio, RF-192, RN-025, DESIGN.md §8.3) -->
                <div
                  class="hidden lg:flex flex-col gap-2 justify-center pl-2"
                  data-testid="ranking-grupos-gasto"
                >
                  <h2 class="text-label-sm text-texto-2 font-semibold">Grupos con más gasto</h2>
                  @if (cargandoRanking()) {
                    <div
                      class="h-24 w-44 bg-lienzo rounded-md border border-divisor/30"
                      data-testid="marcador-ranking-grupos"
                      aria-hidden="true"
                    ></div>
                  } @else if (errorRanking(); as error) {
                    <div class="flex flex-col items-start gap-1" data-testid="error-ranking-grupos">
                      <p class="text-body-sm text-texto-2">{{ error }}</p>
                      <button
                        type="button"
                        (click)="reintentarRanking()"
                        class="min-h-11 inline-flex items-center text-label-md text-tinta underline focus-visible:outline-2 focus-visible:outline-tinta cursor-pointer"
                      >
                        Reintentar
                      </button>
                    </div>
                  } @else if (gruposMasGasto().length > 0) {
                    <ol class="flex flex-col gap-1.5" data-testid="lista-ranking-grupos">
                      @for (grupo of gruposMasGasto(); track grupo.posicion) {
                        <li class="flex items-center gap-2.5">
                          <span
                            class="size-5.5 rounded-sm flex items-center justify-center text-caption font-bold text-tinta shrink-0"
                            [class.bg-melocoton]="grupo.posicion === 1"
                            [class.bg-melocoton-suave]="grupo.posicion > 1"
                          >
                            {{ grupo.posicion }}
                          </span>
                          <span class="text-body-md font-medium text-tinta truncate">{{ grupo.nombre }}</span>
                        </li>
                      }
                    </ol>
                  } @else {
                    <p class="text-body-sm text-texto-2" data-testid="ranking-sin-gastos">
                      Aún no hay gastos este año.
                    </p>
                  }
                </div>
              </div>
            </div>

            <!-- Divisor horizontal -->
            <div class="h-px w-full bg-divisor"></div>

            <!-- Parte inferior: Mes (fondo lienzo) -->
            <div class="p-4 lg:px-6 lg:py-3 bg-lienzo flex flex-col gap-2">
              <span class="text-label-sm text-texto-2 font-semibold">{{ nombreMes() }}</span>

              <div class="flex items-center justify-between lg:justify-start lg:gap-6">
                <!-- Cifras mes: en móvil cada una con etiqueta a la izquierda e importe a la derecha; en escritorio en fila -->
                <div class="flex flex-col lg:flex-row gap-2 lg:gap-6 lg:pr-6">
                  <!-- Ingresos mes -->
                  <div class="flex items-center justify-between lg:flex-col lg:items-start gap-4 lg:gap-0">
                    <span class="inline-flex items-center gap-1 text-label-sm text-texto-2 font-semibold">
                      <app-icono nombre="ingreso" clase="size-3.5 text-ingreso shrink-0" />
                      Ingresos
                    </span>
                    <span
                      class="text-numeric-md text-tinta tabular-nums font-semibold"
                      data-testid="indicador-ingresos-mes"
                    >
                      {{ ingresosMes() | importe: moneda() }}
                    </span>
                  </div>

                  <!-- Gastos mes -->
                  <div class="flex items-center justify-between lg:flex-col lg:items-start gap-4 lg:gap-0">
                    <span class="inline-flex items-center gap-1 text-label-sm text-texto-2 font-semibold">
                      <app-icono nombre="gasto" clase="size-3.5 text-gasto shrink-0" />
                      Gastos
                    </span>
                    <span
                      class="text-numeric-md text-tinta tabular-nums font-semibold"
                      data-testid="indicador-gastos-mes"
                    >
                      {{ gastosMes() | importe: moneda() }}
                    </span>
                  </div>
                </div>

                <!-- Divisor vertical en escritorio -->
                <div class="hidden lg:block w-px bg-divisor self-stretch"></div>

                <!-- Balance mes -->
                <div class="flex flex-col items-end lg:items-start pl-4 lg:pl-0">
                  <span class="text-label-sm text-texto-2 font-semibold">
                    Balance
                  </span>
                  <span
                    class="text-numeric-lg text-tinta tabular-nums font-semibold text-right lg:text-left"
                    data-testid="indicador-balance-mes"
                  >
                    {{ balanceMes() | importe: moneda() : true }}
                  </span>
                </div>

                <!-- Espacio complementario en escritorio -->
                <div class="hidden lg:block flex-1 min-w-0"></div>
              </div>
            </div>
          }
        </section>

        <!-- Selector Movimientos | Análisis: solo en móvil (RF-190, DESIGN.md §8.4, T249) -->
        @if (!vistaService.esEscritorio()) {
          <div
            class="w-full p-1 bg-tarjeta border border-divisor rounded-full flex my-3 shrink-0"
            role="tablist"
            aria-label="Vistas principales"
            (keydown)="alPulsarTeclaPestanas($event)"
            data-testid="selector-pestanas-movil"
          >
            <button
              type="button"
              role="tab"
              id="tab-movimientos"
              aria-controls="panel-movimientos"
              [attr.aria-selected]="pestanaMovil() === 'movimientos'"
              [tabindex]="pestanaMovil() === 'movimientos' ? 0 : -1"
              (click)="seleccionarPestana('movimientos')"
              class="flex-1 min-h-11 py-2 rounded-full text-label-md font-semibold transition-colors cursor-pointer select-none text-center"
              [class.bg-tinta]="pestanaMovil() === 'movimientos'"
              [class.text-sobre-tinta]="pestanaMovil() === 'movimientos'"
              [class.text-tinta]="pestanaMovil() !== 'movimientos'"
              [class.bg-transparent]="pestanaMovil() !== 'movimientos'"
            >
              Movimientos
            </button>
            <button
              type="button"
              role="tab"
              id="tab-analisis"
              aria-controls="panel-analisis"
              [attr.aria-selected]="pestanaMovil() === 'analisis'"
              [tabindex]="pestanaMovil() === 'analisis' ? 0 : -1"
              (click)="seleccionarPestana('analisis')"
              class="flex-1 min-h-11 py-2 rounded-full text-label-md font-semibold transition-colors cursor-pointer select-none text-center"
              [class.bg-tinta]="pestanaMovil() === 'analisis'"
              [class.text-sobre-tinta]="pestanaMovil() === 'analisis'"
              [class.text-tinta]="pestanaMovil() !== 'analisis'"
              [class.bg-transparent]="pestanaMovil() !== 'analisis'"
            >
              Análisis
            </button>
          </div>
        }

        <!-- Paneles principales: en móvil uno u otro según selector; en escritorio ambos en 2 columnas (1,15 : 1 según DESIGN.md §5.3) -->
        <!-- Proporción 1,15 : 1 entre columnas de lista y análisis según especificación DESIGN.md §5.3 -->
        <!-- Alto de 400 a 640 px en escritorio (DESIGN.md §9.1, AJ-13, AJ-14) -->
        <div
          data-testid="columnas-principales"
          class="flex-1 flex flex-col lg:min-h-100 lg:max-h-160 lg:grid lg:grid-cols-[1.15fr_1fr] lg:gap-5 mt-3 lg:mt-4 lg:overflow-hidden"
        >
          <!-- Columna izquierda / Panel de movimientos (RF-191) -->
          <section
            id="panel-movimientos"
            [attr.role]="vistaService.esEscritorio() ? 'region' : 'tabpanel'"
            [attr.aria-labelledby]="vistaService.esEscritorio() ? null : 'tab-movimientos'"
            [attr.aria-label]="vistaService.esEscritorio() ? 'Lista de movimientos' : null"
            class="flex-1 flex flex-col min-h-0 pb-28 lg:pb-0 lg:h-full lg:overflow-hidden lg:bg-tarjeta lg:rounded-xl lg:border lg:border-divisor lg:relative"
            [class.hidden]="!vistaService.esEscritorio() && pestanaMovil() !== 'movimientos'"
            data-testid="panel-movimientos"
          >
            <app-lista-movimientos
              class="flex-1 flex flex-col min-h-0 lg:h-full"
              (cabeceraVisible)="alCambiarVisibilidadCabecera($event)"
            />

            <!-- Capa de fondo invisible para cerrar menú de alta al tocar fuera (DESIGN.md §8.7, §12.7) -->
            @if (menuAltaAbierto()) {
              <div
                class="fixed inset-0 z-40 bg-transparent"
                (click)="cerrarMenuAlta()"
                data-testid="backdrop-menu-alta"
              ></div>
            }

            <!-- Botones flotantes: fijos a la pantalla en móvil (a 20 px) y dentro de la tarjeta de la lista en escritorio (a 18 px) (DESIGN.md §8.7, RF-037, RF-177, RF-178, RF-190, RF-191) -->
            <!-- bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))]: separación inferior fija de 20 px respetando el área segura según DESIGN.md §5.3 -->
            @if (vistaService.esEscritorio() || pestanaMovil() === 'movimientos') {
              <aside
                class="fixed right-5 bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] lg:absolute lg:right-4.5 lg:bottom-4.5 z-40 flex flex-col items-end"
              >
                <!-- Botón de volver arriba (DESIGN.md §8.7, RF-177, RF-178) -->
                @if (mostrarBotonVolverArriba()) {
                  <button
                    type="button"
                    (click)="volverArriba()"
                    aria-label="Volver arriba"
                    class="w-11 h-11 size-11 rounded-full bg-tarjeta border border-borde shadow-flotante-suave flex items-center justify-center text-tinta mb-3 mr-1.5 animate-fundido-150 motion-reduce:animate-none focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta z-50 active:scale-95 transition-transform"
                    data-testid="btn-volver-arriba"
                  >
                    <app-icono nombre="volver-arriba" clase="size-5 text-tinta" />
                  </button>
                }

                @if (menuAltaAbierto()) {
                  <div
                    class="flex flex-col items-end gap-2.5 mb-2.5 z-50"
                    role="menu"
                    aria-label="Opciones de alta"
                    data-testid="menu-opciones-alta"
                  >
                    <!-- Píldora 1: Ingreso arriba (DESIGN.md §8.7) -->
                    <button
                      type="button"
                      (click)="irAAlta('ingreso')"
                      role="menuitem"
                      class="min-h-11 h-11 px-5 rounded-full bg-tarjeta border border-borde shadow-flotante-suave flex items-center gap-2 text-label-md font-medium text-tinta hover:bg-melocoton-suave transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
                      data-testid="btn-alta-ingreso"
                    >
                      <app-icono nombre="ingreso" clase="size-4 text-ingreso shrink-0" class="text-ingreso" />
                      Ingreso
                    </button>

                    <!-- Píldora 2: Gasto abajo (DESIGN.md §8.7) -->
                    <button
                      type="button"
                      (click)="irAAlta('gasto')"
                      role="menuitem"
                      class="min-h-11 h-11 px-5 rounded-full bg-tarjeta border border-borde shadow-flotante-suave flex items-center gap-2 text-label-md font-medium text-tinta hover:bg-melocoton-suave transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
                      data-testid="btn-alta-gasto"
                    >
                      <app-icono nombre="gasto" clase="size-4 text-gasto shrink-0" class="text-gasto" />
                      Gasto
                    </button>
                  </div>
                }

                <!-- Botón de acción flotante (FAB) (DESIGN.md §8.7, RF-037) -->
                <button
                  #btnFabAlta
                  type="button"
                  (click)="alternarMenuAlta()"
                  [attr.aria-label]="menuAltaAbierto() ? 'Cerrar opciones de alta' : 'Añadir movimiento'"
                  [attr.aria-expanded]="menuAltaAbierto()"
                  aria-haspopup="menu"
                  class="w-14 h-14 size-14 rounded-full bg-tinta text-sobre-tinta shadow-flotante flex items-center justify-center transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta z-50"
                  data-testid="btn-fab-alta"
                >
                  @if (menuAltaAbierto()) {
                    <app-icono nombre="cerrar" clase="size-6.5 text-sobre-tinta" />
                  } @else {
                    <app-icono nombre="anadir" clase="size-6.5 text-sobre-tinta" />
                  }
                </button>
              </aside>
            }
          </section>

          <!-- Columna derecha / Panel de análisis (RF-189, DESIGN.md §8.6) -->
          <section
            id="panel-analisis"
            [attr.role]="vistaService.esEscritorio() ? 'region' : 'tabpanel'"
            [attr.aria-labelledby]="vistaService.esEscritorio() ? null : 'tab-analisis'"
            [attr.aria-label]="vistaService.esEscritorio() ? 'Análisis de movimientos' : null"
            class="flex flex-col gap-4 pb-28 lg:pb-0 lg:h-full lg:overflow-hidden lg:bg-tarjeta lg:rounded-xl lg:border lg:border-divisor lg:p-6"
            [class.hidden]="!vistaService.esEscritorio() && pestanaMovil() !== 'analisis'"
            data-testid="panel-analisis"
          >
            <h2 class="text-headline-md font-bold text-tinta">Análisis de movimientos</h2>
            <app-analisis-movimientos class="flex-1 flex flex-col min-h-0" />
          </section>
        </div>
      </main>

      <!-- Salida de ventanas sobre la pantalla principal (RF-193, RF-194, RF-197, RF-198, D-41, T242) -->
      @if (rutaVentana()) {
        <app-ventana
          [titulo]="tituloVentana()"
          [marcaTipo]="marcaTipoVentana()"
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
  private readonly analisisStore = inject(AnalisisStore);
  private readonly router = inject(Router);

  private readonly ventanaAbierta = signal<boolean>(esRutaVentana(this.router.url));
  private readonly urlReconocida = signal<string>(this.router.url);

  private readonly subscripcionEnrutador = this.router.events.subscribe((e) => {
    if (e instanceof RoutesRecognized) {
      this.urlReconocida.set(e.url);
      if (esRutaVentana(e.url)) {
        this.ventanaAbierta.set(true);
      }
    } else if (e instanceof NavigationEnd) {
      this.urlReconocida.set(e.urlAfterRedirects || e.url);
      this.ventanaAbierta.set(esRutaVentana(e.urlAfterRedirects || e.url));
    } else if (e instanceof NavigationCancel) {
      this.urlReconocida.set(this.router.url);
      this.ventanaAbierta.set(esRutaVentana(this.router.url));
    }
  });

  private readonly urlActual = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects || e.url),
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
    if (url === '/recurrentes/nuevo') {
      return 'Nuevo recurrente';
    }
    if (url.startsWith('/recurrentes/') && url.endsWith('/editar')) {
      return 'Editar recurrente';
    }
    if (url.startsWith('/recurrentes')) {
      return 'Mis recurrentes';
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

  readonly marcaTipoVentana = computed<{ tipo: 'gasto' | 'ingreso'; texto: string } | null>(() => {
    const comp = this.componenteActivo() as {
      marcaTipo?: () => { tipo: 'gasto' | 'ingreso'; texto: string } | null;
      tipoMovimiento?: () => 'gasto' | 'ingreso';
    } | null;
    if (comp) {
      if (typeof comp.marcaTipo === 'function') {
        const m = comp.marcaTipo();
        if (m) return m;
      }
      if (typeof comp.tipoMovimiento === 'function') {
        const t = comp.tipoMovimiento();
        if (t === 'ingreso' || t === 'gasto') {
          return { tipo: t, texto: t === 'ingreso' ? 'Ingreso' : 'Gasto' };
        }
      }
    }
    const fullUrl = this.urlActual() || this.router.url || '';
    if (fullUrl.includes('/movimientos')) {
      const esIngreso = fullUrl.includes('tipo=ingreso');
      return { tipo: esIngreso ? 'ingreso' : 'gasto', texto: esIngreso ? 'Ingreso' : 'Gasto' };
    }
    return null;
  });

  readonly anchoVentana = computed<'normal' | 'ancho'>(() => {
    const url = (this.urlActual() || this.router.url || '').split('?')[0];
    return url.startsWith('/categorias') || url.startsWith('/recurrentes') ? 'ancho' : 'normal';
  });

  readonly mostrarVolverVentana = computed<boolean>(() => {
    const url = (this.urlActual() || this.router.url || '').split('?')[0];
    return (
      url === '/categorias/nueva' ||
      url === '/recurrentes/nuevo' ||
      (url.startsWith('/recurrentes/') && url.endsWith('/editar'))
    );
  });

  readonly textoVolverVentana = computed<string>(() => {
    const url = (this.urlActual() || this.router.url || '').split('?')[0];
    return url.startsWith('/recurrentes')
      ? 'Volver a Mis recurrentes'
      : 'Volver a Mis categorías';
  });

  readonly focoEnPrimerCampoVentana = computed<boolean>(() => {
    const url = (this.urlReconocida() || this.urlActual() || this.router.url || '').split('?')[0];
    return (
      url === '/movimientos/nuevo' ||
      url === '/categorias/nueva' ||
      url === '/recurrentes/nuevo'
    );
  });

  readonly vistaService = inject(VistaService);
  readonly menuCuenta = viewChild(MenuComponent);
  readonly listaComponent = viewChild(ListaComponent);
  readonly ventanaModal = viewChild(VentanaComponent);
  readonly btnFabAlta = viewChild<ElementRef<HTMLButtonElement>>('btnFabAlta');
  readonly menuPerfilAbierto = computed<boolean>(
    () => this.menuCuenta()?.abierto() ?? false,
  );

  readonly opcionesMenuCuenta: readonly OpcionMenu[] = [
    {
      id: 'perfil',
      etiqueta: 'Mi perfil',
      icono: 'perfil',
      accion: () => this.irAPerfil(),
    },
    {
      id: 'categorias',
      etiqueta: 'Mis categorías',
      icono: 'mis-categorias',
      accion: () => this.irAMisCategorias(),
    },
    {
      id: 'recurrentes',
      etiqueta: 'Mis recurrentes',
      icono: 'recurrente',
      accion: () => this.irAMisRecurrentes(),
    },
    {
      id: 'cerrar-sesion',
      etiqueta: 'Cerrar sesión',
      icono: 'cerrar-sesion',
      accion: () => this.cerrarSesion(),
    },
  ];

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
  readonly cargandoMinigrafico = this.analisisStore.cargandoMinigrafico;
  readonly errorMinigrafico = this.analisisStore.errorMinigrafico;
  readonly cargandoRanking = this.analisisStore.cargandoRanking;
  readonly errorRanking = this.analisisStore.errorRanking;

  readonly nombreMes = signal(obtenerNombreMes());
  readonly anioActual = signal(obtenerAnio());
  readonly gruposMasGasto = computed(() => {
    const grupos = this.analisisStore.gruposRanking();
    return grupos.slice(0, 5).map((g, idx) => ({
      posicion: idx + 1,
      nombre: g.dscCategoria,
      codCategoria: g.codCategoria,
    }));
  });
  readonly pestanaMovil = signal<'movimientos' | 'analisis'>('movimientos');

  constructor() {
    let anteriorEscritorio = this.vistaService.esEscritorio();
    effect(() => {
      const actualEscritorio = this.vistaService.esEscritorio();
      if (anteriorEscritorio && !actualEscritorio) {
        // Al volver a móvil se muestra «Movimientos» (DESIGN.md §13.3)
        this.pestanaMovil.set('movimientos');
      }
      anteriorEscritorio = actualEscritorio;
    });
  }

  seleccionarPestana(pestana: 'movimientos' | 'analisis'): void {
    this.pestanaMovil.set(pestana);
  }

  alPulsarTeclaPestanas(evento: KeyboardEvent): void {
    if (evento.key === 'ArrowRight' || evento.key === 'ArrowDown') {
      evento.preventDefault();
      this.seleccionarPestana('analisis');
      if (typeof document !== 'undefined') {
        const tabAnalisis = document.getElementById('tab-analisis');
        tabAnalisis?.focus();
      }
    } else if (evento.key === 'ArrowLeft' || evento.key === 'ArrowUp') {
      evento.preventDefault();
      this.seleccionarPestana('movimientos');
      if (typeof document !== 'undefined') {
        const tabMovimientos = document.getElementById('tab-movimientos');
        tabMovimientos?.focus();
      }
    }
  }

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
    if (this.vistaService.esEscritorio() && this.focoEnPrimerCampoVentana()) {
      queueMicrotask(() => {
        this.ventanaModal()?.establecerFocoInicial();
      });
    }
  }

  alDesactivarVentana(): void {
    this.componenteActivo.set(null);
  }

  cerrarVentana(): void {
    void this.router.navigate(['/movimientos']);
  }

  volverVentana(): void {
    const url = (this.urlActual() || this.router.url || '').split('?')[0];
    if (url.startsWith('/recurrentes')) {
      void this.router.navigate(['/recurrentes']);
      return;
    }
    void this.router.navigate(['/categorias']);
  }

  ngOnInit(): void {
    void this.movimientosStore.cargarResumen();
    void this.movimientosStore.cargarPrimerBloque();
    void this.analisisStore.cargarTodo();
  }

  ngOnDestroy(): void {
    this.subscripcionEnrutador.unsubscribe();
  }

  alternarMenuPerfil(): void {
    this.cerrarMenuAlta();
    this.menuCuenta()?.alternar();
  }

  cerrarMenuPerfil(): void {
    this.menuCuenta()?.cerrar();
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

  irAMisRecurrentes(): void {
    this.cerrarMenuPerfil();
    void this.router.navigate(['/recurrentes']);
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

  reintentarRanking(): void {
    void this.analisisStore.cargarRanking();
  }

  /**
   * Configuración de ECharts para el minigráfico anual acumulado en escritorio (RF-206, DESIGN.md §8.22).
   * Muestra dos líneas acumuladas (ingresos y gastos) desde enero hasta el mes en curso.
   * Decorativo, sin ejes ni interacción. En enero, un punto por línea.
   */
  readonly opcionesMinigrafico = computed<EChartsCoreOption | null>(() => {
    const datos = this.analisisStore.minigrafico();
    const periodos = datos?.periodos ?? [];
    if (periodos.length === 0) {
      return null;
    }

    const serieIngresosData = periodos.map((p, idx) => {
      const esUltimo = idx === periodos.length - 1;
      if (esUltimo) {
        return {
          value: p.ingresos,
          symbol: 'circle',
          symbolSize: 5,
          itemStyle: {
            color: 'var(--color-ingreso)',
            borderColor: 'var(--color-tarjeta)',
            borderWidth: 2,
          },
        };
      }
      return {
        value: p.ingresos,
        symbol: 'none',
        symbolSize: 0,
      };
    });

    const serieGastosData = periodos.map((p, idx) => {
      const esUltimo = idx === periodos.length - 1;
      if (esUltimo) {
        return {
          value: p.gastos,
          symbol: 'circle',
          symbolSize: 5,
          itemStyle: {
            color: 'var(--color-gasto)',
            borderColor: 'var(--color-tarjeta)',
            borderWidth: 2,
          },
        };
      }
      return {
        value: p.gastos,
        symbol: 'none',
        symbolSize: 0,
      };
    });

    return {
      animation: false,
      tooltip: { show: false },
      grid: {
        top: 6,
        bottom: 6,
        left: 6,
        right: 6,
      },
      xAxis: {
        type: 'category',
        data: periodos.map((p) => p.periodo),
        show: false,
      },
      yAxis: {
        type: 'value',
        min: 0,
        show: false,
      },
      series: [
        {
          name: 'Ingresos acumulados',
          type: 'line',
          silent: true,
          showSymbol: true,
          lineStyle: {
            width: 2,
            color: 'var(--color-ingreso)',
            cap: 'round',
            join: 'round',
          },
          data: serieIngresosData,
        },
        {
          name: 'Gastos acumulados',
          type: 'line',
          silent: true,
          showSymbol: true,
          lineStyle: {
            width: 2,
            color: 'var(--color-gasto)',
            cap: 'round',
            join: 'round',
          },
          data: serieGastosData,
        },
      ],
    };
  });

  alCambiarVisibilidadCabecera(visible: boolean): void {
    this.cabeceraListaVisible.set(visible);
  }

  volverArriba(): void {
    const reducirMovimiento =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (this.vistaService.esEscritorio()) {
      this.listaComponent()?.desplazarAlPrincipio();
    } else if (typeof window !== 'undefined') {
      window.scrollTo({
        top: 0,
        behavior: reducirMovimiento ? 'auto' : 'smooth',
      });
    }

    // Lleva el foco al botón de alta para no perderlo al desaparecer volver arriba (H-11, DESIGN.md §10.2)
    this.btnFabAlta()?.nativeElement.focus();
  }
}
