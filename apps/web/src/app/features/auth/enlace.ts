/**
 * Formato del secreto de un enlace de verificación o recuperación según el contrato OpenAPI 8.0.0:
 * 32 bytes codificados en base64url sin relleno (43 caracteres).
 */
const PATRON_SECRETO_ENLACE = /^[A-Za-z0-9_-]{43}$/;

/**
 * Lee el secreto del fragmento de la URL actual, lo elimina de la barra de direcciones
 * con `history.replaceState` para que no quede en el historial ni en capturas (D-75, T400),
 * y lo valida contra el formato del contrato. Devuelve `null` si falta o está mal formado.
 */
export function leerSecretoEnlace(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const hash = window.location.hash;
  if (hash) {
    const urlSinFragmento = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(window.history.state, '', urlSinFragmento);
  }

  const secreto = hash.startsWith('#') ? hash.slice(1) : hash;
  return PATRON_SECRETO_ENLACE.test(secreto) ? secreto : null;
}
