import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { VistaService } from '../../core/ui/vista.service';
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

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, CampoFechaComponent],
  template: `
    <div class="grid grid-cols-2 gap-3" data-testid="fila-dos-fechas">
      <div class="flex flex-col gap-1">
        <app-campo-fecha [formControl]="desde" idCampo="fila-desde" marcador="Desde" />
      </div>
      <div class="flex flex-col gap-1">
        <app-campo-fecha [formControl]="hasta" idCampo="fila-hasta" marcador="Hasta" />
      </div>
    </div>
  `,
})
class HostFilaFechasComponent {
  readonly desde = new FormControl<string | null>(null);
  readonly hasta = new FormControl<string | null>(null);
}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, CampoFechaComponent],
  template: `
    <div role="dialog" data-testid="dialogo-prueba">
      <app-campo-fecha [formControl]="fecha" idCampo="dialogo-fecha" marcador="Fecha" />
    </div>
  `,
})
class HostDialogoFechaComponent {
  readonly fecha = new FormControl<string | null>(null);
}

describe('CampoFechaComponent (T239, RF-199, RF-077, DESIGN.md §8.13, M-22)', () => {
  let fixture: ComponentFixture<HostFechaComponent>;
  let element: HTMLElement;
  let esEscritorioMock: ReturnType<typeof signal<boolean>>;

  const triggerDe = (root: HTMLElement = element): HTMLButtonElement =>
    root.querySelector<HTMLButtonElement>('button[aria-haspopup="dialog"]')!;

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
    esEscritorioMock = signal(false);

    await TestBed.configureTestingModule({
      imports: [CommonModule, HostFechaComponent, HostFilaFechasComponent, HostDialogoFechaComponent],
      providers: [
        {
          provide: VistaService,
          useValue: { esEscritorio: esEscritorioMock.asReadonly() },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HostFechaComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    element = fixture.nativeElement;
    document.body.appendChild(element);
  });

  afterEach(() => {
    element.remove();
    document
      .querySelectorAll('[data-calendario-flotante-host], [data-calendario-fila-host]')
      .forEach((n) => n.remove());
  });

  it('admite null inicialmente y muestra el marcador en texto-2', () => {
    const trigger = triggerDe();
    expect(trigger).not.toBeNull();
    expect(fixture.componentInstance.control.value).toBeNull();
    expect(trigger.textContent).toContain('Selecciona fecha');
    const span = trigger.querySelector('span');
    expect(span?.className).toContain('text-texto-2');
  });

  it('presenta el aspecto de campo cerrado según DESIGN.md §8.13, campo-foco e icono fecha', () => {
    const trigger = triggerDe();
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

    const trigger = triggerDe();
    expect(trigger.getAttribute('data-valor')).toBe('2026-10-24');
    expect(trigger.textContent).toContain('24 oct 2026');
    const span = trigger.querySelector('span');
    expect(span?.className).toContain('text-tinta');
  });

  it('en móvil despliega el calendario dentro del bloque con rounded-xl, p-2.5, mt-2 y borde de 2 px en el campo abierto (M-22)', async () => {
    fixture.componentInstance.control.setValue('2026-11-18');
    fixture.detectChanges();
    await fixture.whenStable();

    const trigger = triggerDe();
    trigger.click();
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.className).toContain('border-2');
    expect(trigger.className).toContain('border-tinta');

    const panel = element.querySelector('[data-testid="calendario-panel-movil"]') as HTMLElement;
    expect(panel).not.toBeNull();
    expect(panel.className).toContain('rounded-xl');
    expect(panel.className).toContain('p-2.5');
    expect(panel.className).toContain('mt-2');
    expect(panel.className).toContain('border-divisor');
    expect(panel.className).toContain('bg-tarjeta');

    const cabecera = panel.querySelector('[brnCalendarHeader]');
    expect(cabecera?.textContent!.trim()).toBe('noviembre de 2026');

    const diasSemana = Array.from(panel.querySelectorAll('thead th')).map((th) =>
      th.textContent!.trim(),
    );
    expect(diasSemana.length).toBe(7);
    expect(diasSemana[0]).toMatch(/^lun/i);
    expect(diasSemana[6]).toMatch(/^dom/i);

    // El 2 de noviembre de 2026 es lunes: debe abrir una fila
    const fila = celda(2).closest('tr')!;
    expect(fila.querySelector('button')!.textContent!.trim()).toBe('2');
  });

  it('en móvil, cuando Desde y Hasta van en la misma fila, despliega el calendario debajo de la fila con col-span-2 (M-22)', async () => {
    const fixtureFila = TestBed.createComponent(HostFilaFechasComponent);
    fixtureFila.detectChanges();
    await fixtureFila.whenStable();
    const rootFila = fixtureFila.nativeElement as HTMLElement;
    document.body.appendChild(rootFila);

    try {
      const btnHasta = rootFila.querySelector<HTMLButtonElement>('#fila-hasta')!;
      btnHasta.click();
      fixtureFila.detectChanges();
      await espera();
      fixtureFila.detectChanges();

      const fila = rootFila.querySelector('[data-testid="fila-dos-fechas"]') as HTMLElement;
      const hostFila = fila.querySelector('[data-calendario-fila-host]') as HTMLElement;
      expect(hostFila).not.toBeNull();
      expect(hostFila.className).toContain('col-span-2');
      expect(hostFila.querySelector('[data-testid="calendario-panel-movil"]')).not.toBeNull();
    } finally {
      fixtureFila.destroy();
      rootFila.remove();
    }
  });

  it('en escritorio flota con estilo de menú y se cierra con Escape y al pulsar fuera, devolviendo el foco con Escape (M-22)', async () => {
    esEscritorioMock.set(true);
    fixture.detectChanges();

    const trigger = triggerDe();
    trigger.click();
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    const panel = document.querySelector(
      '[data-testid="calendario-panel-escritorio"]',
    ) as HTMLElement;
    expect(panel).not.toBeNull();
    expect(panel.className).toContain('fixed');
    expect(panel.className).toContain('shadow-menu');
    expect(panel.className).toContain('rounded-md');

    // Cierre con Escape devuelve el foco al campo
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    await espera();
    expect(document.querySelector('[data-testid="calendario-panel-escritorio"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);

    // Reabre y cierra al pulsar fuera
    trigger.click();
    fixture.detectChanges();
    await espera();
    expect(document.querySelector('[data-testid="calendario-panel-escritorio"]')).not.toBeNull();

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    fixture.detectChanges();
    await espera();
    expect(document.querySelector('[data-testid="calendario-panel-escritorio"]')).toBeNull();
  });

  it('admite un máximo y deja deshabilitados los días posteriores (RF-077)', async () => {
    fixture.componentInstance.control.setValue('2026-11-15');
    fixture.componentInstance.max.set('2026-11-16');
    fixture.detectChanges();
    await fixture.whenStable();

    triggerDe().click();
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    const dia16 = celda(16);
    const dia17 = celda(17);

    expect(dia16.disabled).toBe(false);
    expect(dia17.disabled || dia17.getAttribute('data-disabled') === 'true').toBe(true);
    expect(dia17.className).toContain('data-[disabled]:cursor-not-allowed');
  });

  it('se maneja con flechas del teclado, emite YYYY-MM-DD sin pasar por UTC y pliega al elegir', async () => {
    fixture.componentInstance.control.setValue('2026-11-11');
    fixture.detectChanges();
    await fixture.whenStable();

    const trigger = triggerDe();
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
    expect(element.querySelector('[data-testid="calendario-panel-movil"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('navega con Inicio (primer día de mes) y Fin (último día de mes)', async () => {
    fixture.componentInstance.control.setValue('2026-11-15');
    fixture.detectChanges();
    await fixture.whenStable();

    triggerDe().click();
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    const b15 = celda(15);
    b15.focus();

    b15.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect((document.activeElement as HTMLElement).textContent!.trim()).toBe('1');

    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect((document.activeElement as HTMLElement).textContent!.trim()).toBe('30');
  });

  it('navega entre meses con Re Pág y Av Pág', async () => {
    fixture.componentInstance.control.setValue('2026-11-15');
    fixture.detectChanges();
    await fixture.whenStable();

    triggerDe().click();
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    const b15 = celda(15);
    b15.focus();

    b15.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    const cabecera = document.querySelector('[brnCalendarHeader]');
    expect(cabecera?.textContent!.trim()).toBe('octubre de 2026');

    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(cabecera?.textContent!.trim()).toBe('noviembre de 2026');
  });

  it('el botón «Hoy» selecciona la fecha actual en YYYY-MM-DD y pliega el calendario', async () => {
    fixture.componentInstance.control.setValue('2026-01-01');
    fixture.detectChanges();
    await fixture.whenStable();

    triggerDe().click();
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
    expect(element.querySelector('[data-testid="calendario-panel-movil"]')).toBeNull();
  });

  it('aplica estado deshabilitado en el trigger cuando se deshabilita', async () => {
    fixture.componentInstance.deshabilitado.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    const trigger = triggerDe();
    expect(trigger.disabled).toBe(true);
    expect(trigger.className).toContain('disabled:cursor-not-allowed');
  });

  it('los botones del panel del calendario cumplen con objetivo táctil de 44x44 px (H-01)', async () => {
    fixture.componentInstance.control.setValue('2026-11-18');
    fixture.detectChanges();
    await fixture.whenStable();

    triggerDe().click();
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

    const trigger = triggerDe();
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

  it('al abrir con teclado en móvil lleva el foco automáticamente al día elegido o a hoy sin enfocar a mano (H-01)', async () => {
    esEscritorioMock.set(false);
    fixture.componentInstance.control.setValue('2026-11-11');
    fixture.detectChanges();
    await fixture.whenStable();

    const trigger = triggerDe();
    trigger.focus();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    const activo = document.activeElement as HTMLElement;
    expect(activo.hasAttribute('brncalendarcellbutton')).toBe(true);
    expect(activo.textContent?.trim()).toBe('11');

    // Sin fecha elegida, el foco va al día de hoy
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    fixture.componentInstance.control.setValue(null);
    fixture.detectChanges();

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    const activoHoy = document.activeElement as HTMLElement;
    expect(activoHoy.hasAttribute('brncalendarcellbutton')).toBe(true);
    expect(activoHoy.hasAttribute('data-today')).toBe(true);
  });

  it('en escritorio dentro de un diálogo monta el panel dentro del diálogo y mueve el foco al día elegido al abrir con teclado (H-01)', async () => {
    esEscritorioMock.set(true);
    const dialogoFixture = TestBed.createComponent(HostDialogoFechaComponent);
    dialogoFixture.componentInstance.fecha.setValue('2026-11-11');
    dialogoFixture.detectChanges();
    await dialogoFixture.whenStable();
    const dialogoRoot = dialogoFixture.nativeElement as HTMLElement;
    document.body.appendChild(dialogoRoot);

    try {
      const dialogo = dialogoRoot.querySelector<HTMLElement>('[role="dialog"]')!;
      const trigger = triggerDe(dialogoRoot);
      trigger.focus();
      trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      dialogoFixture.detectChanges();
      await espera();
      dialogoFixture.detectChanges();

      const panel = dialogo.querySelector<HTMLElement>('[data-testid="calendario-panel-escritorio"]');
      expect(panel).not.toBeNull();
      expect(dialogo.contains(panel)).toBe(true);

      const activo = document.activeElement as HTMLElement;
      expect(panel!.contains(activo)).toBe(true);
      expect(activo.hasAttribute('brncalendarcellbutton')).toBe(true);
      expect(activo.textContent?.trim()).toBe('11');

      // Navega con flecha sin enfocar manualmente y elige el día siguiente
      activo.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      dialogoFixture.detectChanges();
      await dialogoFixture.whenStable();

      expect((document.activeElement as HTMLElement).textContent?.trim()).toBe('12');
      (document.activeElement as HTMLButtonElement).click();
      dialogoFixture.detectChanges();
      await espera();
      dialogoFixture.detectChanges();

      expect(dialogoFixture.componentInstance.fecha.value).toBe('2026-11-12');
      expect(document.activeElement).toBe(trigger);
    } finally {
      dialogoRoot.remove();
      dialogoFixture.destroy();
    }
  });
});
