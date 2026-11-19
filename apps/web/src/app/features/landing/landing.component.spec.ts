import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';

import { LandingComponent } from './landing.component';

describe('LandingComponent (T259, RF-001, RF-188, DESIGN.md §9.5)', () => {
  let fixture: ComponentFixture<LandingComponent>;
  let element: HTMLElement;
  let router: { navigateByUrl: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    router = {
      navigateByUrl: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [LandingComponent],
      providers: [
        { provide: Router, useValue: router },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LandingComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    element = fixture.nativeElement;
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
    const contenedorBotones = element.querySelector('.flex.flex-col.lg\\:flex-row');
    expect(contenedorBotones).not.toBeNull();
    expect(contenedorBotones?.className).not.toContain('sm:flex-row');
  });

  it('muestra «Tus datos solo tuyos.» con el candado de datos privados en el pie (§9.5)', () => {
    const footer = element.querySelector('footer');
    expect(footer?.textContent).toContain('Tus datos solo tuyos.');

    const icono = footer?.querySelector('app-icono');
    expect(icono).not.toBeNull();
    const svg = icono?.querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
  });

  it('muestra la ilustración de ejemplo sobre tarjeta melocoton con acumulado mensual (§9.5)', () => {
    const seccionDemo = element.querySelector('section[aria-label="Vista previa de acumulado mensual"]');
    expect(seccionDemo).not.toBeNull();

    const tarjetaMelocoton = seccionDemo?.querySelector('.bg-melocoton');
    expect(tarjetaMelocoton).not.toBeNull();
    expect(tarjetaMelocoton?.className).toContain('rounded-ventana');
    expect(tarjetaMelocoton?.className).toContain('lg:rounded-[28px]');

    const tarjetaInterior = seccionDemo?.querySelector('.bg-tarjeta');
    expect(tarjetaInterior?.className).toContain('rounded-xl');

    expect(seccionDemo?.textContent).toContain('Este mes');
    expect(seccionDemo?.textContent).toContain('412,80 €');
    expect(seccionDemo?.textContent).toContain('24 gastos anotados');
  });

  it('organiza el contenido en 2 columnas en escritorio y en móvil coloca la ilustración arriba (§9.5, §13.2)', () => {
    const grid = element.querySelector('.grid.grid-cols-1.lg\\:grid-cols-2');
    expect(grid).not.toBeNull();

    const seccionIlustracion = element.querySelector('section[aria-label="Vista previa de acumulado mensual"]');
    expect(seccionIlustracion?.className).toContain('order-1');
    expect(seccionIlustracion?.className).toContain('lg:order-2');
  });
});
