import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, vi, afterEach, beforeEach } from 'vitest';

import { MenuComponent, OpcionMenu } from './menu.component';

describe('MenuComponent (T236, T251, DESIGN.md §8.15)', () => {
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
    const overlays = document.querySelectorAll('.cdk-overlay-container');
    overlays.forEach((o) => (o.innerHTML = ''));
  });

  it('empieza cerrado y se abre al pulsar el disparador con aria-expanded', async () => {
    const trigger = element.querySelector('button')!;
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.querySelector('[role="menu"]')).toBeNull();

    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const menu = document.querySelector('[role="menu"]');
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

    const items = document.querySelectorAll<HTMLButtonElement>('[role="menuitem"]');
    expect(items.length).toBe(4);
    expect(items[0].textContent).toContain('Editar');
    expect(items[3].textContent).toContain('Eliminar');
    expect(items[3].className).toContain('text-destructivo');
    expect(items[2].disabled).toBe(false);
    expect(items[2].getAttribute('aria-disabled')).toBe('true');
    expect(items[2].textContent).toContain('Motivo');
  });

  it('las opciones deshabilitadas reciben el foco con teclado pero no ejecutan su acción (M-08, DESIGN.md §8.16)', async () => {
    const spySeleccionado = vi.spyOn(component.seleccionado, 'emit');
    component.abrir();
    fixture.detectChanges();
    await fixture.whenStable();

    const menu = document.querySelector<HTMLElement>('[role="menu"]')!;
    const items = document.querySelectorAll<HTMLButtonElement>('[role="menuitem"]');

    // Avanza hasta la opción deshabilitada (índice 2)
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();

    expect(component.indiceActivo()).toBe(2);
    expect(document.activeElement).toBe(items[2]);

    // Intentar activar con Enter o click no debe emitir
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    items[2].click();
    expect(spySeleccionado).not.toHaveBeenCalled();
  });

  it('navega por las opciones con flechas abajo y arriba en bucle cíclico', async () => {
    component.abrir();
    fixture.detectChanges();
    await fixture.whenStable();

    const menu = document.querySelector<HTMLElement>('[role="menu"]')!;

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

    const menu = document.querySelector<HTMLElement>('[role="menu"]')!;
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.abierto()).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('Tab cierra el menú y devuelve el foco al botón disparador sin perderlo en body (H-21, T251)', async () => {
    const trigger = element.querySelector('button')!;
    trigger.focus();
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.abierto()).toBe(true);

    const menu = document.querySelector<HTMLElement>('[role="menu"]')!;
    const eventoTab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    menu.dispatchEvent(eventoTab);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(eventoTab.defaultPrevented).toBe(true);
    expect(component.abierto()).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('cierra el menú cuando el disparador sale de la vista al desplazar el contenedor (H-22 escritorio, T251)', async () => {
    const contenedor = document.createElement('div');
    contenedor.style.height = '200px';
    contenedor.style.overflowY = 'auto';
    document.body.appendChild(contenedor);
    contenedor.appendChild(element);

    const trigger = element.querySelector('button')!;
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.abierto()).toBe(true);

    // Simular que el disparador se desplaza fuera de los límites del contenedor
    vi.spyOn(contenedor, 'getBoundingClientRect').mockReturnValue({
      top: 100,
      bottom: 300,
      height: 200,
      left: 0,
      right: 300,
      width: 300,
    } as DOMRect);

    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: 350, // 350 > 300 (por debajo del límite inferior)
      bottom: 394,
      height: 44,
      left: 0,
      right: 44,
      width: 44,
    } as DOMRect);

    contenedor.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.abierto()).toBe(false);
    expect(document.activeElement).toBe(trigger);
    contenedor.remove();
  });

  it('cierra el menú cuando el disparador sale de la ventana del navegador al desplazar la página (H-22 móvil, T251)', async () => {
    const trigger = element.querySelector('button')!;
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.abierto()).toBe(true);

    // Simular que el disparador se desplaza fuera de la ventana por arriba (ej. scroll de página en móvil)
    vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
      top: -89,
      bottom: -45,
      height: 44,
      left: 300,
      right: 344,
      width: 44,
    } as DOMRect);

    window.dispatchEvent(new Event('scroll'));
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

    const menu = document.querySelector<HTMLElement>('[role="menu"]')!;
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
    const menu = document.querySelector<HTMLElement>('[role="menu"]')!;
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

  it('define posiciones hacia abajo y hacia arriba según el espacio disponible (H-04, T251)', () => {
    const posiciones = component.posicionesOverlay();
    expect(posiciones.length).toBe(2);
    // Posición 1: abajo
    expect(posiciones[0].originY).toBe('bottom');
    expect(posiciones[0].overlayY).toBe('top');
    expect(posiciones[0].offsetY).toBe(4);
    // Posición 2: arriba
    expect(posiciones[1].originY).toBe('top');
    expect(posiciones[1].overlayY).toBe('bottom');
    expect(posiciones[1].offsetY).toBe(-4);
  });
});
