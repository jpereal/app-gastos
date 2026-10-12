import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from './auth.service';

/**
 * Guard funcional de sesión que protege las rutas privadas de la aplicación (T057, RF-004).
 * Si el usuario no tiene sesión válida, redirige a la vista de autenticación (`/login`).
 */
export const sesionGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.sesionInicializada()) {
    await authService.cargarSesionInicial();
  }

  if (authService.estaAutenticado()) {
    return true;
  }

  return router.createUrlTree(['/login']);
};
