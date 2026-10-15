import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { BotonComponent } from '../../shared/boton/boton.component';

/**
 * Vista de presentación de la herramienta (T059, RF-001, RF-002).
 * Muestra el nombre, el propósito de la aplicación y el acceso al alta y a la autenticación,
 * siguiendo la disposición de 01-landing.html y las correcciones de DESIGN.md (sin barra de presupuesto).
 */
@Component({
  selector: 'app-landing',
  imports: [BotonComponent],
  template: `
    <main
      class="flex flex-col min-h-dvh bg-surface text-on-surface px-margin pt-safe pb-safe pb-space-xl"
    >
      <div class="flex flex-col w-full max-w-md mx-auto">
        <header class="flex items-center justify-between w-full pt-space-md">
          <div class="flex items-center gap-space-xs">
            <span class="w-2 h-2 rounded-full bg-primary inline-block" aria-hidden="true"></span>
            <span class="font-headline-sm text-headline-sm text-on-surface">Cuentas claras</span>
          </div>
        </header>

        <section class="flex flex-col gap-space-md mt-space-xl">
          <h1 class="font-headline-lg text-headline-lg text-on-surface">
            Sabes en qué se te va el dinero
          </h1>
          <p class="font-body-md text-body-md text-tertiary">
            Apunta cada gasto en segundos y mira cuánto llevas este mes. Sin bancos, sin permisos,
            sin complicaciones.
          </p>
        </section>

        <section class="w-full mt-space-xl" aria-label="Vista previa de acumulado mensual">
          <div
            class="bg-surface-container-lowest rounded-xl p-space-lg shadow-card flex flex-col gap-space-sm"
          >
            <div class="flex items-center justify-between">
              <span class="font-label-sm text-label-sm text-tertiary">Este mes</span>
              <span class="w-2 h-2 rounded-full bg-primary" aria-hidden="true"></span>
            </div>
            <div class="flex items-baseline">
              <span class="font-numeric-hero text-numeric-hero text-on-surface tabular-nums">
                412,80 €
              </span>
            </div>
            <p class="font-body-sm text-body-sm text-tertiary">24 gastos anotados</p>
          </div>
        </section>

        <div class="flex flex-col gap-space-sm mt-space-xl pt-space-sm">
          <app-boton variante="primario" (pulsado)="irARegistro()">Crear cuenta</app-boton>
          <app-boton variante="secundario" (pulsado)="irALogin()">Iniciar sesión</app-boton>
        </div>

        <footer class="w-full text-center mt-space-md">
          <p class="font-body-sm text-body-sm text-tertiary">Tus datos solo tuyos.</p>
        </footer>
      </div>
    </main>
  `,
})
export class LandingComponent {
  private readonly router = inject(Router);

  irARegistro(): void {
    void this.router.navigateByUrl('/registro');
  }

  irALogin(): void {
    void this.router.navigateByUrl('/login');
  }
}
