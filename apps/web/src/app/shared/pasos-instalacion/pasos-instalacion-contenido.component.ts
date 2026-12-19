import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject } from '@angular/core';

import { InstalacionService } from '../../core/instalacion/instalacion.service';
import { IconoComponent } from '../iconos';

/**
 * Contenido reutilizable con los pasos de instalación manual por navegador
 * (RF-235, D-66, D-72, DESIGN.md §8.29, §11.5, T373).
 *
 * Separado de `VentanaComponent` para poder mostrarse tanto en `/instalar` (sobre la portada)
 * como en `/instalar-aplicacion` (dentro de la ruta hija de la pantalla principal).
 */
@Component({
  selector: 'app-pasos-instalacion-contenido',
  standalone: true,
  imports: [NgTemplateOutlet, IconoComponent],
  template: `
    <div data-testid="pasos-instalacion" class="flex flex-col gap-4">
      <p class="text-body-md text-texto-2">{{ entrada() }}</p>

      @switch (modo()) {
        @case ('pasos-apple') {
          <ol data-testid="pasos-apple" class="flex flex-col gap-4">
            <li class="flex items-start gap-3">
              <ng-container *ngTemplateOutlet="badgeNumero; context: { $implicit: 1 }" />
              <p class="text-body-md text-tinta">
                Pulsa
                <ng-container *ngTemplateOutlet="cajaIcono; context: { $implicit: 'compartir' }" />
                Compartir. Si no lo ves, está en el menú
                <ng-container *ngTemplateOutlet="cajaIcono; context: { $implicit: 'mas' }" />.
              </p>
            </li>
            <li class="flex items-start gap-3">
              <ng-container *ngTemplateOutlet="badgeNumero; context: { $implicit: 2 }" />
              <p class="text-body-md text-tinta">
                Elige
                <ng-container
                  *ngTemplateOutlet="cajaIcono; context: { $implicit: 'anadir-pantalla-inicio' }"
                />
                «Añadir a pantalla de inicio».
              </p>
            </li>
            <li class="flex items-start gap-3">
              <ng-container *ngTemplateOutlet="badgeNumero; context: { $implicit: 3 }" />
              <p class="text-body-md text-tinta">Pulsa «Añadir».</p>
            </li>
          </ol>
        }

        @case ('pasos-apple-otro') {
          <ol data-testid="pasos-apple-otro" class="flex flex-col gap-4">
            <li class="flex items-start gap-3">
              <ng-container *ngTemplateOutlet="badgeNumero; context: { $implicit: 1 }" />
              <p class="text-body-md text-tinta">
                Pulsa
                <ng-container *ngTemplateOutlet="cajaIcono; context: { $implicit: 'compartir' }" />
                Compartir en tu navegador.
              </p>
            </li>
            <li class="flex items-start gap-3">
              <ng-container *ngTemplateOutlet="badgeNumero; context: { $implicit: 2 }" />
              <p class="text-body-md text-tinta">
                Elige
                <ng-container
                  *ngTemplateOutlet="cajaIcono; context: { $implicit: 'anadir-pantalla-inicio' }"
                />
                «Añadir a pantalla de inicio».
              </p>
            </li>
            <li class="flex items-start gap-3">
              <ng-container *ngTemplateOutlet="badgeNumero; context: { $implicit: 3 }" />
              <p class="text-body-md text-tinta">Pulsa «Añadir».</p>
            </li>
          </ol>
        }

        @case ('pasos-samsung') {
          <ol data-testid="pasos-samsung" class="flex flex-col gap-4">
            <li class="flex items-start gap-3">
              <ng-container *ngTemplateOutlet="badgeNumero; context: { $implicit: 1 }" />
              <p class="text-body-md text-tinta">Abre puntoclaro.es en Chrome.</p>
            </li>
            <li class="flex items-start gap-3">
              <ng-container *ngTemplateOutlet="badgeNumero; context: { $implicit: 2 }" />
              <p class="text-body-md text-tinta">Pulsa «Instalar la aplicación».</p>
            </li>
          </ol>
        }

        @case ('pasos-android-otro') {
          <ol data-testid="pasos-android-otro" class="flex flex-col gap-4">
            <li class="flex items-start gap-3">
              <ng-container *ngTemplateOutlet="badgeNumero; context: { $implicit: 1 }" />
              <p class="text-body-md text-tinta">Abre el menú de tu navegador.</p>
            </li>
            <li class="flex items-start gap-3">
              <ng-container *ngTemplateOutlet="badgeNumero; context: { $implicit: 2 }" />
              <p class="text-body-md text-tinta">
                Busca «Instalar aplicación» o «Añadir a pantalla de inicio».
              </p>
            </li>
            <li class="flex items-start gap-3">
              <ng-container *ngTemplateOutlet="badgeNumero; context: { $implicit: 3 }" />
              <p class="text-body-md text-tinta">Confirma para añadirla.</p>
            </li>
          </ol>
        }

        @default {
          <ol data-testid="pasos-android" class="flex flex-col gap-4">
            <li class="flex items-start gap-3">
              <ng-container *ngTemplateOutlet="badgeNumero; context: { $implicit: 1 }" />
              <p class="text-body-md text-tinta">
                Abre el menú
                <ng-container *ngTemplateOutlet="cajaIcono; context: { $implicit: 'mas-acciones' }" />
                del navegador.
              </p>
            </li>
            <li class="flex items-start gap-3">
              <ng-container *ngTemplateOutlet="badgeNumero; context: { $implicit: 2 }" />
              <p class="text-body-md text-tinta">
                Elige «Instalar aplicación» o «Añadir a pantalla de inicio».
              </p>
            </li>
            <li class="flex items-start gap-3">
              <ng-container *ngTemplateOutlet="badgeNumero; context: { $implicit: 3 }" />
              <p class="text-body-md text-tinta">Pulsa «Instalar».</p>
            </li>
          </ol>
        }
      }
    </div>

    <ng-template #badgeNumero let-numero>
      <span
        class="size-7 rounded-full bg-melocoton text-tinta text-label-md font-bold flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        {{ numero }}
      </span>
    </ng-template>

    <ng-template #cajaIcono let-nombre>
      <!-- Medida exacta de DESIGN.md §8.29: caja de 22 × 22 px con radio 6 px e icono de 15 px -->
      <span
        class="inline-flex items-center justify-center size-5.5 rounded-[6px] border border-divisor bg-tarjeta align-middle mx-0.5"
        aria-hidden="true"
      >
        <app-icono [nombre]="nombre" clase="w-[15px] h-[15px] text-tinta" />
      </span>
    </ng-template>
  `,
})
export class PasosInstalacionContenidoComponent {
  private readonly instalacion = inject(InstalacionService);

  protected readonly modo = this.instalacion.modo;
  protected readonly entrada = computed(() =>
    this.modo() === 'pasos-samsung'
      ? 'Samsung Internet no permite instalar esta aplicación. Hazlo desde Chrome:'
      : 'Añádela a tu pantalla de inicio para abrirla como una aplicación más.',
  );
}
