import { HttpStatus, Injectable } from '@nestjs/common';
import type { Gasto, ListaGastos, Resumen } from '@gastos/shared';

import { GastosRepository, type DatosActualizarGasto } from './gastos.repository';
import { ResumenRepository } from './resumen.repository';
import { ListaRepository } from './lista.repository';
import { AuthRepository } from '../auth/auth.repository';
import { CatalogosRepository } from '../catalogos/catalogos.repository';
import { ErrorAplicacionException, MENSAJE_RECURSO_INEXISTENTE } from '../common/error.filter';
import type { CrearGastoDto } from './dto/crear-gasto.dto';
import type { ActualizarGastoDto } from './dto/actualizar-gasto.dto';
import type { ResumenConsultaDto } from './dto/resumen-consulta.dto';
import type { ListaGastosConsultaDto } from './dto/lista-gastos-consulta.dto';

/**
 * Servicio de lógica de negocio del dominio de gastos (RF-070 a RF-080).
 * Libre de dependencias HTTP y sin acceso directo a Prisma (CONVENTIONS.md §3).
 */
/**
 * Redondea un importe a 2 decimales usando ROUND_HALF_UP (RN-012) sin coma flotante (Principio III).
 */
export function redondearImporte(valor: string): string {
  const limpio = valor.trim();
  const esNegativo = limpio.startsWith('-');
  const sinSigno = esNegativo ? limpio.slice(1) : limpio;
  const partes = sinSigno.split('.');
  const enteraStr = partes[0] || '0';
  const decimalStr = partes[1] || '';

  if (decimalStr.length <= 2) {
    const pad = decimalStr.padEnd(2, '0');
    const res = `${enteraStr}.${pad}`;
    return esNegativo ? `-${res}` : res;
  }

  // Más de 2 decimales: miramos el tercer decimal para ROUND_HALF_UP (RN-012)
  const dosPrimeros = decimalStr.slice(0, 2);
  const tercerDigito = Number.parseInt(decimalStr[2], 10);
  const centimosBase = BigInt(enteraStr) * 100n + BigInt(dosPrimeros);

  const centimosFinales = tercerDigito >= 5 ? centimosBase + 1n : centimosBase;
  const enteraFinal = centimosFinales / 100n;
  const decimalesFinal = centimosFinales % 100n;
  const decimalesPad = decimalesFinal.toString().padStart(2, '0');
  const res = `${enteraFinal}.${decimalesPad}`;
  return esNegativo ? `-${res}` : res;
}

/**
 * Zona horaria más adelantada del mundo (UTC+14, sin horario de verano). El servidor no conoce la zona
 * de la persona: una fecha posterior al día actual en esta zona es futura en cualquier lugar (RF-077, EM-033).
 */
export const ZONA_HORARIA_MAS_ADELANTADA = 'Pacific/Kiritimati';

/**
 * Obtiene la fecha actual 'YYYY-MM-DD' en la zona horaria indicada (RF-077, D-06, EM-033).
 */
export function obtenerFechaActual(zonaHoraria: string, fecha: Date = new Date()): string {
  const formateador = new Intl.DateTimeFormat('en-CA', {
    timeZone: zonaHoraria,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formateador.format(fecha);
}

/**
 * Comprueba si un importe redondeado es estrictamente mayor que cero (RF-074, RN-009).
 */
export function esImporteEstrictamentePositivo(importeRedondeado: string): boolean {
  if (importeRedondeado.startsWith('-')) {
    return false;
  }
  const partes = importeRedondeado.split('.');
  const centimos = BigInt(partes[0] || '0') * 100n + BigInt(partes[1] || '0');
  return centimos > 0n;
}

export const IMPORTE_MAXIMO_CENTIMOS = 999_999_999_999n; // 9.999.999.999,99 (NUMERIC(12,2), data-model.md §4)

export function superaImporteMaximo(importeRedondeado: string): boolean {
  const limpio = importeRedondeado.trim();
  const sinSigno = limpio.startsWith('-') ? limpio.slice(1) : limpio;
  const [enteros, decimales = ''] = sinSigno.split('.');
  const centimos = BigInt(enteros || '0') * 100n + BigInt((decimales + '00').slice(0, 2));
  return centimos > IMPORTE_MAXIMO_CENTIMOS;
}

@Injectable()
export class GastosService {
  constructor(
    private readonly gastosRepository: GastosRepository,
    private readonly resumenRepository: ResumenRepository,
    private readonly listaRepository: ListaRepository,
    private readonly authRepository: AuthRepository,
    private readonly catalogosRepository: CatalogosRepository,
  ) {}

  /**
   * Registra un nuevo gasto aplicando las reglas de negocio de alta:
   * - RF-070: Solicita descripción, importe, fecha y categoría.
   * - RF-074, RN-009: Importe estrictamente mayor que cero.
   * - RF-077: La fecha no puede ser posterior al día actual.
   * - RF-078: La moneda se hereda del perfil del usuario sin pedirla en el formulario.
   * - RN-012: Redondeo a dos decimales al alza en caso intermedio.
   */
  async crear(idUser: string, dto: CrearGastoDto): Promise<Gasto> {
    if (!dto.dscGasto || dto.dscGasto.trim().length === 0) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'La descripción del gasto no puede estar vacía',
        HttpStatus.BAD_REQUEST,
      );
    }

    // RF-074 y RN-012: Redondeo a dos decimales y comprobación de importe positivo tras el redondeo (H-02, H-05)
    const importeRedondeado = redondearImporte(dto.valueGasto);
    if (!esImporteEstrictamentePositivo(importeRedondeado)) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'El importe debe ser estrictamente mayor que cero',
        HttpStatus.BAD_REQUEST,
      );
    }
    if (superaImporteMaximo(importeRedondeado)) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'El importe no puede superar 9.999.999.999,99',
        HttpStatus.BAD_REQUEST,
      );
    }

    // RF-077: La fecha no puede ser posterior al día actual (calculado en zona UTC+14 Pacific/Kiritimati, EM-033)
    const hoy = obtenerFechaActual(ZONA_HORARIA_MAS_ADELANTADA);
    if (dto.fechaGasto > hoy) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'La fecha del gasto no puede ser posterior al día actual',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validar existencia de categoría activa
    const categoria = await this.catalogosRepository.buscarCategoria(dto.codCategoria);
    if (!categoria) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'La categoría seleccionada no existe o no está activa',
        HttpStatus.BAD_REQUEST,
      );
    }

    // RF-078: Heredar la moneda del usuario
    const usuario = await this.authRepository.buscarPorId(idUser);
    if (!usuario) {
      throw new ErrorAplicacionException(
        'NO_AUTENTICADO',
        'Usuario no autenticado o no encontrado',
        HttpStatus.UNAUTHORIZED,
      );
    }

    return this.gastosRepository.crear(idUser, {
      dscGasto: dto.dscGasto.trim(),
      valueGasto: importeRedondeado,
      codMoneda: usuario.codMoneda,
      fechaGasto: dto.fechaGasto,
      codCategoria: dto.codCategoria,
    });
  }

  /**
   * Consulta los acumulados de gastos agrupados por periodo en un rango de fechas (RF-030 a RF-033).
   * Asigna la moneda del perfil del usuario (RF-031).
   */
  async obtenerResumen(
    idUser: string,
    consulta: ResumenConsultaDto,
  ): Promise<Resumen> {
    if (consulta.desde > consulta.hasta) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'La fecha inicial no puede ser posterior a la fecha final',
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

    const periodos = await this.resumenRepository.obtenerAcumulados(
      idUser,
      consulta.desde,
      consulta.hasta,
      consulta.agrupar ?? 'mes',
    );

    return {
      codMoneda: usuario.codMoneda,
      periodos,
    };
  }

  /**
   * Consulta el listado paginado de gastos con filtros y búsqueda (RF-050, RF-052, RF-053).
   */
  async listar(
    idUser: string,
    consulta: ListaGastosConsultaDto,
  ): Promise<ListaGastos> {
    if (consulta.desde && consulta.hasta && consulta.desde > consulta.hasta) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'La fecha desde no puede ser posterior a la fecha hasta',
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.listaRepository.listar(idUser, {
      limite: consulta.limite ?? 20,
      desplazamiento: consulta.desplazamiento ?? 0,
      busqueda: consulta.busqueda,
      categoriaN1: consulta.categoria_n1,
      categoriaN2: consulta.categoria_n2,
      categoriaN3: consulta.categoria_n3,
      desde: consulta.desde,
      hasta: consulta.hasta,
    });
  }

  /**
   * Obtiene el detalle de un gasto perteneciente al usuario (RF-090, RF-097).
   * Si el gasto no existe o pertenece a otro usuario, devuelve 404 NO_ENCONTRADO (Principio I).
   */
  async obtenerPorId(idUser: string, idGasto: number): Promise<Gasto> {
    const gasto = await this.gastosRepository.buscarPorId(idUser, idGasto);
    if (!gasto) {
      throw new ErrorAplicacionException(
        'NO_ENCONTRADO',
        MENSAJE_RECURSO_INEXISTENTE,
        HttpStatus.NOT_FOUND,
      );
    }
    return gasto;
  }

  /**
   * Modifica un gasto aplicando las mismas validaciones que el alta (RF-091, RF-092, RF-093).
   * Si no hay cambios reales, NO escribe en base de datos y updated_at no varía (RF-093).
   */
  async actualizar(
    idUser: string,
    idGasto: number,
    dto: ActualizarGastoDto,
  ): Promise<Gasto> {
    if (!dto || Object.keys(dto).length === 0) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'Debe indicar al menos un campo para actualizar',
        HttpStatus.BAD_REQUEST,
      );
    }

    const gastoActual = await this.gastosRepository.buscarPorId(idUser, idGasto);
    if (!gastoActual) {
      throw new ErrorAplicacionException(
        'NO_ENCONTRADO',
        MENSAJE_RECURSO_INEXISTENTE,
        HttpStatus.NOT_FOUND,
      );
    }

    if (dto.dscGasto !== undefined) {
      const dscTrim = dto.dscGasto.trim();
      if (dscTrim.length === 0) {
        throw new ErrorAplicacionException(
          'VALIDACION',
          'La descripción del gasto no puede estar vacía',
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    if (dto.valueGasto !== undefined) {
      const importeRedondeado = redondearImporte(dto.valueGasto);
      if (!esImporteEstrictamentePositivo(importeRedondeado)) {
        throw new ErrorAplicacionException(
          'VALIDACION',
          'El importe debe ser estrictamente mayor que cero',
          HttpStatus.BAD_REQUEST,
        );
      }
      if (superaImporteMaximo(importeRedondeado)) {
        throw new ErrorAplicacionException(
          'VALIDACION',
          'El importe no puede superar 9.999.999.999,99',
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    if (dto.fechaGasto !== undefined) {
      // RF-077: La fecha no puede ser posterior al día actual (calculado en zona UTC+14 Pacific/Kiritimati, EM-033)
      const hoy = obtenerFechaActual(ZONA_HORARIA_MAS_ADELANTADA);
      if (dto.fechaGasto > hoy) {
        throw new ErrorAplicacionException(
          'VALIDACION',
          'La fecha del gasto no puede ser posterior al día actual',
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    if (dto.codCategoria !== undefined) {
      const categoria = await this.catalogosRepository.buscarCategoria(dto.codCategoria);
      if (!categoria) {
        throw new ErrorAplicacionException(
          'VALIDACION',
          'La categoría seleccionada no existe o no está activa',
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    const dscCambia =
      dto.dscGasto !== undefined && dto.dscGasto.trim() !== gastoActual.dscGasto;
    const importeCambia =
      dto.valueGasto !== undefined && redondearImporte(dto.valueGasto) !== gastoActual.valueGasto;
    const fechaCambia =
      dto.fechaGasto !== undefined && dto.fechaGasto !== gastoActual.fechaGasto;
    const categoriaCambia =
      dto.codCategoria !== undefined && dto.codCategoria !== gastoActual.codCategoria;

    // RF-093: Sin cambios reales, no se escribe y se devuelve el recurso existente
    if (!dscCambia && !importeCambia && !fechaCambia && !categoriaCambia) {
      return gastoActual;
    }

    const cambios: DatosActualizarGasto = {};
    if (dscCambia) {
      cambios.dscGasto = dto.dscGasto!.trim();
    }
    if (importeCambia) {
      cambios.valueGasto = redondearImporte(dto.valueGasto!);
    }
    if (fechaCambia) {
      cambios.fechaGasto = dto.fechaGasto!;
    }
    if (categoriaCambia) {
      cambios.codCategoria = dto.codCategoria!;
    }

    const actualizado = await this.gastosRepository.actualizar(
      idUser,
      idGasto,
      cambios,
    );
    if (!actualizado) {
      throw new ErrorAplicacionException(
        'NO_ENCONTRADO',
        'Gasto no encontrado',
        HttpStatus.NOT_FOUND,
      );
    }

    return actualizado;
  }

  /**
   * Elimina un gasto del usuario autenticado (RF-094, RF-096).
   * Si el gasto no existe o pertenece a otro usuario, responde 404 NO_ENCONTRADO (Principio I, RF-097).
   */
  async eliminar(idUser: string, idGasto: number): Promise<void> {
    const eliminado = await this.gastosRepository.eliminar(idUser, idGasto);
    if (!eliminado) {
      throw new ErrorAplicacionException(
        'NO_ENCONTRADO',
        MENSAJE_RECURSO_INEXISTENTE,
        HttpStatus.NOT_FOUND,
      );
    }
  }
}
