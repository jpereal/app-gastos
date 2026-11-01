import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Componente de estado vacío cuando el usuario no tiene ningún movimiento registrado (T072, T129, T144, RF-040 a RF-044).
 * Muestra mensaje de bienvenida cálido e ilustración geométrica escandinava (DESIGN.md §8, §12.12).
 * Visualmente diferenciado del estado 'sin coincidencias' de filtros (RF-043).
 * Ofrece acceso al alta de movimientos con sus dos opciones (RF-037, RF-042).
 */
@Component({
  selector: 'app-movimientos-vacio',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div
      class="bg-surface-container-lowest rounded-xl shadow-sm px-6 py-12 flex flex-col items-center justify-center text-center"
      data-testid="estado-vacio-bienvenida"
    >
      <!-- Ilustración geométrica escandinava limpia y serena (DESIGN.md §8, 05-panel-vacio.html) -->
      <div class="w-32 h-32 mb-6 relative flex items-center justify-center" aria-hidden="true">
        <div
          class="absolute inset-0 bg-primary-fixed/30 rounded-full blur-xl transform scale-90"
        ></div>
        <svg
          class="w-28 h-28 relative z-10"
          fill="none"
          viewBox="0 0 120 120"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect class="fill-surface-container" height="74" rx="8" width="68" x="22" y="28"></rect>
          <rect
            class="fill-surface-container-lowest shadow-sm"
            height="74"
            rx="8"
            width="68"
            x="28"
            y="20"
          ></rect>
          <rect
            class="fill-surface-container-highest"
            height="4"
            rx="2"
            width="28"
            x="36"
            y="32"
          ></rect>
          <rect class="fill-surface-container" height="4" rx="2" width="46" x="36" y="42"></rect>
          <rect class="fill-surface-container" height="4" rx="2" width="38" x="36" y="52"></rect>
          <circle cx="82" cy="74" class="fill-primary-fixed" r="18"></circle>
          <circle cx="82" cy="74" class="fill-primary" r="13"></circle>
          <path
            d="M82 69V79M77 74H87"
            class="stroke-on-primary stroke-[1.75]"
            stroke-linecap="round"
          ></path>
          <path
            d="M42 74C42 67 47 62 54 62C54 69 49 74 42 74Z"
            class="fill-secondary opacity-80"
          ></path>
        </svg>
      </div>

      <!-- Texto descriptivo en castellano sin texto de relleno (DESIGN.md §2, §4, §12.12, RF-040) -->
      <h4 class="font-headline-sm text-headline-sm text-on-surface font-semibold mb-2">
        Sin movimientos
      </h4>
      <p class="font-body-md text-body-md text-tertiary max-w-xs leading-relaxed mb-6">
        Aún no has apuntado nada. Empieza a registrar tus ingresos y gastos para ver aquí el resumen detallado.
      </p>

      <!-- Acción destacada de alta de movimiento con sus dos opciones (RF-037, RF-042, DESIGN.md §12.12) -->
      <div class="flex flex-col sm:flex-row gap-3 items-center justify-center">
        <a
          routerLink="/movimientos/nuevo"
          [queryParams]="{ tipo: 'ingreso' }"
          class="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-space-lg py-space-sm rounded-xl bg-secondary text-on-secondary font-label-md text-label-md transition-transform active:scale-95 shadow-sm focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2"
          data-testid="btn-anadir-primer-ingreso"
        >
          <svg
            class="w-4 h-4 mr-1.5 stroke-current fill-none stroke-[2] text-on-secondary"
            viewBox="0 0 24 24"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <line x1="17" y1="7" x2="7" y2="17" />
            <polyline points="17 17 7 17 7 7" />
          </svg>
          ↙ Añadir ingreso
        </a>
        <a
          routerLink="/movimientos/nuevo"
          [queryParams]="{ tipo: 'gasto' }"
          class="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-space-lg py-space-sm rounded-xl bg-primary text-on-primary font-label-md text-label-md transition-transform active:scale-95 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          data-testid="btn-anadir-primer-gasto"
        >
          <svg
            class="w-4 h-4 mr-1.5 stroke-current fill-none stroke-[2] text-on-primary"
            viewBox="0 0 24 24"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="7 7 17 7 17 17" />
          </svg>
          ↗ Añadir gasto
        </a>
      </div>
    </div>
  `,
})
export class VacioComponent {}
