import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it } from 'vitest';

import { VistaService } from '../../core/ui/vista.service';
import { PiePublicoComponent } from './pie-publico.component';

describe('PiePublicoComponent (T343, RF-237, DESIGN.md §8.28, §11.5)', () => {
  let fixture: ComponentFixture<PiePublicoComponent>;
  let mockEsEscritorio = signal(false);

  beforeEach(async () => {
    mockEsEscritorio = signal(false);

    await TestBed.configureTestingModule({
      imports: [PiePublicoComponent],
      providers: [
        {
          provide: VistaService,
          useValue: { esEscritorio: mockEsEscritorio },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PiePublicoComponent);
    fixture.detectChanges();
  });

  it('se renderiza como <footer> sin divisor ni fondo y con texto en body-sm y texto-2', () => {
    const footer = fixture.debugElement.query(By.css('footer'))?.nativeElement as HTMLElement | null;
    expect(footer).not.toBeNull();
    expect(footer?.className).toContain('text-body-sm');
    expect(footer?.className).toContain('text-texto-2');
    expect(footer?.className).not.toContain('border-t');
    expect(footer?.className).not.toContain('bg-tarjeta');
    expect(footer?.className).not.toContain('bg-lienzo');
  });

  it('en vista móvil muestra el texto corto de §11.5 en una línea, sin «Proyecto académico», y los iconos centrados debajo', () => {
    mockEsEscritorio.set(false);
    fixture.detectChanges();

    const texto = fixture.debugElement.query(By.css('[data-testid="pie-publico-texto"]'))
      ?.nativeElement as HTMLElement;
    expect(texto.textContent?.trim()).toBe('© 2026 Jesús Pérez Algaba • Punto Claro');
    expect(texto.textContent).not.toContain('Proyecto académico');
    expect(texto.className).toContain('whitespace-nowrap');
    expect(texto.className).toContain('text-center');
  });

  it('en vista de escritorio muestra el texto largo centrado y los iconos a la derecha', () => {
    mockEsEscritorio.set(true);
    fixture.detectChanges();

    const texto = fixture.debugElement.query(By.css('[data-testid="pie-publico-texto"]'))
      ?.nativeElement as HTMLElement;
    expect(texto.textContent?.trim()).toBe(
      '© 2026 Jesús Pérez Algaba • Proyecto académico Punto Claro',
    );
    expect(texto.className).toContain('text-center');

    const fila = texto.parentElement as HTMLElement;
    expect(fila.className).toContain('grid-cols-[1fr_auto_1fr]');
    const contenedorIconos = fila.children.item(2) as HTMLElement;
    expect(contenedorIconos.className).toContain('justify-self-end');
  });

  it('respeta el área segura inferior en móvil y en escritorio (M-03, DESIGN.md §8.28)', () => {
    mockEsEscritorio.set(false);
    fixture.detectChanges();
    const footerMovil = fixture.debugElement.query(By.css('footer'))?.nativeElement as HTMLElement;
    expect(footerMovil.className).toContain('pt-4');
    expect(footerMovil.className).toContain('pb-pie-publico-movil');

    mockEsEscritorio.set(true);
    fixture.detectChanges();
    const footerEscritorio = fixture.debugElement.query(By.css('footer'))?.nativeElement as HTMLElement;
    expect(footerEscritorio.className).toContain('pt-3');
    expect(footerEscritorio.className).toContain('pb-pie-publico-escritorio');
  });

  it('contiene los enlaces reales de LinkedIn y GitHub con target, rel, aria-label, tamaño 44x44, hover y SVG aria-hidden', () => {
    const enlaces = fixture.debugElement
      .queryAll(By.css('a'))
      .map((de) => de.nativeElement as HTMLAnchorElement);

    expect(enlaces).toHaveLength(2);

    const [linkedin, github] = enlaces;
    expect(linkedin.getAttribute('href')).toBe(
      'https://www.linkedin.com/in/jes%C3%BAs-p%C3%A9rez-algaba-006592143/',
    );
    expect(linkedin.getAttribute('aria-label')).toBe(
      'LinkedIn de Jesús Pérez Algaba (se abre en una pestaña nueva)',
    );

    expect(github.getAttribute('href')).toBe('https://github.com/jpereal');
    expect(github.getAttribute('aria-label')).toBe(
      'GitHub de Jesús Pérez Algaba (se abre en una pestaña nueva)',
    );

    for (const enlace of enlaces) {
      expect(enlace.getAttribute('target')).toBe('_blank');
      expect(enlace.getAttribute('rel')).toBe('noopener noreferrer');
      expect(enlace.className).toContain('size-11');
      expect(enlace.className).toContain('rounded-full');
      expect(enlace.className).toContain('hover:text-tinta');
      expect(enlace.className).toContain('hover:bg-melocoton-suave');

      const svg = enlace.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg?.getAttribute('aria-hidden')).toBe('true');
    }
  });
});
