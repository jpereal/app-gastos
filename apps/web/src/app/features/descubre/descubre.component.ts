import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { LogoComponent } from '../../shared/logo/logo.component';
import {
  PestanaDemostracion,
  PestanasDemostracionComponent,
} from '../../shared/pestanas-demostracion/pestanas-demostracion.component';
import { PiePublicoComponent } from '../../shared/pie-publico/pie-publico.component';

/**
 * Pestañas y rutas de los ocho ficheros de `public/videos/` en una sola constante
 * (8.1, RF-263, D-84, DESIGN.md §8.32, §11.7, plan.md §9.1).
 */
export const PESTANAS_DESCUBRE: readonly PestanaDemostracion[] = [
  {
    id: 'apunta',
    titulo: 'Apunta',
    texto: 'Importe, descripción y categoría, y listo: el gasto ya está en tu lista.',
    icono: 'anadir',
    clip: '/videos/descubre-apunta-1.mp4',
    imagen: '/videos/descubre-apunta-1.jpg',
  },
  {
    id: 'encuentra',
    titulo: 'Encuentra',
    texto: 'Busca por palabra o filtra por tipo para dar con cualquier movimiento.',
    icono: 'buscar',
    clip: '/videos/descubre-encuentra-1.mp4',
    imagen: '/videos/descubre-encuentra-1.jpg',
  },
  {
    id: 'analiza',
    titulo: 'Analiza',
    texto: 'Mira en qué grupos se va tu dinero y entra al detalle de cada uno.',
    icono: 'reparto-sin-datos',
    clip: '/videos/descubre-analiza-1.mp4',
    imagen: '/videos/descubre-analiza-1.jpg',
  },
  {
    id: 'automatiza',
    titulo: 'Automatiza',
    texto: 'El alquiler, la nómina o las suscripciones se apuntan solos cada mes o cada semana.',
    icono: 'recurrente',
    clip: '/videos/descubre-automatiza-1.mp4',
    imagen: '/videos/descubre-automatiza-1.jpg',
  },
];

/**
 * Vista pública «Descubre Punto Claro» (8.1, RF-237, RF-242, RF-263, DESIGN.md §9.10, §11.7).
 * - Cabecera y fondo de la portada (`lienzo` en móvil, `fondo-escritorio` en escritorio).
 * - Encabezado centrado (máximo 640 px), pestañas de demostración a 32 px,
 *   acciones reales «Crear cuenta» y «Volver al inicio» a 40 px y pie público al final.
 */
@Component({
  selector: 'app-descubre',
  standalone: true,
  imports: [LogoComponent, PestanasDemostracionComponent, PiePublicoComponent, RouterLink],
  template: `
    <div
      data-testid="vista-descubre"
      class="flex flex-col min-h-dvh bg-lienzo lg:bg-fondo-escritorio text-tinta px-margen-movil lg:px-margen-escritorio pt-safe overflow-x-clip"
    >
      <div class="w-full max-w-md lg:max-w-360 mx-auto flex flex-col flex-1">
        <!-- Cabecera como la de la portada (§9.5, §9.10) -->
        <header class="flex items-center justify-between w-full py-5 lg:py-6">
          <app-logo />
        </header>

        <!-- Contenido: 32 px bajo cabecera en móvil, 48 px en escritorio; 48 px hasta el pie (§9.10) -->
        <main class="flex-1 flex flex-col pt-8 lg:pt-12 pb-12">
          <!-- Encabezado centrado con ancho máximo de 640 px (§9.10, §11.7) -->
          <section class="w-full max-w-160 mx-auto flex flex-col items-center gap-3 text-center">
            <h1
              class="text-display-md lg:text-display-lg font-bold text-tinta tracking-tight [text-wrap:balance]"
            >
              Descubre Punto Claro
            </h1>
            <p class="text-body-lg text-texto-2">
              Así se usa Punto Claro en el móvil: apunta, encuentra, analiza y automatiza tus gastos
              e ingresos.
            </p>
          </section>

          <!-- Pestañas de demostración a 32 px del encabezado (§8.32, §9.10) -->
          <section class="mt-8 w-full">
            <app-pestanas-demostracion [pestanas]="pestanas" />
          </section>

          <!-- Acciones a 40 px: enlaces reales con aspecto de botón de 50 px (§9.10, §11.7) -->
          <div
            data-testid="descubre-acciones"
            class="mt-10 flex flex-col lg:flex-row lg:justify-center items-center gap-3 w-full"
          >
            <a
              routerLink="/registro"
              data-testid="enlace-crear-cuenta"
              class="inline-flex items-center justify-center w-full lg:w-auto lg:min-w-37.5 min-h-12.5 px-5.5 py-2.5 rounded-full text-label-md font-semibold bg-tinta text-sobre-tinta border border-transparent hover:brightness-90 active:scale-98 transition-colors"
            >
              Crear cuenta
            </a>
            <a
              routerLink="/"
              data-testid="enlace-volver-inicio"
              class="inline-flex items-center justify-center w-full lg:w-auto lg:min-w-37.5 min-h-12.5 px-5.5 py-2.5 rounded-full text-label-md font-semibold bg-tarjeta text-tinta border border-tinta hover:bg-melocoton-suave active:scale-98 transition-colors"
            >
              Volver al inicio
            </a>
          </div>
        </main>

        <app-pie-publico />
      </div>
    </div>
  `,
})
export class DescubreComponent {
  protected readonly pestanas = PESTANAS_DESCUBRE;
}
