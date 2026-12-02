import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import {
  ColumnaTablaOculta,
  TablaOcultaComponent,
} from './tabla-oculta.component';

@Component({
  standalone: true,
  imports: [TablaOcultaComponent],
  template: `
    <app-tabla-oculta
      [caption]="caption"
      [columnas]="columnas"
      [filas]="filas"
      [moneda]="moneda"
    />
  `,
})
class TestHostComponent {
  caption = 'Ingresos y gastos por mes';
  columnas: Array<string | ColumnaTablaOculta> = [
    'Periodo',
    { cabecera: 'Ingresos', tipo: 'importe' },
    { cabecera: 'Gastos', tipo: 'importe' },
  ];
  filas: string[][] = [
    ['Noviembre 2026', '2500.00', '1420.50'],
    ['Octubre 2026', '2500.00', '1800.00'],
  ];
  moneda = 'EUR';
}

describe('TablaOcultaComponent (T288, RF-205, DESIGN.md §8.6)', () => {
  it('envuelve la tabla en un contenedor sr-only para no ser visible ni desbordar en pantalla', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const contenedor = compiled.querySelector('div.sr-only');
    const tabla = contenedor?.querySelector('table');

    expect(contenedor).not.toBeNull();
    expect(tabla).not.toBeNull();
    expect(tabla?.classList.contains('sr-only')).toBe(false);
  });

  it('incluye el caption con el texto requerido por accesibilidad', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const caption = compiled.querySelector('caption');

    expect(caption).not.toBeNull();
    expect(caption?.textContent?.trim()).toBe('Ingresos y gastos por mes');
  });

  it('genera cabeceras accessible con th[scope="col"]', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const cabeceras = compiled.querySelectorAll('thead th');

    expect(cabeceras.length).toBe(3);
    expect(cabeceras[0]?.getAttribute('scope')).toBe('col');
    expect(cabeceras[0]?.textContent?.trim()).toBe('Periodo');
    expect(cabeceras[1]?.getAttribute('scope')).toBe('col');
    expect(cabeceras[1]?.textContent?.trim()).toBe('Ingresos');
    expect(cabeceras[2]?.getAttribute('scope')).toBe('col');
    expect(cabeceras[2]?.textContent?.trim()).toBe('Gastos');
  });

  it('genera filas accesibles con th[scope="row"] en la primera columna y celdas td en el resto', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const filas = compiled.querySelectorAll('tbody tr');

    expect(filas.length).toBe(2);

    const primeraFila = filas[0]!;
    const headerFila = primeraFila.querySelector('th');
    expect(headerFila?.getAttribute('scope')).toBe('row');
    expect(headerFila?.textContent?.trim()).toBe('Noviembre 2026');

    const celdasTd = primeraFila.querySelectorAll('td');
    expect(celdasTd.length).toBe(2);
    // Formato con ImportePipe sobre cadena: 2.500,00 € y 1.420,50 €
    expect(celdasTd[0]?.textContent?.trim()).toBe('2.500,00\u00A0€');
    expect(celdasTd[1]?.textContent?.trim()).toBe('1.420,50\u00A0€');
  });

  it('soporta filas como array de objetos con claves y columnas de porcentaje', async () => {
    @Component({
      standalone: true,
      imports: [TablaOcultaComponent],
      template: `
        <app-tabla-oculta
          caption="Gastos por grupo de los últimos 12 meses"
          [columnas]="columnas"
          [filas]="filas"
        />
      `,
    })
    class RepartoHostComponent {
      columnas: ColumnaTablaOculta[] = [
        { clave: 'grupo', cabecera: 'Grupo' },
        { clave: 'total', cabecera: 'Importe', tipo: 'importe' },
        { clave: 'porcentaje', cabecera: 'Porcentaje', tipo: 'porcentaje' },
      ];
      filas = [
        { grupo: 'Alimentación', total: '450.20', porcentaje: '38.20' },
        { grupo: 'Transporte', total: '5.00', porcentaje: '0.45' },
      ];
    }

    await TestBed.configureTestingModule({
      imports: [RepartoHostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(RepartoHostComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const filas = compiled.querySelectorAll('tbody tr');

    expect(filas.length).toBe(2);

    const fila1 = filas[0]!;
    expect(fila1.querySelector('th')?.textContent?.trim()).toBe('Alimentación');
    const tds1 = fila1.querySelectorAll('td');
    expect(tds1[0]?.textContent?.trim()).toBe('450,20\u00A0€');
    expect(tds1[1]?.textContent?.trim()).toBe('38\u00A0%');

    const fila2 = filas[1]!;
    expect(fila2.querySelector('th')?.textContent?.trim()).toBe('Transporte');
    const tds2 = fila2.querySelectorAll('td');
    expect(tds2[0]?.textContent?.trim()).toBe('5,00\u00A0€');
    expect(tds2[1]?.textContent?.trim()).toBe('<1\u00A0%');
  });
});
