/**
 * Tipos de usuario y sesión según el contrato OpenAPI (v1.1.0).
 * Fuente de verdad compartida entre API y Web (Principio V).
 */

export interface RegistroPeticion {
  email: string;
  password: string;
  nombre: string;
  apellidos?: string | null;
  codSexo?: number | null;
  codPais: string;
  codMoneda: string;
}

export interface LoginPeticion {
  email: string;
  password: string;
}

export interface UsuarioPerfil {
  email: string;
  nombre: string;
  apellidos?: string | null;
  codSexo?: number | null;
  codPais: string;
  codMoneda: string;
  fechaRegistro: string;
}
