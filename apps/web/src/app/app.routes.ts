import { Routes } from '@angular/router';

import { sesionGuard } from './core/auth/sesion.guard';

/**
 * Definición de rutas de la aplicación con carga perezosa por feature (T051, T057, RF-001 a RF-004).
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
    path: 'gastos',
    canActivate: [sesionGuard],
    loadComponent: () =>
      import('./features/gastos/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'gastos/nuevo',
    canActivate: [sesionGuard],
    loadComponent: () =>
      import('./features/gastos/formulario/formulario.component').then(
        (m) => m.FormularioComponent,
      ),
  },
  {
    path: 'gastos/:id',
    canActivate: [sesionGuard],
    loadComponent: () =>
      import('./features/gastos/formulario/formulario.component').then(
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
    path: '**',
    redirectTo: '',
  },
];

