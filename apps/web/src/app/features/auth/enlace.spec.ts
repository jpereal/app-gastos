import { afterEach, describe, expect, it, vi } from 'vitest';

import { leerSecretoEnlace } from './enlace';

describe('leerSecretoEnlace (T400, D-75)', () => {
  const urlOriginal = window.location.pathname + window.location.search + window.location.hash;

  afterEach(() => {
    window.history.replaceState(null, '', urlOriginal || '/');
    vi.restoreAllMocks();
  });

  it('lee un secreto válido de 43 caracteres en base64url y lo quita de la dirección con replaceState', () => {
    const secretoValido = 'AbCdEf0123456789_-AbCdEf0123456789_-AbCdEf0';
    expect(secretoValido).toHaveLength(43);

    window.history.replaceState(null, '', `/verificar#${secretoValido}`);
    const replaceSpy = vi.spyOn(window.history, 'replaceState');

    const resultado = leerSecretoEnlace();

    expect(resultado).toBe(secretoValido);
    expect(replaceSpy).toHaveBeenCalledWith(window.history.state, '', '/verificar');
    expect(window.location.hash).toBe('');
    expect(window.location.href).not.toContain(secretoValido);
  });

  it('devuelve null cuando el fragmento está vacío o ausente', () => {
    window.history.replaceState(null, '', '/verificar');
    expect(leerSecretoEnlace()).toBeNull();

    window.history.replaceState(null, '', '/verificar#');
    expect(leerSecretoEnlace()).toBeNull();
    expect(window.location.hash).toBe('');
  });

  it('devuelve null cuando el fragmento está mal formado y lo limpia igualmente de la dirección', () => {
    const secretoCorto = 'secreto-invalido';
    window.history.replaceState(null, '', `/recuperar#${secretoCorto}`);
    const replaceSpy = vi.spyOn(window.history, 'replaceState');

    expect(leerSecretoEnlace()).toBeNull();
    expect(replaceSpy).toHaveBeenCalledWith(window.history.state, '', '/recuperar');
    expect(window.location.hash).toBe('');
    expect(window.location.href).not.toContain(secretoCorto);

    window.history.replaceState(null, '', `/recuperar#${'a'.repeat(42)}=`);
    expect(leerSecretoEnlace()).toBeNull();
    expect(window.location.hash).toBe('');
  });
});
