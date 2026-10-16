import { Component, HostListener, input, output } from '@angular/core';

import { BotonComponent } from '../boton/boton.component';

/**
 * Componente modal de confirmación visual según DESIGN.md §8 y design/screens/10-2-dialogos-delete-expense.html
 * (T079, RF-095, RF-134, RF-135).
 * Accesible con teclado (Escape cierra), cursor y dedo.
 */
@Component({
  selector: 'app-confirm-dialog',
  imports: [BotonComponent],
  template: `
    <div
      class="fixed inset-0 z-40 bg-on-surface/35 backdrop-blur-[4px] transition-opacity duration-200"
      (click)="alCancelar()"
    ></div>

    <div
      class="fixed inset-0 z-50 flex items-center justify-center p-margin pt-safe pb-safe pointer-events-none"
    >
      <div
        role="alertdialog"
        aria-modal="true"
        [attr.aria-labelledby]="'confirm-dialog-titulo'"
        [attr.aria-describedby]="'confirm-dialog-mensaje'"
        class="w-full max-w-[350px] bg-surface-container-lowest rounded-xl p-space-lg shadow-xl flex flex-col items-center text-center pointer-events-auto transition-all"
        (click)="$event.stopPropagation()"
      >
        <div
          class="w-10 h-10 rounded-full flex items-center justify-center mb-space-md"
          [class]="tipo() === 'destructivo' ? 'bg-error-container/60 text-error' : 'bg-primary-fixed text-primary'"
        >
          @if (tipo() === 'destructivo') {
            <svg class="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M16 9v10H8V9h8m-1.5-6h-5l-1 1H5v2h14V4h-3.5l-1-1zM18 7H6v12c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7z"
              />
            </svg>
          } @else {
            <svg class="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"
              />
            </svg>
          }
        </div>

        <h2
          id="confirm-dialog-titulo"
          class="font-headline-md text-headline-md text-on-surface tracking-tight mb-space-xs"
        >
          {{ titulo() }}
        </h2>

        <p
          id="confirm-dialog-mensaje"
          class="font-body-md text-body-md text-tertiary leading-relaxed mb-space-lg max-w-[280px]"
        >
          {{ mensaje() }}
        </p>

        <div class="w-full flex flex-col gap-space-sm sm:flex-row">
          <app-boton
            variante="secundario"
            (pulsado)="alCancelar()"
          >
            {{ textoCancelar() }}
          </app-boton>
          <app-boton
            [variante]="tipo() === 'destructivo' ? 'destructivo' : 'primario'"
            (pulsado)="alConfirmar()"
          >
            {{ textoConfirmar() }}
          </app-boton>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmDialogComponent {
  readonly titulo = input.required<string>();
  readonly mensaje = input.required<string>();
  readonly textoConfirmar = input<string | undefined>('Eliminar');
  readonly textoCancelar = input<string | undefined>('Cancelar');
  readonly tipo = input<'destructivo' | 'normal' | undefined>('destructivo');

  readonly confirmar = output<void>();
  readonly cancelar = output<void>();

  @HostListener('window:keydown.escape')
  alPulsarEscape(): void {
    this.alCancelar();
  }

  alConfirmar(): void {
    this.confirmar.emit();
  }

  alCancelar(): void {
    this.cancelar.emit();
  }
}
