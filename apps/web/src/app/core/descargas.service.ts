import { HttpClient, HttpParams } from '@angular/common/http';
import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from './auth/auth.service';

export type ResultadoDescarga =
  | { estado: 'descargado' }
  | { estado: 'sin_datos' }
  | { estado: 'error'; error: unknown };

/**
 * Extrae el nombre de fichero de la cabecera Content-Disposition (D-50).
 */
function extraerNombreArchivo(
  cabecera: string | null,
  porDefecto: string,
): string {
  if (!cabecera) {
    return porDefecto;
  }

  const coincidenciaUtf8 = /filename\*=UTF-8''([^;]+)/i.exec(cabecera);
  if (coincidenciaUtf8?.[1]) {
    try {
      return decodeURIComponent(coincidenciaUtf8[1].trim());
    } catch {
      return coincidenciaUtf8[1].trim();
    }
  }

  const coincidenciaComillas = /filename="([^"]+)"/i.exec(cabecera);
  if (coincidenciaComillas?.[1]) {
    return coincidenciaComillas[1].trim();
  }

  const coincidenciaSimple = /filename=([^;]+)/i.exec(cabecera);
  if (coincidenciaSimple?.[1]) {
    return coincidenciaSimple[1].trim();
  }

  return porDefecto;
}

/**
 * Servicio centralizado para descargar ficheros generados por la API (T324, D-50, RF-232).
 * Usa HttpClient para pasar por el interceptor de sesión y libera siempre la URL de objeto.
 */
@Injectable({ providedIn: 'root' })
export class DescargasService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);
  private readonly documento = inject(DOCUMENT);

  async descargar(
    ruta: string,
    params?: HttpParams,
    nombrePorDefecto = 'exportacion.xlsx',
  ): Promise<ResultadoDescarga> {
    try {
      const respuesta = await firstValueFrom(
        this.http.get(`${this.apiBaseUrl}${ruta}`, {
          params,
          responseType: 'blob',
          observe: 'response',
        }),
      );

      if (respuesta.status === 204 || !respuesta.body) {
        return { estado: 'sin_datos' };
      }

      const nombreArchivo = extraerNombreArchivo(
        respuesta.headers.get('Content-Disposition'),
        nombrePorDefecto,
      );

      const urlObjeto = URL.createObjectURL(respuesta.body);
      const enlace = this.documento.createElement('a');
      try {
        enlace.href = urlObjeto;
        enlace.download = nombreArchivo;
        enlace.style.display = 'none';
        this.documento.body.appendChild(enlace);
        enlace.click();
      } finally {
        enlace.remove();
        URL.revokeObjectURL(urlObjeto);
      }

      return { estado: 'descargado' };
    } catch (error: unknown) {
      return { estado: 'error', error };
    }
  }
}
