import { Injectable, inject, type Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { map } from 'rxjs';

/**
 * Consulta de medios para la vista de escritorio (RF-134, D-43, DESIGN.md §13.1).
 */
export const MEDIA_QUERY_ESCRITORIO = '(min-width: 1024px)';

/**
 * Servicio de vista que expone la señal reactiva `esEscritorio` a partir de `BreakpointObserver`.
 * Vale `true` desde 1024 px y `false` por debajo (RF-134, D-43).
 */
@Injectable({ providedIn: 'root' })
export class VistaService {
  private readonly breakpointObserver = inject(BreakpointObserver);

  readonly esEscritorio: Signal<boolean> = toSignal(
    this.breakpointObserver
      .observe(MEDIA_QUERY_ESCRITORIO)
      .pipe(map((resultado) => resultado.matches)),
    {
      initialValue: this.breakpointObserver.isMatched(MEDIA_QUERY_ESCRITORIO),
    },
  );
}
