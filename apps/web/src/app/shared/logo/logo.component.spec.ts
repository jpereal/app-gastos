import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { LogoComponent } from './logo.component';

describe('LogoComponent (T237, RF-188, DESIGN.md §2.2)', () => {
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

  it('muestra «Punto Claro» como texto vivo en headline-sm peso 700 y tinta', () => {
    const texto = element.querySelector('span');
    expect(texto).not.toBeNull();
    expect(texto?.textContent!.trim()).toBe('Punto Claro');
    expect(texto?.className).toContain('text-headline-sm');
    expect(texto?.className).toContain('font-bold');
    expect(texto?.className).toContain('text-tinta');
  });

  it('soporta tamaño de 26 px por defecto (móvil) con clases de anchura y altura', () => {
    const svg = element.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('26');
    expect(svg.getAttribute('height')).toBe('26');
    expect(svg.getAttribute('class')).toContain('w-[26px]');
    expect(svg.getAttribute('class')).toContain('h-[26px]');
  });

  it('soporta tamaño de 30 px para escritorio', async () => {
    fixture.componentRef.setInput('tamano', 30);
    fixture.detectChanges();
    await fixture.whenStable();

    const svg = element.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('30');
    expect(svg.getAttribute('height')).toBe('30');
    expect(svg.getAttribute('class')).toContain('w-[30px]');
    expect(svg.getAttribute('class')).toContain('h-[30px]');
  });
});
