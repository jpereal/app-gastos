import { HttpClient, HttpContext, HttpContextToken } from '@angular/common/http';
import { computed, inject, Injectable, InjectionToken, signal } from '@angular/core';
import { catchError, finalize, firstValueFrom, Observable, of, tap } from 'rxjs';

import type {
  AltaPendiente,
  EnlacePeticion,
  LoginPeticion,
  NuevaPasswordPeticion,
  RecuperacionPeticion,
  RegistroPeticion,
  UsuarioPerfil,
} from '@gastos/shared';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => '/api',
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

  registrar(datos: RegistroPeticion): Observable<AltaPendiente> {
    return this.http.post<AltaPendiente>(`${this.apiBaseUrl}/auth/register`, datos);
  }

  verificar(enlace: string): Observable<UsuarioPerfil> {
    this.limpiarSesion();
    return this.http
      .post<UsuarioPerfil>(`${this.apiBaseUrl}/auth/verificacion`, {
        enlace,
      } satisfies EnlacePeticion)
      .pipe(
        tap((perfil) => {
          this.usuarioInterno.set(perfil);
          this.inicializadaInterna.set(true);
        }),
      );
  }

  reenviarVerificacion(datos: LoginPeticion): Observable<void> {
    return this.http.post<void>(`${this.apiBaseUrl}/auth/verificacion/reenvio`, datos);
  }

  pedirRecuperacion(email: string): Observable<void> {
    return this.http.post<void>(`${this.apiBaseUrl}/auth/recuperacion`, {
      email,
    } satisfies RecuperacionPeticion);
  }

  comprobarRecuperacion(enlace: string): Observable<void> {
    this.limpiarSesion();
    return this.http.post<void>(`${this.apiBaseUrl}/auth/recuperacion/comprobacion`, {
      enlace,
    } satisfies EnlacePeticion);
  }

  guardarPasswordRecuperada(datos: NuevaPasswordPeticion): Observable<void> {
    this.limpiarSesion();
    return this.http.post<void>(`${this.apiBaseUrl}/auth/recuperacion/password`, datos);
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
      tap(() => {
        this.limpiarSesion();
      }),
      catchError(() => {
        this.limpiarSesion();
        return of(undefined);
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
