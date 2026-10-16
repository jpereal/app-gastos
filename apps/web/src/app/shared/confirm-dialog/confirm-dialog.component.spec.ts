import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { ConfirmDialogComponent } from './confirm-dialog.component';

describe('ConfirmDialogComponent (T079)', () => {
  it('renderiza título, mensaje y botones según los inputs recibidos', async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    fixture.componentRef.setInput('titulo', '¿Eliminar este gasto?');
    fixture.componentRef.setInput('mensaje', 'Se borrará «Compra semanal» de 68,40 €');
    fixture.componentRef.setInput('textoConfirmar', 'Eliminar gasto');
    fixture.componentRef.setInput('textoCancelar', 'Volver');
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const tituloEl = el.querySelector('#confirm-dialog-titulo');
    expect(tituloEl?.textContent).toContain('¿Eliminar este gasto?');
    expect(tituloEl?.classList.contains('text-headline-sm')).toBe(true);

    const dialogContainer = el.querySelector('[role="alertdialog"]');
    expect(dialogContainer?.classList.contains('shadow-modal')).toBe(true);

    expect(el.querySelector('#confirm-dialog-mensaje')?.textContent).toContain(
      'Se borrará «Compra semanal» de 68,40 €',
    );
    expect(el.textContent).toContain('Eliminar gasto');
    expect(el.textContent).toContain('Volver');
  });

  it('emite confirmar al pulsar el botón de confirmación', async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    fixture.componentRef.setInput('titulo', 'Confirmar');
    fixture.componentRef.setInput('mensaje', 'Mensaje');

    let emitido = false;
    fixture.componentInstance.confirmar.subscribe(() => {
      emitido = true;
    });

    await fixture.whenStable();

    const botones = (fixture.nativeElement as HTMLElement).querySelectorAll('button');
    // El segundo botón es el de confirmar
    botones[1]?.click();

    expect(emitido).toBe(true);
  });

  it('emite cancelar al pulsar el botón de cancelar', async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    fixture.componentRef.setInput('titulo', 'Confirmar');
    fixture.componentRef.setInput('mensaje', 'Mensaje');

    let emitido = false;
    fixture.componentInstance.cancelar.subscribe(() => {
      emitido = true;
    });

    await fixture.whenStable();

    const botones = (fixture.nativeElement as HTMLElement).querySelectorAll('button');
    // El primer botón es el de cancelar
    botones[0]?.click();

    expect(emitido).toBe(true);
  });

  it('emite cancelar al hacer clic sobre el fondo difuminado', async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    fixture.componentRef.setInput('titulo', 'Confirmar');
    fixture.componentRef.setInput('mensaje', 'Mensaje');

    let emitido = false;
    fixture.componentInstance.cancelar.subscribe(() => {
      emitido = true;
    });

    await fixture.whenStable();

    const backdrop = (fixture.nativeElement as HTMLElement).querySelector('.backdrop-blur-\\[4px\\]') as HTMLElement;
    backdrop?.click();

    expect(emitido).toBe(true);
  });

  it('emite cancelar al pulsar la tecla Escape', async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    fixture.componentRef.setInput('titulo', 'Confirmar');
    fixture.componentRef.setInput('mensaje', 'Mensaje');

    let emitido = false;
    fixture.componentInstance.cancelar.subscribe(() => {
      emitido = true;
    });

    await fixture.whenStable();

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(emitido).toBe(true);
  });
});
