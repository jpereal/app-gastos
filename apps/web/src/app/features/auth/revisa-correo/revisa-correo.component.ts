import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';

import { BotonComponent } from '../../../shared/boton/boton.component';
import { IconoComponent } from '../../../shared/iconos';
import { PiePublicoComponent } from '../../../shared/pie-publico/pie-publico.component';
import { CabeceraAccesoComponent } from '../cabecera-acceso.component';

/**
 * Pantalla de estado «Revisa tu correo» tras el alta (T402, RF-016, RF-237, DESIGN.md §9.8, §11.6).
 * Recibe el correo únicamente en el estado de la navegación, nunca en la URL.
 * Si se abre directamente sin venir del alta, redirige al inicio de sesión.
 */
@Component({
  selector: 'app-revisa-correo',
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
          @if (email(); as correo) {
            <!-- Celda de 56x56 px y radio 16 px fijados en DESIGN.md §9.8 -->
            <div
              aria-hidden="true"
              class="size-14 rounded-[16px] bg-melocoton text-tinta flex items-center justify-center shrink-0"
            >
              <app-icono nombre="correo" clase="size-7" />
            </div>

            <h1 class="mt-5 text-display-md font-bold text-tinta tracking-tight">
              Revisa tu correo
            </h1>

            <div class="mt-3 flex flex-col gap-3 text-body-md text-texto-2">
              <p>
                Te hemos enviado un enlace a
                <span class="text-tinta font-semibold" data-testid="correo-revisa">{{ correo }}</span>.
                Ábrelo en las próximas 24 horas para entrar en Punto Claro.
              </p>
              <p>
                ¿No te llega? Mira en el correo no deseado. También puedes entrar con tu correo y tu contraseña y pedir otro enlace.
              </p>
            </div>

            <div class="mt-7 w-full flex flex-col gap-3">
              <app-boton
                variante="secundario"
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
export class RevisaCorreoComponent implements OnInit {
  private readonly router = inject(Router);

  readonly email = signal<string | null>(this.leerCorreoEstado());

  ngOnInit(): void {
    if (!this.email()) {
      void this.router.navigateByUrl('/login', { replaceUrl: true });
    }
  }

  irALogin(): void {
    void this.router.navigateByUrl('/login');
  }

  private leerCorreoEstado(): string | null {
    const navState = this.router.currentNavigation()?.extras.state as
      | { email?: unknown }
      | undefined;
    const raw =
      navState?.email ??
      (typeof window !== 'undefined'
        ? (window.history.state as { email?: unknown } | null)?.email
        : undefined);

    if (typeof raw === 'string' && raw.trim().length > 0) {
      return raw.trim();
    }
    return null;
  }
}
