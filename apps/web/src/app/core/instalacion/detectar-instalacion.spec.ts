import { describe, it, expect } from 'vitest';
import { detectarInstalacion, type ContextoDeteccionInstalacion } from './detectar-instalacion';

const UA_ANDROID_MOVIL =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const UA_ANDROID_TABLETA =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const UA_ANDROID_SAMSUNG =
  'Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36';
const UA_ANDROID_FIREFOX =
  'Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0';
const UA_ANDROID_EDGE =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 EdgA/131.0.2903.87';
const UA_ANDROID_OPERA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 OPR/86.2.4547.82665';
const UA_ANDROID_XIAOMI =
  'Mozilla/5.0 (Linux; U; Android 14; es-es; 2311DRK48G) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/112.0.5615.136 Mobile Safari/537.36 XiaoMi/MiuiBrowser/14.22.0-gn';
const UA_ANDROID_WEBVIEW =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP2A.240905.003; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.135 Mobile Safari/537.36';
const UA_IPHONE_SAFARI =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const UA_IPHONE_CHROME =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1';
const UA_IPHONE_FIREFOX =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/133.0 Mobile/15E148 Safari/605.1.15';
const UA_IPHONE_EDGE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 EdgiOS/131.2903.77 Mobile/15E148 Safari/605.1.15';
const UA_IPHONE_WEBVIEW =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22B83 [FBAN/FBIOS;FBAV/490.0.0.0.0]';
const UA_IPAD_CLASICO =
  'Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1';
const UA_IPAD_COMO_MAC_CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1';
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

describe('T340 / T372 · detectarInstalacion (RF-234, RF-235, RF-236, D-66 revisión 7.1.0)', () => {
  describe('filas de la tabla revisada de D-66', () => {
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

    it('fila 2: iPhone o iPad con otro navegador devuelve pasos-apple-otro', () => {
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_IPHONE_CHROME }))).toBe(
        'pasos-apple-otro',
      );
    });

    it('fila 3: iPhone o iPad con Safari devuelve pasos-apple', () => {
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_IPHONE_SAFARI }))).toBe(
        'pasos-apple',
      );
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_IPAD_CLASICO }))).toBe(
        'pasos-apple',
      );
    });

    it('fila 4: Android ya instalada devuelve oculto incluso si hubiera evento disponible', () => {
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

    it('fila 5: Android con instalación disponible devuelve lanzar en cualquier navegador', () => {
      expect(
        detectarInstalacion(
          crearContexto({ agenteUsuario: UA_ANDROID_MOVIL, instalacionDisponible: true }),
        ),
      ).toBe('lanzar');
      expect(
        detectarInstalacion(
          crearContexto({ agenteUsuario: UA_ANDROID_SAMSUNG, instalacionDisponible: true }),
        ),
      ).toBe('lanzar');
    });

    it('fila 6: Android con Samsung Internet sin instalación disponible devuelve pasos-samsung', () => {
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_ANDROID_SAMSUNG }))).toBe(
        'pasos-samsung',
      );
    });

    it('fila 7: Android con otro navegador devuelve pasos-android-otro', () => {
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_ANDROID_FIREFOX }))).toBe(
        'pasos-android-otro',
      );
    });

    it('fila 8: Android con Chrome sin instalación disponible devuelve pasos-android', () => {
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_ANDROID_MOVIL }))).toBe(
        'pasos-android',
      );
    });

    it('fila 9: cualquier ordenador devuelve oculto aunque haya instalación disponible', () => {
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

  describe('casos específicos de T340 y T372', () => {
    it('iPad que se presenta como Mac (Macintosh con maxTouchPoints > 1) en Safari devuelve pasos-apple', () => {
      expect(
        detectarInstalacion(crearContexto({ agenteUsuario: UA_MAC_DESKTOP, maxTouchPoints: 5 })),
      ).toBe('pasos-apple');
    });

    it('Chrome en un iPad que se presenta como Mac devuelve pasos-apple-otro', () => {
      expect(
        detectarInstalacion(
          crearContexto({ agenteUsuario: UA_IPAD_COMO_MAC_CHROME, maxTouchPoints: 5 }),
        ),
      ).toBe('pasos-apple-otro');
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

    it('Chrome, Firefox y Edge en iPhone devuelven pasos-apple-otro', () => {
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_IPHONE_CHROME }))).toBe(
        'pasos-apple-otro',
      );
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_IPHONE_FIREFOX }))).toBe(
        'pasos-apple-otro',
      );
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_IPHONE_EDGE }))).toBe(
        'pasos-apple-otro',
      );
    });

    it('navegador dentro de otra aplicación en iPhone (sin Version/) devuelve pasos-apple-otro', () => {
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_IPHONE_WEBVIEW }))).toBe(
        'pasos-apple-otro',
      );
    });

    it('navegador dentro de otra aplicación en Android (; wv)) devuelve pasos-android-otro', () => {
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_ANDROID_WEBVIEW }))).toBe(
        'pasos-android-otro',
      );
    });

    it('Firefox, Edge, Opera y Xiaomi en Android devuelven pasos-android-otro', () => {
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_ANDROID_FIREFOX }))).toBe(
        'pasos-android-otro',
      );
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_ANDROID_EDGE }))).toBe(
        'pasos-android-otro',
      );
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_ANDROID_OPERA }))).toBe(
        'pasos-android-otro',
      );
      expect(detectarInstalacion(crearContexto({ agenteUsuario: UA_ANDROID_XIAOMI }))).toBe(
        'pasos-android-otro',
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
