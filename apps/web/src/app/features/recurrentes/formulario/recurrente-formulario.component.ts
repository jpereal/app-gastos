import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import type { Recurrente, TipoMovimiento } from '@gastos/shared';

import { TieneCambiosSinGuardar } from '../../../core/ui/descarte.guard';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { RecurrentesStore } from '../recurrentes.store';

/**
 * Formulario de alta y edición de un recurrente dentro de «Mis recurrentes» (T298, T300, RF-209 a RF-213, RF-217).
 */
@Component({
  selector: 'app-recurrente-formulario',
  standalone: true,
  imports: [],
  template: `
    <div data-testid="recurrente-formulario" class="flex flex-col gap-4">
      @if (cargando()) {
        <p class="text-body-sm text-texto-2">Cargando...</p>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecurrenteFormularioComponent
  implements OnInit, TieneCambiosSinGuardar
{
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly store = inject(RecurrentesStore);
  private readonly notificacionService = inject(NotificacionService);

  readonly codPublico = signal<string | null>(
    this.route.snapshot.paramMap.get('codPublico'),
  );
  readonly esEdicion = computed<boolean>(() => this.codPublico() !== null);
  readonly titulo = computed<string>(() =>
    this.esEdicion() ? 'Editar recurrente' : 'Nuevo recurrente',
  );
  readonly tipoEdicion = signal<TipoMovimiento | null>(null);
  readonly marcaTipo = computed<{ tipo: TipoMovimiento; texto: string } | null>(
    () => {
      if (!this.esEdicion()) return null;
      const tipo = this.tipoEdicion();
      if (!tipo) return null;
      return { tipo, texto: tipo === 'ingreso' ? 'Ingreso' : 'Gasto' };
    },
  );
  readonly cargando = signal<boolean>(false);
  readonly recurrenteActual = signal<Recurrente | null>(null);
  readonly guardadoConExito = signal<boolean>(false);

  guardadoExitoso = (): boolean => this.guardadoConExito();

  tieneCambiosSinGuardar(): boolean {
    return false;
  }

  async ngOnInit(): Promise<void> {
    const cod = this.codPublico();
    if (!cod) return;

    this.cargando.set(true);
    try {
      const encontrado = await this.store.buscarPorCodPublico(cod);
      if (!encontrado) {
        this.notificacionService.mostrarError(
          'El recurrente solicitado no existe o no tienes acceso a él.',
        );
        void this.router.navigate(['/recurrentes']);
        return;
      }
      this.recurrenteActual.set(encontrado);
      this.tipoEdicion.set(encontrado.tipoMovimiento);
    } catch {
      this.notificacionService.mostrarError(
        'No se ha podido cargar el recurrente. Inténtalo de nuevo.',
      );
      void this.router.navigate(['/recurrentes']);
    } finally {
      this.cargando.set(false);
    }
  }
}
