import { inject, Pipe, PipeTransform } from '@angular/core';

import { CatalogosService } from '../core/catalogos.service';

/**
 * Opciones avanzadas de formateo para ImportePipe (RF-039, Principio III).
 */
export interface OpcionesImporte {
  conSigno?: boolean;
  moneda?: string;
}

/**
 * Pipe de formateo monetario español según DESIGN.md §4, RF-039 y Principio III.
 * Formato: 1.234,56 € (punto para miles, coma para decimales, espacio irrompible antes del símbolo).
 * Con opción de signo (RF-039): + si es positivo, − (U+2212) si es negativo, sin signo si es cero.
 * Opera EXCLUSIVAMENTE sobre cadenas de texto, sin convertir jamás a number ni coma flotante.
 */
@Pipe({
  name: 'importe',
  standalone: true,
})
export class ImportePipe implements PipeTransform {
  private readonly catalogosService = inject(CatalogosService, { optional: true });

  /**
   * Formatea exclusivamente la cifra monetaria en formato español (1.234,56 o con signo: +1.234,56 / −312,40)
   * sin añadir el símbolo monetario. Opera como cadena sin conversiones a coma flotante (Principio III).
   */
  static formatearCifra(
    valor: string | null | undefined,
    conSigno: boolean = false,
  ): string {
    if (valor === null || valor === undefined || valor.trim() === '') {
      return '';
    }

    const valorLimpio = valor.trim();
    const esNegativo =
      valorLimpio.startsWith('-') || valorLimpio.startsWith('\u2212');
    const valorSinSigno = valorLimpio.replace(/^[-+\u2212]/, '').trim();

    const partes = valorSinSigno.split(/[.,]/);
    const parteEnteraRaw = partes[0] || '0';
    let parteDecimal = partes[1] || '00';

    if (parteDecimal.length === 0) {
      parteDecimal = '00';
    } else if (parteDecimal.length === 1) {
      parteDecimal = `${parteDecimal}0`;
    } else if (parteDecimal.length > 2) {
      parteDecimal = parteDecimal.slice(0, 2);
    }

    // Comprobar si el valor es cero estrictamente sobre las cadenas (sin number ni parseFloat)
    const esCero =
      /^0*$/.test(parteEnteraRaw) && /^0*$/.test(parteDecimal);

    // Separación de millares con puntos en la parte entera (sin operar con números)
    const parteEnteraFormateada = (parteEnteraRaw || '0').replace(
      /\B(?=(\d{3})+(?!\d))/g,
      '.',
    );

    let prefijo = '';
    if (conSigno) {
      if (!esCero) {
        prefijo = esNegativo ? '\u2212' : '+';
      }
    } else if (esNegativo && !esCero) {
      prefijo = '-';
    }

    return `${prefijo}${parteEnteraFormateada},${parteDecimal}`;
  }

  transform(
    valor: string | null | undefined,
    monedaOSimbolo: string | boolean | OpcionesImporte = 'EUR',
    conSigno: boolean = false,
  ): string {
    let moneda = 'EUR';
    let mostrarSigno = conSigno;

    if (typeof monedaOSimbolo === 'boolean') {
      mostrarSigno = monedaOSimbolo;
    } else if (typeof monedaOSimbolo === 'object' && monedaOSimbolo !== null) {
      moneda = monedaOSimbolo.moneda ?? 'EUR';
      mostrarSigno = monedaOSimbolo.conSigno ?? false;
    } else if (typeof monedaOSimbolo === 'string') {
      moneda = monedaOSimbolo;
    }

    const cifra = ImportePipe.formatearCifra(valor, mostrarSigno);
    if (!cifra) {
      return '';
    }

    const simbolo = this.resolverSimbolo(moneda);

    // Formato español: 1.234,56 € con espacio irrompible (\u00A0)
    return `${cifra}\u00A0${simbolo}`;
  }

  static resolverSimbolo(
    monedaOSimbolo: string,
    monedas: ReadonlyArray<{ codMoneda: string; simbolo: string }> = [],
  ): string {
    if (!monedaOSimbolo) {
      return '€';
    }

    // Si ya es un símbolo directo (ej: €, $, £)
    if (monedaOSimbolo.length === 1 && !/^[A-Z]$/i.test(monedaOSimbolo)) {
      return monedaOSimbolo;
    }

    const codMayus = monedaOSimbolo.toUpperCase();
    const encontrada = monedas.find((m) => m.codMoneda === codMayus);
    if (encontrada?.simbolo) {
      return encontrada.simbolo;
    }

    // Valor de reserva: si el catálogo no está cargado, '€' para EUR o el código de moneda (data-model.md §4.2)
    return codMayus === 'EUR' ? '€' : monedaOSimbolo;
  }

  private resolverSimbolo(monedaOSimbolo: string): string {
    return ImportePipe.resolverSimbolo(
      monedaOSimbolo,
      this.catalogosService?.monedas() ?? [],
    );
  }
}
