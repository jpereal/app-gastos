export type ModoInstalacion = 'oculto' | 'lanzar' | 'pasos-apple' | 'pasos-android';

export interface ContextoDeteccionInstalacion {
  agenteUsuario: string;
  maxTouchPoints: number;
  usandoInstalada: boolean;
  instalacionDisponible: boolean;
  constaInstalada: boolean;
}

const REGEX_APPLE_MOVIL = /iPhone|iPad|iPod/i;
const REGEX_MACINTOSH = /Macintosh/i;
const REGEX_ANDROID = /Android/i;

/**
 * Determina el comportamiento del botón de instalación a partir del dispositivo y estado de instalación.
 * Función pura: no accede a `window` ni a `navigator`.
 */
export function detectarInstalacion(contexto: ContextoDeteccionInstalacion): ModoInstalacion {
  if (contexto.usandoInstalada) {
    return 'oculto';
  }

  const ua = contexto.agenteUsuario;
  const esAppleMovil =
    REGEX_APPLE_MOVIL.test(ua) || (REGEX_MACINTOSH.test(ua) && contexto.maxTouchPoints > 1);

  if (esAppleMovil) {
    return 'pasos-apple';
  }

  if (REGEX_ANDROID.test(ua)) {
    if (contexto.constaInstalada) {
      return 'oculto';
    }
    return contexto.instalacionDisponible ? 'lanzar' : 'pasos-android';
  }

  return 'oculto';
}
