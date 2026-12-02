import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';

import { RecurrentesStore } from './recurrentes.store';

/**
 * Ventana «Mis recurrentes» (T298, T299, RF-210, RF-217).
 */
@Component({
  selector: 'app-recurrentes',
  standalone: true,
  imports: [],
  template: `
    <div data-testid="mis-recurrentes" class="flex flex-col gap-4">
      @if (store.cargando() && !store.cargado()) {
        <p class="text-body-sm text-texto-2">Cargando recurrentes...</p>
      } @else if (store.error()) {
        <p class="text-body-sm text-texto-2">{{ store.error() }}</p>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecurrentesComponent implements OnInit {
  readonly titulo = signal('Mis recurrentes');
  readonly store = inject(RecurrentesStore);
  protected readonly router = inject(Router);

  ngOnInit(): void {
    void this.store.cargar().catch(() => undefined);
  }
}
