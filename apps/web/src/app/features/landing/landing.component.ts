import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Vista de presentación de la herramienta (RF-001, RF-002).
 */
@Component({
  selector: 'app-landing',
  imports: [RouterLink],
  template: `
    <main class="flex flex-col min-h-screen bg-surface text-on-surface px-margin pb-space-xl">
      <header class="flex items-center justify-between pt-space-md">
        <div class="flex items-center gap-space-xs">
          <span class="w-2 h-2 rounded-full bg-primary inline-block"></span>
          <span class="font-headline-sm text-headline-sm text-on-surface">Cuentas claras</span>
        </div>
      </header>
      <section class="flex flex-col gap-space-md mt-space-xl">
        <h1 class="font-headline-lg text-headline-lg text-on-surface">
          Sabes en qué se te va el dinero
        </h1>
        <p class="font-body-md text-body-md text-tertiary">
          Apunta cada gasto en segundos y mira cuánto llevas este mes. Sin bancos, sin permisos, sin
          complicaciones.
        </p>
      </section>
      <div class="flex flex-col gap-space-sm mt-space-xl pt-space-sm">
        <a routerLink="/registro">Crear cuenta</a>
        <a routerLink="/login">Iniciar sesión</a>
      </div>
    </main>
  `,
})
export class LandingComponent {}
