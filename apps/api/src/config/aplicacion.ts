import type { INestApplication } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import type { ConfiguracionEntorno } from './env';
import { configurarCors } from './cors';
import { sinCacheMiddleware } from '../common/sin-cache.middleware';
import { ErrorFilter } from '../common/error.filter';
import { DecimalInterceptor } from '../common/decimal.interceptor';
import { crearValidationPipe } from '../common/validation.pipe';

/**
 * Configura las cabeceras de seguridad, CORS, middlewares, filtros, interceptores
 * y tuberías globales de la aplicación HTTP.
 */
export function configurarAplicacion(
  app: INestApplication,
  config: Pick<ConfiguracionEntorno, 'TRUST_PROXY' | 'CORS_ORIGIN'>,
): void {
  const expressApp = app.getHttpAdapter().getInstance();
  expressApp.disable('x-powered-by');

  const trustProxyEnv = config.TRUST_PROXY;
  if (trustProxyEnv) {
    const saltos = parseInt(trustProxyEnv, 10);
    expressApp.set('trust proxy', isNaN(saltos) ? trustProxyEnv === 'true' : saltos);
  } else {
    expressApp.set('trust proxy', false);
  }

  app.enableCors(configurarCors(config.CORS_ORIGIN));
  app.use(cookieParser());
  app.use(sinCacheMiddleware);

  app.setGlobalPrefix('api');
  app.useGlobalFilters(new ErrorFilter());
  app.useGlobalInterceptors(new DecimalInterceptor());
  app.useGlobalPipes(crearValidationPipe());
}
