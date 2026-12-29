import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { IconoComponent } from '../../shared/iconos';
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
    titulo: 'Registra',
    texto: 'Registra un movimiento en segundos: importe, descripción y categoría, y ya está en tu lista.',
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
 * - Cabecera con logotipo enlazado a la portada y fondo de la portada (`lienzo` en móvil,
 *   `fondo-escritorio` en escritorio).
 * - En escritorio: columna izquierda con título, entrada, pestañas y acciones alineadas a la izquierda;
 *   teléfono a la derecha.
 * - En móvil: solo el título centrado (sin entrada), pestañas en cuatro columnas, teléfono y acciones apiladas.
 */
@Component({
  selector: 'app-descubre',
  standalone: true,
  imports: [IconoComponent, LogoComponent, PestanasDemostracionComponent, PiePublicoComponent, RouterLink],
  template: `
    <div
      data-testid="vista-descubre"
      class="flex flex-col min-h-dvh bg-lienzo lg:bg-fondo-escritorio text-tinta px-margen-movil lg:px-margen-escritorio pt-safe overflow-x-clip"
    >
      <div class="w-full max-w-md lg:max-w-360 mx-auto flex flex-col flex-1">
        <!-- Cabecera: en móvil, flecha de volver de 44×44 px antes del logotipo; logotipo enlazado a la portada (§9.6, §9.10) -->
        <header class="flex items-center gap-1 w-full py-5 lg:py-6">
          <a
            routerLink="/"
            aria-label="Volver"
            data-testid="boton-volver-movil"
            class="lg:hidden min-w-11 min-h-11 -ml-2.5 flex items-center justify-center rounded-full text-tinta hover:bg-melocoton transition-colors"
          >
            <app-icono nombre="volver" aria-hidden="true" clase="w-5 h-5" />
          </a>
          <a
            routerLink="/"
            data-testid="enlace-logo-portada"
            aria-label="Punto Claro, ir a la portada"
            class="min-h-11 inline-flex items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
          >
            <app-logo />
          </a>
        </header>

        <!-- Contenido: 32 px arriba y 48 px abajo en móvil; 48 px arriba y 80 px abajo en escritorio, centrado verticalmente (§9.10) -->
        <main class="flex-1 flex flex-col justify-center pt-8 lg:pt-12 pb-12 lg:pb-20">
          <app-pestanas-demostracion [pestanas]="pestanas">
            <!-- Encabezado: centrado sin entrada en móvil; columna izquierda alineada a la izquierda en escritorio (§9.10, §11.7) -->
            <section
              encabezado
              class="w-full flex flex-col items-center lg:items-start gap-3 text-center lg:text-left"
            >
              <h1
                class="text-display-md lg:text-display-lg font-bold text-tinta tracking-tight [text-wrap:balance]"
              >
                Descubre Punto Claro
              </h1>
              <p
                data-testid="entrada-descubre"
                class="hidden lg:block text-body-lg text-texto-2"
              >
                Así se usa Punto Claro en el móvil: registra, encuentra, analiza y automatiza tus
                gastos e ingresos.
              </p>
            </section>

            <!-- Acciones: en móvil solo «Crear cuenta» a todo el ancho; en escritorio los dos en fila alineados a la izquierda (§9.10, §11.7) -->
            <div
              acciones
              data-testid="descubre-acciones"
              class="flex flex-col lg:flex-row lg:justify-start items-center gap-3 w-full"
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
                class="hidden lg:inline-flex items-center justify-center lg:w-auto lg:min-w-37.5 min-h-12.5 px-5.5 py-2.5 rounded-full text-label-md font-semibold bg-tarjeta text-tinta border border-tinta hover:bg-melocoton-suave active:scale-98 transition-colors"
              >
                Volver al inicio
              </a>
            </div>
          </app-pestanas-demostracion>
        </main>

        <app-pie-publico />
      </div>
    </div>
  `,
})
export class DescubreComponent {
  protected readonly pestanas = PESTANAS_DESCUBRE;
}
