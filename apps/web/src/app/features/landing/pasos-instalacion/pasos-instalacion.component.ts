import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';

import { InstalacionService } from '../../../core/instalacion/instalacion.service';
import { BotonComponent } from '../../../shared/boton/boton.component';
import { IconoComponent } from '../../../shared/iconos';
import { VentanaComponent } from '../../../shared/ventana/ventana.component';

/**
 * Ventana modal con los pasos de instalación manual en iPhone/iPad o Android
 * (RF-234, RF-235, D-66, DESIGN.md §8.29, §11.5, T345).
 *
 * - Usa `VentanaComponent` con alto natural en móvil y ancho estrecho (480 px) en escritorio.
 * - Muestra los pasos de Apple si `instalacion.modo() === 'pasos-apple'`; en cualquier otro caso
 *   (incluido abrir `/instalar` directamente desde un ordenador), muestra los de Android.
 * - Se cierra con cerrar, «Entendido», Escape y Atrás, nunca con el velo.
 */
@Component({
  selector: 'app-pasos-instalacion',
  standalone: true,
  imports: [VentanaComponent, BotonComponent, IconoComponent],
  template: `
    <app-ventana
      titulo="Instalar Punto Claro"
      [altoNatural]="true"
      ancho="estrecho"
      (cerrar)="cerrar()"
    >
      <div data-testid="pasos-instalacion" class="flex flex-col gap-4">
        <p class="text-body-md text-texto-2">
          Añádela a tu pantalla de inicio para abrirla como una aplicación más.
        </p>

        @if (esApple()) {
          <ol data-testid="pasos-apple" class="flex flex-col gap-4">
            <li class="flex items-start gap-3">
              <span
                class="size-7 rounded-full bg-melocoton text-tinta text-label-md font-bold flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                1
              </span>
              <p class="text-body-md text-tinta">
                Pulsa
                <!-- Medida exacta de DESIGN.md §8.29: caja de 22 × 22 px con radio 6 px e icono de 15 px -->
                <span
                  class="inline-flex items-center justify-center size-5.5 rounded-[6px] border border-divisor bg-tarjeta align-middle mx-0.5"
                  aria-hidden="true"
                >
                  <app-icono nombre="compartir" clase="w-[15px] h-[15px] text-tinta" />
                </span>
                Compartir. Si no lo ves, está en el menú
                <!-- Medida exacta de DESIGN.md §8.29: caja de 22 × 22 px con radio 6 px e icono de 15 px -->
                <span
                  class="inline-flex items-center justify-center size-5.5 rounded-[6px] border border-divisor bg-tarjeta align-middle mx-0.5"
                  aria-hidden="true"
                >
                  <app-icono nombre="mas" clase="w-[15px] h-[15px] text-tinta" />
                </span>.
              </p>
            </li>
            <li class="flex items-start gap-3">
              <span
                class="size-7 rounded-full bg-melocoton text-tinta text-label-md font-bold flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                2
              </span>
              <p class="text-body-md text-tinta">
                Elige
                <!-- Medida exacta de DESIGN.md §8.29: caja de 22 × 22 px con radio 6 px e icono de 15 px -->
                <span
                  class="inline-flex items-center justify-center size-5.5 rounded-[6px] border border-divisor bg-tarjeta align-middle mx-0.5"
                  aria-hidden="true"
                >
                  <app-icono nombre="anadir-pantalla-inicio" clase="w-[15px] h-[15px] text-tinta" />
                </span>
                «Añadir a pantalla de inicio».
              </p>
            </li>
            <li class="flex items-start gap-3">
              <span
                class="size-7 rounded-full bg-melocoton text-tinta text-label-md font-bold flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                3
              </span>
              <p class="text-body-md text-tinta">Pulsa «Añadir».</p>
            </li>
          </ol>
        } @else {
          <ol data-testid="pasos-android" class="flex flex-col gap-4">
            <li class="flex items-start gap-3">
              <span
                class="size-7 rounded-full bg-melocoton text-tinta text-label-md font-bold flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                1
              </span>
              <p class="text-body-md text-tinta">
                Abre el menú
                <!-- Medida exacta de DESIGN.md §8.29: caja de 22 × 22 px con radio 6 px e icono de 15 px -->
                <span
                  class="inline-flex items-center justify-center size-5.5 rounded-[6px] border border-divisor bg-tarjeta align-middle mx-0.5"
                  aria-hidden="true"
                >
                  <app-icono nombre="mas-acciones" clase="w-[15px] h-[15px] text-tinta" />
                </span>
                del navegador.
              </p>
            </li>
            <li class="flex items-start gap-3">
              <span
                class="size-7 rounded-full bg-melocoton text-tinta text-label-md font-bold flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                2
              </span>
              <p class="text-body-md text-tinta">
                Elige «Instalar aplicación» o «Añadir a pantalla de inicio».
              </p>
            </li>
            <li class="flex items-start gap-3">
              <span
                class="size-7 rounded-full bg-melocoton text-tinta text-label-md font-bold flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                3
              </span>
              <p class="text-body-md text-tinta">Pulsa «Instalar».</p>
            </li>
          </ol>
        }
      </div>

      <app-boton
        pie
        class="w-full lg:w-auto"
        variante="primario"
        [anchoCompleto]="false"
        clase="w-full lg:w-auto"
        data-testid="boton-entendido"
        (pulsado)="cerrar()"
      >
        Entendido
      </app-boton>
    </app-ventana>
  `,
})
export class PasosInstalacionComponent {
  private readonly router = inject(Router);
  private readonly instalacion = inject(InstalacionService);

  protected readonly esApple = computed(() => this.instalacion.modo() === 'pasos-apple');

  cerrar(): void {
    void this.router.navigateByUrl('/');
  }
}
