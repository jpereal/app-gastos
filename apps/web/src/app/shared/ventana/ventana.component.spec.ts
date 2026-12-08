import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { VistaService } from '../../core/ui/vista.service';
import { ConfirmService } from '../../core/ui/confirm.service';
import { VentanaComponent, VentanaPieDirective } from './ventana.component';

@Component({
  standalone: true,
  imports: [VentanaComponent],
  template: `
    <main id="contenido-fondo">Contenido principal detrás</main>
    <button id="boton-activador" type="button">Abrir ventana</button>

    @if (mostrar()) {
      <app-ventana
        [titulo]="titulo()"
        [mostrarVolver]="mostrarVolver()"
        [textoVolver]="textoVolver()"
        [ancho]="ancho()"
        [altoNatural]="altoNatural()"
        [focoEnPrimerCampo]="focoEnPrimerCampo()"
        (cerrar)="alCerrar()"
        (volver)="alVolver()"
      >
        <div class="cuerpo-prueba">
          <label for="campo-prueba">Nombre</label>
          <input id="campo-prueba" type="text" />
        </div>

        <div pie class="pie-prueba">
          <button id="boton-guardar" type="button">Guardar</button>
        </div>
      </app-ventana>
    }
  `,
})
class TestHostComponent {
  readonly mostrar = signal(true);
  readonly titulo = signal('Nueva categoría');
  readonly mostrarVolver = signal(false);
  readonly textoVolver = signal('Volver');
  readonly ancho = signal<'normal' | 'ancho' | 'estrecho'>('normal');
  readonly altoNatural = signal(false);
  readonly focoEnPrimerCampo = signal(false);

  cerradoEmitido = false;
  volverEmitido = false;

  alCerrar(): void {
    this.cerradoEmitido = true;
  }

  alVolver(): void {
    this.volverEmitido = true;
  }
}

describe('VentanaComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;
  let esEscritorioSignal: ReturnType<typeof signal<boolean>>;

  beforeEach(async () => {
    document.body.style.overflow = '';
    esEscritorioSignal = signal<boolean>(false);

    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [
        {
          provide: VistaService,
          useValue: {
            esEscritorio: esEscritorioSignal.asReadonly(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    document.body.style.overflow = '';
  });

  it('cumple el rol de diálogo modal accesible con aria-labelledby y foco atrapado', () => {
    const dialogo = fixture.debugElement.query(By.css('[role="dialog"]'));
    expect(dialogo).toBeTruthy();
    expect(dialogo.attributes['aria-modal']).toBe('true');

    const idTitulo = dialogo.attributes['aria-labelledby'];
    expect(idTitulo).toBeTruthy();

    const tituloEl = fixture.debugElement.query(By.css(`#${idTitulo}`));
    expect(tituloEl).toBeTruthy();
    expect(tituloEl.nativeElement.textContent.trim()).toBe('Nueva categoría');
    expect(tituloEl.nativeElement.getAttribute('tabindex')).toBe('-1');

    // Comprueba foco atrapado con CDK (CdkTrapFocus presente en el diálogo)
    expect(dialogo.injector.get(CdkTrapFocus, null)).toBeTruthy();
  });

  it('proyecta el cuerpo con desplazamiento propio y el pie con los botones', () => {
    const cuerpoEl = fixture.debugElement.query(By.css('.cuerpo-prueba'));
    expect(cuerpoEl).toBeTruthy();

    const contenedorCuerpo = cuerpoEl.nativeElement.parentElement;
    expect(contenedorCuerpo.className).toContain('overflow-y-auto');
    expect(contenedorCuerpo.className).toContain('overscroll-contain');

    const pieEl = fixture.debugElement.query(By.css('.pie-prueba'));
    expect(pieEl).toBeTruthy();
  });

  it('emite cerrar al pulsar el botón de cerrar', () => {
    const botonCerrar = fixture.debugElement.query(By.css('button[aria-label="Cerrar"]'));
    expect(botonCerrar).toBeTruthy();

    botonCerrar.nativeElement.click();
    expect(host.cerradoEmitido).toBe(true);
  });

  it('emite cerrar al pulsar la tecla Escape', () => {
    const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
    window.dispatchEvent(escapeEvent);
    expect(host.cerradoEmitido).toBe(true);
  });

  it('NO emite cerrar ante Escape si hay un diálogo de confirmación abierto (H-01)', () => {
    const confirmService = TestBed.inject(ConfirmService);
    confirmService.confirmar({ titulo: '¿Descartar?', mensaje: 'Prueba' });

    const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
    window.dispatchEvent(escapeEvent);

    expect(host.cerradoEmitido).toBe(false);
    confirmService.cerrar(false);
  });

  it('NO emite cerrar ante Escape si hay un menú abierto dentro de la ventana (H-01)', () => {
    const menuEl = document.createElement('div');
    menuEl.setAttribute('role', 'menu');
    fixture.debugElement.query(By.css('.cuerpo-prueba')).nativeElement.appendChild(menuEl);

    const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
    window.dispatchEvent(escapeEvent);

    expect(host.cerradoEmitido).toBe(false);
    menuEl.remove();
  });

  it('NO emite cerrar ante Escape si hay un overlay del CDK abierto (H-01)', () => {
    const overlayContainer = document.createElement('div');
    overlayContainer.className = 'cdk-overlay-container';
    const pane = document.createElement('div');
    pane.className = 'cdk-overlay-pane';
    overlayContainer.appendChild(pane);
    document.body.appendChild(overlayContainer);

    const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
    window.dispatchEvent(escapeEvent);

    expect(host.cerradoEmitido).toBe(false);
    overlayContainer.remove();
  });

  it('NO emite cerrar ante Escape si hay un diálogo modal role="dialog" o alertdialog abierto (H-02)', () => {
    const dialogEl = document.createElement('div');
    dialogEl.setAttribute('role', 'dialog');
    document.body.appendChild(dialogEl);

    const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
    window.dispatchEvent(escapeEvent);

    expect(host.cerradoEmitido).toBe(false);
    dialogEl.remove();
  });

  it('NO emite cerrar al pulsar en el velo de fondo (RF-195)', () => {
    const velo = fixture.debugElement.query(By.css('.bg-velo'));
    expect(velo).toBeTruthy();

    velo.nativeElement.click();
    expect(host.cerradoEmitido).toBe(false);
  });

  it('muestra el botón de volver solo si mostrarVolver es true y emite volver al pulsar', () => {
    expect(fixture.debugElement.query(By.css('button[aria-label="Volver"]'))).toBeNull();

    host.mostrarVolver.set(true);
    host.textoVolver.set('Volver a Mis categorías');
    fixture.detectChanges();

    const botonVolver = fixture.debugElement.query(
      By.css('button[aria-label="Volver a Mis categorías"]'),
    );
    expect(botonVolver).toBeTruthy();

    botonVolver.nativeElement.click();
    expect(host.volverEmitido).toBe(true);
  });

  it('bloquea el desplazamiento del body y marca el contenido de detrás como inert', () => {
    expect(document.body.style.overflow).toBe('hidden');

    const mainDetras = document.getElementById('contenido-fondo');
    expect(mainDetras?.hasAttribute('inert')).toBe(true);

    // Al desmontar la ventana, se restaura el overflow y se retira inert
    host.mostrar.set(false);
    fixture.detectChanges();

    expect(document.body.style.overflow).toBe('');
    expect(mainDetras?.hasAttribute('inert')).toBe(false);
  });

  it('no marca como inert el contenedor de capas del CDK (.cdk-overlay-container) (H-02)', () => {
    // Simulamos un contenedor de overlay CDK preexistente en document.body
    const cdkOverlayContainer = document.createElement('div');
    cdkOverlayContainer.className = 'cdk-overlay-container';
    document.body.appendChild(cdkOverlayContainer);

    host.mostrar.set(false);
    fixture.detectChanges();

    host.mostrar.set(true);
    fixture.detectChanges();

    expect(cdkOverlayContainer.hasAttribute('inert')).toBe(false);

    // Limpieza
    cdkOverlayContainer.remove();
  });

  it('en móvil sitúa el foco inicial en el título para no abrir el teclado virtual', async () => {
    esEscritorioSignal.set(false);
    host.focoEnPrimerCampo.set(true);
    host.mostrar.set(false);
    fixture.detectChanges();

    host.mostrar.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    const tituloEl = fixture.debugElement.query(By.css('h2'));
    expect(document.activeElement).toBe(tituloEl.nativeElement);
  });

  it('en escritorio con focoEnPrimerCampo sitúa el foco inicial en el primer campo editable', async () => {
    esEscritorioSignal.set(true);
    host.focoEnPrimerCampo.set(true);
    host.mostrar.set(false);
    fixture.detectChanges();

    host.mostrar.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    const inputEl = fixture.debugElement.query(By.css('#campo-prueba'));
    expect(document.activeElement).toBe(inputEl.nativeElement);
  });

  it('restaura el foco al elemento activo previo al cerrarse la ventana', async () => {
    const botonActivador = document.getElementById('boton-activador') as HTMLElement;
    botonActivador.focus();
    expect(document.activeElement).toBe(botonActivador);

    host.mostrar.set(false);
    fixture.detectChanges();

    // Reabrimos guardando el foco previo
    botonActivador.focus();
    host.mostrar.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    // Desmontamos la ventana
    host.mostrar.set(false);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(document.activeElement).toBe(botonActivador);
  });

  it('captura el elemento con foco activo en ngOnInit antes de aplicar inert sobre el fondo (H-04)', () => {
    const botonActivador = document.getElementById('boton-activador') as HTMLElement;
    botonActivador.focus();
    expect(document.activeElement).toBe(botonActivador);

    // Al desmontar y volver a montar, comprobamos que el foco previo se captura antes de volver inerte
    host.mostrar.set(false);
    fixture.detectChanges();

    botonActivador.focus();
    expect(document.activeElement).toBe(botonActivador);

    host.mostrar.set(true);
    fixture.detectChanges();

    // Cuando se cierre la ventana debe devolverse a botonActivador
    host.mostrar.set(false);
    fixture.detectChanges();

    expect(document.activeElement).toBe(botonActivador);
  });

  it('aplica las clases de ancho normal (max-w-190) y ancho extendido (max-w-215)', () => {
    const marco = fixture.debugElement.query(By.css('[role="dialog"]'));
    expect(marco.nativeElement.className).toContain('lg:max-w-190');
    expect(marco.nativeElement.className).not.toContain('lg:max-w-215');

    host.ancho.set('ancho');
    fixture.detectChanges();

    expect(marco.nativeElement.className).toContain('lg:max-w-215');
    expect(marco.nativeElement.className).not.toContain('lg:max-w-190');
  });

  it('teletransporta las acciones de la pantalla al pie fijo de la ventana mediante VentanaPieDirective (DESIGN.md §8.9, H-03)', () => {
    const fixturePie = TestBed.createComponent(TestHostConDirectivaPieComponent);
    fixturePie.detectChanges();

    const pie = fixturePie.nativeElement.querySelector('[data-testid="ventana-pie"]');
    expect(pie).toBeTruthy();
    const btn = pie.querySelector('#btn-pie-teleportado');
    expect(btn).toBeTruthy();
    expect(btn.textContent).toBe('Acción fija');
  });

  it('admite alto natural en móvil (altoNatural) sin cambiar el comportamiento por defecto (T342, DESIGN.md §8.29)', () => {
    const marco = fixture.debugElement.query(By.css('[role="dialog"]'));
    expect(marco.nativeElement.className).toContain('max-h-hoja-movil');
    expect(marco.nativeElement.className).not.toContain('max-h-dvh');

    host.altoNatural.set(true);
    fixture.detectChanges();

    expect(marco.nativeElement.className).toContain('max-h-dvh');
    expect(marco.nativeElement.className).not.toContain('max-h-hoja-movil');
  });

  it('sobre una pantalla que no es la principal deja inert el contenido de detrás y devuelve el foco al cerrar (T342)', async () => {
    const fixturePortada = TestBed.createComponent(TestHostPantallaNoPrincipalComponent);
    fixturePortada.detectChanges();

    const botonInstalar = fixturePortada.nativeElement.querySelector('#boton-instalar') as HTMLElement;
    const seccionPortada = fixturePortada.nativeElement.querySelector('#portada-contenido') as HTMLElement;

    botonInstalar.focus();
    expect(document.activeElement).toBe(botonInstalar);

    fixturePortada.componentInstance.abierta.set(true);
    fixturePortada.detectChanges();
    await fixturePortada.whenStable();

    expect(seccionPortada.hasAttribute('inert')).toBe(true);

    fixturePortada.componentInstance.abierta.set(false);
    fixturePortada.detectChanges();
    await fixturePortada.whenStable();

    expect(seccionPortada.hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(botonInstalar);
  });

  it('admite un tercer ancho estrecho de 480 px en escritorio sin cambiar los anchos existentes (T345, M-01, DESIGN.md §8.29)', () => {
    const marco = fixture.debugElement.query(By.css('[role="dialog"]')).nativeElement as HTMLElement;
    expect(marco.className).toContain('lg:max-w-190');

    host.ancho.set('ancho');
    fixture.detectChanges();
    expect(marco.className).toContain('lg:max-w-215');

    host.ancho.set('estrecho');
    fixture.detectChanges();
    expect(marco.className).toContain('lg:max-w-120');
    expect(marco.className).not.toContain('lg:max-w-190');
    expect(marco.className).not.toContain('lg:max-w-215');
  });
});

@Component({
  standalone: true,
  imports: [VentanaComponent],
  template: `
    <div id="portada-contenido">
      <h1>Punto Claro</h1>
      <button id="boton-instalar" type="button">Instalar la aplicación</button>
    </div>
    @if (abierta()) {
      <app-ventana titulo="Instalar Punto Claro" [altoNatural]="true" (cerrar)="abierta.set(false)">
        <p>Pasos de instalación</p>
      </app-ventana>
    }
  `,
})
class TestHostPantallaNoPrincipalComponent {
  readonly abierta = signal(false);
}

@Component({
  standalone: true,
  imports: [VentanaComponent, VentanaPieDirective],
  template: `
    <app-ventana titulo="Prueba pie directive">
      <div class="cuerpo">
        <ng-template appVentanaPie>
          <button id="btn-pie-teleportado" type="button">Acción fija</button>
        </ng-template>
      </div>
    </app-ventana>
  `,
})
class TestHostConDirectivaPieComponent {}
