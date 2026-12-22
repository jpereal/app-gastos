import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { describe, expect, it } from 'vitest';

import { CampoFechaComponent } from './campo-fecha.component';

const espera = () => new Promise((r) => setTimeout(r, 0));

// Polyfills para jsdom
(globalThis as { ResizeObserver?: unknown }).ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
Element.prototype.scrollIntoView ??= function () {};

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, CampoFechaComponent],
  template: `
    <app-campo-fecha
      [formControl]="control"
      [max]="max()"
      [marcador]="'Selecciona fecha'"
      [estaDeshabilitado]="deshabilitado()"
      idCampo="campo-fecha-test"
    />
  `,
})
class HostFechaComponent {
  readonly control = new FormControl<string | null>(null);
  readonly max = signal<string | null>(null);
  readonly deshabilitado = signal<boolean>(false);
}

describe('CampoFechaComponent (T239, RF-199, RF-077, DESIGN.md §8.13)', () => {
  let fixture: ComponentFixture<HostFechaComponent>;
  let element: HTMLElement;

  const celda = (dia: number): HTMLButtonElement => {
    const botones = Array.from(
      document.querySelectorAll<HTMLButtonElement>('button[brnCalendarCellButton]'),
    );
    const encontrado = botones.find(
      (b) => b.textContent!.trim() === String(dia) && !b.hasAttribute('data-outside'),
    );
    if (!encontrado) {
      throw new Error(`No se encontró celda para el día ${dia}`);
    }
    return encontrado;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostFechaComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HostFechaComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    element = fixture.nativeElement;
    document.body.appendChild(element);
  });

  afterEach(() => {
    element.remove();
    // Limpiar overlays abiertos
    const overlays = document.querySelectorAll('.cdk-overlay-container');
    overlays.forEach((o) => (o.innerHTML = ''));
  });

  it('admite null inicialmente y muestra el marcador en texto-2', () => {
    const trigger = element.querySelector<HTMLButtonElement>('button[brnPopoverTrigger]')!;
    expect(trigger).not.toBeNull();
    expect(fixture.componentInstance.control.value).toBeNull();
    expect(trigger.textContent).toContain('Selecciona fecha');
    const span = trigger.querySelector('span');
    expect(span?.className).toContain('text-texto-2');
  });

  it('presenta el aspecto de campo cerrado según DESIGN.md §8.13, campo-foco e icono fecha', () => {
    const trigger = element.querySelector<HTMLButtonElement>('button[brnPopoverTrigger]')!;
    expect(trigger.className).toContain('campo-foco');
    expect(trigger.className).toContain('h-11');
    expect(trigger.className).toContain('rounded-md');
    expect(trigger.className).toContain('bg-tarjeta');
    expect(trigger.className).toContain('border-borde');
    expect(trigger.className).toContain('focus:border-2');
    expect(trigger.className).toContain('focus:border-tinta');
    expect(trigger.className).toContain('text-body-lg');
    expect(trigger.className).toContain('lg:text-body-md');
    expect(trigger.querySelector('span')?.className).toContain('text-body-lg lg:text-body-md');

    const icono = trigger.querySelector('app-icono[nombre="fecha"]');
    expect(icono).not.toBeNull();
  });

  it('recibe un valor ISO YYYY-MM-DD y lo formatea en la cabecera del trigger', async () => {
    fixture.componentInstance.control.setValue('2026-10-24');
    fixture.detectChanges();
    await fixture.whenStable();

    const trigger = element.querySelector<HTMLButtonElement>('button[brnPopoverTrigger]')!;
    expect(trigger.getAttribute('data-valor')).toBe('2026-10-24');
    expect(trigger.textContent).toContain('24 oct 2026');
    const span = trigger.querySelector('span');
    expect(span?.className).toContain('text-tinta');
  });

  it('abre el calendario con cabecera en castellano y semana de lunes a domingo', async () => {
    fixture.componentInstance.control.setValue('2026-11-18');
    fixture.detectChanges();
    await fixture.whenStable();

    const trigger = element.querySelector<HTMLButtonElement>('button[brnPopoverTrigger]')!;
    trigger.click();
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    const cabecera = document.querySelector('[brnCalendarHeader]');
    expect(cabecera).not.toBeNull();
    expect(cabecera?.textContent!.trim()).toBe('noviembre de 2026');

    const diasSemana = Array.from(document.querySelectorAll('thead th')).map((th) =>
      th.textContent!.trim(),
    );
    expect(diasSemana.length).toBe(7);
    expect(diasSemana[0]).toMatch(/^lun/i);
    expect(diasSemana[6]).toMatch(/^dom/i);

    // El 2 de noviembre de 2026 es lunes: debe abrir una fila
    const fila = celda(2).closest('tr')!;
    expect(fila.querySelector('button')!.textContent!.trim()).toBe('2');
  });

  it('admite un máximo y deja deshabilitados los días posteriores (RF-077)', async () => {
    fixture.componentInstance.control.setValue('2026-11-15');
    fixture.componentInstance.max.set('2026-11-16');
    fixture.detectChanges();
    await fixture.whenStable();

    const trigger = element.querySelector<HTMLButtonElement>('button[brnPopoverTrigger]')!;
    trigger.click();
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    const dia16 = celda(16);
    const dia17 = celda(17);

    expect(dia16.disabled).toBe(false);
    expect(dia17.disabled || dia17.getAttribute('data-disabled') === 'true').toBe(true);
    expect(dia17.className).toContain('data-[disabled]:cursor-not-allowed');
  });

  it('se maneja con flechas del teclado y emite YYYY-MM-DD sin pasar por UTC', async () => {
    fixture.componentInstance.control.setValue('2026-11-11');
    fixture.detectChanges();
    await fixture.whenStable();

    const trigger = element.querySelector<HTMLButtonElement>('button[brnPopoverTrigger]')!;
    trigger.click();
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    const b11 = celda(11);
    b11.focus();
    b11.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect((document.activeElement as HTMLElement).textContent!.trim()).toBe('12');
    (document.activeElement as HTMLButtonElement).click();
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    expect(fixture.componentInstance.control.value).toBe('2026-11-12');
  });

  it('navega con Inicio (primer día de mes) y Fin (último día de mes)', async () => {
    fixture.componentInstance.control.setValue('2026-11-15');
    fixture.detectChanges();
    await fixture.whenStable();

    const trigger = element.querySelector<HTMLButtonElement>('button[brnPopoverTrigger]')!;
    trigger.click();
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    const b15 = celda(15);
    b15.focus();

    // Home -> día 1
    b15.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect((document.activeElement as HTMLElement).textContent!.trim()).toBe('1');

    // End -> día 30 (noviembre tiene 30 días)
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect((document.activeElement as HTMLElement).textContent!.trim()).toBe('30');
  });

  it('navega entre meses con Re Pág y Av Pág', async () => {
    fixture.componentInstance.control.setValue('2026-11-15');
    fixture.detectChanges();
    await fixture.whenStable();

    const trigger = element.querySelector<HTMLButtonElement>('button[brnPopoverTrigger]')!;
    trigger.click();
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    const b15 = celda(15);
    b15.focus();

    // PageUp -> mes anterior (octubre 2026)
    b15.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    const cabecera = document.querySelector('[brnCalendarHeader]');
    expect(cabecera?.textContent!.trim()).toBe('octubre de 2026');

    // PageDown -> mes siguiente (noviembre 2026)
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(cabecera?.textContent!.trim()).toBe('noviembre de 2026');
  });

  it('el botón «Hoy» selecciona la fecha actual en YYYY-MM-DD y cierra el popover', async () => {
    fixture.componentInstance.control.setValue('2026-01-01');
    fixture.detectChanges();
    await fixture.whenStable();

    const trigger = element.querySelector<HTMLButtonElement>('button[brnPopoverTrigger]')!;
    trigger.click();
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    const botonHoy = Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent!.trim() === 'Hoy',
    );
    expect(botonHoy).toBeDefined();

    botonHoy!.click();
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    const hoy = new Date();
    const hoyIso = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
    expect(fixture.componentInstance.control.value).toBe(hoyIso);
  });

  it('aplica estado deshabilitado en el trigger cuando se deshabilita', async () => {
    fixture.componentInstance.deshabilitado.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    const trigger = element.querySelector<HTMLButtonElement>('button[brnPopoverTrigger]')!;
    expect(trigger.disabled).toBe(true);
    expect(trigger.className).toContain('disabled:cursor-not-allowed');
  });

  it('los botones del panel del calendario cumplen con objetivo táctil de 44x44 px (H-01)', async () => {
    fixture.componentInstance.control.setValue('2026-11-18');
    fixture.detectChanges();
    await fixture.whenStable();

    const trigger = element.querySelector<HTMLButtonElement>('button[brnPopoverTrigger]')!;
    trigger.click();
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    const botonAnterior = document.querySelector<HTMLButtonElement>('button[brnCalendarPreviousButton]')!;
    const botonSiguiente = document.querySelector<HTMLButtonElement>('button[brnCalendarNextButton]')!;
    expect(botonAnterior.className).toContain('size-11');
    expect(botonSiguiente.className).toContain('size-11');

    const botonHoy = Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent!.trim() === 'Hoy',
    )!;
    expect(botonHoy.className).toContain('min-h-11');
  });

  it('marca el control como tocado (touched) al perder el foco (blur) (H-06)', async () => {
    expect(fixture.componentInstance.control.touched).toBe(false);

    const trigger = element.querySelector<HTMLButtonElement>('button[brnPopoverTrigger]')!;
    trigger.focus();
    trigger.blur();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.control.touched).toBe(true);
  });

  it('aplica fondo lienzo, borde transparente y sin opacidad reducida en modo consulta (DESIGN.md §8.12, H-16)', async () => {
    const fixtureConsulta = TestBed.createComponent(CampoFechaComponent);
    fixtureConsulta.componentRef.setInput('modoConsulta', true);
    fixtureConsulta.detectChanges();
    await fixtureConsulta.whenStable();

    const trigger = fixtureConsulta.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(trigger).toBeTruthy();
    expect(trigger.className).toContain('bg-lienzo');
    expect(trigger.className).toContain('border-transparent');
    expect(trigger.className).toContain('pointer-events-none');
    expect(trigger.className).not.toContain('disabled:opacity-50');
    const icono = trigger.querySelector('app-icono[nombre="fecha"]');
    expect(icono).toBeNull();
  });
});
