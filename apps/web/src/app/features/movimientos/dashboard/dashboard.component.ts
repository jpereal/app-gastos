import {
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { ImportePipe } from '../../../shared/importe.pipe';
import { MovimientosStore } from '../movimientos.store';
import { ListaComponent } from '../lista/lista.component';

/**
 * Pantalla principal y panel con indicadores de acumulado anual y mensual (T070, T129, RF-030 a RF-035).
 * Muestra acumulados exactos formateados en la moneda del usuario (Principio III, RF-031).
 * Si no hay movimientos en el periodo, muestra cero (0,00 €), nunca un hueco ni error (RF-032).
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, ImportePipe, ListaComponent],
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

        <!-- Tarjeta de indicadores de acumulado (RF-030 a RF-033, DESIGN.md §8) -->
        <section
          aria-label="Indicadores de gasto"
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
            <!-- Indicador mes en curso (RF-030, RF-031, RF-032) -->
            <div class="flex flex-col">
              <span class="font-label-sm text-label-sm text-tertiary mb-space-xs">
                Este mes
              </span>
              <div class="flex items-baseline gap-1">
                <span
                  class="font-display-lg text-display-lg text-on-surface tabular-nums font-semibold"
                  data-testid="indicador-mes"
                >
                  {{ acumuladoMes() | importe: moneda() }}
                </span>
              </div>
            </div>

            <!-- Divisor sutil de 1px -->
            <div class="h-[1px] w-full bg-surface-container"></div>

            <!-- Indicador año en curso (RF-030, RF-031, RF-032) -->
            <div class="flex items-center justify-between pt-space-xs">
              <span class="font-body-sm text-body-sm text-tertiary">Este año</span>
              <span
                class="font-numeric-md text-numeric-md text-tertiary tabular-nums font-medium"
                data-testid="indicador-anio"
              >
                {{ acumuladoAnio() | importe: moneda() }}
              </span>
            </div>
          }
        </section>

        <!-- Contenedor para lista de movimientos y estados (RF-034, desarrollado en T071 y T072) -->
        <section aria-label="Lista de gastos" class="mt-space-xl flex-1 flex flex-col pb-28">
          <app-lista-movimientos />
        </section>
      </main>

      <!-- Botón de acción flotante (FAB) para alta de movimiento a 20px del borde con safe-area (DESIGN.md §5, §8) -->
      <aside class="fixed right-5 bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] z-40">
        <a
          routerLink="/movimientos/nuevo"
          aria-label="Añadir gasto"
          class="w-14 h-14 rounded-full bg-primary text-on-primary shadow-lg flex items-center justify-center transition-transform active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          <svg
            class="w-7 h-7 stroke-current fill-none stroke-[1.75]"
            viewBox="0 0 24 24"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </a>
      </aside>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly movimientosStore = inject(MovimientosStore);
  private readonly router = inject(Router);

  readonly menuPerfilAbierto = signal<boolean>(false);

  readonly usuario = this.authService.usuarioActual;
  readonly nombre = computed(() => this.usuario()?.nombre ?? 'Usuario');
  readonly inicial = computed(() =>
    (this.usuario()?.nombre?.trim().charAt(0) || 'U').toUpperCase(),
  );
  readonly moneda = computed(
    () => this.usuario()?.codMoneda ?? this.movimientosStore.codMoneda(),
  );

  readonly acumuladoMes = this.movimientosStore.acumuladoMes;
  readonly acumuladoAnio = this.movimientosStore.acumuladoAnio;
  readonly cargandoResumen = this.movimientosStore.cargandoResumen;
  readonly errorResumen = this.movimientosStore.errorResumen;

  ngOnInit(): void {
    void this.movimientosStore.cargarResumen();
    void this.movimientosStore.cargarPrimerBloque();
  }

  alternarMenuPerfil(): void {
    this.menuPerfilAbierto.update((abierto) => !abierto);
  }

  cerrarMenuPerfil(): void {
    this.menuPerfilAbierto.set(false);
  }

  irAPerfil(): void {
    this.cerrarMenuPerfil();
    void this.router.navigate(['/perfil']);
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
}
