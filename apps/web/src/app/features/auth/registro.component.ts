import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Vista de creación de cuenta con navegación cruzada a inicio de sesión (RF-003).
 */
@Component({
  selector: 'app-registro',
  imports: [RouterLink],
  template: `
    <main class="flex flex-col min-h-screen bg-surface text-on-surface px-margin">
      <header class="h-16 flex items-center gap-space-xs">
        <a routerLink="/" aria-label="Volver">Volver</a>
        <h1 class="font-headline-sm text-headline-sm text-on-surface">Crear cuenta</h1>
      </header>
      <section class="flex flex-col max-w-md mx-auto w-full pt-space-lg">
        <h2 class="font-headline-lg text-headline-lg text-on-surface">Crea tu cuenta</h2>
        <p class="font-body-md text-body-md text-tertiary mt-space-xl">
          ¿Ya tienes cuenta?
          <a routerLink="/login">Entrar</a>
        </p>
      </section>
    </main>
  `,
})
export class RegistroComponent {}
