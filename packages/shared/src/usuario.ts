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

export interface OpcionSexo {
  codigo: number;
  descripcion: string;
}

/**
 * Catálogo canónico de sexo (1: Mujer, 2: Hombre, 3: Otro) según data-model.md §4.3 (Hallazgo 9 de revisión F2).
 */
export const OPCIONES_SEXO: readonly OpcionSexo[] = [
  { codigo: 1, descripcion: 'Mujer' },
  { codigo: 2, descripcion: 'Hombre' },
  { codigo: 3, descripcion: 'Otro' },
] as const;

export const CODIGOS_SEXO: readonly number[] = OPCIONES_SEXO.map((o) => o.codigo);

/**
 * Petición de actualización de datos de perfil según contrato OpenAPI.
 * Solo admite nombre, apellidos, codSexo y codPais.
 * email y codMoneda no son editables en V1.
 */
export interface PerfilActualizacion {
  nombre?: string;
  apellidos?: string | null;
  codSexo?: number | null;
  codPais?: string;
}

/**
 * Petición de cambio de contraseña según contrato OpenAPI.
 */
export interface CambioPassword {
  passwordActual: string;
  passwordNueva: string;
}

/**
 * Petición de confirmación por contraseña (baja de cuenta) según contrato OpenAPI.
 */
export interface ConfirmacionPassword {
  password: string;
}



