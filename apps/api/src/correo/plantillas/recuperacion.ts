import { construirContenidoCorreo, type ContenidoCorreo } from './base';

/**
 * Genera asunto, HTML y texto plano del correo de recuperación (RF-257, DESIGN.md §9.9 y §11.6).
 */
export function correoRecuperacion(nombre: string, url: string): ContenidoCorreo {
  return construirContenidoCorreo({
    asunto: 'Pon una contraseña nueva en Punto Claro',
    nombre,
    url,
    parrafo: 'Has pedido poner una contraseña nueva en tu cuenta.',
    textoBoton: 'Poner una contraseña nueva',
    antesEnlaceHtml: 'Si el botón no funciona, copia este enlace en tu navegador:',
    antesEnlaceTexto: 'Abre este enlace en tu navegador:',
    plazo:
      'El enlace vale durante 1 hora y solo se puede usar una vez. Al guardar la contraseña nueva, se cerrará tu sesión en todos tus dispositivos.',
    nota1: 'Si no lo has pedido tú, ignora este correo: tu contraseña no cambia.',
    nota2: 'Este correo se envía desde una dirección que no recibe respuestas.',
  });
}
