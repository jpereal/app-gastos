import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';

import { InstalacionService } from '../../core/instalacion/instalacion.service';
import { BotonComponent } from '../../shared/boton/boton.component';
import { IconoComponent } from '../../shared/iconos';
import { LogoComponent } from '../../shared/logo/logo.component';
import { PiePublicoComponent } from '../../shared/pie-publico/pie-publico.component';

/** Movimiento de ejemplo de la ilustración de la portada (DESIGN.md §9.5, AJ-02). Texto fijo. */
interface MovimientoEjemplo {
  readonly descripcion: string;
  readonly ruta: string;
  readonly importe: string;
  readonly codIcono: number;
  readonly soloEscritorio: boolean;
}

/**
 * Portada pública de la aplicación según DESIGN.md §9.5 (T259, RF-001, RF-188, DP-90, AJ-01, AJ-02).
 * - Marca Punto Claro con su logotipo en la cabecera.
 * - En escritorio: dos columnas centradas en vertical, hasta 1440 px y con 80 px entre ellas.
 *   Izquierda: titular en display-xl, texto en body-lg, botones de 50 px de alto y
 *   «Tus datos solo tuyos.» con candado de 15 px. Derecha: la ilustración de ejemplo.
 * - En móvil: ilustración arriba, titular en 34 px (display-lg) y botones apilados; el
 *   contenido empieza bajo la cabecera, sin centrarse en vertical.
 * - La ilustración lleva el total del mes y movimientos de ejemplo con el aspecto de la
 *   lista (§8.5): tres en escritorio y los dos primeros en móvil. Es decorativa: no calcula
 *   ni pide nada a la API.
 */
@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [BotonComponent, LogoComponent, IconoComponent, PiePublicoComponent, RouterLink, RouterOutlet],
  template: `
    <div data-testid="portada" class="flex flex-col min-h-dvh bg-lienzo lg:bg-fondo-escritorio text-tinta px-margen-movil lg:px-margen-escritorio pt-safe">
      <div
        class="w-full max-w-md lg:max-w-360 mx-auto flex flex-col flex-1"
        data-testid="portada-contenedor"
      >
        <!-- Cabecera: logotipo y «Punto Claro» a la izquierda (§9.5) -->
        <header class="flex items-center justify-between w-full py-5 lg:py-6">
          <app-logo />
        </header>

        <!-- Contenido: en móvil empieza bajo la cabecera con 40 px; en escritorio, centrado en vertical (§9.5, AJ-01) -->
        <main class="flex-1 flex flex-col pt-10 pb-10 lg:justify-center lg:py-10">
          <div class="grid grid-cols-1 lg:grid-cols-2 lg:items-center gap-8 lg:gap-20">
            <!-- Columna izquierda en escritorio / debajo de la ilustración en móvil -->
            <div class="order-2 lg:order-1 flex flex-col">
              <section class="flex flex-col gap-7 lg:gap-9">
                <!-- Titular: display-xl en escritorio (52 px), 34 px en móvil (display-lg) según §4.1 y §9.5 -->
                <h1 class="text-display-lg lg:text-display-xl font-bold text-tinta tracking-tight [text-wrap:balance]">
                  Sabes en qué se te va el dinero
                </h1>
                <p class="text-body-lg text-texto-2 max-w-prose">
                  Apunta cada gasto en segundos y mira cuánto llevas este mes. Sin bancos, sin permisos,
                  sin complicaciones.
                </p>
              </section>

              <!-- Enlace «Descubre Punto Claro» (8.1, RF-263, DESIGN.md §9.5, §11.7, T432, M-26): en la columna del texto, entre el texto y los botones -->
              <a
                routerLink="/descubre"
                data-testid="enlace-descubre"
                class="inline-flex items-center gap-1.5 self-start min-h-11 mt-3 lg:mt-4 text-label-md text-tinta hover:underline rounded-md"
              >
                <span>Descubre Punto Claro</span>
                <app-icono nombre="ir-a" aria-hidden="true" clase="size-4 text-tinta shrink-0" />
              </a>

              <!-- Botones: 50 px de alto (§9.5); 20/24 px bajo el enlace (M-26); 12 px entre Crear cuenta e Iniciar sesión, y 24 px hasta Instalar la aplicación en ambas direcciones -->
              <div class="flex flex-col lg:flex-row lg:flex-wrap lg:items-center gap-6 mt-5 lg:mt-6" data-testid="portada-botones">
                <div class="flex flex-col lg:flex-row lg:items-center gap-3">
                  <!-- Medida exacta de DESIGN.md §9.5: botones de 50 px de alto (min-h-12.5) -->
                  <app-boton
                    variante="primario"
                    [anchoCompleto]="false"
                    clase="w-full lg:w-auto lg:min-w-37.5 min-h-12.5 text-label-md"
                    (pulsado)="irARegistro()"
                  >
                    Crear cuenta
                  </app-boton>
                  <app-boton
                    variante="secundario"
                    [anchoCompleto]="false"
                    clase="w-full lg:w-auto lg:min-w-37.5 min-h-12.5 text-label-md"
                    (pulsado)="irALogin()"
                  >
                    Iniciar sesión
                  </app-boton>
                </div>
                @if (instalacion.modo() !== 'oculto') {
                  <app-boton
                    variante="texto"
                    icono="instalar-aplicacion"
                    [anchoCompleto]="false"
                    clase="w-full lg:w-auto whitespace-nowrap"
                    data-testid="boton-instalar"
                    (pulsado)="pulsarInstalar()"
                  >
                    Instalar la aplicación
                  </app-boton>
                }
              </div>

              <!-- Privacidad en portada: «Tus datos solo tuyos.» con candado de 15 px (§9.5) -->
              <p data-testid="portada-privacidad" class="flex items-center gap-1.5 mt-6 lg:mt-8 text-body-sm text-texto-2">
                <!-- Medida exacta de DESIGN.md §9.5: candado de 15 px -->
                <app-icono nombre="datos-privados" aria-hidden="true" clase="w-[15px] h-[15px] text-texto-2 shrink-0" />
                <span>Tus datos solo tuyos.</span>
              </p>
            </div>

            <!-- Columna derecha en escritorio / arriba en móvil: ilustración de ejemplo (§9.5, AJ-02) -->
            <!-- Medida exacta de DESIGN.md §9.5: tarjeta melocoton con lg:rounded-[28px]; en móvil rounded-ventana (22 px) e interiores rounded-xl (18 px) según §14 -->
            <section class="order-1 lg:order-2 w-full" aria-label="Ejemplo de la aplicación">
              <div class="bg-melocoton rounded-ventana lg:rounded-[28px] p-4 lg:p-8 flex flex-col gap-3.5">
                <div class="bg-tarjeta rounded-xl p-5 flex flex-col gap-2">
                  <div class="flex items-center justify-between">
                    <span class="text-label-sm font-semibold text-texto-2">Este mes</span>
                    <span class="size-2 rounded-full bg-tinta inline-block" aria-hidden="true"></span>
                  </div>
                  <div class="flex items-baseline">
                    <span class="text-numeric-hero font-bold text-tinta tabular-nums">412,80 €</span>
                  </div>
                  <p class="text-body-sm text-texto-2">24 gastos anotados</p>
                </div>

                <!-- Movimientos de ejemplo con el aspecto de la lista (§8.5), sin menú de acciones -->
                <ul class="bg-tarjeta rounded-xl px-2 divide-y divide-divisor">
                  @for (movimiento of movimientosEjemplo; track movimiento.descripcion) {
                    <li
                      class="min-h-14 py-2.5 px-1 items-center"
                      [class]="movimiento.soloEscritorio ? 'hidden lg:flex' : 'flex'"
                      data-testid="ejemplo-movimiento"
                    >
                      <!-- Cuadrado de 38 px con radio 11 px según DESIGN.md §8.5 -->
                      <div
                        class="size-9.5 rounded-[11px] bg-melocoton-suave flex items-center justify-center text-tinta shrink-0"
                        aria-hidden="true"
                      >
                        <app-icono [codIcono]="movimiento.codIcono" clase="size-5 text-tinta" />
                      </div>
                      <div class="flex-1 min-w-0 mx-3">
                        <p class="text-body-md font-semibold text-tinta truncate">{{ movimiento.descripcion }}</p>
                        <p class="text-body-sm text-texto-2 truncate">{{ movimiento.ruta }}</p>
                      </div>
                      <div class="flex flex-col items-end shrink-0 ml-2">
                        <span class="text-numeric-md text-tinta tabular-nums">{{ movimiento.importe }}</span>
                        <span class="flex items-center gap-0.5 text-caption text-texto-2 font-medium">
                          <app-icono nombre="gasto" clase="size-3.5 text-gasto shrink-0" />
                          Gasto
                        </span>
                      </div>
                    </li>
                  }
                </ul>
              </div>
            </section>
          </div>
        </main>

        <app-pie-publico />
      </div>
      <router-outlet />
    </div>
  `,
})
export class LandingComponent {
  private readonly router = inject(Router);
  protected readonly instalacion = inject(InstalacionService);

  /** Ejemplos fijos de DESIGN.md §9.5 (AJ-02); los iconos son los de su grupo. */
  protected readonly movimientosEjemplo: readonly MovimientoEjemplo[] = [
    { descripcion: 'Compra semanal', ruta: 'Alimentación · Supermercado', importe: '142,80 €', codIcono: 2, soloEscritorio: false },
    { descripcion: 'Café con Lucía', ruta: 'Alimentación · Bares y copas', importe: '3,40 €', codIcono: 2, soloEscritorio: false },
    { descripcion: 'Abono transporte', ruta: 'Transporte · Transporte público', importe: '20,00 €', codIcono: 6, soloEscritorio: true },
  ];

  irARegistro(): void {
    void this.router.navigateByUrl('/registro');
  }

  irALogin(): void {
    void this.router.navigateByUrl('/login');
  }

  pulsarInstalar(): void {
    if (this.instalacion.modo() === 'lanzar') {
      void this.instalacion.instalar();
      return;
    }
    void this.router.navigateByUrl('/instalar');
  }
}
