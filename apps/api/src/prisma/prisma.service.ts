import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * Servicio de base de datos Prisma (T013, Principio II, N-02).
 * La conexión se establece durante el ciclo de vida onModuleInit(). Si la base de datos
 * es inalcanzable al arrancar, la aplicación detiene el inicio de forma ruidosa (Principio II),
 * por lo que el estado bbdd: "error" en GET /api/health solo es alcanzable ante interrupciones
 * ocurridas tras un arranque exitoso.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
