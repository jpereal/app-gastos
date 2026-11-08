import { Routes } from '@angular/router';

import { sesionGuard } from './core/auth/sesion.guard';

/**
 * Definición de rutas de la aplicación con carga perezosa por feature (T051, T057, T129, RF-001 a RF-004, RF-136).
 */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./features/landing/landing.component').then((m) => m.LandingComponent),
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'registro',
    loadComponent: () =>
      import('./features/auth/registro.component').then((m) => m.RegistroComponent),
  },
  {
    path: 'movimientos',
    canActivate: [sesionGuard],
    loadComponent: () =>
      import('./features/movimientos/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'movimientos/nuevo',
    canActivate: [sesionGuard],
    loadComponent: () =>
      import('./features/movimientos/formulario/formulario.component').then(
        (m) => m.FormularioComponent,
      ),
  },
  {
    path: 'movimientos/:codPublico/editar',
    canActivate: [sesionGuard],
    loadComponent: () =>
      import('./features/movimientos/formulario/formulario.component').then(
        (m) => m.FormularioComponent,
      ),
  },
  {
    path: 'movimientos/:codPublico',
    canActivate: [sesionGuard],
    loadComponent: () =>
      import('./features/movimientos/formulario/formulario.component').then(
        (m) => m.FormularioComponent,
      ),
  },
  {
    path: 'perfil',
    canActivate: [sesionGuard],
    loadComponent: () =>
      import('./features/perfil/perfil.component').then((m) => m.PerfilComponent),
  },
  {
    path: 'categorias',
    canActivate: [sesionGuard],
    loadComponent: () =>
      import('./features/categorias/categorias.component').then((m) => m.CategoriasComponent),
  },
  {
    path: 'categorias/nueva',
    canActivate: [sesionGuard],
    loadComponent: () =>
      import(
        './features/categorias/formulario/categoria-formulario.component'
      ).then((m) => m.CategoriaFormularioComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
