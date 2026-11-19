import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { VistaService } from '../../core/ui/vista.service';
import { BotonComponent } from '../../shared/boton/boton.component';
import { IconoComponent } from '../../shared/iconos';
import { LogoComponent } from '../../shared/logo/logo.component';

/**
 * Portada pública de la aplicación según DESIGN.md §9.5 (T259, RF-001, RF-188, DP-90).
 * - Marca Punto Claro con su logotipo en la cabecera.
 * - En escritorio: dos columnas. Izquierda: titular en display-xl, texto en body-lg,
 *   botones de 50 px de alto («Crear cuenta» e «Iniciar sesión») y «Tus datos solo tuyos.»
 *   con candado de 15 px. Derecha: la ilustración de ejemplo sobre tarjeta melocoton
 *   de radio 28 px.
 * - En móvil: ilustración arriba, titular en 34 px (display-lg) y botones apilados.
 */
@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [BotonComponent, LogoComponent, IconoComponent],
  template: `
    <div class="flex flex-col min-h-dvh bg-lienzo text-tinta px-margen-movil lg:px-margen-escritorio pt-safe pb-safe">
      <div class="w-full max-w-md lg:max-w-6xl mx-auto flex flex-col min-h-dvh">
        <!-- Cabecera: logotipo y «Punto Claro» a la izquierda (§9.5) -->
        <header class="flex items-center justify-between w-full py-5 lg:py-6">
          <app-logo [tamano]="vistaService.esEscritorio() ? 30 : 26" />
        </header>

        <!-- Contenido principal: 2 columnas en escritorio, 1 en móvil con ilustración arriba (§9.5) -->
        <main class="flex-1 flex flex-col justify-center py-6 lg:py-10">
          <div class="grid grid-cols-1 lg:grid-cols-2 lg:items-center gap-8 lg:gap-14">
            <!-- Columna izquierda en escritorio / debajo de la ilustración en móvil -->
            <div class="order-2 lg:order-1 flex flex-col">
              <section class="flex flex-col gap-4">
                <!-- Titular: display-xl en escritorio (52 px), 34 px en móvil (display-lg) según §4.1 y §9.5 -->
                <h1 class="text-display-lg lg:text-display-xl font-bold text-tinta tracking-tight [text-wrap:balance]">
                  Sabes en qué se te va el dinero
                </h1>
                <p class="text-body-lg text-texto-2 max-w-prose">
                  Apunta cada gasto en segundos y mira cuánto llevas este mes. Sin bancos, sin permisos,
                  sin complicaciones.
                </p>
              </section>

              <!-- Botones: 50 px de alto (§9.5), apilados en móvil y en fila en escritorio lg -->
              <div class="flex flex-col lg:flex-row gap-3 mt-7">
                <!-- Medida exacta de DESIGN.md §9.5: botones de 50 px de alto (min-h-12.5 / min-h-[50px]) -->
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

              <!-- Pie de portada: «Tus datos solo tuyos.» con candado de 15 px (§9.5) -->
              <footer class="flex items-center gap-1.5 mt-5 text-body-sm text-texto-2">
                <!-- Medida exacta de DESIGN.md §9.5: candado de 15 px -->
                <app-icono nombre="datos-privados" aria-hidden="true" clase="w-[15px] h-[15px] text-texto-2 shrink-0" />
                <span>Tus datos solo tuyos.</span>
              </footer>
            </div>

            <!-- Columna derecha en escritorio / arriba en móvil: ilustración de ejemplo (§9.5) -->
            <!-- Medida exacta de DESIGN.md §9.5: tarjeta melocoton con lg:rounded-[28px]; en móvil rounded-ventana (22 px) e interior rounded-xl (18 px) según §14 -->
            <section
              class="order-1 lg:order-2 w-full"
              aria-label="Vista previa de acumulado mensual"
            >
              <div class="bg-melocoton rounded-ventana lg:rounded-[28px] p-4 lg:p-7 flex flex-col gap-3.5">
                <div class="bg-tarjeta rounded-xl p-5 flex flex-col gap-2">
                  <div class="flex items-center justify-between">
                    <span class="text-label-sm font-semibold text-texto-2">Este mes</span>
                    <span class="size-2 rounded-full bg-tinta inline-block" aria-hidden="true"></span>
                  </div>
                  <div class="flex items-baseline">
                    <span class="text-numeric-hero font-bold text-tinta tabular-nums">
                      412,80 €
                    </span>
                  </div>
                  <p class="text-body-sm text-texto-2">24 gastos anotados</p>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  `,
})
export class LandingComponent {
  private readonly router = inject(Router);
  protected readonly vistaService = inject(VistaService);

  irARegistro(): void {
    void this.router.navigateByUrl('/registro');
  }

  irALogin(): void {
    void this.router.navigateByUrl('/login');
  }
}
