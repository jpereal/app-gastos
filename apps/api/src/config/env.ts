export const ZONA_HORARIA_PROCESO = 'Europe/Madrid';
export const DIAS_MARGEN_SESIONES = 30;

export interface ConfiguracionEntorno {
  DATABASE_URL: string;
  DATABASE_URL_UNPOOLED: string;
  JWT_SECRET: string;
  JWT_ACCESS_TTL: string;
  JWT_REFRESH_TTL: string;
  CORS_ORIGIN: string;
  NODE_ENV: string;
  CATALOGOS_MAX_AGE?: string;
  PORT?: string;
  TRUST_PROXY?: string;
  PROCESO_PROGRAMADO_ACTIVO: boolean;
  accessTtlMs: number;
  refreshTtlMs: number;
}

const VARIABLES_OBLIGATORIAS: Array<keyof ConfiguracionEntorno> = [
  'DATABASE_URL',
  'DATABASE_URL_UNPOOLED',
  'JWT_SECRET',
  'JWT_ACCESS_TTL',
  'JWT_REFRESH_TTL',
  'CORS_ORIGIN',
  'NODE_ENV',
];

/**
 * Convierte expresiones de tiempo tipo '15m', '7d', '24h', '60s' o segundos numéricos
 * a milisegundos de forma estricta, siempre mayores que cero (H-06, H-09).
 * Falla de forma ruidosa si el valor no es interpretable.
 */
export function parsearDuracionMs(duracion: string, nombreVariable = 'duración'): number {
  if (!duracion || typeof duracion !== 'string') {
    throw new Error(`La variable de ${nombreVariable} es requerida y debe ser una cadena no vacía`);
  }

  const match = duracion.trim().match(/^(\d+)(d|h|m|s)?$/);
  if (!match) {
    throw new Error(
      `Formato de ${nombreVariable} no válido: "${duracion}". Debe ser un número con unidad (ej. "15m", "7d", "24h", "60s") o segundos`,
    );
  }

  const valor = parseInt(match[1], 10);
  if (valor === 0) {
    throw new Error(
      `Formato de ${nombreVariable} no válido: "${duracion}". La duración debe ser mayor que cero`,
    );
  }

  const unidad = match[2];

  switch (unidad) {
    case 'd':
      return valor * 24 * 60 * 60 * 1000;
    case 'h':
      return valor * 60 * 60 * 1000;
    case 'm':
      return valor * 60 * 1000;
    case 's':
      return valor * 1000;
    default:
      return valor * 1000;
  }
}

export function validarEntorno(env: NodeJS.ProcessEnv = process.env): ConfiguracionEntorno {
  const faltantes: string[] = [];

  for (const variable of VARIABLES_OBLIGATORIAS) {
    const valor = env[variable];
    if (!valor || valor.trim() === '') {
      faltantes.push(variable);
    }
  }

  if (faltantes.length > 0) {
    throw new Error(
      `Faltan variables de entorno obligatorias: ${faltantes.join(', ')}. ` +
        `La aplicación no puede arrancar sin ellas (Principio II, Plan sección 9).`,
    );
  }

  // Validar formato estricto de duraciones obligatorias (H-06)
  const accessTtlMs = parsearDuracionMs(env.JWT_ACCESS_TTL!, 'JWT_ACCESS_TTL');
  const refreshTtlMs = parsearDuracionMs(env.JWT_REFRESH_TTL!, 'JWT_REFRESH_TTL');

  const puerto = env.PORT?.trim();
  if (puerto) {
    const numero = Number(puerto);
    if (!/^\d+$/.test(puerto) || numero < 1 || numero > 65535) {
      throw new Error(
        `Formato de PORT no válido: "${env.PORT}". Debe ser un entero entre 1 y 65535`,
      );
    }
  }

  let procesoProgramadoActivo = true;
  if (env.PROCESO_PROGRAMADO_ACTIVO !== undefined && env.PROCESO_PROGRAMADO_ACTIVO.trim() !== '') {
    const val = env.PROCESO_PROGRAMADO_ACTIVO.trim().toLowerCase();
    if (val === 'true') {
      procesoProgramadoActivo = true;
    } else if (val === 'false') {
      procesoProgramadoActivo = false;
    } else {
      throw new Error(
        `Formato de PROCESO_PROGRAMADO_ACTIVO no válido: "${env.PROCESO_PROGRAMADO_ACTIVO}". Debe ser un valor booleano ("true" o "false")`,
      );
    }
  }

  return {
    DATABASE_URL: env.DATABASE_URL!,
    DATABASE_URL_UNPOOLED: env.DATABASE_URL_UNPOOLED!,
    JWT_SECRET: env.JWT_SECRET!,
    JWT_ACCESS_TTL: env.JWT_ACCESS_TTL!,
    JWT_REFRESH_TTL: env.JWT_REFRESH_TTL!,
    CORS_ORIGIN: env.CORS_ORIGIN!,
    NODE_ENV: env.NODE_ENV!,
    CATALOGOS_MAX_AGE: env.CATALOGOS_MAX_AGE,
    PORT: puerto || undefined,
    TRUST_PROXY: env.TRUST_PROXY,
    PROCESO_PROGRAMADO_ACTIVO: procesoProgramadoActivo,
    accessTtlMs,
    refreshTtlMs,
  };
}
