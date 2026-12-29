import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ModoInstalacion } from '../../core/instalacion/detectar-instalacion';
import { InstalacionService } from '../../core/instalacion/instalacion.service';
import { LandingComponent } from './landing.component';

describe('LandingComponent (T259, T344, RF-001, RF-188, RF-234, RF-236, RF-237, DESIGN.md §9.5)', () => {
  let fixture: ComponentFixture<LandingComponent>;
  let element: HTMLElement;
  let router: Router;
  let mockModo: ReturnType<typeof signal<ModoInstalacion>>;
  let mockInstalacion: {
    modo: ReturnType<typeof signal<ModoInstalacion>>;
    instalar: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    mockModo = signal<ModoInstalacion>('oculto');
    mockInstalacion = {
      modo: mockModo,
      instalar: vi.fn().mockResolvedValue(undefined),
    };

    await TestBed.configureTestingModule({
      imports: [LandingComponent],
      providers: [
        provideRouter([]),
        { provide: InstalacionService, useValue: mockInstalacion },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    fixture = TestBed.createComponent(LandingComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    element = fixture.nativeElement;
  });

  it('AJ-15 · el fondo es fondo-escritorio en escritorio y lienzo en móvil (§3.1, §9.5)', () => {
    const portada = (fixture.nativeElement as HTMLElement).querySelector('[data-testid="portada"]');
    const clases = portada?.className.split(/\s+/) ?? [];
    expect(clases).toContain('bg-lienzo');
    expect(clases).toContain('lg:bg-fondo-escritorio');
  });

  it('muestra la marca nueva «Punto Claro» con su logotipo en la cabecera (RF-188, §9.5)', () => {
    const logo = element.querySelector('app-logo');
    expect(logo).not.toBeNull();
    expect(logo?.textContent).toContain('Punto Claro');
  });

  it('muestra el titular y el texto de presentación sin cambios de redacción (§9.5, DP-90)', () => {
    const titular = element.querySelector('h1');
    expect(titular).not.toBeNull();
    expect(titular?.textContent?.trim()).toBe('Sabes en qué se te va el dinero');
    expect(titular?.className).toContain('text-display-lg');
    expect(titular?.className).toContain('lg:text-display-xl');

    const parrafo = element.querySelector('p');
    expect(parrafo?.textContent).toContain(
      'Apunta cada gasto en segundos y mira cuánto llevas este mes. Sin bancos, sin permisos, sin complicaciones.',
    );
  });

  it('ofrece botones «Crear cuenta» e «Iniciar sesión» que navegan a sus rutas (RF-001, §9.5)', () => {
    const botones = Array.from(element.querySelectorAll('button'));
    const btnCrear = botones.find((b) => b.textContent?.includes('Crear cuenta'));
    const btnLogin = botones.find((b) => b.textContent?.includes('Iniciar sesión'));

    expect(btnCrear).toBeDefined();
    expect(btnLogin).toBeDefined();

    btnCrear?.click();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/registro');

    btnLogin?.click();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/login');
  });

  it('apila los botones en móvil y los pone en fila a partir de lg (§9.5, §13.2, M-50)', () => {
    const grupoBotones = element.querySelector('[data-testid="portada-botones"] > div');
    expect(grupoBotones?.className).toContain('flex-col');
    expect(grupoBotones?.className).toContain('lg:flex-row');
    expect(grupoBotones?.className).toContain('gap-3');
    expect(grupoBotones?.className).not.toContain('sm:flex-row');
  });

  it('muestra «Tus datos solo tuyos.» con el candado de datos privados (§9.5)', () => {
    const privacidad = element.querySelector('[data-testid="portada-privacidad"]');
    expect(privacidad?.textContent).toContain('Tus datos solo tuyos.');

    const icono = privacidad?.querySelector('app-icono');
    expect(icono).not.toBeNull();
    const svg = icono?.querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
  });

  it('muestra la ilustración de ejemplo sobre tarjeta melocoton con el total del mes (§9.5, AJ-02)', () => {
    const seccionDemo = element.querySelector('section[aria-label="Ejemplo de la aplicación"]');
    expect(seccionDemo).not.toBeNull();

    const tarjetaMelocoton = seccionDemo?.querySelector('.bg-melocoton');
    expect(tarjetaMelocoton).not.toBeNull();
    expect(tarjetaMelocoton?.className).toContain('rounded-ventana');
    expect(tarjetaMelocoton?.className).toContain('lg:rounded-[28px]');

    const tarjetas = seccionDemo?.querySelectorAll('.bg-tarjeta:not(button)') ?? [];
    expect(tarjetas.length).toBe(2);
    tarjetas.forEach((tarjeta) => expect(tarjeta.className).toContain('rounded-xl'));

    expect(seccionDemo?.textContent).toContain('Este mes');
    expect(seccionDemo?.textContent).toContain('412,80 €');
    expect(seccionDemo?.textContent).toContain('24 gastos anotados');
  });

  it('muestra tres movimientos de ejemplo con icono, ruta, importe y señal de gasto, el tercero solo en escritorio (§9.5, AJ-02)', () => {
    const filas = Array.from(element.querySelectorAll('[data-testid="ejemplo-movimiento"]'));
    expect(filas.length).toBe(3);

    const esperadas = [
      ['Compra semanal', 'Alimentación · Supermercado', '142,80 €'],
      ['Café con Lucía', 'Alimentación · Bares y copas', '3,40 €'],
      ['Abono transporte', 'Transporte · Transporte público', '20,00 €'],
    ];
    filas.forEach((fila, i) => {
      for (const texto of esperadas[i]) expect(fila.textContent).toContain(texto);
      expect(fila.textContent).toContain('Gasto');
      expect(fila.querySelectorAll('app-icono svg').length).toBe(2);
      expect(fila.querySelector('button, a')).toBeNull();
    });

    expect(filas[0].className).not.toContain('hidden');
    expect(filas[1].className).not.toContain('hidden');
    expect(filas[2].className).toContain('hidden');
    expect(filas[2].className).toContain('lg:flex');
  });

  it('organiza el contenido en 2 columnas en escritorio y en móvil coloca la ilustración arriba (§9.5, §13.2)', () => {
    const grid = element.querySelector('.grid.grid-cols-1.lg\\:grid-cols-2');
    expect(grid).not.toBeNull();

    const seccionIlustracion = element.querySelector('section[aria-label="Ejemplo de la aplicación"]');
    expect(seccionIlustracion?.className).toContain('order-1');
    expect(seccionIlustracion?.className).toContain('lg:order-2');
  });

  it('da aire al contenido: hasta 1440 px, 80 px entre columnas y sin centrar en vertical en móvil, con más separación entre textos (§9.5, AJ-01, AJ-04)', () => {
    const contenedor = element.querySelector('[data-testid="portada-contenedor"]');
    expect(contenedor?.className).toContain('lg:max-w-360');

    const main = element.querySelector('main');
    expect(main?.className).not.toMatch(/(^|\s)justify-center/);
    expect(main?.className).toContain('lg:justify-center');
    expect(main?.className).toContain('pt-10');
    expect(main?.className).toContain('lg:py-10');

    const grid = element.querySelector('.grid');
    expect(grid?.className).toContain('gap-8');
    expect(grid?.className).toContain('lg:gap-20');

    const textos = element.querySelector('h1')?.parentElement;
    expect(textos?.className).toContain('gap-7');
    expect(textos?.className).toContain('lg:gap-9');

    const botones = element.querySelector('[data-testid="portada-botones"]');
    expect(botones?.className).toContain('mt-5');
    expect(botones?.className).toContain('lg:mt-6');
    const privacidad = element.querySelector('[data-testid="portada-privacidad"]');
    expect(privacidad?.className).toContain('mt-6');
    expect(privacidad?.className).toContain('lg:mt-8');

    const melocoton = element.querySelector('.bg-melocoton');
    expect(melocoton?.className).toContain('p-4');
    expect(melocoton?.className).toContain('lg:p-8');
  });

  it('muestra el pie público fuera de <main> y un <router-outlet> para la ventana (T344, RF-237)', () => {
    const main = element.querySelector('main');
    const pie = element.querySelector('app-pie-publico footer');
    expect(pie).not.toBeNull();
    expect(main?.contains(pie ?? null)).toBe(false);
    expect(element.querySelector('router-outlet')).not.toBeNull();
  });

  it('oculta el botón «Instalar la aplicación» sin dejar hueco cuando el modo es oculto (T344, RF-236)', () => {
    mockModo.set('oculto');
    fixture.detectChanges();

    expect(element.querySelector('[data-testid="boton-instalar"]')).toBeNull();
  });

  it('cuando el modo es lanzar, muestra «Instalar la aplicación» sin partir el texto y a 24 px en ambas direcciones (T344, RF-234)', () => {
    mockModo.set('lanzar');
    fixture.detectChanges();

    const contenedorBotones = element.querySelector('[data-testid="portada-botones"]');
    expect(contenedorBotones?.className).toContain('lg:flex-wrap');
    expect(contenedorBotones?.className).toContain('gap-6');

    const btnWrapper = element.querySelector('[data-testid="boton-instalar"]');
    expect(btnWrapper).not.toBeNull();
    expect(btnWrapper?.textContent).toContain('Instalar la aplicación');
    expect(btnWrapper?.getAttribute('clase')).toContain('whitespace-nowrap');
    expect(btnWrapper?.getAttribute('clase')).not.toContain('ml-');

    const boton = btnWrapper?.querySelector('button');
    boton?.click();
    expect(mockInstalacion.instalar).toHaveBeenCalledTimes(1);
    expect(router.navigateByUrl).not.toHaveBeenCalledWith('/instalar');
  });

  it.each(['pasos-apple', 'pasos-android'] as const)(
    'cuando el modo es %s, muestra el botón y navega a /instalar al pulsarlo (T344, RF-234, RF-235)',
    (modo) => {
      mockModo.set(modo);
      fixture.detectChanges();

      const boton = element.querySelector('[data-testid="boton-instalar"] button') as HTMLButtonElement | null;
      expect(boton).not.toBeNull();
      boton?.click();

      expect(router.navigateByUrl).toHaveBeenCalledWith('/instalar');
      expect(mockInstalacion.instalar).not.toHaveBeenCalled();
    },
  );

  it('muestra el enlace «Descubre Punto Claro» en la columna del texto entre el párrafo y los botones, alineado a la izquierda y de 44 px, y deja la tarjeta melocoton como en la 8.0 sin incluir <video> (T432, M-26, M-27, RF-263, §9.5, §11.7)', () => {
    const melocoton = element.querySelector('.bg-melocoton') as HTMLElement;
    expect(melocoton.className).toContain('gap-3.5');
    // M-27: la tarjeta melocoton solo tiene el total y los movimientos de ejemplo, sin enlace ni hueco al final
    expect(melocoton.children.length).toBe(2);
    expect(melocoton.querySelector('a')).toBeNull();
    expect(melocoton.lastElementChild?.tagName).toBe('UL');

    // M-26: el enlace va en la columna del texto, entre el bloque de textos y los botones
    const enlace = element.querySelector('[data-testid="enlace-descubre"]') as HTMLElement;
    expect(enlace).not.toBeNull();
    expect(enlace.tagName).toBe('A');
    expect(enlace.getAttribute('href')).toBe('/descubre');
    expect(enlace.textContent?.trim()).toBe('Descubre Punto Claro');
    expect(enlace.className).toContain('text-label-md');
    expect(enlace.className).toContain('text-tinta');
    expect(enlace.className).toContain('min-h-11');
    expect(enlace.className).toContain('gap-1.5');
    expect(enlace.className).toContain('self-start');
    expect(enlace.className).toContain('mt-3');
    expect(enlace.className).toContain('lg:mt-4');
    expect(enlace.className).not.toContain('px-');
    expect(enlace.className).toContain('hover:underline');

    const seccionTextos = element.querySelector('h1')?.parentElement;
    const botones = element.querySelector('[data-testid="portada-botones"]');
    expect(enlace.previousElementSibling).toBe(seccionTextos);
    expect(enlace.nextElementSibling).toBe(botones);

    const icono = enlace.querySelector('app-icono');
    expect(icono).not.toBeNull();
    expect(icono?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');

    // Ya no existe el botón descartado «Ver la demo» ni ningún <video> en la portada
    expect(element.querySelector('[data-testid="boton-ver-demo"]')).toBeNull();
    expect(element.querySelector('video')).toBeNull();
    expect(element.innerHTML).not.toContain('descubre-apunta');
  });
});
