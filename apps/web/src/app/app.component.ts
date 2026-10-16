import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { NotificacionService } from './core/ui/notificacion.service';
import { ConfirmService } from './core/ui/confirm.service';
import { MensajeComponent } from './shared/mensaje/mensaje.component';
import { ConfirmDialogComponent } from './shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MensajeComponent, ConfirmDialogComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class App {
  protected readonly notificacionService = inject(NotificacionService);
  protected readonly confirmService = inject(ConfirmService);
}

