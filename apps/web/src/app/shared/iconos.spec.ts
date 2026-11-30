import { describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { CODIGOS_ICONO } from '@gastos/shared';

import {
  ICONO_POR_DEFECTO,
  ICONOS,
  ICONOS_CATEGORIA,
  ICONOS_DEL_SISTEMA,
  ICONOS_GENERICOS,
  ICONOS_INTERFAZ,
  ICONOS_V5_PHOSPHOR,
  IconoComponent,
  obtenerIcono,
  obtenerIconoCategoria,
  obtenerIconoInterfaz,
} from './iconos';

describe('iconos (T136, T230, RF-051, RN-018, DESIGN.md §12, plan.md §4.2, D-37)', () => {
  it('las claves de la constante ICONOS coinciden exactamente con CODIGOS_ICONO de icono.ts (34 iconos)', () => {
    const clavesNumericas = Object.keys(ICONOS)
      .map(Number)
      .sort((a, b) => a - b);

    expect(clavesNumericas).toHaveLength(34);
    expect(clavesNumericas).toEqual([...CODIGOS_ICONO]);
  });

  it('cada uno de los 34 iconos contiene SVG de Phosphor válido, viewBox 256x256 y nombre descriptivo', () => {
    for (const cod of CODIGOS_ICONO) {
      const icono = ICONOS[cod];
      expect(icono).toBeDefined();
      expect(icono.nombre).toBeTruthy();
      expect(icono.viewBox).toBe('0 0 256 256');
      expect(icono.paths).toMatch(/<(path|circle|line|polyline|polygon|rect)/);
    }
  });

  it('el icono de Inmuebles (código 24) corresponde a key de Phosphor sobre lienzo 256x256 (DESIGN.md §12.1, D-37)', () => {
    const iconoInmuebles = ICONOS[24];
    expect(iconoInmuebles).toBeDefined();
    expect(iconoInmuebles.nombre).toBe('Inmuebles');
    expect(iconoInmuebles.viewBox).toBe('0 0 256 256');
    expect(iconoInmuebles.paths).toContain('<path');
  });

  it('la etiqueta de Ventas (código 28) no contiene ningún símbolo de moneda (€, $, etc.) (DESIGN.md §12.1)', () => {
    const iconoVentas = ICONOS[28];
    expect(iconoVentas).toBeDefined();
    expect(iconoVentas.paths).not.toMatch(/[€$£¥]/);
    expect(iconoVentas.nombre).not.toMatch(/[€$£¥]/);
  });

  it('devuelve el icono por defecto cuando el código no existe, es nulo o indefinido (RF-051)', () => {
    expect(obtenerIcono(null)).toBe(ICONO_POR_DEFECTO);
    expect(obtenerIcono(undefined)).toBe(ICONO_POR_DEFECTO);
    expect(obtenerIcono(999999)).toBe(ICONO_POR_DEFECTO);
    expect(ICONO_POR_DEFECTO.nombre).toBe('Recibo');
    expect(ICONO_POR_DEFECTO.viewBox).toBe('0 0 256 256');
  });

  it('los alias de retrocompatibilidad funcionan idénticamente', () => {
    expect(ICONOS_CATEGORIA).toBe(ICONOS);
    expect(obtenerIconoCategoria).toBe(obtenerIcono);
  });

  it('ICONOS_DEL_SISTEMA contiene exactamente los 22 iconos del sistema y ICONOS_GENERICOS los 12 genéricos (DESIGN.md §12.1)', () => {
    expect(ICONOS_DEL_SISTEMA).toHaveLength(22);
    expect(ICONOS_GENERICOS).toHaveLength(12);
    expect(ICONOS_DEL_SISTEMA.length + ICONOS_GENERICOS.length).toBe(34);
    for (const item of [...ICONOS_DEL_SISTEMA, ...ICONOS_GENERICOS]) {
      expect(item.codIcono).toBeGreaterThan(0);
      expect(item.nombre).toBeTruthy();
      expect(item.viewBox).toBe('0 0 256 256');
      expect(item.paths).toContain('<');
    }
  });

  it('no utiliza emojis como iconos', () => {
    const todosLosIconos = [
      ICONO_POR_DEFECTO,
      ...Object.values(ICONOS),
      ...Object.values(ICONOS_INTERFAZ),
    ];

    for (const icono of todosLosIconos) {
      expect(icono.paths).toMatch(/<(path|circle|line|polyline|polygon|rect)/);
      expect(icono.paths).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
    }
  });

  it('los iconos de interfaz de DESIGN.md §12.2 y extensiones están presentes en ICONOS_INTERFAZ con claves en castellano', () => {
    const requeridos = [
      'ingreso', 'gasto', 'anadir', 'cerrar', 'volver', 'volver-arriba',
      'buscar', 'filtros', 'editar', 'duplicar', 'eliminar', 'mas-acciones', 'desplegar',
      'anterior', 'ir-a', 'opcion-elegida', 'fecha', 'cambiar-password', 'perfil', 'cerrar-sesion',
      'mis-categorias', 'grafico', 'datos-privados',
      'recurrente', 'pausar', 'reanudar', 'reparto-sin-datos',
    ];

    expect(Object.keys(ICONOS_INTERFAZ)).toHaveLength(27);
    expect(Object.keys(ICONOS_INTERFAZ).sort()).toEqual([...requeridos].sort());

    for (const clave of requeridos) {
      const icono = obtenerIconoInterfaz(clave);
      expect(icono).not.toBeNull();
      expect(icono?.paths).toContain('<path');
      expect(icono?.viewBox).toBe('0 0 256 256');
    }
  });

  it('incluye los iconos nuevos de la V5 (arrows-clockwise, pause, play, chart-pie-slice) y mantiene chart-bar (T292, D-37)', () => {
    // 1. arrows-clockwise (Mis recurrentes, recurrente, movimiento generado)
    const recurrente = ICONOS_V5_PHOSPHOR['arrows-clockwise'];
    expect(recurrente).toBeDefined();
    expect(recurrente.paths).toContain('<path');
    expect(recurrente.viewBox).toBe('0 0 256 256');
    expect(obtenerIconoInterfaz('arrows-clockwise')).toBe(ICONOS_INTERFAZ['recurrente']);

    // 2. pause (Pausar)
    const pausar = ICONOS_V5_PHOSPHOR['pause'];
    expect(pausar).toBeDefined();
    expect(pausar.paths).toContain('<path');
    expect(pausar.viewBox).toBe('0 0 256 256');
    expect(obtenerIconoInterfaz('pause')).toBe(ICONOS_INTERFAZ['pausar']);

    // 3. play (Reanudar)
    const reanudar = ICONOS_V5_PHOSPHOR['play'];
    expect(reanudar).toBeDefined();
    expect(reanudar.paths).toContain('<path');
    expect(reanudar.viewBox).toBe('0 0 256 256');
    expect(obtenerIconoInterfaz('play')).toBe(ICONOS_INTERFAZ['reanudar']);

    // 4. chart-pie-slice (Reparto sin datos)
    const repartoSinDatos = ICONOS_V5_PHOSPHOR['chart-pie-slice'];
    expect(repartoSinDatos).toBeDefined();
    expect(repartoSinDatos.paths).toContain('<path');
    expect(repartoSinDatos.viewBox).toBe('0 0 256 256');
    expect(obtenerIconoInterfaz('chart-pie-slice')).toBe(ICONOS_INTERFAZ['reparto-sin-datos']);

    // 5. chart-bar sigue en la constante aunque no se use en la V5 (T292)
    const grafico = ICONOS_INTERFAZ['grafico'];
    expect(grafico).toBeDefined();
    expect(grafico.nombre).toBe('Hueco de gráfico');
    expect(grafico.paths).toContain('<path');
    expect(grafico.viewBox).toBe('0 0 256 256');
  });

  it('obtenerIconoInterfaz solo resuelve claves canónicas en castellano y devuelve null ante nombres desconocidos o en inglés (M-01, M-33)', () => {
    expect(obtenerIconoInterfaz('duplicar')).toBe(ICONOS_INTERFAZ['duplicar']);
    expect(obtenerIconoInterfaz('desplegar')).toBe(ICONOS_INTERFAZ['desplegar']);
    expect(obtenerIconoInterfaz('anterior')).toBe(ICONOS_INTERFAZ['anterior']);
    expect(obtenerIconoInterfaz('ingreso')).toBe(ICONOS_INTERFAZ['ingreso']);
    expect(obtenerIconoInterfaz('gasto')).toBe(ICONOS_INTERFAZ['gasto']);

    expect(obtenerIconoInterfaz('copy')).toBeNull();
    expect(obtenerIconoInterfaz('caret-down')).toBeNull();
    expect(obtenerIconoInterfaz('arrow-down-left')).toBeNull();
    expect(obtenerIconoInterfaz('icono-inexistente')).toBeNull();
  });

  it('IconoComponent pinta iconos con relleno (fill="currentColor") y viewBox 256x256 (D-37)', async () => {
    await TestBed.configureTestingModule({
      imports: [IconoComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(IconoComponent);
    fixture.componentRef.setInput('codIcono', 1);
    await fixture.whenStable();

    const svg = (fixture.nativeElement as HTMLElement).querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute('fill')).toBe('currentColor');
    expect(svg?.getAttribute('viewBox')).toBe('0 0 256 256');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
  });
});
