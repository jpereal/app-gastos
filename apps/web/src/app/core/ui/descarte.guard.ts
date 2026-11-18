import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanDeactivateFn,
  RouterStateSnapshot,
} from '@angular/router';

import { ConfirmService } from './confirm.service';

/**
 * Interfaz común para componentes con formulario dentro de ventanas modales (RN-024, D-42).
 * Devuelve true si algún campo difiere de su valor inicial/guardado.
 * Opcionalmente indica si la navegación actual se debe a un guardado completado con éxito
 * (en cuyo caso la salida nunca debe pedir confirmación).
 */
export interface TieneCambiosSinGuardar {
  tieneCambiosSinGuardar(): boolean;
  guardadoExitoso?: () => boolean;
}

/**
 * Guardián canDeactivate para evitar la pérdida accidental de cambios no guardados (RF-196, RN-024, D-42).
 *
 * Reglas:
 * 1. Si la navegación se dirige a rutas de autenticación (ej. /login o /registro tras caducidad de sesión, RF-028, RN-010),
 *    permite la salida sin preguntar.
 * 2. Si el componente indica que se ha guardado con éxito o guardado en curso, permite la salida sin preguntar.
 * 3. Si el componente no tiene cambios sin guardar (tieneCambiosSinGuardar() === false), permite la salida.
 * 4. Si hay cambios sin guardar, pregunta mediante ConfirmService con los textos de DESIGN.md §8.10:
 *    - Título: «¿Descartar los cambios?»
 *    - Mensaje: «Lo que has escrito no se guardará.»
 *    - Botón cancelar: «Seguir editando»
 *    - Botón confirmar: «Descartar»
 *    - Tipo: 'normal'
 *    Devuelve true si el usuario confirma («Descartar»), o false si elige «Seguir editando».
 */
export const descarteGuard: CanDeactivateFn<TieneCambiosSinGuardar> = async (
  component: TieneCambiosSinGuardar | null | undefined,
  _currentRoute: ActivatedRouteSnapshot,
  _currentState: RouterStateSnapshot,
  nextState?: RouterStateSnapshot,
): Promise<boolean> => {
  // Si no hay componente o no está inicializado, no hay cambios que proteger
  if (!component) {
    return true;
  }

  // Regla 1: La navegación hacia fuera de la sesión (ej. portada /, /login o /registro tras caducidad de sesión,
  // cierre de sesión o baja de cuenta, RF-028, RN-010, RF-197, D-42) no pregunta
  const destinoUrl = nextState?.url ?? '';
  const destinoBase = destinoUrl.split('?')[0];
  if (
    destinoBase === '' ||
    destinoBase === '/' ||
    destinoBase === '/login' ||
    destinoBase === '/registro'
  ) {
    return true;
  }

  // Regla 2: La navegación tras guardar con éxito no pregunta (D-42)
  if (
    typeof component.guardadoExitoso === 'function' &&
    component.guardadoExitoso()
  ) {
    return true;
  }

  // Regla 3: Si no hay cambios sin guardar, deja pasar
  if (
    typeof component.tieneCambiosSinGuardar !== 'function' ||
    !component.tieneCambiosSinGuardar()
  ) {
    return true;
  }

  // Regla 4: Pregunta antes de descartar cambios según DESIGN.md §8.10
  const confirmService = inject(ConfirmService);
  return await confirmService.confirmar({
    titulo: '¿Descartar los cambios?',
    mensaje: 'Lo que has escrito no se guardará.',
    textoConfirmar: 'Descartar',
    textoCancelar: 'Seguir editando',
    tipo: 'normal',
  });
};
