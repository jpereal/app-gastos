export interface ContenidoCorreo {
  asunto: string;
  html: string;
  texto: string;
}

export interface DatosPlantillaCorreo {
  asunto: string;
  nombre: string;
  url: string;
  parrafo: string;
  textoBoton: string;
  antesEnlaceHtml: string;
  antesEnlaceTexto: string;
  plazo: string;
  nota1: string;
  nota2: string;
}

const PILA_TIPOGRAFICA =
  '"Plus Jakarta Sans", -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

/**
 * Escapa caracteres especiales HTML en texto aportado por la persona usuaria (D-81).
 */
export function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function construirContenidoCorreo(datos: DatosPlantillaCorreo): ContenidoCorreo {
  const nombreSeguro = escaparHtml(datos.nombre);
  const urlSegura = escaparHtml(datos.url);

  const html = [
    '<!DOCTYPE html>',
    '<html lang="es">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
    `<title>${escaparHtml(datos.asunto)}</title>`,
    '</head>',
    `<body style="margin:0;padding:24px 16px;background-color:#EEF2F2;font-family:${PILA_TIPOGRAFICA};color:#4D5E63;">`,
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;background-color:#EEF2F2;">',
    '<tr>',
    '<td align="center">',
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:560px;border-collapse:collapse;background-color:#FFFFFF;border-radius:16px;">',
    '<tr>',
    '<td style="padding:28px;">',
    `<p style="margin:0 0 20px 0;font-family:${PILA_TIPOGRAFICA};font-size:19px;line-height:26px;font-weight:700;color:#0E3F4A;">Punto Claro</p>`,
    `<p style="margin:0 0 12px 0;font-family:${PILA_TIPOGRAFICA};font-size:15px;line-height:22px;font-weight:600;color:#0E3F4A;">Hola, ${nombreSeguro}:</p>`,
    `<p style="margin:0 0 24px 0;font-family:${PILA_TIPOGRAFICA};font-size:15px;line-height:22px;color:#4D5E63;">${escaparHtml(datos.parrafo)}</p>`,
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px 0;border-collapse:collapse;">',
    '<tr>',
    `<td align="center" style="border-radius:9999px;background-color:#0E3F4A;color:#FCFDFD;">`,
    `<a href="${urlSegura}" style="display:inline-block;height:48px;line-height:48px;padding:0 24px;font-family:${PILA_TIPOGRAFICA};font-size:14px;font-weight:600;color:#FCFDFD;text-decoration:none;border-radius:9999px;"><span style="color:#FCFDFD;text-decoration:none;">${escaparHtml(datos.textoBoton)}</span></a>`,
    '</td>',
    '</tr>',
    '</table>',
    `<p style="margin:0 0 6px 0;font-family:${PILA_TIPOGRAFICA};font-size:13px;line-height:19px;color:#4D5E63;">${escaparHtml(datos.antesEnlaceHtml)}</p>`,
    `<p style="margin:0 0 20px 0;font-family:${PILA_TIPOGRAFICA};font-size:13px;line-height:19px;word-break:break-all;overflow-wrap:anywhere;"><a href="${urlSegura}" style="color:#0E3F4A;text-decoration:underline;">${urlSegura}</a></p>`,
    `<p style="margin:0 0 20px 0;font-family:${PILA_TIPOGRAFICA};font-size:15px;line-height:22px;color:#4D5E63;">${escaparHtml(datos.plazo)}</p>`,
    '<hr style="border:none;border-top:1px solid #E4EAEB;margin:0 0 16px 0;">',
    `<p style="margin:0 0 8px 0;font-family:${PILA_TIPOGRAFICA};font-size:13px;line-height:19px;color:#4D5E63;">${escaparHtml(datos.nota1)}</p>`,
    `<p style="margin:0;font-family:${PILA_TIPOGRAFICA};font-size:13px;line-height:19px;color:#4D5E63;">${escaparHtml(datos.nota2)}</p>`,
    '</td>',
    '</tr>',
    '</table>',
    '</td>',
    '</tr>',
    '</table>',
    '</body>',
    '</html>',
  ].join('');

  const texto = [
    'Punto Claro',
    '',
    `Hola, ${datos.nombre}:`,
    '',
    datos.parrafo,
    '',
    datos.antesEnlaceTexto,
    datos.url,
    '',
    datos.plazo,
    '',
    '---',
    datos.nota1,
    datos.nota2,
  ].join('\n');

  return {
    asunto: datos.asunto,
    html,
    texto,
  };
}
