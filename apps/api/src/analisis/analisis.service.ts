import { HttpStatus, Injectable } from '@nestjs/common';
import type {
  BalancePorPeriodo,
  DesglosePorCategoria,
  LineaDesglose,
  RepartoPorGrupo,
} from '@gastos/shared';
import { AuthRepository } from '../auth/auth.repository';
import { ExportacionService } from '../exportacion/exportacion.service';
import { ErrorAplicacionException } from '../common/error.filter';
import { AnalisisRepository } from './analisis.repository';
import type { BalanceConsultaDto } from './dto/balance-consulta.dto';
import type { DesgloseConsultaDto } from './dto/desglose-consulta.dto';
import type { GruposConsultaDto } from './dto/grupos-consulta.dto';

/**
 * Servicio del dominio de análisis (RF-192, RF-201 a RF-205, D-46).
 */
@Injectable()
export class AnalisisService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly analisisRepository: AnalisisRepository,
    private readonly exportacionService: ExportacionService,
  ) {}

  /**
   * Obtiene la serie de balance por periodo en una ventana (RF-201, RN-026).
   */
  async balance(idUser: string, consulta: BalanceConsultaDto): Promise<BalancePorPeriodo> {
    if (consulta.desde > consulta.hasta) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'La fecha inicial no puede ser posterior a la fecha final',
        HttpStatus.BAD_REQUEST,
      );
    }

    const [dAnio, dMes, dDia] = consulta.desde.split('-').map(Number);
    const [hAnio, hMes, hDia] = consulta.hasta.split('-').map(Number);

    switch (consulta.agrupar) {
      case 'trimestre': {
        const dTrimestre = Math.floor((dMes - 1) / 3) + 1;
        const hTrimestre = Math.floor((hMes - 1) / 3) + 1;
        const numTrimestres = (hAnio - dAnio) * 4 + (hTrimestre - dTrimestre) + 1;
        if (numTrimestres > 8) {
          throw new ErrorAplicacionException(
            'VALIDACION',
            'El rango de fechas no puede superar 8 trimestres',
            HttpStatus.BAD_REQUEST,
          );
        }
        break;
      }
      case 'mes': {
        const numMeses = (hAnio - dAnio) * 12 + (hMes - dMes) + 1;
        if (numMeses > 24) {
          throw new ErrorAplicacionException(
            'VALIDACION',
            'El rango de fechas no puede superar 24 meses',
            HttpStatus.BAD_REQUEST,
          );
        }
        break;
      }
      case 'dia': {
        const msPorDia = 86400000;
        const numDias =
          Math.round((Date.UTC(hAnio, hMes - 1, hDia) - Date.UTC(dAnio, dMes - 1, dDia)) / msPorDia) + 1;
        if (numDias > 62) {
          throw new ErrorAplicacionException(
            'VALIDACION',
            'El rango de fechas no puede superar 62 días',
            HttpStatus.BAD_REQUEST,
          );
        }
        break;
      }
      default:
        throw new ErrorAplicacionException(
          'VALIDACION',
          'El modo de agrupación debe ser trimestre, mes o dia',
          HttpStatus.BAD_REQUEST,
        );
    }

    const usuario = await this.authRepository.buscarPorId(idUser);
    if (!usuario) {
      throw new ErrorAplicacionException(
        'NO_AUTENTICADO',
        'Usuario no autenticado o no encontrado',
        HttpStatus.UNAUTHORIZED,
      );
    }

    const periodos = await this.analisisRepository.obtenerBalance(
      idUser,
      consulta.desde,
      consulta.hasta,
      consulta.agrupar,
    );

    return {
      codMoneda: usuario.codMoneda,
      agrupar: consulta.agrupar,
      periodos,
    };
  }

  private validarVentana731Dias(desde: string, hasta: string): void {
    if (desde > hasta) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'La fecha inicial no puede ser posterior a la fecha final',
        HttpStatus.BAD_REQUEST,
      );
    }

    const [dAnio, dMes, dDia] = desde.split('-').map(Number);
    const [hAnio, hMes, hDia] = hasta.split('-').map(Number);
    const msPorDia = 86400000;
    const numDias =
      Math.round((Date.UTC(hAnio, hMes - 1, hDia) - Date.UTC(dAnio, dMes - 1, dDia)) / msPorDia) + 1;

    if (numDias > 731) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'El rango de fechas no puede superar 731 días',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  /**
   * Obtiene el reparto por grupo de un tipo de movimiento en una ventana (RF-192, RF-202, RF-203, RN-027, D-46).
   */
  async grupos(idUser: string, consulta: GruposConsultaDto): Promise<RepartoPorGrupo> {
    this.validarVentana731Dias(consulta.desde, consulta.hasta);

    const usuario = await this.authRepository.buscarPorId(idUser);
    if (!usuario) {
      throw new ErrorAplicacionException(
        'NO_AUTENTICADO',
        'Usuario no autenticado o no encontrado',
        HttpStatus.UNAUTHORIZED,
      );
    }

    const principales = consulta.principales ?? 6;
    const resultado = await this.analisisRepository.obtenerReparto(
      idUser,
      consulta.tipo,
      consulta.desde,
      consulta.hasta,
      principales,
    );

    return {
      codMoneda: usuario.codMoneda,
      tipoMovimiento: consulta.tipo,
      total: resultado.total,
      grupos: resultado.grupos,
      resto: resultado.resto,
    };
  }

  /**
   * Obtiene el desglose por Grupo, Categoría y Subcategoría (RF-223, RF-224, RN-032, D-51).
   * El servicio solo anida las filas devueltas por SQL.
   */
  async desglose(idUser: string, consulta: DesgloseConsultaDto): Promise<DesglosePorCategoria> {
    this.validarVentana731Dias(consulta.desde, consulta.hasta);

    const usuario = await this.authRepository.buscarPorId(idUser);
    if (!usuario) {
      throw new ErrorAplicacionException(
        'NO_AUTENTICADO',
        'Usuario no autenticado o no encontrado',
        HttpStatus.UNAUTHORIZED,
      );
    }

    const { total, filas } = await this.analisisRepository.obtenerDesglose(
      idUser,
      consulta.tipo,
      consulta.desde,
      consulta.hasta,
    );

    const mapaNivel1 = new Map<
      number,
      { linea: LineaDesglose; directoImporte: string | null; directoPorcentaje: string | null }
    >();
    const mapaNivel2 = new Map<
      number,
      { linea: LineaDesglose; directoImporte: string | null; directoPorcentaje: string | null }
    >();
    const grupos: LineaDesglose[] = [];

    for (const f of filas) {
      const linea: LineaDesglose = {
        codCategoria: f.codCategoria,
        dscCategoria: f.dscCategoria,
        nivel: f.nivel,
        propia: f.propia,
        importe: f.importe,
        porcentaje: f.porcentaje,
        directo: null,
        hijos: [],
      };

      if (f.nivel === 1) {
        grupos.push(linea);
        mapaNivel1.set(f.codCategoria, {
          linea,
          directoImporte: f.directoImporte,
          directoPorcentaje: f.directoPorcentaje,
        });
      } else if (f.nivel === 2) {
        const padre = mapaNivel1.get(f.codCategoriaN1);
        if (padre) {
          padre.linea.hijos.push(linea);
        }
        mapaNivel2.set(f.codCategoria, {
          linea,
          directoImporte: f.directoImporte,
          directoPorcentaje: f.directoPorcentaje,
        });
      } else if (f.nivel === 3 && f.codCategoriaN2 !== null) {
        const padre = mapaNivel2.get(f.codCategoriaN2);
        if (padre) {
          padre.linea.hijos.push(linea);
        }
      }
    }

    for (const nodo of [...mapaNivel1.values(), ...mapaNivel2.values()]) {
      if (
        nodo.linea.hijos.length > 0 &&
        nodo.directoImporte !== null &&
        nodo.directoPorcentaje !== null
      ) {
        nodo.linea.directo = {
          importe: nodo.directoImporte,
          porcentaje: nodo.directoPorcentaje,
        };
      }
    }

    return {
      codMoneda: usuario.codMoneda,
      tipoMovimiento: consulta.tipo,
      total,
      grupos,
    };
  }

  /**
   * Exporta a Excel el desglose por Grupo, Categoría y Subcategoría (RF-229, RF-230, RF-232, D-50).
   * Devuelve null si no hay movimientos en el periodo para responder 204.
   */
  async exportarDesglose(
    idUser: string,
    consulta: DesgloseConsultaDto,
  ): Promise<Buffer | null> {
    const desglose = await this.desglose(idUser, consulta);
    if (desglose.grupos.length === 0) {
      return null;
    }
    return this.exportacionService.generarExcelDesglose(desglose);
  }
}
