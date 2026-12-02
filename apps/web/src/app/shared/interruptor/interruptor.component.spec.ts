import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { describe, expect, it } from 'vitest';

import { InterruptorComponent } from './interruptor.component';

@Component({
  standalone: true,
  imports: [InterruptorComponent],
  template: `
    <app-interruptor
      etiqueta="Repetir este movimiento"
      [disabled]="deshabilitado"
      (cambio)="onCambio($event)"
    />
  `,
})
class TestHostComponent {
  deshabilitado = false;
  ultimoValor: boolean | null = null;

  onCambio(valor: boolean): void {
    this.ultimoValor = valor;
  }
}

@Component({
  standalone: true,
  imports: [InterruptorComponent, ReactiveFormsModule],
  template: `
    <app-interruptor etiqueta="Repetir" [formControl]="control" />
  `,
})
class ReactiveHostComponent {
  control = new FormControl<boolean>(false);
}

describe('InterruptorComponent (T289, DESIGN.md §8.23, RF-208)', () => {
  it('cumple los requisitos de accesibilidad: role="switch", aria-checked y etiqueta asociada', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const boton = compiled.querySelector('button[role="switch"]');
    const etiqueta = compiled.querySelector('span');

    expect(boton).not.toBeNull();
    expect(boton?.getAttribute('role')).toBe('switch');
    expect(boton?.getAttribute('aria-checked')).toBe('false');

    // Etiqueta asociada
    const etiquetaId = etiqueta?.getAttribute('id');
    expect(etiquetaId).toBeTruthy();
    expect(boton?.getAttribute('aria-labelledby')).toBe(etiquetaId);
    expect(etiqueta?.textContent?.trim()).toBe('Repetir este movimiento');

    // Comprobar fila con min-h-11 (al menos 44 px de alto, DESIGN.md §8.23)
    const fila = compiled.querySelector('div');
    expect(fila?.classList.contains('min-h-11')).toBe(true);

    // Comprobar clases de animación (150 ms sin movimiento reducido)
    const circulo = boton?.querySelector('span');
    expect(circulo?.className).toContain('duration-150');
    expect(circulo?.className).toContain('motion-reduce:transition-none');
    expect(circulo?.className).toContain('translate-x-0');
  });

  it('responde al toque en toda la fila y en el botón', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const fila = compiled.querySelector('div')!;
    const boton = compiled.querySelector('button[role="switch"]')!;

    // Clic en la fila
    fila.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.ultimoValor).toBe(true);
    expect(boton.getAttribute('aria-checked')).toBe('true');
    expect(boton.className).toContain('h-6.5');
    expect(boton.className).toContain('px-0.5');
    const circulo = boton.querySelector('span')!;
    expect(circulo.className).toContain('translate-x-4.5');

    // Clic en el botón directamente (no debe haber doble toggle)
    boton.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.ultimoValor).toBe(false);
    expect(boton.getAttribute('aria-checked')).toBe('false');
    expect(circulo.className).toContain('translate-x-0');
  });

  it('permite cambiar el estado con teclado: Espacio e Intro', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const boton = compiled.querySelector('button[role="switch"]')!;

    // Pulsación de Espacio
    const eventSpace = new KeyboardEvent('keydown', {
      key: ' ',
      code: 'Space',
      cancelable: true,
      bubbles: true,
    });
    boton.dispatchEvent(eventSpace);
    fixture.detectChanges();

    expect(fixture.componentInstance.ultimoValor).toBe(true);
    expect(boton.getAttribute('aria-checked')).toBe('true');

    // Pulsación de Intro
    const eventEnter = new KeyboardEvent('keydown', {
      key: 'Enter',
      code: 'Enter',
      cancelable: true,
      bubbles: true,
    });
    boton.dispatchEvent(eventEnter);
    fixture.detectChanges();

    expect(fixture.componentInstance.ultimoValor).toBe(false);
    expect(boton.getAttribute('aria-checked')).toBe('false');
  });

  it('no cambia el estado cuando está deshabilitado', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.componentInstance.deshabilitado = true;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const fila = compiled.querySelector('div')!;
    const boton = compiled.querySelector('button[role="switch"]')!;

    expect(boton.hasAttribute('disabled')).toBe(true);

    fila.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.ultimoValor).toBeNull();
    expect(boton.getAttribute('aria-checked')).toBe('false');
  });

  it('se integra con formularios reactivos mediante ControlValueAccessor', async () => {
    await TestBed.configureTestingModule({
      imports: [ReactiveHostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(ReactiveHostComponent);
    fixture.detectChanges();

    const host = fixture.componentInstance;
    const compiled = fixture.nativeElement as HTMLElement;
    const boton = compiled.querySelector('button[role="switch"]')!;

    // Inicialmente false
    expect(boton.getAttribute('aria-checked')).toBe('false');
    expect(host.control.value).toBe(false);
    expect(host.control.touched).toBe(false);

    // Clic cambia el control reactivo y lo marca como touched
    boton.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    expect(host.control.value).toBe(true);
    expect(host.control.touched).toBe(true);
    expect(boton.getAttribute('aria-checked')).toBe('true');

    // Actualización programática mediante setValue
    host.control.setValue(false);
    fixture.detectChanges();

    expect(boton.getAttribute('aria-checked')).toBe('false');

    // Deshabilitación mediante control reactivo
    host.control.disable();
    fixture.detectChanges();

    expect(boton.hasAttribute('disabled')).toBe(true);

    // Clic ignorado al estar deshabilitado
    boton.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    expect(host.control.value).toBe(false);
  });
});
