import {
  HttpErrorResponse,
  type HttpInterceptorFn,
  type HttpRequest,
} from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  catchError,
  finalize,
  firstValueFrom,
  from,
  map,
  Observable,
  share,
  switchMap,
  throwError,
  timeout,
} from 'rxjs';

import { AuthService, ES_SONDA_INICIAL } from './auth.service';

export const NOMBRE_BLOQUEO_REFRESCO = 'gastos-refresco-sesion';
export const LIMITE_REFRESCO_MS = 10_000;

const RUTAS_EXCLUIDAS_REFRESCO = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
  '/auth/verificacion',
  '/auth/verificacion/reenvio',
  '/auth/recuperacion',
  '/auth/recuperacion/comprobacion',
  '/auth/recuperacion/password',
];

function esRutaExcluidaDeRefresco(url: string): boolean {
  return RUTAS_EXCLUIDAS_REFRESCO.some((ruta) => url.endsWith(ruta));
}

/**
 * Distingue un 401 por sesión expirada/no autenticada de un 401 por credencial incorrecta
 * o cuenta pendiente de verificación (H-01, T400).
 */
function esErrorDeSesion(error: HttpErrorResponse): boolean {
  const codigo = (error.error as { codigo?: string } | null)?.codigo;
  return codigo !== 'PASSWORD_INCORRECTA' && codigo !== 'CORREO_SIN_VERIFICAR';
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

  private refrescarConBloqueoEntrePestanas(): Observable<void> {
    const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined;
    if (!locks) {
      return this.authService.refrescar();
    }
    return from(
      locks.request(NOMBRE_BLOQUEO_REFRESCO, () =>
        firstValueFrom(this.authService.refrescar().pipe(timeout(LIMITE_REFRESCO_MS))),
      ),
    ).pipe(map(() => undefined));
  }

  /**
   * Obtiene la llamada de refresco compartida en vuelo.
   * Si falla, limpia la sesión globalmente una sola vez (Hallazgo 10).
   */
  obtenerRefrescoCompartido(): Observable<void> {
    if (!this.refrescoEnVuelo$) {
      this.refrescoEnVuelo$ = this.refrescarConBloqueoEntrePestanas().pipe(
        catchError((error: unknown) => {
          this.authService.limpiarSesion();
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

  redirigirALogin(): void {
    void this.router.navigateByUrl('/login');
  }

  cerrarSesionYRedirigir(esSondaInicial: boolean): void {
    this.authService.limpiarSesion();
    if (!esSondaInicial) {
      this.redirigirALogin();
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

      if (esRutaExcluidaDeRefresco(req.url) || !esErrorDeSesion(error)) {
        return throwError(() => error);
      }

      const esSondaInicial = req.context.get(ES_SONDA_INICIAL);

      return coordinador.obtenerRefrescoCompartido().pipe(
        catchError((errorRefresco: unknown) => {
          // Hallazgo 10: la decisión de redirigir pertenece a cada petición en espera según su propio contexto.
          if (!esSondaInicial) {
            coordinador.redirigirALogin();
          }
          return throwError(() => errorRefresco);
        }),
        switchMap(() => {
          // Hallazgo 11: next(req) delega la petición reintentada hacia los siguientes interceptores
          // y el transporte HTTP. El catchError encapsulado aquí gestiona el resultado del reintento:
          // si vuelve a fallar con 401, no se relanza otro refresco, garantizando exactamente un reintento.
          return next(req).pipe(
            catchError((errorReintento: unknown) => {
              if (
                errorReintento instanceof HttpErrorResponse &&
                errorReintento.status === 401 &&
                esErrorDeSesion(errorReintento)
              ) {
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
