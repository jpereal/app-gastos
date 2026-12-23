import { randomBytes } from 'crypto';
import { Injectable, HttpStatus, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import type { AltaPendiente, UsuarioPerfil } from '@gastos/shared';

import { AuthRepository } from './auth.repository';
import { PrismaService } from '../prisma/prisma.service';
import { HashService } from './hash.service';
import { TokenService } from './token.service';
import { RefreshService } from './refresh.service';
import { EnlacesService } from './enlaces.service';
import { CorreoService } from '../correo/correo.service';
import { correoRecuperacion, correoVerificacion } from '../correo/plantillas';
import { ThrottleEnviosService } from './throttle';
import { ErrorAplicacionException } from '../common/error.filter';
import type { RegistroDto } from './dto/registro.dto';
import type { LoginDto } from './dto/login.dto';

export interface LoginResultado {
  perfil: UsuarioPerfil;
  accessToken: string;
  refreshToken: string;
}

/**
 * Servicio de autenticación y gestión de cuentas (RF-010 a RF-022, V8).
 * Libre de dependencias HTTP (CONVENTIONS.md §3).
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly authRepository: AuthRepository,
    private readonly hashService: HashService,
    private readonly tokenService: TokenService,
    private readonly refreshService: RefreshService,
    private readonly enlacesService: EnlacesService,
    private readonly correoService: CorreoService,
    private readonly throttleEnviosService: ThrottleEnviosService,
    private readonly prisma: PrismaService,
  ) {}

  private hashFicticio: Promise<string> | null = null;

  private obtenerHashFicticio(): Promise<string> {
    if (!this.hashFicticio) {
      this.hashFicticio = this.hashService
        .hashearPassword(randomBytes(16).toString('hex'))
        .catch((err: unknown) => {
          this.hashFicticio = null;
          throw err;
        });
    }
    return this.hashFicticio;
  }

  async registrar(dto: RegistroDto): Promise<AltaPendiente> {
    const emailNormalizado = dto.email.trim().toLowerCase();

    // RF-012, RF-015: Comprobar existencia previa sin distinguir mayúsculas de minúsculas
    const existente = await this.authRepository.buscarPorEmail(emailNormalizado);
    if (existente) {
      throw new ErrorAplicacionException(
        'EMAIL_YA_REGISTRADO',
        'Ya existe una cuenta con ese correo electrónico',
        HttpStatus.CONFLICT,
      );
    }

    const passHash = await this.hashService.hashearPassword(dto.password);

    try {
      const usuario = await this.authRepository.crear({
        email: emailNormalizado,
        passHash,
        nombre: dto.nombre,
        apellidos: dto.apellidos,
        codPais: dto.codPais,
        codMoneda: dto.codMoneda,
      });

      // RF-016, D-78: Alta sin sesión; el envío de verificación se realiza tras responder
      void this.enviarVerificacionDiferida(usuario.idUser, usuario.email, usuario.nombre);

      return { email: usuario.email };
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ErrorAplicacionException(
            'EMAIL_YA_REGISTRADO',
            'Ya existe una cuenta con ese correo electrónico',
            HttpStatus.CONFLICT,
          );
        }
        if (error.code === 'P2003') {
          const fieldName = String(
            (error.meta as Record<string, unknown> | undefined)?.['field_name'] ?? error.message ?? '',
          ).toLowerCase();

          let mensaje = 'El país o la moneda indicados no son válidos';
          if (fieldName.includes('pais')) {
            mensaje = 'El país indicado no es válido';
          } else if (fieldName.includes('moneda')) {
            mensaje = 'La moneda indicada no es válida';
          }

          throw new ErrorAplicacionException(
            'VALIDACION',
            mensaje,
            HttpStatus.BAD_REQUEST,
          );
        }
      }
      throw error;
    }
  }

  private async enviarVerificacionDiferida(
    idUser: string,
    email: string,
    nombre: string,
  ): Promise<void> {
    const idCorrelacion = randomBytes(4).toString('hex');
    try {
      const { url } = await this.enlacesService.crear(idUser, 'verificacion');
      await this.enviarCorreoVerificacion(idUser, email, nombre, url, idCorrelacion);
    } catch {
      this.logger.error(
        `[${idCorrelacion}] Error en el envío diferido de verificación para la cuenta ${idUser}`,
      );
    }
  }

  private async enviarCorreoVerificacion(
    idUser: string,
    email: string,
    nombre: string,
    url: string,
    idCorrelacion = randomBytes(4).toString('hex'),
  ): Promise<void> {
    try {
      const plantilla = correoVerificacion(nombre, url);
      await this.correoService.enviar({
        tipo: 'verificacion',
        paraCorreo: email,
        paraNombre: nombre,
        asunto: plantilla.asunto,
        html: plantilla.html,
        texto: plantilla.texto,
        url,
        idCorrelacion,
      });
    } catch {
      this.logger.error(
        `[${idCorrelacion}] Error en el envío diferido de verificación para la cuenta ${idUser}`,
      );
    }
  }

  async autenticar(dto: LoginDto): Promise<LoginResultado> {
    const emailNormalizado = dto.email.trim().toLowerCase();

    const usuario = await this.authRepository.buscarPorEmail(emailNormalizado);

    // RF-021, EM-028: Se verifica siempre contra argon2 para evitar diferencias de tiempo
    const hash = usuario?.passHash ?? (await this.obtenerHashFicticio());
    const valida = await this.hashService.verificarPassword(hash, dto.password);

    if (!usuario || !valida) {
      throw new ErrorAplicacionException(
        'CREDENCIALES_INVALIDAS',
        'El correo o la contraseña no son correctos',
        HttpStatus.UNAUTHORIZED,
      );
    }

    if (!usuario.correoVerificadoEn) {
      throw new ErrorAplicacionException(
        'CORREO_SIN_VERIFICAR',
        'Falta verificar tu correo',
        HttpStatus.UNAUTHORIZED,
      );
    }

    // Emisión de nueva sesión y rotación
    const accessToken = this.tokenService.firmarAccessToken(usuario.idUser);
    const emisionRefresh = await this.refreshService.emitirTokenInicial(usuario.idUser);

    const perfil: UsuarioPerfil = {
      email: usuario.email,
      nombre: usuario.nombre,
      apellidos: usuario.apellidos,
      codPais: usuario.codPais,
      codMoneda: usuario.codMoneda,
      fechaRegistro: usuario.fechaRegistro.toISOString(),
    };

    return {
      perfil,
      accessToken,
      refreshToken: emisionRefresh.token,
    };
  }

  async refrescar(tokenEntrante: string): Promise<{ accessToken: string; refreshToken: string }> {
    const rotacion = await this.refreshService.rotar(tokenEntrante);
    const accessToken = this.tokenService.firmarAccessToken(rotacion.idUser);
    return {
      accessToken,
      refreshToken: rotacion.tokenNuevo,
    };
  }

  async cerrarSesion(refreshToken?: string): Promise<void> {
    if (refreshToken && refreshToken.trim() !== '') {
      await this.refreshService.revocar(refreshToken);
    }
  }

  async obtenerPerfil(idUser: string): Promise<UsuarioPerfil> {
    const usuario = await this.authRepository.buscarPorId(idUser);
    if (!usuario) {
      throw new ErrorAplicacionException(
        'NO_AUTENTICADO',
        'Debes iniciar sesión para continuar',
        HttpStatus.UNAUTHORIZED,
      );
    }

    return {
      email: usuario.email,
      nombre: usuario.nombre,
      apellidos: usuario.apellidos,
      codPais: usuario.codPais,
      codMoneda: usuario.codMoneda,
      fechaRegistro: usuario.fechaRegistro.toISOString(),
    };
  }

  async verificarCorreo(secreto: string, refreshTokenPrevio?: string): Promise<LoginResultado> {
    const idUser = await this.prisma.$transaction(async (tx) => {
      const id = await this.enlacesService.gastar(secreto, 'verificacion', tx);
      if (!id) {
        throw new ErrorAplicacionException(
          'ENLACE_NO_VALIDO',
          'Este enlace ya no vale',
          HttpStatus.GONE,
        );
      }

      await this.authRepository.marcarCorreoVerificado(id, tx);
      return id;
    });

    // RF-262: si había sesión previa en el navegador, se revoca antes de abrir la nueva
    if (refreshTokenPrevio && refreshTokenPrevio.trim() !== '') {
      await this.refreshService.revocar(refreshTokenPrevio);
    }

    const usuario = await this.authRepository.buscarPorId(idUser);
    if (!usuario) {
      throw new ErrorAplicacionException(
        'ENLACE_NO_VALIDO',
        'Este enlace ya no vale',
        HttpStatus.GONE,
      );
    }

    const accessToken = this.tokenService.firmarAccessToken(usuario.idUser);
    const emisionRefresh = await this.refreshService.emitirTokenInicial(usuario.idUser);

    return {
      perfil: {
        email: usuario.email,
        nombre: usuario.nombre,
        apellidos: usuario.apellidos,
        codPais: usuario.codPais,
        codMoneda: usuario.codMoneda,
        fechaRegistro: usuario.fechaRegistro.toISOString(),
      },
      accessToken,
      refreshToken: emisionRefresh.token,
    };
  }

  async reenviarVerificacion(dto: LoginDto): Promise<void> {
    const emailNormalizado = dto.email.trim().toLowerCase();
    const usuario = await this.authRepository.buscarPorEmail(emailNormalizado);

    // RF-021, RN-002: comprobar siempre contraseña con relleno si el correo no existe
    const hash = usuario?.passHash ?? (await this.obtenerHashFicticio());
    const valida = await this.hashService.verificarPassword(hash, dto.password);

    if (!usuario || !valida) {
      throw new ErrorAplicacionException(
        'CREDENCIALES_INVALIDAS',
        'El correo o la contraseña no son correctos',
        HttpStatus.UNAUTHORIZED,
      );
    }

    // RF-249, RF-261: cuenta ya verificada (o de demostración) responde 202 sin enviar nada
    if (usuario.correoVerificadoEn !== null || usuario.esDemostracion) {
      return;
    }

    // RN-035: límites por cuenta (1 por minuto y 5 por hora)
    const conteo = await this.enlacesService.contarEnviosRecientes(usuario.idUser);
    if (conteo.ultimoMinuto >= 1 || conteo.ultimaHora >= 5) {
      throw new ErrorAplicacionException(
        'DEMASIADOS_ENVIOS',
        'Espera un minuto antes de pedir otro enlace',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // RN-034, D-78: crear el enlace (anula el anterior) antes de responder y enviar después
    const { url } = await this.enlacesService.crear(usuario.idUser, 'verificacion');
    void this.enviarCorreoVerificacion(usuario.idUser, usuario.email, usuario.nombre, url);
  }

  /**
   * Inicia la recuperación de contraseña en segundo plano (RF-252, RF-253, RF-261, D-78).
   * Responde antes de buscar la cuenta; el tiempo de respuesta no revela nada.
   */
  pedirRecuperacion(email: string, ip: string): void {
    const ipSuperada = this.throttleEnviosService.estaBloqueado(ip);
    this.throttleEnviosService.registrarPeticion(ip);

    void this.procesarRecuperacionDiferida(email, ipSuperada);
  }

  private async procesarRecuperacionDiferida(
    email: string,
    ipSuperada: boolean,
  ): Promise<void> {
    if (ipSuperada) {
      return;
    }

    const idCorrelacion = randomBytes(4).toString('hex');
    try {
      const usuario = await this.authRepository.buscarPorEmail(email.trim().toLowerCase());
      if (!usuario || usuario.correoVerificadoEn === null || usuario.esDemostracion) {
        return;
      }

      const conteo = await this.enlacesService.contarEnviosRecientes(usuario.idUser);
      if (conteo.ultimoMinuto >= 1 || conteo.ultimaHora >= 5) {
        return;
      }

      const { url } = await this.enlacesService.crear(usuario.idUser, 'recuperacion');
      const plantilla = correoRecuperacion(usuario.nombre, url);
      await this.correoService.enviar({
        tipo: 'recuperacion',
        paraCorreo: usuario.email,
        paraNombre: usuario.nombre,
        asunto: plantilla.asunto,
        html: plantilla.html,
        texto: plantilla.texto,
        url,
        idCorrelacion,
      });
    } catch {
      this.logger.error(
        `[${idCorrelacion}] Error en el envío diferido de recuperación`,
      );
    }
  }

  /**
   * Comprueba si un enlace de recuperación es válido sin gastarlo (RF-254, RF-256, D-75).
   * Si es válido y había una sesión previa en el dispositivo, la revoca (RF-262).
   */
  async comprobarRecuperacion(secreto: string, refreshTokenPrevio?: string): Promise<void> {
    const valido = await this.enlacesService.comprobarRecuperacion(secreto);
    if (!valido) {
      throw new ErrorAplicacionException(
        'ENLACE_NO_VALIDO',
        'Este enlace ya no vale',
        HttpStatus.GONE,
      );
    }

    if (refreshTokenPrevio && refreshTokenPrevio.trim() !== '') {
      await this.refreshService.revocar(refreshTokenPrevio);
    }
  }

  /**
   * Gasta el enlace de recuperación, guarda la contraseña nueva (puede coincidir con la anterior)
   * y revoca todas las sesiones de la cuenta sin abrir sesión (RF-254, RF-255, D-75).
   */
  async guardarPasswordRecuperada(secreto: string, passwordNueva: string): Promise<void> {
    const passHash = await this.hashService.hashearPassword(passwordNueva);
    const idUser = await this.prisma.$transaction(async (tx) => {
      const id = await this.enlacesService.gastar(secreto, 'recuperacion', tx);
      if (!id) {
        throw new ErrorAplicacionException(
          'ENLACE_NO_VALIDO',
          'Este enlace ya no vale',
          HttpStatus.GONE,
        );
      }

      await this.authRepository.actualizarPassword(id, passHash, tx);
      return id;
    });

    await this.refreshService.revocarTodosDeUsuario(idUser);
  }

  async eliminarCuentasSinVerificar(diasSinVerificar = 7): Promise<number> {
    return this.authRepository.eliminarCuentasSinVerificar(diasSinVerificar);
  }
}
