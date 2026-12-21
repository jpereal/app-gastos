/**
 * Tipos de usuario y sesión según el contrato OpenAPI (v2.0.0).
 * Fuente de verdad compartida entre API y Web (Principio V).
 */

export interface RegistroPeticion {
  email: string;
  password: string;
  nombre: string;
  apellidos?: string | null;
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
  codPais: string;
  codMoneda: string;
  fechaRegistro: string;
}

/**
 * Petición de actualización de datos de perfil según contrato OpenAPI.
 * Solo admite nombre, apellidos y codPais.
 * email y codMoneda no son editables.
 */
export interface PerfilActualizacion {
  nombre?: string;
  apellidos?: string | null;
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

/**
 * Respuesta del alta sin sesión (V8, contrato OpenAPI 8.0.0).
 */
export interface AltaPendiente {
  email: string;
}

/**
 * Petición con el secreto de un enlace de verificación o recuperación (V8, contrato OpenAPI 8.0.0).
 */
export interface EnlacePeticion {
  enlace: string;
}

/**
 * Petición de recuperación de contraseña (V8, contrato OpenAPI 8.0.0).
 */
export interface RecuperacionPeticion {
  email: string;
}

/**
 * Petición para establecer una nueva contraseña con enlace de recuperación (V8, contrato OpenAPI 8.0.0).
 */
export interface NuevaPasswordPeticion {
  enlace: string;
  password: string;
}
