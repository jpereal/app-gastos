import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { LogoComponent } from './logo.component';

describe('LogoComponent (T237, RF-188, DESIGN.md §2.2, AJ-03)', () => {
  let fixture: ComponentFixture<LogoComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LogoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LogoComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    element = fixture.nativeElement;
  });

  it('renderiza el símbolo pequeño en línea con aria-hidden="true"', () => {
    const svg = element.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('viewBox')).toBe('0 0 256 256');

    const paths = svg?.querySelectorAll('path');
    expect(paths?.length).toBe(2);
  });

  it('muestra «Punto Claro» como texto vivo en headline-md peso 700 y tinta (AJ-03)', () => {
    const texto = element.querySelector('span');
    expect(texto).not.toBeNull();
    expect(texto?.textContent!.trim()).toBe('Punto Claro');
    expect(texto?.className).toContain('text-headline-md');
    expect(texto?.className).not.toContain('text-headline-sm');
    expect(texto?.className).toContain('font-bold');
    expect(texto?.className).toContain('text-tinta');
    expect(texto?.className).not.toContain('tracking-tight');
  });

  it('pinta el símbolo a 32 px en todas las vistas, sin entrada de tamaño (AJ-03)', () => {
    const svg = element.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('32');
    expect(svg.getAttribute('height')).toBe('32');
    expect(svg.getAttribute('class')).toContain('size-8');
    expect('tamano' in fixture.componentInstance).toBe(false);
  });
});
