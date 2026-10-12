import {
  HttpContextToken,
  HttpErrorResponse,
  type HttpInterceptorFn,
  type HttpRequest,
} from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, finalize, Observable, share, switchMap, throwError } from 'rxjs';

import { AuthService, ES_SONDA_INICIAL } from './auth.service';

const YA_REINTENTADO = new HttpContextToken<boolean>(() => false);

const RUTAS_EXCLUIDAS_REFRESCO = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

function esRutaExcluidaDeRefresco(url: string): boolean {
  return RUTAS_EXCLUIDAS_REFRESCO.some((ruta) => url.endsWith(ruta));
}

/**
 * Coordina una única llamada a POST /auth/refresh en vuelo cuando varias peticiones
 * reciben un 401 simultáneamente, evitando disparar la detección de reuso por rotación (D-10).
 */
@Injectable({ providedIn: 'root' })
export class CoordinadorRefresco {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  private refrescoEnVuelo$: Observable<void> | null = null;

  obtenerRefrescoCompartido(esSondaInicial: boolean): Observable<void> {
    if (!this.refrescoEnVuelo$) {
      this.refrescoEnVuelo$ = this.authService.refrescar().pipe(
        catchError((error: unknown) => {
          this.cerrarSesionYRedirigir(esSondaInicial);
          return throwError(() => error);
        }),
        finalize(() => {
          this.refrescoEnVuelo$ = null;
        }),
        share(),
      );
    }

    return this.refrescoEnVuelo$;
  }

  cerrarSesionYRedirigir(esSondaInicial: boolean): void {
    this.authService.limpiarSesion();
    if (!esSondaInicial) {
      void this.router.navigateByUrl('/login');
    }
  }
}

/**
 * Interceptor que ante un 401 refresca el par de tokens una sola vez compartiendo
 * la llamada en vuelo entre peticiones concurrentes (T056, RF-024, RF-028, D-10).
 */
export const refrescoInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next) => {
  const coordinador = inject(CoordinadorRefresco);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
        return throwError(() => error);
      }

      if (esRutaExcluidaDeRefresco(req.url)) {
        return throwError(() => error);
      }

      const esSondaInicial = req.context.get(ES_SONDA_INICIAL);

      // Si ya se reintentó tras un refresco y vuelve a fallar con 401, no se reintenta más.
      if (req.context.get(YA_REINTENTADO)) {
        coordinador.cerrarSesionYRedirigir(esSondaInicial);
        return throwError(() => error);
      }

      return coordinador.obtenerRefrescoCompartido(esSondaInicial).pipe(
        switchMap(() => {
          const peticionReintento = req.clone({
            context: req.context.set(YA_REINTENTADO, true),
          });
          return next(peticionReintento).pipe(
            catchError((errorReintento: unknown) => {
              if (errorReintento instanceof HttpErrorResponse && errorReintento.status === 401) {
                coordinador.cerrarSesionYRedirigir(esSondaInicial);
              }
              return throwError(() => errorReintento);
            }),
          );
        }),
      );
    }),
  );
};
