import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { MenuComponent, OpcionMenu } from './menu.component';

describe('MenuComponent (T236, DESIGN.md §8.15)', () => {
  let fixture: ComponentFixture<MenuComponent>;
  let component: MenuComponent;
  let element: HTMLElement;

  const opcionesMock: OpcionMenu[] = [
    { id: 'editar', etiqueta: 'Editar', icono: 'pencil-simple' },
    { id: 'duplicar', etiqueta: 'Duplicar' },
    { id: 'desactivado', etiqueta: 'No disponible', deshabilitado: true, subtexto: 'Motivo' },
    { id: 'eliminar', etiqueta: 'Eliminar', icono: 'trash', destructivo: true },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenuComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MenuComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('opciones', opcionesMock);
    fixture.detectChanges();
    await fixture.whenStable();
    element = fixture.nativeElement;
    document.body.appendChild(element);
  });

  afterEach(() => {
    element.remove();
  });

  it('empieza cerrado y se abre al pulsar el disparador con aria-expanded', async () => {
    const trigger = element.querySelector('button')!;
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(element.querySelector('[role="menu"]')).toBeNull();

    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const menu = element.querySelector('[role="menu"]');
    expect(menu).not.toBeNull();
    expect(menu?.className).toContain('rounded-md');
    expect(menu?.className).toContain('border-divisor');
    expect(menu?.className).toContain('shadow-menu');
    expect(menu?.className).toContain('min-w-37.5');
  });

  it('renderiza opciones con role="menuitem" y estilo destructivo cuando corresponde', async () => {
    component.abrir();
    fixture.detectChanges();
    await fixture.whenStable();

    const items = element.querySelectorAll<HTMLButtonElement>('[role="menuitem"]');
    expect(items.length).toBe(4);
    expect(items[0].textContent).toContain('Editar');
    expect(items[3].textContent).toContain('Eliminar');
    expect(items[3].className).toContain('text-destructivo');
    expect(items[2].disabled).toBe(true);
    expect(items[2].textContent).toContain('Motivo');
  });

  it('navega por las opciones con flechas abajo y arriba en bucle cíclico', async () => {
    component.abrir();
    fixture.detectChanges();
    await fixture.whenStable();

    const menu = element.querySelector<HTMLElement>('[role="menu"]')!;

    // Flecha abajo avanza del 0 al 1
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(component.indiceActivo()).toBe(1);

    // Flecha abajo avanza al 2
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(component.indiceActivo()).toBe(2);

    // Flecha arriba vuelve al 1
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    fixture.detectChanges();
    expect(component.indiceActivo()).toBe(1);

    // End va al último
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    fixture.detectChanges();
    expect(component.indiceActivo()).toBe(3);

    // ArrowDown desde el último vuelve al primero (cíclico)
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(component.indiceActivo()).toBe(0);

    // Home va al primero
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();
    expect(component.indiceActivo()).toBe(0);
  });

  it('Escape cierra el menú y devuelve el foco al botón que lo abrió', async () => {
    const trigger = element.querySelector('button')!;
    trigger.focus();
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.abierto()).toBe(true);

    const menu = element.querySelector<HTMLElement>('[role="menu"]')!;
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.abierto()).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('Enter ejecuta la opción activa y emite seleccionado', async () => {
    const spy = vi.fn();
    component.seleccionado.subscribe(spy);

    component.abrir();
    fixture.detectChanges();
    await fixture.whenStable();

    const menu = element.querySelector<HTMLElement>('[role="menu"]')!;
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(spy).toHaveBeenCalledWith('editar');
    expect(component.abierto()).toBe(false);
  });

  it('no ejecuta opciones deshabilitadas con teclado', async () => {
    const spy = vi.fn();
    component.seleccionado.subscribe(spy);

    component.abrir();
    fixture.detectChanges();
    await fixture.whenStable();

    // Mover al índice 2 (deshabilitado)
    component.indiceActivo.set(2);
    const menu = element.querySelector<HTMLElement>('[role="menu"]')!;
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();

    expect(spy).not.toHaveBeenCalled();
    expect(component.abierto()).toBe(true);
  });

  it('sincroniza aria-haspopup="menu" y aria-expanded en disparadores proyectados (H-04, T251)', async () => {
    @Component({
      standalone: true,
      imports: [MenuComponent],
      template: `
        <app-menu [opciones]="opciones">
          <button trigger type="button" id="boton-proyectado">Opciones</button>
        </app-menu>
      `,
    })
    class TestHostComponent {
      readonly opciones = opcionesMock;
    }

    const hostFixture = TestBed.createComponent(TestHostComponent);
    hostFixture.detectChanges();
    await hostFixture.whenStable();

    const hostEl = hostFixture.nativeElement as HTMLElement;
    const botonProyectado = hostEl.querySelector('#boton-proyectado') as HTMLButtonElement;
    expect(botonProyectado.getAttribute('aria-haspopup')).toBe('menu');
    expect(botonProyectado.getAttribute('aria-expanded')).toBe('false');

    botonProyectado.click();
    hostFixture.detectChanges();
    await hostFixture.whenStable();

    expect(botonProyectado.getAttribute('aria-expanded')).toBe('true');
  });

  it('abre hacia arriba (bottom-full) si el espacio inferior es insuficiente (H-04, T251)', async () => {
    const trigger = element.querySelector('button')!;
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: 696,
      bottom: 740,
      left: 100,
      right: 144,
      width: 44,
      height: 44,
      x: 100,
      y: 696,
      toJSON: () => {},
    });

    component.abrir();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.abrirHaciaArriba()).toBe(true);
    const menu = element.querySelector('[role="menu"]')!;
    expect(menu.className).toContain('bottom-full');
  });
});
