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
      `La aplicación no puede arrancar sin ellas (Principio II, Plan sección 9).`
    );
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
    PORT: env.PORT,
  };
}
