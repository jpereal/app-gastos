import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { tap } from 'rxjs';

import type {
  CambioPassword,
  ConfirmacionPassword,
  PerfilActualizacion,
  UsuarioPerfil,
} from '@gastos/shared';

import { API_BASE_URL, AuthService } from '../../core/auth/auth.service';

/**
 * Servicio de comunicación con los endpoints de usuario (/usuarios/me) (CONVENTIONS.md §3).
 */
@Injectable({ providedIn: 'root' })
export class PerfilService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);
  private readonly authService = inject(AuthService);

  /**
   * Obtiene los datos del perfil de la persona autenticada (RF-100, T092).
   */
  obtenerPerfil(): Observable<UsuarioPerfil> {
    return this.http.get<UsuarioPerfil>(`${this.baseUrl}/usuarios/me`).pipe(
      tap((perfil) => {
        this.authService.establecerUsuario(perfil);
      }),
    );
  }

  /**
   * Modifica los datos editables del perfil (RF-102 a RF-106, T093).
   */
  actualizarPerfil(datos: PerfilActualizacion): Observable<UsuarioPerfil> {
    return this.http
      .patch<UsuarioPerfil>(`${this.baseUrl}/usuarios/me`, datos)
      .pipe(
        tap((perfil) => {
          this.authService.establecerUsuario(perfil);
        }),
      );
  }

  /**
   * Cambia la contraseña e invalida todas las sesiones (RF-110 a RF-114, T094).
   */
  cambiarPassword(datos: CambioPassword): Observable<void> {
    return this.http
      .patch<void>(`${this.baseUrl}/usuarios/me/password`, datos)
      .pipe(
        tap(() => {
          this.authService.limpiarSesion();
        }),
      );
  }

  /**
   * Elimina la cuenta y todos los datos asociados de forma definitiva (RF-120 a RF-125, T095).
   */
  eliminarCuenta(datos: ConfirmacionPassword): Observable<void> {
    return this.http
      .delete<void>(`${this.baseUrl}/usuarios/me`, { body: datos })
      .pipe(
        tap(() => {
          this.authService.limpiarSesion();
        }),
      );
  }
}
