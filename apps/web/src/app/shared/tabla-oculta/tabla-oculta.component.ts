import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';

import { formatearPorcentaje } from '../grafico/conversor-geometria';
import { ImportePipe } from '../importe.pipe';

/**
 * Tipo de dato admitido en una columna o celda de la tabla oculta.
 */
export type TipoDatoColumna = 'texto' | 'importe' | 'porcentaje';

/**
 * Definición de una columna para TablaOcultaComponent.
 */
export interface ColumnaTablaOculta {
  /** Clave de la propiedad en caso de pasar filas como objetos */
  clave?: string;
  /** Texto mostrado en la cabecera accesible (th[scope="col"]) */
  cabecera: string;
  /** Tipo de dato para formatear automáticamente celdas si se pasan cadenas crudas */
  tipo?: TipoDatoColumna;
}

/**
 * Definición explícita de una celda individual.
 */
export interface CeldaTablaOculta {
  valor: string;
  tipo?: TipoDatoColumna;
}

/**
 * Componente TablaOculta (RF-205, DESIGN.md §8.6).
 * Presenta una tabla accesible exclusivamente para lectores de pantalla (clase `sr-only`),
 * con caption, thead, tbody y formato de importes mediante ImportePipe sin conversiones a coma flotante.
 */
@Component({
  selector: 'app-tabla-oculta',
  standalone: true,
  providers: [ImportePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="sr-only">
      <table>
        <caption>
          {{ caption() }}
        </caption>
        <thead>
          <tr>
            @for (col of columnasNormalizadas(); track col.clave || col.cabecera || $index) {
              <th scope="col">{{ col.cabecera }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (fila of filasNormalizadas(); track $index) {
            <tr>
              @for (celda of fila; track $index) {
                @if ($index === 0) {
                  <th scope="row">{{ celda }}</th>
                } @else {
                  <td>{{ celda }}</td>
                }
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class TablaOcultaComponent {
  private readonly importePipe = inject(ImportePipe);

  /** Título accesible obligatorio para caption */
  readonly caption = input.required<string>();

  /** Definición de columnas (puede ser string[] o ColumnaTablaOculta[]) */
  readonly columnas = input.required<ReadonlyArray<string | ColumnaTablaOculta>>();

  /** Filas de datos (array de arrays o array de objetos) */
  readonly filas = input.required<ReadonlyArray<ReadonlyArray<unknown> | Record<string, unknown>>>();

  /** Moneda para formatear importes (por defecto 'EUR') */
  readonly moneda = input<string>('EUR');

  readonly columnasNormalizadas = computed<ColumnaTablaOculta[]>(() => {
    return this.columnas().map((col, idx) => {
      if (typeof col === 'string') {
        return {
          clave: `col_${idx}`,
          cabecera: col,
          tipo: 'texto',
        };
      }
      return {
        ...col,
        clave: col.clave || `col_${idx}`,
        tipo: col.tipo || 'texto',
      };
    });
  });

  readonly filasNormalizadas = computed<string[][]>(() => {
    const cols = this.columnasNormalizadas();
    const rows = this.filas();
    const monedaActual = this.moneda();

    return rows.map((fila) => {
      if (Array.isArray(fila)) {
        return cols.map((colDef, colIdx) => {
          const item = fila[colIdx];
          const tipoColumna = colDef.tipo || 'texto';
          return this.formatearCelda(item, tipoColumna, monedaActual);
        });
      }

      // Si es un objeto Record<string, unknown>
      const filaObj = fila as Record<string, unknown>;
      return cols.map((colDef) => {
        const valorObj = colDef.clave ? filaObj[colDef.clave] : undefined;
        return this.formatearCelda(valorObj, colDef.tipo || 'texto', monedaActual);
      });
    });
  });

  private formatearCelda(
    item: unknown,
    tipoColumna: TipoDatoColumna,
    moneda: string,
  ): string {
    if (item === null || item === undefined) {
      return '';
    }
    if (typeof item === 'object' && item !== null && 'valor' in item) {
      const celda = item as CeldaTablaOculta;
      return this.formatearCelda(celda.valor, celda.tipo ?? tipoColumna, moneda);
    }
    const valorCadena = String(item);
    if (tipoColumna === 'importe') {
      return this.importePipe.transform(valorCadena, { moneda });
    }
    if (tipoColumna === 'porcentaje') {
      return formatearPorcentaje(valorCadena);
    }
    return valorCadena;
  }
}
