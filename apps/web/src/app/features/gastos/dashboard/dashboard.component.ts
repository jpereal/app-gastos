import { Component } from '@angular/core';

/**
 * Contenedor inicial del panel principal de gastos (ruta protegida `/gastos`).
 * Se completará en la Fase 3 (T070).
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  template: `
    <main class="min-h-dvh bg-surface text-on-surface px-6 py-8">
      <h1 class="font-headline text-[1.375rem] font-semibold">Panel de gastos</h1>
    </main>
  `,
})
export class DashboardComponent {}
