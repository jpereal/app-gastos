import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DescubreComponent, PESTANAS_DESCUBRE } from './descubre.component';

describe('DescubreComponent (T434, RF-237, RF-263, DESIGN.md §9.10, §11.7)', () => {
  let fixture: ComponentFixture<DescubreComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve());
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);

    await TestBed.configureTestingModule({
      imports: [DescubreComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DescubreComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    element = fixture.nativeElement as HTMLElement;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('usa el fondo de la portada, cabecera con logotipo y pie público fuera de <main> (RF-237, §9.10)', () => {
    const vista = element.querySelector('[data-testid="vista-descubre"]') as HTMLElement;
    const clases = vista.className.split(/\s+/);
    expect(clases).toContain('bg-lienzo');
    expect(clases).toContain('lg:bg-fondo-escritorio');

    const botonVolver = element.querySelector(
      'header [data-testid="boton-volver-movil"]',
    ) as HTMLAnchorElement;
    expect(botonVolver).not.toBeNull();
    expect(botonVolver.tagName).toBe('A');
    expect(botonVolver.getAttribute('href')).toBe('/');
    expect(botonVolver.getAttribute('aria-label')).toBe('Volver');
    expect(botonVolver.className).toContain('lg:hidden');
    expect(botonVolver.className).toContain('min-w-11');
    expect(botonVolver.className).toContain('min-h-11');

    const enlaceLogo = element.querySelector(
      'header [data-testid="enlace-logo-portada"]',
    ) as HTMLAnchorElement;
    expect(enlaceLogo).not.toBeNull();
    expect(enlaceLogo.tagName).toBe('A');
    expect(enlaceLogo.getAttribute('href')).toBe('/');

    const logo = enlaceLogo.querySelector('app-logo');
    expect(logo).not.toBeNull();
    expect(logo?.textContent).toContain('Punto Claro');

    const main = element.querySelector('main') as HTMLElement;
    expect(main.className).toContain('lg:pt-12');
    expect(main.className).toContain('lg:pb-20');
    const pie = element.querySelector('app-pie-publico footer');
    expect(pie).not.toBeNull();
    expect(main?.contains(pie ?? null)).toBe(false);
  });

  it('muestra el título y la entrada exactos de §11.7 y las cuatro pestañas en orden (§9.10, §11.7)', () => {
    const h1 = element.querySelector('h1');
    expect(h1?.textContent?.trim()).toBe('Descubre Punto Claro');
    expect(h1?.className).toContain('text-display-md');
    expect(h1?.className).toContain('lg:text-display-lg');

    const entrada = element.querySelector('[data-testid="entrada-descubre"]') as HTMLElement;
    expect(entrada).not.toBeNull();
    expect(entrada.className).toContain('hidden');
    expect(entrada.className).toContain('lg:block');
    expect(entrada.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Así se usa Punto Claro en el móvil: registra, encuentra, analiza y automatiza tus gastos e ingresos.',
    );

    const tabs = Array.from(element.querySelectorAll('[role="tab"]'));
    expect(tabs.length).toBe(4);
    expect(
      tabs.map((t) => t.querySelector('[data-testid="titulo-pestana"]')?.textContent?.trim()),
    ).toEqual(['Registra', 'Encuentra', 'Analiza', 'Automatiza']);
    expect(PESTANAS_DESCUBRE[0].texto).toBe(
      'Registra un movimiento en segundos: importe, descripción y categoría, y ya está en tu lista.',
    );
  });

  it('declara las rutas de los ocho ficheros de public/videos/ en una sola constante (D-84, plan.md §9.1)', () => {
    expect(PESTANAS_DESCUBRE.length).toBe(4);
    expect(PESTANAS_DESCUBRE.map((p) => p.clip)).toEqual([
      '/videos/descubre-apunta-1.mp4',
      '/videos/descubre-encuentra-1.mp4',
      '/videos/descubre-analiza-1.mp4',
      '/videos/descubre-automatiza-1.mp4',
    ]);
    expect(PESTANAS_DESCUBRE.map((p) => p.imagen)).toEqual([
      '/videos/descubre-apunta-1.jpg',
      '/videos/descubre-encuentra-1.jpg',
      '/videos/descubre-analiza-1.jpg',
      '/videos/descubre-automatiza-1.jpg',
    ]);
  });

  it('ofrece «Crear cuenta» y «Volver al inicio» como enlaces reales de 50 px a /registro y / (RF-263, §9.10, §11.7)', () => {
    const crear = element.querySelector('[data-testid="enlace-crear-cuenta"]') as HTMLAnchorElement;
    const volver = element.querySelector('[data-testid="enlace-volver-inicio"]') as HTMLAnchorElement;

    expect(crear.tagName).toBe('A');
    expect(crear.getAttribute('href')).toBe('/registro');
    expect(crear.textContent?.trim()).toBe('Crear cuenta');
    expect(crear.className).toContain('min-h-12.5');
    expect(crear.className).toContain('bg-tinta');

    expect(volver.tagName).toBe('A');
    expect(volver.getAttribute('href')).toBe('/');
    expect(volver.textContent?.trim()).toBe('Volver al inicio');
    expect(volver.className).toContain('hidden');
    expect(volver.className).toContain('lg:inline-flex');
    expect(volver.className).toContain('min-h-12.5');
    expect(volver.className).toContain('bg-tarjeta');
    expect(volver.className).toContain('border-tinta');
  });
});
