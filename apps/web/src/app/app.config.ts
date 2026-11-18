import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter, withRouterConfig } from '@angular/router';

import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { credencialesInterceptor } from './core/auth/credenciales.interceptor';
import { refrescoInterceptor } from './core/auth/refresco.interceptor';
import { CatalogosService } from './core/catalogos.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(
      routes,
      withRouterConfig({
        canceledNavigationResolution: 'computed',
      }),
    ),
    provideHttpClient(withInterceptors([credencialesInterceptor, refrescoInterceptor])),
    provideAppInitializer(() => inject(AuthService).cargarSesionInicial()),
    provideAppInitializer(() => inject(CatalogosService).cargarCatalogos()),
  ],
};
