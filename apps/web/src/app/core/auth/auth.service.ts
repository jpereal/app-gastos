import { HttpClient, HttpContext, HttpContextToken } from '@angular/common/http';
import { computed, inject, Injectable, InjectionToken, signal } from '@angular/core';
import { catchError, finalize, firstValueFrom, Observable, of, tap } from 'rxjs';

import type { LoginPeticion, RegistroPeticion, UsuarioPerfil } from '@gastos/shared';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => 'http://localhost:3000/api',
});

/**
 * Marca la petición inicial de arranque (/auth/me) para que, si no hay sesión ni refresco válido,
 * no fuerce redirección a /login desde páginas públicas como la landing o el registro (RF-002).
 */
export const ES_SONDA_INICIAL = new HttpContextToken<boolean>(() => false);

/**
 * Servicio de sesión y autenticación del usuario (T054, RF-004, D-10).
 * Nunca accede a tokens en localStorage ni sessionStorage: las cookies son HttpOnly.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  private readonly usuarioInterno = signal<UsuarioPerfil | null>(null);
  private readonly inicializadaInterna = signal<boolean>(false);

  readonly usuarioActual = this.usuarioInterno.asReadonly();
  readonly estaAutenticado = computed(() => this.usuarioInterno() !== null);
  readonly sesionInicializada = this.inicializadaInterna.asReadonly();

  /**
   * Consulta GET /auth/me al arrancar la aplicación para hidratar usuarioActual (RF-004).
   */
  cargarSesionInicial(): Promise<UsuarioPerfil | null> {
    const context = new HttpContext().set(ES_SONDA_INICIAL, true);
    return firstValueFrom(
      this.http.get<UsuarioPerfil>(`${this.apiBaseUrl}/auth/me`, { context }).pipe(
        tap((perfil) => {
          this.usuarioInterno.set(perfil);
        }),
        catchError(() => {
          this.usuarioInterno.set(null);
          return of(null);
        }),
        finalize(() => {
          this.inicializadaInterna.set(true);
        }),
      ),
    );
  }

  obtenerSesionActual(): Observable<UsuarioPerfil> {
    return this.http.get<UsuarioPerfil>(`${this.apiBaseUrl}/auth/me`).pipe(
      tap((perfil) => {
        this.usuarioInterno.set(perfil);
        this.inicializadaInterna.set(true);
      }),
    );
  }

  registrar(datos: RegistroPeticion): Observable<UsuarioPerfil> {
    return this.http.post<UsuarioPerfil>(`${this.apiBaseUrl}/auth/register`, datos).pipe(
      tap((perfil) => {
        this.usuarioInterno.set(perfil);
        this.inicializadaInterna.set(true);
      }),
    );
  }

  autenticar(datos: LoginPeticion): Observable<UsuarioPerfil> {
    return this.http.post<UsuarioPerfil>(`${this.apiBaseUrl}/auth/login`, datos).pipe(
      tap((perfil) => {
        this.usuarioInterno.set(perfil);
        this.inicializadaInterna.set(true);
      }),
    );
  }

  refrescar(): Observable<void> {
    return this.http.post<void>(`${this.apiBaseUrl}/auth/refresh`, {});
  }

  cerrarSesion(): Observable<void> {
    return this.http.post<void>(`${this.apiBaseUrl}/auth/logout`, {}).pipe(
      finalize(() => {
        this.limpiarSesion();
      }),
    );
  }

  establecerUsuario(perfil: UsuarioPerfil | null): void {
    this.usuarioInterno.set(perfil);
    this.inicializadaInterna.set(true);
  }

  limpiarSesion(): void {
    this.usuarioInterno.set(null);
    this.inicializadaInterna.set(true);
  }
}
