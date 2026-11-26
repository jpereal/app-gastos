import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';

import { CabeceraAccesoComponent } from './cabecera-acceso.component';
import { LoginComponent } from './login.component';
import { RegistroComponent } from './registro.component';

describe('CabeceraAccesoComponent (DESIGN.md §9.6, AJ-05, AJ-06, AJ-07)', () => {
  let fixture: ComponentFixture<CabeceraAccesoComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CabeceraAccesoComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CabeceraAccesoComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    element = fixture.nativeElement;
  });

  it('en móvil pinta una franja lienzo de 64 px a todo el ancho (AJ-05)', () => {
    const header = element.querySelector('header');
    expect(header).not.toBeNull();
    expect(header?.className).toContain('bg-lienzo');
    expect(header?.className).toContain('w-full');
    expect(header?.className).not.toContain('border');
    expect(header?.querySelector('div')?.className).toContain('h-16');
  });

  it('AJ-16 · en escritorio no hay franja y el logotipo queda donde en la portada (§9.6)', () => {
    const header = element.querySelector('header');
    expect(header?.className).toContain('lg:bg-transparent');
    expect(header?.className).toContain('lg:px-margen-escritorio');
    const fila = header?.querySelector('div');
    expect(fila?.className).toContain('lg:h-21.5');
    expect(fila?.className).toContain('lg:px-0');
    expect(fila?.className).toContain('lg:max-w-360');
  });

  it('el logotipo es un enlace a la portada con su nombre accesible, a la izquierda (AJ-06)', () => {
    const enlace = element.querySelector('header a');
    expect(enlace).not.toBeNull();
    expect(enlace?.getAttribute('href')).toBe('/');
    expect(enlace?.getAttribute('aria-label')).toBe('Punto Claro, ir a la portada');
    expect(enlace?.querySelector('app-logo')).not.toBeNull();

    const fila = element.querySelector('header > div');
    expect(fila?.className).not.toContain('justify-between');
    expect(fila?.className).toContain('px-margen-movil');
  });

  it('la flecha Volver solo aparece en móvil, con área de 44 px, y lleva a la portada (AJ-06)', () => {
    const router = TestBed.inject(Router);
    const navegar = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const volver = element.querySelector<HTMLButtonElement>('header button[aria-label="Volver"]');
    expect(volver).not.toBeNull();
    expect(volver?.className).toContain('lg:hidden');
    expect(volver?.className).toContain('min-w-11');
    expect(volver?.className).toContain('min-h-11');

    volver?.click();
    expect(navegar).toHaveBeenCalledWith('/');
  });
});

describe('Cabecera del inicio de sesión y del alta de cuenta (AJ-07)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent, RegistroComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('las dos pantallas usan la cabecera de acceso y no repiten el nombre de la pantalla', async () => {
    for (const componente of [LoginComponent, RegistroComponent]) {
      const fixture = TestBed.createComponent(componente as typeof LoginComponent);
      fixture.detectChanges();
      await fixture.whenStable();
      const element = fixture.nativeElement as HTMLElement;

      const cabecera = element.querySelector('app-cabecera-acceso header');
      expect(cabecera).not.toBeNull();
      expect(cabecera?.textContent).not.toContain('Iniciar sesión');
      expect(cabecera?.textContent).not.toContain('Crear cuenta');
      expect(element.querySelectorAll('header').length).toBe(1);
    }
  });

  it('en móvil el inicio de sesión empieza a distancia fija de la cabecera y solo se centra en escritorio (AJ-08)', async () => {
    const fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const main = (fixture.nativeElement as HTMLElement).querySelector('main');

    expect(main?.className).toContain('pt-24');
    expect(main?.className).toContain('lg:pt-0');
    expect(main?.className).toContain('lg:justify-center');
    expect(main?.className).not.toMatch(/(^|\s)justify-center/);
  });
});
