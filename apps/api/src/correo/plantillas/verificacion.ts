import { construirContenidoCorreo, type ContenidoCorreo } from './base';

/**
 * Genera asunto, HTML y texto plano del correo de verificación (RF-257, DESIGN.md §9.9 y §11.6).
 */
export function correoVerificacion(nombre: string, url: string): ContenidoCorreo {
  return construirContenidoCorreo({
    asunto: 'Confirma tu correo para entrar en Punto Claro',
    nombre,
    url,
    parrafo: 'Para terminar de crear tu cuenta, confirma que este correo es tuyo.',
    textoBoton: 'Confirmar mi correo',
    antesEnlaceHtml: 'Si el botón no funciona, copia este enlace en tu navegador:',
    antesEnlaceTexto: 'Abre este enlace en tu navegador:',
    plazo: 'El enlace vale durante 24 horas y solo se puede usar una vez.',
    nota1:
      'Si no has creado una cuenta en Punto Claro, ignora este correo: sin confirmar, la cuenta se borra sola en 7 días.',
    nota2: 'Este correo se envía desde una dirección que no recibe respuestas.',
  });
}
