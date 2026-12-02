import { describe, expect, it } from 'vitest';

interface NodeFs {
  readFileSync(path: string, encoding: string): string;
}

interface NodePath {
  resolve(...paths: string[]): string;
}

interface NodeProcess {
  cwd(): string;
}

declare const require: (id: string) => NodeFs | NodePath;
declare const process: NodeProcess;

describe('Estilos globales (T226, T233, DESIGN.md §10.2, §10.3, revisión menores M-03)', () => {
  const fs = require('node:fs') as NodeFs;
  const path = require('node:path') as NodePath;
  const rutaStylesCss = path.resolve(process.cwd(), 'src/styles.css');
  const contenidoStylesCss: string = fs.readFileSync(rutaStylesCss, 'utf-8');

  it('outline-none y focus:outline-none establecen contorno transparente sin fijar transition-property incondicional (M-03)', () => {
    // La regla base de contorno no debe fijar transition-property para no anular transition-transform
    const reglaBase = /\.outline-none,\s*\.focus\\:outline-none,\s*\.focus\\:outline-none:focus\s*\{([^}]+)\}/s;
    const match = contenidoStylesCss.match(reglaBase);
    expect(match).not.toBeNull();
    const cuerpo = match![1];
    expect(cuerpo).toContain('outline: 2px solid transparent');
    expect(cuerpo).not.toContain('transition-property');
  });

  it('excluye outline-color solo cuando se combina transition-colors con outline-none (H-07, M-03)', () => {
    const reglaTransitionColors = /\.transition-colors\.outline-none,\s*\.transition-colors\.focus\\:outline-none\s*\{([^}]+)\}/s;
    const match = contenidoStylesCss.match(reglaTransitionColors);
    expect(match).not.toBeNull();
    const cuerpo = match![1];
    expect(cuerpo).toContain('transition-property: color, background-color, border-color, text-decoration-color, fill, stroke');
    expect(cuerpo).not.toContain('outline-color');
  });

  it('los campos compuestos dibujan el contorno de foco en el contenedor y no en la caja interior (AJ-09, §8.12, §10.2)', () => {
    const interior = /\.campo-compuesto\s+:focus-visible\s*\{([^}]+)\}/s.exec(contenidoStylesCss);
    expect(interior).not.toBeNull();
    expect(interior![1]).toContain('outline: none');

    const contenedor = /\.campo-compuesto:has\(:focus-visible\)\s*\{([^}]+)\}/s.exec(contenidoStylesCss);
    expect(contenedor).not.toBeNull();
    expect(contenedor![1]).toContain('outline: 2px solid var(--color-tinta');
    expect(contenedor![1]).toContain('outline-offset: 2px');
  });

  it('la regla CSS de .grafico-tooltip usa --radius-sm y --shadow-menu (DESIGN.md §8.6, M-13)', () => {
    const bloque = /\.grafico-tooltip\s*\{([^}]*)\}/.exec(contenidoStylesCss);
    expect(bloque).not.toBeNull();
    expect(bloque![1]).toContain('var(--radius-sm)');
    expect(bloque![1]).toContain('var(--shadow-menu)');
  });
});

