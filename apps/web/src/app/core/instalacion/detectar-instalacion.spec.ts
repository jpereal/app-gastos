import { describe, it, expect } from 'vitest';
import { detectarInstalacion, type ContextoDeteccionInstalacion } from './detectar-instalacion';

const UA_ANDROID_MOVIL =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const UA_ANDROID_TABLETA =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const UA_IPHONE_SAFARI =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const UA_IPHONE_CHROME =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1';
const UA_IPHONE_FIREFOX =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/133.0 Mobile/15E148 Safari/605.1.15';
const UA_IPAD_CLASICO =
  'Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1';
const UA_MAC_DESKTOP =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15';
const UA_WINDOWS_DESKTOP =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const UA_LINUX_DESKTOP =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function crearContexto(
  parcial: Partial<ContextoDeteccionInstalacion>,
): ContextoDeteccionInstalacion {
  return {
    agenteUsuario: UA_WINDOWS_DESKTOP,
    maxTouchPoints: 0,
    usandoInstalada: false,
    instalacionDisponible: false,
    constaInstalada: false,
    ...parcial,
  };
}

describe('T340 · detectarInstalacion (RF-234, RF-235, RF-236, D-66)', () => {
  describe('filas de la tabla de D-66', () => {
    it('fila 1: usándose instalada devuelve oculto en cualquier dispositivo', () => {
      expect(
        detectarInstalacion(crearContexto({ agenteUsuario: UA_ANDROID_MOVIL, usandoInstalada: true })),
      ).toBe('oculto');
      expect(
        detectarInstalacion(crearContexto({ agenteUsuario: UA_IPHONE_SAFARI, usandoInstalada: true })),
      ).toBe('oculto');
      expect(
        detectarInstalacion(
          crearContexto({
            agenteUsuario: UA_MAC_DESKTOP,
            maxTouchPoints: 5,
            usandoInstalada: true,
          }),
        ),
      ).toBe('oculto');
      expect(
        detectarInstalacion(
          crearContexto({ agenteUsuario: UA_WINDOWS_DESKTOP, usandoInstalada: true }),
        ),
      ).toBe('oculto');
    });

    it('fila 2: iPhone o iPad devuelve pasos-apple', () => {
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_IPHONE_SAFARI }))).toBe(
        'pasos-apple',
      );
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_IPAD_CLASICO }))).toBe(
        'pasos-apple',
      );
    });

    it('fila 3: Android ya instalada devuelve oculto incluso si hubiera evento disponible', () => {
      expect(
        detectarInstalacion(
          crearContexto({
            agenteUsuario: UA_ANDROID_MOVIL,
            constaInstalada: true,
            instalacionDisponible: true,
          }),
        ),
      ).toBe('oculto');
    });

    it('fila 4: Android con instalación disponible devuelve lanzar', () => {
      expect(
        detectarInstalacion(
          crearContexto({ agenteUsuario: UA_ANDROID_MOVIL, instalacionDisponible: true }),
        ),
      ).toBe('lanzar');
    });

    it('fila 5: Android con instalación aún no disponible devuelve pasos-android', () => {
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_ANDROID_MOVIL }))).toBe(
        'pasos-android',
      );
    });

    it('fila 6: cualquier ordenador devuelve oculto aunque haya instalación disponible', () => {
      expect(
        detectarInstalacion(
          crearContexto({ agenteUsuario: UA_WINDOWS_DESKTOP, instalacionDisponible: true }),
        ),
      ).toBe('oculto');
      expect(
        detectarInstalacion(
          crearContexto({ agenteUsuario: UA_LINUX_DESKTOP, instalacionDisponible: true }),
        ),
      ).toBe('oculto');
    });
  });

  describe('casos específicos del criterio de terminación', () => {
    it('iPad que se presenta como Mac (Macintosh con maxTouchPoints > 1) devuelve pasos-apple', () => {
      expect(
        detectarInstalacion(crearContexto({ agenteUsuario: UA_MAC_DESKTOP, maxTouchPoints: 5 })),
      ).toBe('pasos-apple');
    });

    it('Mac sin pantalla táctil devuelve oculto', () => {
      expect(
        detectarInstalacion(crearContexto({ agenteUsuario: UA_MAC_DESKTOP, maxTouchPoints: 0 })),
      ).toBe('oculto');
    });

    it('ordenador táctil con Windows devuelve oculto', () => {
      expect(
        detectarInstalacion(
          crearContexto({
            agenteUsuario: UA_WINDOWS_DESKTOP,
            maxTouchPoints: 10,
            instalacionDisponible: true,
          }),
        ),
      ).toBe('oculto');
    });

    it('Chrome y Firefox en iPhone devuelven pasos-apple', () => {
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_IPHONE_CHROME }))).toBe(
        'pasos-apple',
      );
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_IPHONE_FIREFOX }))).toBe(
        'pasos-apple',
      );
    });

    it('tableta Android devuelve lanzar si está disponible y pasos-android si no', () => {
      expect(
        detectarInstalacion(
          crearContexto({ agenteUsuario: UA_ANDROID_TABLETA, instalacionDisponible: true }),
        ),
      ).toBe('lanzar');
      expect(
        detectarInstalacion(
          crearContexto({ agenteUsuario: UA_ANDROID_TABLETA, instalacionDisponible: false }),
        ),
      ).toBe('pasos-android');
    });
  });
});
