import { Component } from '@angular/core';

/**
 * Contenedor mínimo para verificar la activación de la ruta protegida `/gastos` en T057.
 * La implementación completa del panel y sus indicadores corresponde a la Fase 3 (T070).
 */
@Component({
  selector: 'app-dashboard',
  template: `
    <main class="min-h-dvh bg-surface text-on-surface p-space-md">
      <h1 class="font-headline-md text-headline-md">Panel de gastos</h1>
    </main>
  `,
})
export class DashboardComponent {}
