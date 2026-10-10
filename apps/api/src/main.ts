import 'reflect-metadata';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

// Cargar .env desde la raíz del monorepo de forma independiente del directorio de trabajo y del árbol de salida
function buscarRaizMonorepo(desde: string): string {
  let dir = desde;
  while (dir !== path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, 'pnpm-workspace.yaml'))) {
      return dir;
    }
    dir = path.dirname(dir);
  }
  return path.resolve(desde, '../../../');
}

dotenv.config({ path: path.resolve(buscarRaizMonorepo(__dirname), '.env') });

import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { validarEntorno } from './config/env';
import { ErrorFilter } from './common/error.filter';
import { DecimalInterceptor } from './common/decimal.interceptor';
import { crearValidationPipe } from './common/validation.pipe';
import { configurarCors } from './config/cors';

async function bootstrap() {
  const config = validarEntorno();
  const app = await NestFactory.create(AppModule);

  app.enableCors(configurarCors(config.CORS_ORIGIN));
  app.use(cookieParser());

  app.setGlobalPrefix('api');
  app.useGlobalFilters(new ErrorFilter());
  app.useGlobalInterceptors(new DecimalInterceptor());
  app.useGlobalPipes(crearValidationPipe());

  const puerto = config.PORT || 3000;
  await app.listen(puerto);
}

void bootstrap();
