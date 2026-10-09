import { describe, it, expect } from 'vitest';
import { AppController } from '../src/app.controller';

describe('AppController (trivial)', () => {
  it('debe responder el estado ok en health', () => {
    const controller = new AppController();
    const respuesta = controller.getHealth();
    expect(respuesta.mensaje).toBe('ok');
    expect(typeof respuesta.timestamp).toBe('number');
  });
});
