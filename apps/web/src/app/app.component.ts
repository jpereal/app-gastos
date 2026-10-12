import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { NotificacionService } from './core/ui/notificacion.service';
import { MensajeComponent } from './shared/mensaje/mensaje.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MensajeComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class App {
  protected readonly notificacionService = inject(NotificacionService);
}
