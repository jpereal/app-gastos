import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter, withRouterConfig } from '@angular/router';
import { provideEchartsCore } from 'ngx-echarts';

import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { credencialesInterceptor } from './core/auth/credenciales.interceptor';
import { refrescoInterceptor } from './core/auth/refresco.interceptor';
import { CatalogosService } from './core/catalogos.service';
import { InstalacionService } from './core/instalacion/instalacion.service';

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
    provideAppInitializer(() => {
      inject(InstalacionService);
    }),
    provideAppInitializer(() => inject(AuthService).cargarSesionInicial()),
    provideAppInitializer(() => inject(CatalogosService).cargarCatalogos()),
    provideEchartsCore({
      echarts: () =>
        import('echarts/core').then(async (echarts) => {
          const [
            { BarChart, PieChart },
            { GridComponent, TooltipComponent },
            { SVGRenderer },
          ] = await Promise.all([
            import('echarts/charts'),
            import('echarts/components'),
            import('echarts/renderers'),
          ]);
          echarts.use([
            BarChart,
            PieChart,
            GridComponent,
            TooltipComponent,
            SVGRenderer,
          ]);
          return echarts;
        }),
    }),
  ],
};


