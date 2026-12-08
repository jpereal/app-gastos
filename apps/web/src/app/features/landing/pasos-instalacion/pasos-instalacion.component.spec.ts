import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ModoInstalacion } from '../../../core/instalacion/detectar-instalacion';
import { InstalacionService } from '../../../core/instalacion/instalacion.service';
import { VistaService } from '../../../core/ui/vista.service';
import { PasosInstalacionComponent } from './pasos-instalacion.component';

@Component({
  standalone: true,
  imports: [PasosInstalacionComponent],
  template: `
    <main id="portada-fondo">
      <button id="boton-instalar-origen" type="button">Instalar la aplicación</button>
    </main>
    @if (abierta()) {
      <app-pasos-instalacion />
    }
  `,
})
class TestHostPasosComponent {
  readonly abierta = signal(false);
}

describe('PasosInstalacionComponent (T345, RF-234, RF-235, DESIGN.md §8.29, §11.5)', () => {
  let mockModo: ReturnType<typeof signal<ModoInstalacion>>;
  let mockEsEscritorio: ReturnType<typeof signal<boolean>>;
  let router: { navigateByUrl: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockModo = signal<ModoInstalacion>('pasos-android');
    mockEsEscritorio = signal(false);
    router = { navigateByUrl: vi.fn().mockResolvedValue(true) };

    await TestBed.configureTestingModule({
      imports: [PasosInstalacionComponent, TestHostPasosComponent],
      providers: [
        { provide: InstalacionService, useValue: { modo: mockModo } },
        { provide: VistaService, useValue: { esEscritorio: mockEsEscritorio } },
        { provide: Router, useValue: router },
      ],
    }).compileComponents();
  });

  it('usa Ventana con alto natural y ancho estrecho (480 px), título «Instalar Punto Claro» y entrada de §11.5', () => {
    const fixture = TestBed.createComponent(PasosInstalacionComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const dialogo = el.querySelector('[role="dialog"]') as HTMLElement;
    expect(dialogo.className).toContain('max-h-dvh');
    expect(dialogo.className).toContain('lg:max-w-120');
    expect(el.textContent).toContain('Instalar Punto Claro');
    expect(el.textContent).toContain(
      'Añádela a tu pantalla de inicio para abrirla como una aplicación más.',
    );
  });

  it('muestra los tres pasos exactos de Apple con sus iconos en caja de 22 px aria-hidden cuando modo es pasos-apple', () => {
    mockModo.set('pasos-apple');
    const fixture = TestBed.createComponent(PasosInstalacionComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const lista = el.querySelector('[data-testid="pasos-apple"]');
    expect(lista).not.toBeNull();
    expect(el.querySelector('[data-testid="pasos-android"]')).toBeNull();

    const pasos = Array.from(lista?.querySelectorAll('li') ?? []);
    expect(pasos).toHaveLength(3);
    expect(pasos[0].textContent).toContain('Pulsa');
    expect(pasos[0].textContent).toContain('Compartir. Si no lo ves, está en el menú');
    expect(pasos[1].textContent).toContain('Elige');
    expect(pasos[1].textContent).toContain('«Añadir a pantalla de inicio».');
    expect(pasos[2].textContent).toContain('Pulsa «Añadir».');

    const cajasIcono = Array.from(lista?.querySelectorAll('span.size-5\\.5') ?? []);
    expect(cajasIcono).toHaveLength(3);
    for (const caja of cajasIcono) {
      expect(caja.getAttribute('aria-hidden')).toBe('true');
      const svg = caja.querySelector('svg');
      expect(svg?.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it.each(['pasos-android', 'oculto', 'lanzar'] as const)(
    'muestra los tres pasos exactos de Android cuando modo es %s (incluye ordenador)',
    (modo) => {
      mockModo.set(modo);
      const fixture = TestBed.createComponent(PasosInstalacionComponent);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const lista = el.querySelector('[data-testid="pasos-android"]');
      expect(lista).not.toBeNull();
      expect(el.querySelector('[data-testid="pasos-apple"]')).toBeNull();

      const pasos = Array.from(lista?.querySelectorAll('li') ?? []);
      expect(pasos).toHaveLength(3);
      expect(pasos[0].textContent).toContain('Abre el menú');
      expect(pasos[0].textContent).toContain('del navegador.');
      expect(pasos[1].textContent).toContain(
        'Elige «Instalar aplicación» o «Añadir a pantalla de inicio».',
      );
      expect(pasos[2].textContent).toContain('Pulsa «Instalar».');

      const cajasIcono = Array.from(lista?.querySelectorAll('span.size-5\\.5') ?? []);
      expect(cajasIcono).toHaveLength(1);
      expect(cajasIcono[0].getAttribute('aria-hidden')).toBe('true');
    },
  );

  it('cierra navegando a / con «Entendido», el botón de cerrar y Escape, y NO cierra al pulsar el velo', () => {
    const fixture = TestBed.createComponent(PasosInstalacionComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const velo = el.querySelector('.bg-velo') as HTMLElement;
    velo.click();
    expect(router.navigateByUrl).not.toHaveBeenCalled();

    const anfitrionEntendido = el.querySelector('[data-testid="boton-entendido"]') as HTMLElement;
    expect(anfitrionEntendido.className).toContain('w-full');
    expect(anfitrionEntendido.className).toContain('lg:w-auto');

    const btnEntendido = anfitrionEntendido.querySelector('button') as HTMLButtonElement;
    expect(btnEntendido.textContent?.trim()).toBe('Entendido');
    expect(btnEntendido.className).toContain('w-full');
    expect(btnEntendido.className).toContain('lg:w-auto');
    btnEntendido.click();
    expect(router.navigateByUrl).toHaveBeenCalledTimes(1);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/');

    const btnCerrar = el.querySelector('button[aria-label="Cerrar"]') as HTMLButtonElement;
    btnCerrar.click();
    expect(router.navigateByUrl).toHaveBeenCalledTimes(2);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(router.navigateByUrl).toHaveBeenCalledTimes(3);
  });

  it('deja inert el fondo y gestiona el foco inicial y de vuelta al cerrar', async () => {
    const fixture: ComponentFixture<TestHostPasosComponent> =
      TestBed.createComponent(TestHostPasosComponent);
    fixture.detectChanges();

    const main = fixture.nativeElement.querySelector('#portada-fondo') as HTMLElement;
    const botonOrigen = fixture.nativeElement.querySelector('#boton-instalar-origen') as HTMLElement;
    botonOrigen.focus();
    expect(document.activeElement).toBe(botonOrigen);

    fixture.componentInstance.abierta.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(main.hasAttribute('inert')).toBe(true);
    const titulo = fixture.nativeElement.querySelector('h2') as HTMLElement;
    expect(document.activeElement).toBe(titulo);

    fixture.componentInstance.abierta.set(false);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(main.hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(botonOrigen);
  });
});
