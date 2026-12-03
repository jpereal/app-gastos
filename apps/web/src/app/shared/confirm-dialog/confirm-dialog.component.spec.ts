import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { ConfirmDialogComponent } from './confirm-dialog.component';

describe('ConfirmDialogComponent (DESIGN.md §8.10, RF-095, RF-130, RF-196)', () => {
  let fixture: ComponentFixture<ConfirmDialogComponent>;
  let component: ConfirmDialogComponent;

  const crearComponente = async (inputs: {
    titulo: string;
    mensaje: string;
    textoConfirmar?: string;
    textoCancelar?: string;
    tipo?: 'destructivo' | 'normal';
  }) => {
    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmDialogComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('titulo', inputs.titulo);
    fixture.componentRef.setInput('mensaje', inputs.mensaje);
    if (inputs.textoConfirmar !== undefined) {
      fixture.componentRef.setInput('textoConfirmar', inputs.textoConfirmar);
    }
    if (inputs.textoCancelar !== undefined) {
      fixture.componentRef.setInput('textoCancelar', inputs.textoCancelar);
    }
    if (inputs.tipo !== undefined) {
      fixture.componentRef.setInput('tipo', inputs.tipo);
    }

    fixture.detectChanges();
    await fixture.whenStable();
  };

  it('renderiza título en headline-sm, mensaje en body-md y texto-2, y tarjeta de 340px con rounded-ventana y shadow-ventana', async () => {
    await crearComponente({
      titulo: '¿Eliminar este gasto?',
      mensaje: 'Se borrará «Compra semanal» de 68,40 €',
      textoConfirmar: 'Eliminar gasto',
      textoCancelar: 'Volver',
      tipo: 'destructivo',
    });

    const el = fixture.nativeElement as HTMLElement;
    const tituloEl = el.querySelector('#confirm-dialog-titulo');
    expect(tituloEl?.textContent?.trim()).toBe('¿Eliminar este gasto?');
    expect(tituloEl?.className).toContain('text-headline-sm');
    expect(tituloEl?.className).toContain('text-tinta');

    const mensajeEl = el.querySelector('#confirm-dialog-mensaje');
    expect(mensajeEl?.textContent?.trim()).toBe('Se borrará «Compra semanal» de 68,40 €');
    expect(mensajeEl?.className).toContain('text-body-md');
    expect(mensajeEl?.className).toContain('text-texto-2');

    const dialogContainer = el.querySelector('[role="alertdialog"]');
    expect(dialogContainer).toBeTruthy();
    expect(dialogContainer?.getAttribute('aria-modal')).toBe('true');
    expect(dialogContainer?.getAttribute('aria-labelledby')).toBe('confirm-dialog-titulo');
    expect(dialogContainer?.getAttribute('aria-describedby')).toBe('confirm-dialog-mensaje');
    expect(dialogContainer?.className).toContain('max-w-85');
    expect(dialogContainer?.className).toContain('rounded-ventana');
    expect(dialogContainer?.className).toContain('shadow-ventana');
  });

  it('mantiene el orden fijo de botones: primero el que no hace nada (secundario), después la acción', async () => {
    await crearComponente({
      titulo: '¿Eliminar?',
      mensaje: 'Mensaje',
      textoCancelar: 'Cancelar',
      textoConfirmar: 'Eliminar',
      tipo: 'destructivo',
    });

    const botones = (fixture.nativeElement as HTMLElement).querySelectorAll('button');
    expect(botones.length).toBe(2);

    // Primer botón: cancelar / no acción (secundario)
    expect(botones[0]?.textContent?.trim()).toBe('Cancelar');
    expect(botones[0]?.className).toContain('bg-tarjeta');
    expect(botones[0]?.className).toContain('text-tinta');

    // Segundo botón: acción destructiva (destructivo-relleno)
    expect(botones[1]?.textContent?.trim()).toBe('Eliminar');
    expect(botones[1]?.className).toContain('bg-destructivo');
    expect(botones[1]?.className).toContain('text-sobre-tinta');
  });

  it('admite los textos de ¿Descartar los cambios? con botón primario para descartar (RF-196, DP-87)', async () => {
    await crearComponente({
      titulo: '¿Descartar los cambios?',
      mensaje: 'Lo que has escrito no se guardará.',
      textoCancelar: 'Seguir editando',
      textoConfirmar: 'Descartar',
      tipo: 'normal',
    });

    const botones = (fixture.nativeElement as HTMLElement).querySelectorAll('button');
    expect(botones.length).toBe(2);

    // Primer botón: Seguir editando (secundario)
    expect(botones[0]?.textContent?.trim()).toBe('Seguir editando');
    expect(botones[0]?.className).toContain('bg-tarjeta');

    // Segundo botón: Descartar (primario)
    expect(botones[1]?.textContent?.trim()).toBe('Descartar');
    expect(botones[1]?.className).toContain('bg-tinta');
    expect(botones[1]?.className).toContain('text-sobre-tinta');
  });

  it('sitúa el foco inicial en el botón que no hace nada', async () => {
    await crearComponente({
      titulo: 'Confirmar',
      mensaje: 'Mensaje',
      textoCancelar: 'Volver',
      textoConfirmar: 'Aceptar',
    });

    const primerBoton = (fixture.nativeElement as HTMLElement).querySelectorAll('button')[0];
    expect(document.activeElement).toBe(primerBoton);
  });

  it('emite confirmar al pulsar el botón de acción', async () => {
    await crearComponente({
      titulo: 'Confirmar',
      mensaje: 'Mensaje',
    });

    let confirmado = false;
    component.confirmar.subscribe(() => {
      confirmado = true;
    });

    const botones = (fixture.nativeElement as HTMLElement).querySelectorAll('button');
    botones[1]?.click();
    expect(confirmado).toBe(true);
  });

  it('emite cancelar al pulsar el botón de cancelar', async () => {
    await crearComponente({
      titulo: 'Confirmar',
      mensaje: 'Mensaje',
    });

    let cancelado = false;
    component.cancelar.subscribe(() => {
      cancelado = true;
    });

    const botones = (fixture.nativeElement as HTMLElement).querySelectorAll('button');
    botones[0]?.click();
    expect(cancelado).toBe(true);
  });

  it('emite cancelar al hacer clic sobre el velo de fondo', async () => {
    await crearComponente({
      titulo: 'Confirmar',
      mensaje: 'Mensaje',
    });

    let cancelado = false;
    component.cancelar.subscribe(() => {
      cancelado = true;
    });

    const velo = (fixture.nativeElement as HTMLElement).querySelector('.bg-velo') as HTMLElement;
    velo?.click();
    expect(cancelado).toBe(true);
  });

  it('emite cancelar al pulsar la tecla Escape', async () => {
    await crearComponente({
      titulo: 'Confirmar',
      mensaje: 'Mensaje',
    });

    let cancelado = false;
    component.cancelar.subscribe(() => {
      cancelado = true;
    });

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(cancelado).toBe(true);
  });

  it('asigna sm:flex-1 y sm:min-w-max a los dos <app-boton> para llenar el ancho desde 640 px sin partir el texto (AJ-18)', async () => {
    await crearComponente({
      titulo: '¿Descartar los cambios?',
      mensaje: 'Lo que has escrito no se guardará.',
      textoCancelar: 'Seguir editando',
      textoConfirmar: 'Descartar',
    });

    const hosts = (fixture.nativeElement as HTMLElement).querySelectorAll('app-boton');
    expect(hosts.length).toBe(2);
    for (const host of Array.from(hosts)) {
      expect(host.classList.contains('sm:flex-1')).toBe(true);
      expect(host.classList.contains('sm:min-w-max')).toBe(true);
    }
  });
});
