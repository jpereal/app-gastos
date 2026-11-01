import { describe, expect, it } from 'vitest';
import { codificarCursor, decodificarCursor } from './cursor';
import { ErrorAplicacionException } from '../common/error.filter';

describe('cursor de lista (D-20, RF-053, RF-067)', () => {
  const datosValidos = {
    fechaMovimiento: '2026-10-24',
    createdAt: '2026-10-24T10:15:30.123456Z',
    codPublico: 'a3f2c891-1234-4567-89ab-cdef01234567',
  };

  it('codifica y decodifica un cursor válido en base64url', () => {
    const cursor = codificarCursor(datosValidos);
    expect(typeof cursor).toBe('string');
    expect(cursor).not.toContain('+');
    expect(cursor).not.toContain('/');
    expect(cursor).not.toContain('=');

    const decodificado = decodificarCursor(cursor);
    expect(decodificado.fechaMovimiento).toBe('2026-10-24');
    expect(decodificado.fecha_movimiento).toBe('2026-10-24');
    expect(decodificado.createdAt).toBe('2026-10-24T10:15:30.123456Z');
    expect(decodificado.created_at).toBe('2026-10-24T10:15:30.123456Z');
    expect(decodificado.codPublico).toBe('a3f2c891-1234-4567-89ab-cdef01234567');
    expect(decodificado.cod_publico).toBe('a3f2c891-1234-4567-89ab-cdef01234567');
  });

  it('admite Date como createdAt al codificar', () => {
    const fecha = new Date('2026-10-24T12:00:00.000Z');
    const cursor = codificarCursor({
      fechaMovimiento: '2026-10-24',
      createdAt: fecha,
      codPublico: 'b5e1c891-1234-4567-89ab-cdef01234567',
    });

    const decodificado = decodificarCursor(cursor);
    expect(decodificado.createdAt).toBe(fecha.toISOString());
  });

  it('admite nombres snake_case al codificar', () => {
    const cursor = codificarCursor({
      fecha_movimiento: '2026-10-24',
      created_at: '2026-10-24T12:00:00.000Z',
      cod_publico: 'c5e1c891-1234-4567-89ab-cdef01234567',
    });

    const decodificado = decodificarCursor(cursor);
    expect(decodificado.fechaMovimiento).toBe('2026-10-24');
    expect(decodificado.codPublico).toBe('c5e1c891-1234-4567-89ab-cdef01234567');
  });

  it('decodifica cursores compactos con claves {f, c, p}', () => {
    const jsonCompacto = JSON.stringify({
      f: '2026-10-24',
      c: '2026-10-24T10:15:30.123456Z',
      p: 'a3f2c891-1234-4567-89ab-cdef01234567',
    });
    const cursor = Buffer.from(jsonCompacto, 'utf8').toString('base64url');

    const decodificado = decodificarCursor(cursor);
    expect(decodificado.fechaMovimiento).toBe('2026-10-24');
    expect(decodificado.createdAt).toBe('2026-10-24T10:15:30.123456Z');
    expect(decodificado.codPublico).toBe('a3f2c891-1234-4567-89ab-cdef01234567');
  });

  it('rechaza cursor vacío con 400 VALIDACION', () => {
    expect(() => decodificarCursor('')).toThrow(ErrorAplicacionException);
    try {
      decodificarCursor('');
    } catch (err) {
      const e = err as ErrorAplicacionException;
      expect(e.codigo).toBe('VALIDACION');
      expect(e.getStatus()).toBe(400);
    }
  });

  it('rechaza cursor con longitud superior a 300 caracteres con 400 VALIDACION', () => {
    const cursorLargo = 'a'.repeat(301);
    expect(() => decodificarCursor(cursorLargo)).toThrow(ErrorAplicacionException);
  });

  it('rechaza cursor con caracteres no base64url con 400 VALIDACION', () => {
    expect(() => decodificarCursor('abc+def/ghi==')).toThrow(ErrorAplicacionException);
  });

  it('rechaza cursor que no sea JSON válido con 400 VALIDACION', () => {
    const cursorInvalido = Buffer.from('esto no es un json', 'utf8').toString('base64url');
    expect(() => decodificarCursor(cursorInvalido)).toThrow(ErrorAplicacionException);
  });

  it('rechaza cursor con JSON que sea un array o valor primitivo', () => {
    const cursorArray = Buffer.from('[1, 2, 3]', 'utf8').toString('base64url');
    expect(() => decodificarCursor(cursorArray)).toThrow(ErrorAplicacionException);

    const cursorNumero = Buffer.from('12345', 'utf8').toString('base64url');
    expect(() => decodificarCursor(cursorNumero)).toThrow(ErrorAplicacionException);
  });

  it('rechaza cursor con fecha ausente o con formato no válido', () => {
    const sinFecha = Buffer.from(
      JSON.stringify({
        c: '2026-10-24T10:15:30Z',
        p: 'a3f2c891-1234-4567-89ab-cdef01234567',
      }),
      'utf8',
    ).toString('base64url');
    expect(() => decodificarCursor(sinFecha)).toThrow(ErrorAplicacionException);

    const fechaInvalida = Buffer.from(
      JSON.stringify({
        f: '24-10-2026',
        c: '2026-10-24T10:15:30Z',
        p: 'a3f2c891-1234-4567-89ab-cdef01234567',
      }),
      'utf8',
    ).toString('base64url');
    expect(() => decodificarCursor(fechaInvalida)).toThrow(ErrorAplicacionException);
  });

  it('rechaza cursor con fecha imposible en calendario (p. ej. 2026-02-31 o 2026-04-31) con 400 VALIDACION (H-01)', () => {
    const fechaFebrero = Buffer.from(
      JSON.stringify({
        f: '2026-02-31',
        c: '2026-02-28T10:15:30Z',
        p: 'a3f2c891-1234-4567-89ab-cdef01234567',
      }),
      'utf8',
    ).toString('base64url');
    expect(() => decodificarCursor(fechaFebrero)).toThrow(ErrorAplicacionException);

    const fechaAbril = Buffer.from(
      JSON.stringify({
        f: '2026-04-31',
        c: '2026-04-30T10:15:30Z',
        p: 'a3f2c891-1234-4567-89ab-cdef01234567',
      }),
      'utf8',
    ).toString('base64url');
    expect(() => decodificarCursor(fechaAbril)).toThrow(ErrorAplicacionException);

    const instanteFebrero = Buffer.from(
      JSON.stringify({
        f: '2026-02-28',
        c: '2026-02-31T10:15:30Z',
        p: 'a3f2c891-1234-4567-89ab-cdef01234567',
      }),
      'utf8',
    ).toString('base64url');
    expect(() => decodificarCursor(instanteFebrero)).toThrow(ErrorAplicacionException);
  });

  it('rechaza cursor con createdAt ausente o no ISO', () => {
    const sinInstante = Buffer.from(
      JSON.stringify({
        f: '2026-10-24',
        p: 'a3f2c891-1234-4567-89ab-cdef01234567',
      }),
      'utf8',
    ).toString('base64url');
    expect(() => decodificarCursor(sinInstante)).toThrow(ErrorAplicacionException);

    const instanteInvalido = Buffer.from(
      JSON.stringify({
        f: '2026-10-24',
        c: 'hoy a las tres',
        p: 'a3f2c891-1234-4567-89ab-cdef01234567',
      }),
      'utf8',
    ).toString('base64url');
    expect(() => decodificarCursor(instanteInvalido)).toThrow(ErrorAplicacionException);
  });

  it('rechaza cursor con zona horaria fuera del rango de PostgreSQL (p. ej. +18:00 o -18:00) con 400 VALIDACION (H-04)', () => {
    const zonaMas18 = Buffer.from(
      JSON.stringify({
        f: '2026-10-24',
        c: '2026-10-24T10:15:30+18:00',
        p: 'a3f2c891-1234-4567-89ab-cdef01234567',
      }),
      'utf8',
    ).toString('base64url');
    expect(() => decodificarCursor(zonaMas18)).toThrow(ErrorAplicacionException);

    const zonaMenos18 = Buffer.from(
      JSON.stringify({
        f: '2026-10-24',
        c: '2026-10-24T10:15:30-18:00',
        p: 'a3f2c891-1234-4567-89ab-cdef01234567',
      }),
      'utf8',
    ).toString('base64url');
    expect(() => decodificarCursor(zonaMenos18)).toThrow(ErrorAplicacionException);

    const zonaMas16 = Buffer.from(
      JSON.stringify({
        f: '2026-10-24',
        c: '2026-10-24T10:15:30+16:00',
        p: 'a3f2c891-1234-4567-89ab-cdef01234567',
      }),
      'utf8',
    ).toString('base64url');
    expect(() => decodificarCursor(zonaMas16)).toThrow(ErrorAplicacionException);

    // En cambio, una zona horaria válida (p. ej. +02:00) se decodifica correctamente
    const zonaValida = Buffer.from(
      JSON.stringify({
        f: '2026-10-24',
        c: '2026-10-24T10:15:30+02:00',
        p: 'a3f2c891-1234-4567-89ab-cdef01234567',
      }),
      'utf8',
    ).toString('base64url');
    const dec = decodificarCursor(zonaValida);
    expect(dec.createdAt).toBe('2026-10-24T10:15:30+02:00');
  });

  it('rechaza cursor con UUID ausente o mal formado', () => {
    const sinUuid = Buffer.from(
      JSON.stringify({
        f: '2026-10-24',
        c: '2026-10-24T10:15:30Z',
      }),
      'utf8',
    ).toString('base64url');
    expect(() => decodificarCursor(sinUuid)).toThrow(ErrorAplicacionException);

    const uuidInvalido = Buffer.from(
      JSON.stringify({
        f: '2026-10-24',
        c: '2026-10-24T10:15:30Z',
        p: 'no-es-un-uuid',
      }),
      'utf8',
    ).toString('base64url');
    expect(() => decodificarCursor(uuidInvalido)).toThrow(ErrorAplicacionException);
  });
});
