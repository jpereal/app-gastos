import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import type { PingRespuesta } from '@gastos/shared';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class App {
  protected readonly title = signal('web');
  protected readonly ping = signal<PingRespuesta | null>(null);
}
