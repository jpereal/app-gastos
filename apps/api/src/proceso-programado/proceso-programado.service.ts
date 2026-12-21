import { Inject, Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { RecurrentesService } from '../recurrentes/recurrentes.service';
import { RefreshService } from '../auth/refresh.service';
import { AuthService } from '../auth/auth.service';
import { EnlacesService } from '../auth/enlaces.service';
import { CONFIGURACION_ENTORNO } from '../config/config.module';
import {
  type ConfiguracionEntorno,
  DIAS_MARGEN_SESIONES,
  ZONA_HORARIA_PROCESO,
} from '../config/env';

export interface ResultadoRecurrentes {
  recurrentesProcesados: number;
  movimientosGenerados: number;
  recurrentesTerminados: number;
}

export interface ResultadoLimpieza {
  familias: number;
  tokens: number;
}

export const DIAS_CUENTAS_SIN_VERIFICAR = 7;
export const DIAS_MARGEN_ENLACES = 1;

export interface ResultadoProceso {
  hoy: string;
  recurrentes?: ResultadoRecurrentes;
  limpieza?: ResultadoLimpieza;
  cuentasSinVerificarEliminadas?: number;
  enlacesEliminados?: number;
  errorRecurrentes?: string;
  errorLimpieza?: string;
  errorCuentasSinVerificar?: string;
  errorEnlaces?: string;
}

/**
 * Servicio del proceso programado (D-45, D-47, D-48, RF-200, RF-215).
 * Genera diariamente los movimientos de los recurrentes y limpia las sesiones muertas.
 */
@Injectable()
export class ProcesoProgramadoService implements OnApplicationBootstrap {
  private readonly logger = new Logger(ProcesoProgramadoService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly recurrentesService: RecurrentesService,
    private readonly refreshService: RefreshService,
    private readonly authService: AuthService,
    private readonly enlacesService: EnlacesService,
    @Inject(CONFIGURACION_ENTORNO)
    private readonly config: ConfiguracionEntorno,
  ) {}

  /**
   * Ejecución al arrancar la aplicación (D-45, RN-029).
   * Si la API estuvo parada a las 00:15, recupera los movimientos y limpiezas pendientes.
   */
  async onApplicationBootstrap(): Promise<void> {
    if (!this.config.PROCESO_PROGRAMADO_ACTIVO) {
      this.logger.log(
        'Proceso programado inactivo por configuración (PROCESO_PROGRAMADO_ACTIVO=false). No se ejecuta al arrancar.',
      );
      return;
    }
    this.logger.log('Ejecutando proceso programado al arrancar la aplicación...');
    try {
      await this.ejecutarProceso();
    } catch (error) {
      // Un fallo al arrancar no tumba la API
      this.logger.error(
        `Error inesperado en proceso programado al arrancar: ${error instanceof Error ? error.message : String(error)}`,
        error instanceof Error ? error.stack : undefined,
      );
    }
  }

  /**
   * Tarea diaria a las 00:15 de España (D-45, RF-200, RF-215).
   */
  @Cron('15 0 * * *', { timeZone: 'Europe/Madrid' })
  async ejecutarCron(): Promise<void> {
    if (!this.config.PROCESO_PROGRAMADO_ACTIVO) {
      return;
    }
    await this.ejecutarProceso();
  }

  /**
   * Obtiene la fecha «hoy» en la base de datos según la hora de España (D-47, RN-028).
   */
  async obtenerHoy(): Promise<string> {
    const filas = await this.prisma.$queryRaw<{ hoy: string }[]>`
      SELECT to_char((now() AT TIME ZONE 'Europe/Madrid')::date, 'YYYY-MM-DD') AS hoy
    `;
    return filas[0].hoy;
  }

  /**
   * Ejecuta el proceso programado completo: primero recurrentes, después limpieza de sesiones (D-45).
   * Cada tarea en su propio try/catch; un fallo no impide la otra ni tumba la API.
   * Sin datos personales en los logs (Principio IV, Principio I).
   */
  async ejecutarProceso(hoy?: string): Promise<ResultadoProceso> {
    const correlacion = randomUUID();
    const fechaHoy = hoy ?? (await this.obtenerHoy());

    this.logger.log(
      `[${correlacion}] Iniciando proceso programado (hoy: ${fechaHoy}, zona: ${ZONA_HORARIA_PROCESO})`,
    );

    let resRecurrentes: ResultadoRecurrentes | undefined;
    let errorRecurrentes: string | undefined;

    try {
      resRecurrentes = await this.ejecutarGeneracionRecurrentes(fechaHoy, correlacion);
    } catch (error) {
      errorRecurrentes = error instanceof Error ? error.message : String(error);
      this.logger.error(
        `[${correlacion}] Error en la tarea de generación de recurrentes: ${errorRecurrentes}`,
        error instanceof Error ? error.stack : undefined,
      );
    }

    let resLimpieza: ResultadoLimpieza | undefined;
    let errorLimpieza: string | undefined;

    try {
      resLimpieza = await this.ejecutarLimpiezaSesiones(correlacion);
    } catch (error) {
      errorLimpieza = error instanceof Error ? error.message : String(error);
      this.logger.error(
        `[${correlacion}] Error en la tarea de limpieza de sesiones: ${errorLimpieza}`,
        error instanceof Error ? error.stack : undefined,
      );
    }

    let resCuentasSinVerificar: number | undefined;
    let errorCuentasSinVerificar: string | undefined;

    try {
      resCuentasSinVerificar = await this.ejecutarBorradoCuentasSinVerificar(correlacion);
    } catch (error) {
      errorCuentasSinVerificar = error instanceof Error ? error.message : String(error);
      this.logger.error(
        `[${correlacion}] Error en el borrado de cuentas sin verificar: ${errorCuentasSinVerificar}`,
        error instanceof Error ? error.stack : undefined,
      );
    }

    let resEnlaces: number | undefined;
    let errorEnlaces: string | undefined;

    try {
      resEnlaces = await this.ejecutarLimpiezaEnlaces(correlacion);
    } catch (error) {
      errorEnlaces = error instanceof Error ? error.message : String(error);
      this.logger.error(
        `[${correlacion}] Error en la limpieza de enlaces caducados: ${errorEnlaces}`,
        error instanceof Error ? error.stack : undefined,
      );
    }

    this.logger.log(
      `[${correlacion}] Fin del proceso programado. Recuentos: ${resRecurrentes?.movimientosGenerados ?? 0} movimientos generados, ` +
        `${resRecurrentes?.recurrentesTerminados ?? 0} recurrentes terminados, ` +
        `${resLimpieza?.familias ?? 0} familias de sesiones eliminadas, ` +
        `${resCuentasSinVerificar ?? 0} cuentas sin verificar eliminadas, ` +
        `${resEnlaces ?? 0} enlaces caducados eliminados.`,
    );

    return {
      hoy: fechaHoy,
      recurrentes: resRecurrentes,
      limpieza: resLimpieza,
      cuentasSinVerificarEliminadas: resCuentasSinVerificar,
      enlacesEliminados: resEnlaces,
      errorRecurrentes,
      errorLimpieza,
      errorCuentasSinVerificar,
      errorEnlaces,
    };
  }

  /**
   * Genera los movimientos pendientes para la fecha dada (D-47, RF-215, RN-028, RN-029).
   */
  async ejecutarGeneracionRecurrentes(
    hoy?: string,
    correlacion?: string,
  ): Promise<ResultadoRecurrentes> {
    const corr = correlacion ?? randomUUID();
    const fechaHoy = hoy ?? (await this.obtenerHoy());

    this.logger.log(
      `[${corr}] Generando movimientos recurrentes pendientes para la fecha ${fechaHoy}`,
    );

    const resultado = await this.recurrentesService.generarPendientes(fechaHoy);

    this.logger.log(
      `[${corr}] Generación de recurrentes finalizada: ${resultado.movimientosGenerados} movimientos generados, ` +
        `${resultado.recurrentesTerminados} recurrentes terminados (procesados: ${resultado.recurrentesProcesados})`,
    );

    return resultado;
  }

  /**
   * Limpia las sesiones muertas con el margen configurado (RF-200, D-45, D-48).
   */
  async ejecutarLimpiezaSesiones(
    correlacion?: string,
  ): Promise<ResultadoLimpieza> {
    const corr = correlacion ?? randomUUID();

    this.logger.log(
      `[${corr}] Limpiando sesiones muertas con margen de ${DIAS_MARGEN_SESIONES} días`,
    );

    const resultado = await this.refreshService.limpiarSesionesMuertas(DIAS_MARGEN_SESIONES);

    this.logger.log(
      `[${corr}] Limpieza de sesiones finalizada: ${resultado.familias} familias y ${resultado.tokens} tokens eliminados`,
    );

    return resultado;
  }

  /**
   * Elimina las cuentas sin verificar con más de 7 días desde el alta (RF-250, RN-033, D-80).
   */
  async ejecutarBorradoCuentasSinVerificar(
    correlacion?: string,
  ): Promise<number> {
    const corr = correlacion ?? randomUUID();

    this.logger.log(
      `[${corr}] Eliminando cuentas sin verificar de más de ${DIAS_CUENTAS_SIN_VERIFICAR} días`,
    );

    const eliminadas = await this.authService.eliminarCuentasSinVerificar(
      DIAS_CUENTAS_SIN_VERIFICAR,
    );

    this.logger.log(
      `[${corr}] Borrado de cuentas sin verificar finalizado: ${eliminadas} cuentas eliminadas`,
    );

    return eliminadas;
  }

  /**
   * Limpia los enlaces de un solo uso caducados hace más de 1 día (D-79, D-80).
   */
  async ejecutarLimpiezaEnlaces(
    correlacion?: string,
  ): Promise<number> {
    const corr = correlacion ?? randomUUID();

    this.logger.log(
      `[${corr}] Limpiando enlaces caducados hace más de ${DIAS_MARGEN_ENLACES} día`,
    );

    const eliminados = await this.enlacesService.limpiarCaducados(DIAS_MARGEN_ENLACES);

    this.logger.log(
      `[${corr}] Limpieza de enlaces caducados finalizada: ${eliminados} enlaces eliminados`,
    );

    return eliminados;
  }
}
