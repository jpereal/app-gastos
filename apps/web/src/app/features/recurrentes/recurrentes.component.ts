import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';

import type { ErrorRespuesta, Recurrente } from '@gastos/shared';

import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/ui/confirm.service';
import { NotificacionService } from '../../core/ui/notificacion.service';
import { BotonComponent } from '../../shared/boton/boton.component';
import { mensajeDeError } from '../../shared/errores';
import { IconoComponent } from '../../shared/iconos';
import { ImportePipe } from '../../shared/importe.pipe';
import { InsigniaComponent } from '../../shared/insignia/insignia.component';
import { MensajeComponent } from '../../shared/mensaje/mensaje.component';
import { MenuComponent, type OpcionMenu } from '../../shared/menu/menu.component';
import { formatearPeriodicidadLista } from '../../shared/periodicidad';
import { VentanaPieDirective } from '../../shared/ventana';
import { RecurrentesStore } from './recurrentes.store';

/**
 * Lista de «Mis recurrentes» (T299, RF-210, RF-213, RF-214, DESIGN.md §8.24, §11.3).
 */
@Component({
  selector: 'app-recurrentes',
  standalone: true,
  imports: [
    BotonComponent,
    IconoComponent,
    ImportePipe,
    InsigniaComponent,
    MensajeComponent,
    MenuComponent,
    VentanaPieDirective,
  ],
  templateUrl: './recurrentes.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecurrentesComponent implements OnInit {
  readonly titulo = signal('Mis recurrentes');
  readonly store = inject(RecurrentesStore);
  private readonly authService = inject(AuthService);
  private readonly confirmService = inject(ConfirmService);
  private readonly notificacionService = inject(NotificacionService);
  private readonly router = inject(Router);

  readonly moneda = computed<string>(
    () => this.authService.usuarioActual()?.codMoneda ?? 'EUR',
  );

  readonly sinRecurrentes = computed<boolean>(
    () => this.store.cargado() && this.store.recurrentes().length === 0,
  );

  ngOnInit(): void {
    void this.store.cargar().catch(() => undefined);
  }

  reintentarCarga(): void {
    void this.store.cargar().catch(() => undefined);
  }

  textoPeriodicidad(rec: Recurrente): string {
    return formatearPeriodicidadLista(rec.periodicidad, rec.fechaInicio);
  }

  abrirAlta(): void {
    void this.router.navigate(['/recurrentes/nuevo']);
  }

  abrirEdicion(rec: Recurrente): void {
    void this.router.navigate(['/recurrentes', rec.codPublico, 'editar']);
  }

  opcionesMenu(rec: Recurrente): readonly OpcionMenu[] {
    return [
      {
        id: 'editar',
        etiqueta: 'Editar',
        icono: 'editar',
        accion: () => this.abrirEdicion(rec),
      },
      rec.enPausa
        ? {
            id: 'reanudar',
            etiqueta: 'Reanudar',
            icono: 'reanudar',
            accion: () => void this.reanudar(rec),
          }
        : {
            id: 'pausar',
            etiqueta: 'Pausar',
            icono: 'pausar',
            accion: () => void this.pausar(rec),
          },
      {
        id: 'eliminar',
        etiqueta: 'Eliminar',
        icono: 'eliminar',
        destructivo: true,
        accion: () => void this.eliminar(rec),
      },
    ];
  }

  async pausar(rec: Recurrente): Promise<void> {
    try {
      await this.store.actualizar(rec.codPublico, { enPausa: true });
      this.notificacionService.mostrarExito('Recurrente en pausa');
    } catch (error) {
      this.notificacionService.mostrarError(
        mensajeDeError(error, 'No se ha podido pausar el recurrente.'),
      );
    }
  }

  async reanudar(rec: Recurrente): Promise<void> {
    if (
      rec.motivoPausa === 'categoria_desactivada' ||
      !rec.categoria.activa
    ) {
      void this.router.navigate(['/recurrentes', rec.codPublico, 'editar'], {
        queryParams: { reanudar: '1' },
      });
      return;
    }

    try {
      await this.store.actualizar(rec.codPublico, { enPausa: false });
      this.notificacionService.mostrarExito('Recurrente reanudado');
    } catch (error) {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 409 &&
        (error.error as Partial<ErrorRespuesta> | null)?.codigo ===
          'CATEGORIA_DESACTIVADA'
      ) {
        void this.router.navigate(['/recurrentes', rec.codPublico, 'editar'], {
          queryParams: { reanudar: '1' },
        });
        return;
      }
      this.notificacionService.mostrarError(
        mensajeDeError(error, 'No se ha podido reanudar el recurrente.'),
      );
    }
  }

  async eliminar(rec: Recurrente): Promise<void> {
    const confirmado = await this.confirmService.confirmar({
      titulo: '¿Eliminar este recurrente?',
      mensaje:
        'Dejará de registrarse. Los movimientos que ya registró no se borran.',
      textoConfirmar: 'Eliminar',
      textoCancelar: 'Cancelar',
      tipo: 'destructivo',
    });
    if (!confirmado) return;

    try {
      await this.store.eliminar(rec.codPublico);
    } catch (error) {
      this.notificacionService.mostrarError(
        mensajeDeError(error, 'No se ha podido eliminar el recurrente.'),
      );
    }
  }
}
