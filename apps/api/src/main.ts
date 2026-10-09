import 'reflect-metadata';
import * as path from 'path';
import * as dotenv from 'dotenv';

// Cargar .env desde la raíz del monorepo
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');

  const puerto = process.env.PORT || 3000;
  await app.listen(puerto);
}

void bootstrap();
