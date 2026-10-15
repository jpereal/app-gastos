import { inject, Pipe, PipeTransform } from '@angular/core';

import { CatalogosService } from '../core/catalogos.service';

const SIMBOLOS_CONOCIDOS: Record<string, string> = {
  EUR: '€',
  USD: '$',
  GBP: '£',
  JPY: '¥',
  CHF: 'CHF',
};

/**
 * Pipe de formateo monetario español según DESIGN.md §4 y Principio III.
 * Formato: 1.234,56 € (punto para miles, coma para decimales, espacio irrompible antes del símbolo).
 * Opera EXCLUSIVAMENTE sobre cadenas de texto, sin convertir jamás a number ni coma flotante.
 */
@Pipe({
  name: 'importe',
  standalone: true,
})
export class ImportePipe implements PipeTransform {
  private readonly catalogosService: CatalogosService | null = null;

  constructor(catalogosService?: CatalogosService | null) {
    if (catalogosService !== undefined) {
      this.catalogosService = catalogosService;
    } else {
      try {
        this.catalogosService = inject(CatalogosService, { optional: true });
      } catch {
        this.catalogosService = null;
      }
    }
  }

  transform(
    valor: string | null | undefined,
    monedaOSimbolo: string = 'EUR',
  ): string {
    if (valor === null || valor === undefined || valor.trim() === '') {
      return '';
    }

    const valorLimpio = valor.trim();
    const partes = valorLimpio.split(/[.,]/);
    const parteEntera = partes[0] || '0';
    let parteDecimal = partes[1] || '00';

    if (parteDecimal.length === 0) {
      parteDecimal = '00';
    } else if (parteDecimal.length === 1) {
      parteDecimal = `${parteDecimal}0`;
    } else if (parteDecimal.length > 2) {
      parteDecimal = parteDecimal.slice(0, 2);
    }

    // Separación de millares con puntos en la parte entera (sin operar con números)
    const parteEnteraFormateada = parteEntera.replace(
      /\B(?=(\d{3})+(?!\d))/g,
      '.',
    );

    const simbolo = this.resolverSimbolo(monedaOSimbolo);

    // Formato español: 1.234,56 € con espacio irrompible (\u00A0)
    return `${parteEnteraFormateada},${parteDecimal}\u00A0${simbolo}`;
  }

  private resolverSimbolo(monedaOSimbolo: string): string {
    if (!monedaOSimbolo) {
      return '€';
    }

    // Si ya es un símbolo directo (ej: €, $, £)
    if (monedaOSimbolo.length === 1 && !/^[A-Z]$/i.test(monedaOSimbolo)) {
      return monedaOSimbolo;
    }

    const codMayus = monedaOSimbolo.toUpperCase();

    // Consultar el catálogo en memoria si está disponible
    if (this.catalogosService) {
      const encontrada = this.catalogosService
        .monedas()
        .find((m) => m.codMoneda === codMayus);
      if (encontrada?.simbolo) {
        return encontrada.simbolo;
      }
    }

    // Mapa de símbolos estándar conocidos
    return SIMBOLOS_CONOCIDOS[codMayus] ?? monedaOSimbolo;
  }
}
