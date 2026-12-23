import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../../../core/auth/auth.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { BotonComponent } from '../../../shared/boton/boton.component';
import { IconoComponent } from '../../../shared/iconos';
import { PiePublicoComponent } from '../../../shared/pie-publico/pie-publico.component';
import { CabeceraAccesoComponent } from '../cabecera-acceso.component';
import { leerSecretoEnlace } from '../enlace';

/**
 * Pantalla de verificación de correo desde el enlace (T403, RF-248, RF-256, RF-262, DESIGN.md §9.8, §11.6).
 * Ruta `/verificar` sin `sinSesionGuard`: el enlace funciona aunque haya una sesión abierta.
 */
@Component({
  selector: 'app-verificacion',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CabeceraAccesoComponent, PiePublicoComponent, IconoComponent, BotonComponent],
  template: `
    <div data-testid="pantalla-acceso" class="min-h-dvh bg-lienzo lg:bg-fondo-escritorio text-tinta flex flex-col">
      <app-cabecera-acceso />

      <main class="flex-1 flex flex-col items-center w-full px-margen-movil pt-16 lg:pt-0 lg:justify-center pb-8">
        <div
          class="w-full max-w-md lg:max-w-[420px] lg:w-[420px] mx-auto bg-transparent lg:bg-tarjeta lg:rounded-hoja lg:border lg:border-divisor lg:shadow-menu lg:p-7.5 flex flex-col items-start"
        >
          @if (estado() === 'comprobando') {
            <p class="text-body-md text-texto-2" role="status" data-testid="estado-comprobando">
              Comprobando el enlace…
            </p>
          } @else {
            <!-- Celda de 56x56 px y radio 16 px fijados en DESIGN.md §9.8 -->
            <div
              aria-hidden="true"
              class="size-14 rounded-[16px] bg-melocoton text-tinta flex items-center justify-center shrink-0"
            >
              <app-icono nombre="aviso" clase="size-7" />
            </div>

            <h1 class="mt-5 text-display-md font-bold text-tinta tracking-tight">
              Este enlace ya no vale
            </h1>

            <div class="mt-3 flex flex-col gap-3 text-body-md text-texto-2">
              <p>
                Los enlaces de verificación caducan a las 24 horas y solo se pueden usar una vez.
              </p>
              <p>
                Entra con tu correo y tu contraseña: si tu cuenta sigue sin verificar, podrás pedir otro.
              </p>
            </div>

            <div class="mt-7 w-full flex flex-col gap-3">
              <app-boton
                variante="primario"
                [anchoCompleto]="true"
                clase="min-h-12 text-label-md"
                (pulsado)="irALogin()"
                data-testid="btn-ir-login"
              >
                Ir a iniciar sesión
              </app-boton>
            </div>
          }
        </div>
      </main>

      <div class="w-full px-margen-movil lg:px-margen-escritorio">
        <app-pie-publico />
      </div>
    </div>
  `,
})
export class VerificacionComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly notificacionService = inject(NotificacionService);
  private readonly router = inject(Router);

  readonly estado = signal<'comprobando' | 'invalido'>('comprobando');

  async ngOnInit(): Promise<void> {
    const secreto = leerSecretoEnlace();
    if (!secreto) {
      this.estado.set('invalido');
      return;
    }

    try {
      await firstValueFrom(this.authService.verificar(secreto));
      this.notificacionService.mostrarExito('Correo verificado. Ya estás dentro.');
      await this.router.navigateByUrl('/movimientos', { replaceUrl: true });
    } catch {
      this.estado.set('invalido');
    }
  }

  irALogin(): void {
    void this.router.navigateByUrl('/login');
  }
}
