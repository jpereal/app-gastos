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
  templateUrl: './confirm-dialog.component.html',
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
