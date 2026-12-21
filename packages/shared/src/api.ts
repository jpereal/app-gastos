/**
 * Tipos de respuesta de la API y contratos comunes.
 * Fuente de verdad compartida entre API y Web (Principio V).
 */

export type CodigoError =
  | 'VALIDACION'
  | 'CREDENCIALES_INVALIDAS'
  | 'EMAIL_YA_REGISTRADO'
  | 'NO_AUTENTICADO'
  | 'SESION_EXPIRADA'
  | 'NO_ENCONTRADO'
  | 'PASSWORD_INCORRECTA'
  | 'PASSWORD_REPETIDA'
  | 'DEMASIADOS_INTENTOS'
  | 'CATEGORIA_NO_VALIDA'
  | 'CATEGORIA_DESACTIVADA'
  | 'NOMBRE_REPETIDO'
  | 'LIMITE_CATEGORIAS'
  | 'LIMITE_RECURRENTES'
  | 'CORREO_SIN_VERIFICAR'
  | 'ENLACE_NO_VALIDO'
  | 'DEMASIADOS_ENVIOS'
  | 'ERROR_INTERNO';

/**
 * Límite máximo de movimientos recurrentes activos o pausados por persona (RN-030).
 */
export const LIMITE_RECURRENTES = 50;

/**
 * Envoltura única para todos los errores de la API (RF-130, RF-131, Principio IV).
 */
export interface ErrorRespuesta {
  codigo: CodigoError;
  mensaje: string;
  idCorrelacion: string;
}
