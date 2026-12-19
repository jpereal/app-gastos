export type ModoInstalacion =
  | 'oculto'
  | 'lanzar'
  | 'pasos-apple'
  | 'pasos-apple-otro'
  | 'pasos-android'
  | 'pasos-samsung'
  | 'pasos-android-otro';

export interface ContextoDeteccionInstalacion {
  agenteUsuario: string;
  maxTouchPoints: number;
  usandoInstalada: boolean;
  instalacionDisponible: boolean;
  constaInstalada: boolean;
}

const REGEX_APPLE_MOVIL = /iPhone|iPad|iPod/i;
const REGEX_MACINTOSH = /Macintosh/i;
const REGEX_APPLE_OTRO_NAVEGADOR = /CriOS\/|FxiOS\/|EdgiOS\/|OPT\/|OPiOS\/|DuckDuckGo\//i;
const REGEX_APPLE_VERSION = /Version\//i;
const REGEX_ANDROID = /Android/i;
const REGEX_SAMSUNG = /SamsungBrowser\//i;
const REGEX_CHROME = /Chrome\//i;
const REGEX_ANDROID_OTRO_NAVEGADOR =
  /Firefox\/|EdgA\/|OPR\/|DuckDuckGo\/|Vivaldi\/|YaBrowser\/|MiuiBrowser\/|HuaweiBrowser\/|HeyTapBrowser\/|; wv\)/i;

/**
 * Determina el comportamiento del botón de instalación a partir del dispositivo, navegador y estado de instalación.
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
    if (REGEX_APPLE_OTRO_NAVEGADOR.test(ua) || !REGEX_APPLE_VERSION.test(ua)) {
      return 'pasos-apple-otro';
    }
    return 'pasos-apple';
  }

  if (REGEX_ANDROID.test(ua)) {
    if (contexto.constaInstalada) {
      return 'oculto';
    }
    if (contexto.instalacionDisponible) {
      return 'lanzar';
    }
    if (REGEX_SAMSUNG.test(ua)) {
      return 'pasos-samsung';
    }
    if (!REGEX_CHROME.test(ua) || REGEX_ANDROID_OTRO_NAVEGADOR.test(ua)) {
      return 'pasos-android-otro';
    }
    return 'pasos-android';
  }

  return 'oculto';
}
