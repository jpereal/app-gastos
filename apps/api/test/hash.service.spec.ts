import { describe, it, expect } from 'vitest';
import { HashService } from '../src/auth/hash.service';

describe('HashService (T034, RN-001, D-09)', () => {
  const hashService = new HashService();

  it('argon2id con parámetros OWASP: hashea y verifica correctamente una contraseña válida', async () => {
    const password = 'MiPasswordSegura123!';
    const hash = await hashService.hashearPassword(password);

    expect(hash).toBeDefined();
    expect(hash).toContain('$argon2id$');
    expect(hash).toContain('m=19456');
    expect(hash).toContain('p=1');
    expect(hash).toContain('t=2');

    const coincide = await hashService.verificarPassword(hash, password);
    expect(coincide).toBe(true);
  });

  it('verificar una contraseña incorrecta devuelve falso', async () => {
    const passwordCorrecta = 'MiPasswordSegura123!';
    const hash = await hashService.hashearPassword(passwordCorrecta);

    const coincide = await hashService.verificarPassword(hash, 'PasswordErronea999#');
    expect(coincide).toBe(false);
  });

  it('hashearToken produce hash SHA-256 determinista', () => {
    const token = 'token-uuid-1234';
    const hash1 = hashService.hashearToken(token);
    const hash2 = hashService.hashearToken(token);

    expect(hash1).toBe(hash2);
    expect(hash1).toHaveLength(64); // 256 bits = 64 hex chars
  });
});
