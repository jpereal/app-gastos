import { Agrupacion } from '@gastos/shared';

import { fechaLocalAIso, isoAFechaLocal, obtenerFechaHoy } from './fechas';

/**
 * Tipos de temporalidad admitidos en la interfaz de usuario (DESIGN.md §8.6).
 */
export type Temporalidad = 'trimestral' | 'mensual' | 'diaria';

/**
 * Temporalidad flexible que acepta tanto los nombres de la interfaz como las agrupaciones del API.
 */
export type TemporalidadAnalisis = Temporalidad | Agrupacion;

/**
 * Parámetros de consulta calculados para las llamadas de análisis (RN-026, D-46, openapi.yaml).
 */
export interface VentanaAnalisis {
  desde: string;
  hasta: string;
  agrupar: Agrupacion;
}

/**
 * Calcula la ventana temporal de análisis para el balance y reparto según RN-026 y D-46.
 *
 * Reglas de RN-026:
 * - Trimestral: 6 últimos trimestres naturales (desde el 1.er día de hace 5 trimestres hasta hoy).
 * - Mensual: 12 últimos meses naturales (desde el día 1 de hace 11 meses hasta hoy).
 * - Diaria: 30 últimos días (desde hace 29 días hasta hoy).
 *
 * Es una función pura sobre fechas del dispositivo sin pasar jamás por UTC ni conversión a ISO estándar con desfase (D-40, D-46).
 *
 * @param temporalidad Temporalidad seleccionada ('trimestral'/'trimestre', 'mensual'/'mes', 'diaria'/'dia').
 * @param diaDispositivo Fecha actual del dispositivo en formato ISO 'YYYY-MM-DD' (por defecto hoy).
 */
export function calcularVentanaAnalisis(
  temporalidad: TemporalidadAnalisis,
  diaDispositivo: string = obtenerFechaHoy(),
): VentanaAnalisis {
  const fechaObj = isoAFechaLocal(diaDispositivo);
  if (!fechaObj) {
    throw new Error(`Fecha de dispositivo no válida: ${diaDispositivo}`);
  }

  const hasta = diaDispositivo;
  const anio = fechaObj.getFullYear();
  const mes = fechaObj.getMonth() + 1; // 1 a 12

  if (temporalidad === 'trimestral' || temporalidad === 'trimestre') {
    const trimestreActual = Math.floor((mes - 1) / 3) + 1; // 1, 2, 3 o 4
    // Hace 5 trimestres:
    const trimestreRelativo = trimestreActual - 1 - 5; // offset respecto al año actual
    const anioDestino = anio + Math.floor(trimestreRelativo / 4);
    const trimestreDestinoIndex = ((trimestreRelativo % 4) + 4) % 4; // 0, 1, 2, 3
    const mesDestino = trimestreDestinoIndex * 3 + 1; // 1, 4, 7, 10
    const mesDestinoStr = String(mesDestino).padStart(2, '0');
    const desde = `${anioDestino}-${mesDestinoStr}-01`;

    return {
      desde,
      hasta,
      agrupar: 'trimestre',
    };
  }

  if (temporalidad === 'mensual' || temporalidad === 'mes') {
    // Hace 11 meses:
    const mesIndex = mes - 1; // 0..11
    const mesIndexDestino = mesIndex - 11;
    const anioDestino = anio + Math.floor(mesIndexDestino / 12);
    const mesDestino = ((mesIndexDestino % 12) + 12) % 12 + 1;
    const mesDestinoStr = String(mesDestino).padStart(2, '0');
    const desde = `${anioDestino}-${mesDestinoStr}-01`;

    return {
      desde,
      hasta,
      agrupar: 'mes',
    };
  }

  // Diaria (los últimos 30 días = hoy - 29 días)
  fechaObj.setDate(fechaObj.getDate() - 29);
  const desde = fechaLocalAIso(fechaObj);

  return {
    desde,
    hasta,
    agrupar: 'dia',
  };
}
