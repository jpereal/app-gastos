export type TipoCorreo = 'verificacion' | 'recuperacion';

export interface MensajeCorreo {
  tipo: TipoCorreo;
  paraCorreo: string;
  paraNombre: string;
  asunto: string;
  html: string;
  texto: string;
  url: string;
  idCorrelacion?: string;
}

export interface TransporteCorreo {
  enviar(mensaje: MensajeCorreo): Promise<void>;
}

export const TRANSPORTE_CORREO = 'TRANSPORTE_CORREO';
