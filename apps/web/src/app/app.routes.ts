import { Routes } from '@angular/router';

import { sesionGuard } from './core/auth/sesion.guard';
import { sinSesionGuard } from './core/auth/sin-sesion.guard';
import { descarteGuard } from './core/ui/descarte.guard';

/**
 * Definición de rutas de la aplicación con ruta de diseño para ventanas (T051, T057, T129, T242, RF-193, RF-194, RF-197, RF-198, D-41).
 * La pantalla principal (DashboardComponent) actúa como ruta de diseño sin path propio bajo sesionGuard,
 * y hospeda como ventanas modales sus rutas hijas (alta, detalle, edición, perfil, categorías).
 */
export const routes: Routes = [
  {
    path: '',
    canActivate: [sinSesionGuard],
    loadComponent: () =>
      import('./features/landing/landing.component').then((m) => m.LandingComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        children: [],
      },
      {
        path: 'instalar',
        loadComponent: () =>
          import('./features/landing/pasos-instalacion/pasos-instalacion.component').then(
            (m) => m.PasosInstalacionComponent,
          ),
      },
      {
        path: 'demo',
        loadComponent: () =>
          import('./features/landing/video-demo/video-demo.component').then(
            (m) => m.VideoDemoComponent,
          ),
      },
    ],
  },
  {
    path: 'login',
    canActivate: [sinSesionGuard],
    loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'registro',
    canActivate: [sinSesionGuard],
    loadComponent: () =>
      import('./features/auth/registro.component').then((m) => m.RegistroComponent),
  },
  {
    path: 'revisa-tu-correo',
    canActivate: [sinSesionGuard],
    loadComponent: () =>
      import('./features/auth/revisa-correo/revisa-correo.component').then(
        (m) => m.RevisaCorreoComponent,
      ),
  },
  {
    path: 'verificar',
    loadComponent: () =>
      import('./features/auth/verificacion/verificacion.component').then(
        (m) => m.VerificacionComponent,
      ),
  },
  {
    path: 'recuperar-contrasena',
    canActivate: [sinSesionGuard],
    loadComponent: () =>
      import('./features/auth/recuperacion/recuperacion.component').then(
        (m) => m.RecuperacionComponent,
      ),
  },
  {
    path: 'recuperar',
    loadComponent: () =>
      import('./features/auth/nueva-password/nueva-password.component').then(
        (m) => m.NuevaPasswordComponent,
      ),
  },
  {
    path: '',
    canActivate: [sesionGuard],
    loadComponent: () =>
      import('./features/movimientos/dashboard/dashboard.component').then(
        (m) => m.DashboardComponent,
      ),
    children: [
      {
        path: 'movimientos',
        children: [],
      },
      {
        path: 'analisis/detalle',
        loadComponent: () =>
          import(
            './features/movimientos/detalle-grupo/detalle-grupo.component'
          ).then((m) => m.DetalleGrupoComponent),
      },
      {
        path: 'movimientos/nuevo',
        canDeactivate: [descarteGuard],
        loadComponent: () =>
          import('./features/movimientos/formulario/formulario.component').then(
            (m) => m.FormularioComponent,
          ),
      },
      {
        path: 'movimientos/:codPublico/editar',
        canDeactivate: [descarteGuard],
        loadComponent: () =>
          import('./features/movimientos/formulario/formulario.component').then(
            (m) => m.FormularioComponent,
          ),
      },
      {
        path: 'movimientos/:codPublico',
        loadComponent: () =>
          import('./features/movimientos/formulario/formulario.component').then(
            (m) => m.FormularioComponent,
          ),
      },
      {
        path: 'perfil',
        canDeactivate: [descarteGuard],
        loadComponent: () =>
          import('./features/perfil/perfil.component').then((m) => m.PerfilComponent),
      },
      {
        path: 'categorias',
        loadComponent: () =>
          import('./features/categorias/categorias.component').then(
            (m) => m.CategoriasComponent,
          ),
      },
      {
        path: 'categorias/nueva',
        canDeactivate: [descarteGuard],
        loadComponent: () =>
          import(
            './features/categorias/formulario/categoria-formulario.component'
          ).then((m) => m.CategoriaFormularioComponent),
      },
      {
        path: 'recurrentes',
        loadComponent: () =>
          import('./features/recurrentes/recurrentes.component').then(
            (m) => m.RecurrentesComponent,
          ),
      },
      {
        path: 'recurrentes/nuevo',
        canDeactivate: [descarteGuard],
        loadComponent: () =>
          import(
            './features/recurrentes/formulario/recurrente-formulario.component'
          ).then((m) => m.RecurrenteFormularioComponent),
      },
      {
        path: 'recurrentes/:codPublico/editar',
        canDeactivate: [descarteGuard],
        loadComponent: () =>
          import(
            './features/recurrentes/formulario/recurrente-formulario.component'
          ).then((m) => m.RecurrenteFormularioComponent),
      },
      {
        path: 'instalar-aplicacion',
        loadComponent: () =>
          import('./features/movimientos/dashboard/instalar-aplicacion.component').then(
            (m) => m.InstalarAplicacionComponent,
          ),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
