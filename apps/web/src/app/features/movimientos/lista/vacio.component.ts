import { Component, input } from '@angular/core';
import { IconoComponent } from '../../../shared/iconos';

/**
 * Componente de estado vacío cuando el usuario no tiene ningún movimiento registrado (T072, T129, T144, RF-040 a RF-044, AJ-17).
 * Presenta mensaje de bienvenida según DESIGN.md §8.18 (T251) y es reutilizable con entradas personalizadas (AJ-17).
 * Icono de 40 px en melocoton-suave, título «Sin movimientos» y mensaje de inicio por defecto.
 * Visualmente diferenciado del estado 'sin coincidencias' de filtros (RF-043).
 */
@Component({
  selector: 'app-movimientos-vacio',
  standalone: true,
  imports: [IconoComponent],
  template: `
    <div
      class="bg-tarjeta rounded-xl border border-divisor px-6 py-12 flex flex-col items-center justify-center text-center"
      [attr.data-testid]="dataTestId()"
    >
      <!-- Icono de 40px en melocoton-suave (DESIGN.md §8.18) -->
      <div
        class="size-10 rounded-full bg-melocoton-suave flex items-center justify-center text-tinta mb-4"
        aria-hidden="true"
      >
        <app-icono [nombre]="icono()" clase="size-5 text-tinta" />
      </div>

      <!-- Texto descriptivo en castellano sin texto de relleno (DESIGN.md §8.18, RF-040) -->
      <h3 class="text-headline-sm text-tinta font-semibold mb-2">
        {{ titulo() }}
      </h3>
      <p class="text-body-md text-texto-2 max-w-xs leading-relaxed">
        {{ mensaje() }}
      </p>
    </div>
  `,
})
export class VacioComponent {
  readonly icono = input<string>('anadir');
  readonly titulo = input<string>('Sin movimientos');
  readonly mensaje = input<string>(
    'Aún no has apuntado nada. Empieza a registrar tus movimientos con el botón de alta para ver aquí el resumen detallado.',
  );
  readonly dataTestId = input<string>('estado-vacio-bienvenida');
}
