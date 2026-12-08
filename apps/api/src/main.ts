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
import { AppModule } from './app.module';
import { validarEntorno } from './config/env';
import { configurarAplicacion } from './config/aplicacion';

async function bootstrap() {
  const config = validarEntorno();
  const app = await NestFactory.create(AppModule.forRoot(config));
  app.enableShutdownHooks();

  configurarAplicacion(app, config);

  const puerto = config.PORT || 3000;
  await app.listen(puerto);
}

void bootstrap();
