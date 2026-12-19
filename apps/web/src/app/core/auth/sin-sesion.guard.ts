import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from './auth.service';

/**
 * Guard funcional de acceso público que redirige a `/movimientos` cuando hay sesión activa (T371, RF-242, D-71).
 * Sin sesión, o si la comprobación inicial falló, permite mostrar la pantalla pública.
 */
export const sinSesionGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.sesionInicializada()) {
    await authService.cargarSesionInicial();
  }

  if (authService.estaAutenticado()) {
    return router.createUrlTree(['/movimientos']);
  }

  return true;
};
