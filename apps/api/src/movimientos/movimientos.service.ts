import { HttpStatus, Injectable } from '@nestjs/common';
import type {
  FechaMasAntigua,
  ListaMovimientos,
  Movimiento,
  Resumen,
  TipoMovimiento,
} from '@gastos/shared';

import { MovimientosRepository, type DatosActualizarMovimiento } from './movimientos.repository';
import { ResumenRepository } from './resumen.repository';
import { ListaRepository } from './lista.repository';
import { AuthRepository } from '../auth/auth.repository';
import { CatalogosRepository } from '../catalogos/catalogos.repository';
import { ExportacionService } from '../exportacion/exportacion.service';
import { ErrorAplicacionException, MENSAJE_RECURSO_INEXISTENTE } from '../common/error.filter';
import type { CrearMovimientoDto } from './dto/crear-movimiento.dto';
import type { ActualizarMovimientoDto } from './dto/actualizar-movimiento.dto';
import type { DuplicarMovimientoDto } from './dto/duplicar-movimiento.dto';
import type { ResumenConsultaDto } from './dto/resumen-consulta.dto';
import type { ListaMovimientosConsultaDto } from './dto/lista-movimientos-consulta.dto';
import type { ExportacionMovimientosConsultaDto } from './dto/exportacion-movimientos-consulta.dto';

/**
 * Servicio de lógica de negocio del dominio de movimientos (RF-070 a RF-080).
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
export class MovimientosService {
  constructor(
    private readonly movimientosRepository: MovimientosRepository,
    private readonly resumenRepository: ResumenRepository,
    private readonly listaRepository: ListaRepository,
    private readonly authRepository: AuthRepository,
    private readonly catalogosRepository: CatalogosRepository,
    private readonly exportacionService: ExportacionService,
  ) {}

  /**
   * Registra un nuevo movimiento aplicando las reglas de negocio de alta:
   * - RF-070: Solicita descripción, importe, fecha y categoría.
   * - RF-074, RN-009: Importe estrictamente mayor que cero.
   * - RF-077: La fecha no puede ser posterior al día actual.
   * - RF-078: La moneda se hereda del perfil del usuario sin pedirla en el formulario.
   * - RN-012: Redondeo a dos decimales al alza en caso intermedio.
   */
  async crear(idUser: string, dto: CrearMovimientoDto): Promise<Movimiento> {
    if (!dto.dscMovimiento || dto.dscMovimiento.trim().length === 0) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'La descripción del movimiento no puede estar vacía',
        HttpStatus.BAD_REQUEST,
      );
    }

    // RF-074 y RN-012: Redondeo a dos decimales y comprobación de importe positivo tras el redondeo
    const importeRedondeado = redondearImporte(dto.valueMovimiento);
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
    if (dto.fechaMovimiento > hoy) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'La fecha del movimiento no puede ser posterior al día actual',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validar categoría según el orden de plan.md §4.3 (RF-071, RN-014)
    await this.validarCategoria(idUser, dto.codCategoria, dto.tipoMovimiento);

    // RF-078: Heredar la moneda del usuario
    const usuario = await this.authRepository.buscarPorId(idUser);
    if (!usuario) {
      throw new ErrorAplicacionException(
        'NO_AUTENTICADO',
        'Usuario no autenticado o no encontrado',
        HttpStatus.UNAUTHORIZED,
      );
    }

    // RF-208: Si viene «repetir», la fecha de fin no puede ser anterior a la fecha del movimiento
    if (dto.repetir) {
      if (dto.repetir.fechaFin && dto.repetir.fechaFin < dto.fechaMovimiento) {
        throw new ErrorAplicacionException(
          'VALIDACION',
          'La fecha de fin no puede ser anterior a la fecha del movimiento',
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    return this.movimientosRepository.crear(idUser, {
      tipoMovimiento: dto.tipoMovimiento,
      dscMovimiento: dto.dscMovimiento.trim(),
      valueMovimiento: importeRedondeado,
      codMoneda: usuario.codMoneda,
      fechaMovimiento: dto.fechaMovimiento,
      codCategoria: dto.codCategoria,
      repetir: dto.repetir,
    });
  }

  /**
   * Consulta los acumulados de movimientos agrupados por periodo en un rango de fechas (RF-030 a RF-033).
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
      consulta.agrupar ?? 'total',
    );

    return {
      codMoneda: usuario.codMoneda,
      periodos,
    };
  }

  /**
   * Devuelve la fecha del movimiento más antiguo del usuario, o null si no tiene ninguno (RF-226, RN-031).
   */
  async obtenerFechaMasAntigua(idUser: string): Promise<FechaMasAntigua> {
    const fecha = await this.movimientosRepository.obtenerFechaMasAntigua(idUser);
    return { fecha };
  }

  /**
   * Consulta el listado paginado de movimientos con filtros y búsqueda (RF-050, RF-052, RF-053).
   */
  async listar(
    idUser: string,
    consulta: ListaMovimientosConsultaDto,
  ): Promise<ListaMovimientos> {
    if (consulta.desde && consulta.hasta && consulta.desde > consulta.hasta) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'La fecha desde no puede ser posterior a la fecha hasta',
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.listaRepository.listar(idUser, {
      limite: consulta.limite ?? 20,
      cursor: consulta.cursor,
      tipo: consulta.tipo,
      busqueda: consulta.busqueda,
      categoriaN1: consulta.categoria_n1,
      categoriaN2: consulta.categoria_n2,
      categoriaN3: consulta.categoria_n3,
      desde: consulta.desde,
      hasta: consulta.hasta,
    });
  }

  /**
   * Exporta a Excel todos los movimientos que cumplen el periodo, búsqueda y filtros (RF-226 a RF-230, RF-232, D-50).
   * Devuelve null si no hay filas para que el controlador responda 204.
   */
  async exportar(
    idUser: string,
    consulta: ExportacionMovimientosConsultaDto,
  ): Promise<Buffer | null> {
    if (consulta.desde > consulta.hasta) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'La fecha desde no puede ser posterior a la fecha hasta',
        HttpStatus.BAD_REQUEST,
      );
    }

    const filas = await this.listaRepository.listarParaExportacion(idUser, {
      tipo: consulta.tipo,
      busqueda: consulta.busqueda,
      categoriaN1: consulta.categoria_n1,
      categoriaN2: consulta.categoria_n2,
      categoriaN3: consulta.categoria_n3,
      desde: consulta.desde,
      hasta: consulta.hasta,
    });

    if (filas.length === 0) {
      return null;
    }

    return this.exportacionService.generarExcelMovimientos(filas);
  }

  /**
   * Obtiene el detalle de un movimiento perteneciente al usuario (RF-090, RF-097, RF-136).
   * Si el movimiento no existe o pertenece a otro usuario, devuelve 404 NO_ENCONTRADO (Principio I).
   */
  async obtenerPorCodPublico(idUser: string, codPublico: string): Promise<Movimiento> {
    const movimiento = await this.movimientosRepository.buscarPorCodPublico(idUser, codPublico);
    if (!movimiento) {
      throw new ErrorAplicacionException(
        'NO_ENCONTRADO',
        MENSAJE_RECURSO_INEXISTENTE,
        HttpStatus.NOT_FOUND,
      );
    }

    return movimiento;
  }

  /**
   * Modifica un movimiento aplicando las mismas validaciones que el alta (RF-091, RF-092, RF-093).
   * Si no hay cambios reales, NO escribe en base de datos y updated_at no varía (RF-093).
   */
  async actualizar(
    idUser: string,
    codPublico: string,
    dto: ActualizarMovimientoDto,
  ): Promise<Movimiento> {
    if (!dto || Object.keys(dto).length === 0) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'Debe indicar al menos un campo para actualizar',
        HttpStatus.BAD_REQUEST,
      );
    }

    const movimientoActual = await this.movimientosRepository.buscarPorCodPublico(idUser, codPublico);
    if (!movimientoActual) {
      throw new ErrorAplicacionException(
        'NO_ENCONTRADO',
        MENSAJE_RECURSO_INEXISTENTE,
        HttpStatus.NOT_FOUND,
      );
    }

    // RF-098: Si se envía tipoMovimiento, codCategoria es obligatorio (dependentRequired en openapi.yaml)
    if (dto.tipoMovimiento !== undefined && dto.codCategoria === undefined) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'El código de categoría es obligatorio al indicar el tipo de movimiento',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (dto.dscMovimiento !== undefined) {
      const dscTrim = dto.dscMovimiento.trim();
      if (dscTrim.length === 0) {
        throw new ErrorAplicacionException(
          'VALIDACION',
          'La descripción del movimiento no puede estar vacía',
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    if (dto.valueMovimiento !== undefined) {
      const importeRedondeado = redondearImporte(dto.valueMovimiento);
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

    if (dto.fechaMovimiento !== undefined) {
      // RF-077: La fecha no puede ser posterior al día actual (calculado en zona UTC+14 Pacific/Kiritimati, EM-033)
      const hoy = obtenerFechaActual(ZONA_HORARIA_MAS_ADELANTADA);
      if (dto.fechaMovimiento > hoy) {
        throw new ErrorAplicacionException(
          'VALIDACION',
          'La fecha del movimiento no puede ser posterior al día actual',
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    const tipoDestino = dto.tipoMovimiento ?? movimientoActual.tipoMovimiento;
    const tipoCambia =
      dto.tipoMovimiento !== undefined && dto.tipoMovimiento !== movimientoActual.tipoMovimiento;

    // RF-098, RF-099: La categoría se valida si cambia de código o si cambia el tipo del movimiento.
    // Si no cambia, se conserva aunque esté desactivada.
    const categoriaCambia =
      dto.codCategoria !== undefined && dto.codCategoria !== movimientoActual.codCategoria;

    if (dto.codCategoria !== undefined && (categoriaCambia || tipoCambia)) {
      await this.validarCategoria(idUser, dto.codCategoria, tipoDestino);
    }

    const dscCambia =
      dto.dscMovimiento !== undefined && dto.dscMovimiento.trim() !== movimientoActual.dscMovimiento;
    const importeCambia =
      dto.valueMovimiento !== undefined && redondearImporte(dto.valueMovimiento) !== movimientoActual.valueMovimiento;
    const fechaCambia =
      dto.fechaMovimiento !== undefined && dto.fechaMovimiento !== movimientoActual.fechaMovimiento;

    // RF-093: Sin cambios reales, no se escribe y se devuelve el recurso existente (updated_at no cambia)
    if (!tipoCambia && !dscCambia && !importeCambia && !fechaCambia && !categoriaCambia) {
      return movimientoActual;
    }

    const cambios: DatosActualizarMovimiento = {};
    if (tipoCambia) {
      cambios.tipoMovimiento = dto.tipoMovimiento!;
    }
    if (dscCambia) {
      cambios.dscMovimiento = dto.dscMovimiento!.trim();
    }
    if (importeCambia) {
      cambios.valueMovimiento = redondearImporte(dto.valueMovimiento!);
    }
    if (fechaCambia) {
      cambios.fechaMovimiento = dto.fechaMovimiento!;
    }
    if (categoriaCambia) {
      cambios.codCategoria = dto.codCategoria!;
    }

    const actualizado = await this.movimientosRepository.actualizar(
      idUser,
      codPublico,
      cambios,
    );
    if (!actualizado) {
      throw new ErrorAplicacionException(
        'NO_ENCONTRADO',
        MENSAJE_RECURSO_INEXISTENTE,
        HttpStatus.NOT_FOUND,
      );
    }

    return actualizado;
  }

  /**
   * Duplica un movimiento copiando tipo, descripción, importe y categoría con la fecha recibida (RF-140, RF-141, D-25).
   * La fecha se valida como en el alta (RF-077).
   * Si la categoría del movimiento está desactivada, responde 409 CATEGORIA_DESACTIVADA (RF-143).
   * Si el original no existe o es ajeno, responde 404 NO_ENCONTRADO (RF-097).
   */
  async duplicar(
    idUser: string,
    codPublico: string,
    dto: DuplicarMovimientoDto,
  ): Promise<Movimiento> {
    // RF-077: La fecha no puede ser posterior al día actual (zona UTC+14 Pacific/Kiritimati, EM-033)
    const hoy = obtenerFechaActual(ZONA_HORARIA_MAS_ADELANTADA);
    if (dto.fechaMovimiento > hoy) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'La fecha del movimiento no puede ser posterior al día actual',
        HttpStatus.BAD_REQUEST,
      );
    }

    const original = await this.movimientosRepository.buscarPorCodPublico(idUser, codPublico);
    if (!original) {
      throw new ErrorAplicacionException(
        'NO_ENCONTRADO',
        MENSAJE_RECURSO_INEXISTENTE,
        HttpStatus.NOT_FOUND,
      );
    }

    // RF-143: Garantía en servidor de que la categoría del movimiento está activa
    await this.validarCategoria(idUser, original.codCategoria, original.tipoMovimiento);

    const usuario = await this.authRepository.buscarPorId(idUser);
    if (!usuario) {
      throw new ErrorAplicacionException(
        'NO_AUTENTICADO',
        'Usuario no autenticado o no encontrado',
        HttpStatus.UNAUTHORIZED,
      );
    }

    return this.movimientosRepository.crear(idUser, {
      tipoMovimiento: original.tipoMovimiento,
      dscMovimiento: original.dscMovimiento,
      valueMovimiento: original.valueMovimiento,
      codMoneda: usuario.codMoneda,
      fechaMovimiento: dto.fechaMovimiento,
      codCategoria: original.codCategoria,
    });
  }

  /**
   * Elimina un movimiento del usuario autenticado (RF-094, RF-096, RF-136).
   * Si el movimiento no existe o pertenece a otro usuario, responde 404 NO_ENCONTRADO (Principio I, RF-097).
   */
  async eliminar(idUser: string, codPublico: string): Promise<void> {
    const eliminado = await this.movimientosRepository.eliminar(idUser, codPublico);
    if (!eliminado) {
      throw new ErrorAplicacionException(
        'NO_ENCONTRADO',
        MENSAJE_RECURSO_INEXISTENTE,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  /**
   * Valida la categoría para un movimiento según el orden de plan.md §4.3:
   * 1. Se busca entre las del sistema y las propias de la persona. Si no está, o es de otro tipo:
   *    400 CATEGORIA_NO_VALIDA (RF-071, RN-014, RF-176).
   * 2. Si está desactivada: 409 CATEGORIA_DESACTIVADA (RF-071, RF-143).
   */
  private async validarCategoria(
    idUser: string,
    codCategoria: number,
    tipoMovimiento: TipoMovimiento,
  ): Promise<void> {
    const categoria = await this.catalogosRepository.buscarCategoria(codCategoria, idUser);

    if (!categoria || categoria.tipoMovimiento !== tipoMovimiento) {
      throw new ErrorAplicacionException(
        'CATEGORIA_NO_VALIDA',
        'La categoría elegida no es válida',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!categoria.activo) {
      throw new ErrorAplicacionException(
        'CATEGORIA_DESACTIVADA',
        'La categoría está desactivada. Elige otra o reactívala en «Mis categorías»',
        HttpStatus.CONFLICT,
      );
    }
  }
}
