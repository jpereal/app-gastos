import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  input,
  output,
  ViewChild,
} from '@angular/core';
import { CdkTrapFocus } from '@angular/cdk/a11y';

import { BotonComponent } from '../boton/boton.component';

/**
 * Componente modal de confirmación visual según DESIGN.md §8.10 (RF-095, RF-130, RF-196, DP-87).
 *
 * Características:
 * - Tarjeta centrada de 340 px de ancho (ancho de pantalla menos 32 px en móvil), radio rounded-ventana,
 *   relleno 22 px, sombra shadow-ventana, sobre un velo (bg-velo).
 * - Título en headline-sm, texto en body-md y texto-2.
 * - Dos botones, siempre en el mismo orden: el que no hace nada primero (izquierda o arriba)
 *   y la acción después (derecha o abajo). La acción irreversible nunca ocupa la posición por defecto.
 * - role="alertdialog", aria-modal="true", aria-labelledby, aria-describedby, foco atrapado con CDK.
 * - Foco inicial en el botón que no hace nada y Escape equivalente a él.
 * - Acción destructiva utiliza la variante 'destructivo-relleno'.
 * - Acción normal utiliza 'primario' (por ejemplo para «Descartar los cambios»).
 */
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [BotonComponent, CdkTrapFocus],
  templateUrl: './confirm-dialog.component.html',
})
export class ConfirmDialogComponent implements AfterViewInit {
  readonly titulo = input.required<string>();
  readonly mensaje = input.required<string>();
  readonly textoConfirmar = input<string | undefined>('Eliminar');
  readonly textoCancelar = input<string | undefined>('Cancelar');
  readonly tipo = input<'destructivo' | 'normal' | undefined>('destructivo');

  readonly confirmar = output<void>();
  readonly cancelar = output<void>();

  @ViewChild('botonCancelar', { read: ElementRef }) botonCancelarRef?: ElementRef<HTMLElement>;

  @HostListener('window:keydown.escape', ['$event'])
  alPulsarEscape(event: Event): void {
    event.preventDefault();
    (event as unknown as { _escapeTratado?: boolean })._escapeTratado = true;
    this.alCancelar();
  }

  ngAfterViewInit(): void {
    const boton =
      this.botonCancelarRef?.nativeElement?.querySelector('button') ??
      this.botonCancelarRef?.nativeElement;
    boton?.focus();
  }

  alConfirmar(): void {
    this.confirmar.emit();
  }

  alCancelar(): void {
    this.cancelar.emit();
  }
}
