import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { describe, expect, it } from 'vitest';

import { OpcionSelector, SelectorComponent } from './selector.component';

const espera = () => new Promise((r) => setTimeout(r, 0));
const tecla = (key: string, keyCode: number) =>
  new KeyboardEvent('keydown', { key, keyCode, bubbles: true });

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, SelectorComponent],
  template: `
    <app-selector
      [formControl]="control"
      [opciones]="opciones"
      [marcador]="'Selecciona un grupo'"
      [estaDeshabilitado]="deshabilitado()"
      [modoConsulta]="modoConsulta()"
      idCampo="sel-grupo"
    />
  `,
})
class HostSelectorComponent {
  readonly control = new FormControl<number | null>(null);
  readonly deshabilitado = signal(false);
  readonly modoConsulta = signal(false);
  readonly opciones: OpcionSelector<number | null>[] = [
    { valor: 10000, etiqueta: 'Hogar' },
    { valor: 20000, etiqueta: 'Alimentación' },
    { valor: 60000, etiqueta: 'Transporte' },
    { valor: 80000, etiqueta: 'Salud' },
  ];
}

describe('SelectorComponent (T238, RF-199, DESIGN.md §8.13)', () => {
  let fixture: ComponentFixture<HostSelectorComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostSelectorComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HostSelectorComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    element = fixture.nativeElement;
    document.body.appendChild(element);
  });

  afterEach(() => {
    element.remove();
  });

  it('admite null inicialmente y muestra el marcador en texto-2', () => {
    const trigger = element.querySelector('button[brnSelectTrigger]')!;
    expect(trigger).not.toBeNull();
    expect(fixture.componentInstance.control.value).toBeNull();
    const placeholder = trigger.querySelector('[brnSelectPlaceholder]');
    expect(placeholder?.textContent!.trim()).toBe('Selecciona un grupo');
    expect(placeholder?.className).toContain('text-texto-2');
  });

  it('presenta el aspecto de DESIGN.md §8.13 (h-11, rounded-md, bg-tarjeta, border-borde, campo-foco, chevron caret-down)', () => {
    const trigger = element.querySelector('button[brnSelectTrigger]')!;
    expect(trigger.className).toContain('campo-foco');
    expect(trigger.className).toContain('h-11');
    expect(trigger.className).toContain('rounded-md');
    expect(trigger.className).toContain('bg-tarjeta');
    expect(trigger.className).toContain('border-borde');
    expect(trigger.className).toContain('focus:border-2');
    expect(trigger.className).toContain('focus:border-tinta');
    expect(trigger.className).toContain('text-body-lg');
    expect(trigger.className).toContain('lg:text-body-md');

    const chevron = trigger.querySelector('app-icono[nombre="desplegar"]');
    expect(chevron).not.toBeNull();
  });

  it('se abre con flecha abajo, refleja aria-expanded="true" y abre lista con role="listbox"', async () => {
    const trigger = element.querySelector<HTMLButtonElement>('button[brnSelectTrigger]')!;
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    trigger.focus();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const listbox = document.querySelector('[role="listbox"]');
    expect(listbox).not.toBeNull();
  });

  it('el panel de opciones tiene el ancho del campo, con la variable que pone Spartan (DESIGN.md §8.13, AJ-11)', async () => {
    const trigger = element.querySelector<HTMLButtonElement>('button[brnSelectTrigger]')!;
    trigger.focus();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    const panel = document.querySelector<HTMLElement>('[brnSelectContent]');
    expect(panel).not.toBeNull();
    // Spartan escribe el ancho del disparador en --brn-select-width sobre el propio panel
    expect(panel!.style.getPropertyValue('--brn-select-width')).not.toBe('');
    expect(panel!.className).toContain('w-(--brn-select-width)');
    expect(panel!.className).not.toContain('brn-select-trigger-width');
  });

  it('se abre con Enter y con Espacio', async () => {
    const trigger = element.querySelector<HTMLButtonElement>('button[brnSelectTrigger]')!;

    trigger.focus();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    // Cerrar con Escape
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    // Abrir con Espacio
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    // Con el panel abierto, pulsar Espacio elige la opción activa y cierra sin reabrir (H-03)
    trigger.dispatchEvent(tecla(' ', 32));
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('se recorre con flechas, elige con Enter y guarda el código numérico', async () => {
    const trigger = element.querySelector<HTMLButtonElement>('button[brnSelectTrigger]')!;
    trigger.focus();
    trigger.dispatchEvent(tecla('ArrowDown', 40));
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    // Con el panel abierto, ArrowDown pasa de la primera (Hogar) a la segunda (Alimentación)
    trigger.dispatchEvent(tecla('ArrowDown', 40));
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    // ArrowDown pasa a Transporte
    trigger.dispatchEvent(tecla('ArrowDown', 40));
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    // ArrowUp vuelve a Alimentación
    trigger.dispatchEvent(tecla('ArrowUp', 38));
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    // Enter elige la opción activa (Alimentación) y cierra el panel
    trigger.dispatchEvent(tecla('Enter', 13));
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    expect(fixture.componentInstance.control.value).toBe(20000);
    const valueSpan = trigger.querySelector('[brnSelectValue]');
    expect(valueSpan?.textContent).toContain('Alimentación');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('cierra con Escape sin alterar el valor', async () => {
    fixture.componentInstance.control.setValue(10000);
    fixture.detectChanges();
    await espera();

    const trigger = element.querySelector<HTMLButtonElement>('button[brnSelectTrigger]')!;
    trigger.focus();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    // Pulsar Escape
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(fixture.componentInstance.control.value).toBe(10000);
  });

  it('aplica estado deshabilitado tanto desde la entrada como desde FormControl (H-02)', async () => {
    // 1. Desde la entrada
    fixture.componentInstance.deshabilitado.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    const trigger = element.querySelector<HTMLButtonElement>('button[brnSelectTrigger]')!;
    expect(trigger.disabled).toBe(true);

    // Restaurar entrada
    fixture.componentInstance.deshabilitado.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(trigger.disabled).toBe(false);

    // 2. Desde FormControl.disable()
    fixture.componentInstance.control.disable();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(trigger.disabled).toBe(true);
    expect(trigger.className).toContain('disabled:cursor-not-allowed');

    // 3. Desde FormControl.enable()
    fixture.componentInstance.control.enable();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(trigger.disabled).toBe(false);
  });

  it('marca el control como tocado (touched) al perder el foco (blur) (H-06)', async () => {
    expect(fixture.componentInstance.control.touched).toBe(false);

    const trigger = element.querySelector<HTMLButtonElement>('button[brnSelectTrigger]')!;
    trigger.focus();
    trigger.blur();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.control.touched).toBe(true);
  });

  it('salta a la opción por letra inicial (typeahead)', async () => {
    const trigger = element.querySelector<HTMLButtonElement>('button[brnSelectTrigger]')!;
    trigger.focus();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    await espera();
    fixture.detectChanges();

    // Escribir 'T' para saltar a 'Transporte' (Typeahead debounce es 200 ms en CDK)
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 't', bubbles: true }));
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 250));
    fixture.detectChanges();

    // El item activo o seleccionado debe ser Transporte
    const activeItem = document.querySelector('[brnSelectItem][data-highlighted]');
    expect(activeItem).not.toBeNull();
    expect(activeItem?.textContent).toContain('Transporte');
  });

  it('conserva el valor inicial asignado al FormControl sin pisarlo con el marcador (H-01)', async () => {
    const fixtureInicial = TestBed.createComponent(HostSelectorConValorInicialComponent);
    fixtureInicial.detectChanges();
    await fixtureInicial.whenStable();
    const el = fixtureInicial.nativeElement as HTMLElement;

    expect(fixtureInicial.componentInstance.control.value).toBe(20000);
    const trigger = el.querySelector('button[brnSelectTrigger]')!;
    const valEl = trigger.querySelector('[brnSelectValue]');
    const placeholderEl = trigger.querySelector('[brnSelectPlaceholder]');

    expect(valEl?.textContent?.trim()).toBe('Alimentación');
    expect(valEl?.hasAttribute('data-hidden')).toBe(false);
    expect(placeholderEl?.hasAttribute('data-hidden')).toBe(true);
  });

  it('aplica fondo lienzo, borde transparente y sin opacidad reducida en modo consulta (DESIGN.md §8.12, H-16)', async () => {
    fixture.componentInstance.modoConsulta.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    const trigger = element.querySelector('button[brnSelectTrigger]') as HTMLButtonElement;
    expect(trigger).toBeTruthy();
    expect(trigger.className).toContain('bg-lienzo');
    expect(trigger.className).toContain('border-transparent');
    expect(trigger.className).toContain('pointer-events-none');
    expect(trigger.className).not.toContain('disabled:opacity-50');
    const icono = trigger.querySelector('app-icono[nombre="desplegar"]');
    expect(icono).toBeNull();
  });
});

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, SelectorComponent],
  template: `
    <app-selector
      [formControl]="control"
      [opciones]="opciones"
      [marcador]="'Selecciona un grupo'"
      idCampo="sel-grupo-inicial"
    />
  `,
})
class HostSelectorConValorInicialComponent {
  readonly control = new FormControl<number | null>(20000);
  readonly opciones: OpcionSelector<number | null>[] = [
    { valor: 10000, etiqueta: 'Hogar' },
    { valor: 20000, etiqueta: 'Alimentación' },
  ];
}
