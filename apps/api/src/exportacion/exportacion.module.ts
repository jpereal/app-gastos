import { Module } from '@nestjs/common';
import { ExportacionService } from './exportacion.service';

/**
 * Módulo transversal para la generación de ficheros Excel (D-49, D-50).
 */
@Module({
  providers: [ExportacionService],
  exports: [ExportacionService],
})
export class ExportacionModule {}
