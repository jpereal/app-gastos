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

  it('los controles que no son campos conservan el contorno de :focus-visible y los campos lo anulan con .campo-foco (DP-162, T398, §10.2)', () => {
    const controles = /\.outline-none:focus-visible,\s*\.focus\\:outline-none:focus-visible\s*\{([^}]+)\}/s.exec(
      contenidoStylesCss,
    );
    expect(controles).not.toBeNull();
    expect(controles![1]).toContain('outline: 2px solid var(--color-tinta');
    expect(controles![1]).toContain('outline-offset: 2px');

    const campos = /\.campo-foco:focus,\s*\.campo-foco:focus-visible\s*\{([^}]+)\}/s.exec(
      contenidoStylesCss,
    );
    expect(campos).not.toBeNull();
    expect(campos![1]).toContain('outline: none');
  });

  it('los campos compuestos anulan el contorno interior y no añaden contorno exterior (DP-162, T398, §8.12, §10.2)', () => {
    const interior = /\.campo-compuesto\s+input:focus,\s*\.campo-compuesto\s+input:focus-visible\s*\{([^}]+)\}/s.exec(
      contenidoStylesCss,
    );
    expect(interior).not.toBeNull();
    expect(interior![1]).toContain('outline: none');

    expect(contenidoStylesCss).not.toMatch(/\.campo-compuesto:has\(:focus-visible\)/);
  });

  it('la regla CSS de .grafico-tooltip usa --radius-sm y --shadow-menu (DESIGN.md §8.6, M-13)', () => {
    const bloque = /\.grafico-tooltip\s*\{([^}]*)\}/.exec(contenidoStylesCss);
    expect(bloque).not.toBeNull();
    expect(bloque![1]).toContain('var(--radius-sm)');
    expect(bloque![1]).toContain('var(--shadow-menu)');
  });

  it('los 15 colores de grupo se declaran una sola vez en @theme static con los valores de DESIGN.md §3.3 (M-21)', () => {
    const bloqueThemeStatic = /@theme\s+static\s*\{([^}]+)\}/s.exec(contenidoStylesCss);
    expect(bloqueThemeStatic).not.toBeNull();
    const cuerpoStatic = bloqueThemeStatic![1];

    const esperados: Record<string, string> = {
      '--color-grupo-1': '#008C9E',
      '--color-grupo-2': '#D9733F',
      '--color-grupo-3': '#70318A',
      '--color-grupo-4': '#AC8FF8',
      '--color-grupo-5': '#865901',
      '--color-grupo-6': '#6566C9',
      '--color-grupo-7': '#65B282',
      '--color-grupo-8': '#3EAFC7',
      '--color-grupo-9': '#668CCC',
      '--color-grupo-10': '#B3A90F',
      '--color-grupo-11': '#0E5CAF',
      '--color-grupo-12': '#87528A',
      '--color-grupo-13': '#0FA05C',
      '--color-grupo-14': '#C265B0',
      '--color-grupo-resto': '#9AA5A8',
    };

    for (const [variable, hex] of Object.entries(esperados)) {
      const ocurrencias = contenidoStylesCss.match(new RegExp(`${variable}\\s*:`, 'g')) ?? [];
      expect(ocurrencias).toHaveLength(1);
      expect(cuerpoStatic).toMatch(new RegExp(`${variable}\\s*:\\s*${hex}\\s*;`, 'i'));
    }
  });

  it('.pt-safe suma 15 px solo con display-mode: standalone y mantiene env(safe-area-inset-top, 0px) en navegador (T368)', () => {
    expect(contenidoStylesCss).toMatch(
      /\.pt-safe\s*\{\s*padding-top:\s*env\(safe-area-inset-top,\s*0px\);\s*\}/,
    );
    expect(contenidoStylesCss).toMatch(
      /@media\s*\(display-mode:\s*standalone\)\s*\{\s*\.pt-safe\s*\{\s*padding-top:\s*calc\(env\(safe-area-inset-top,\s*0px\)\s*\+\s*15px\);\s*\}\s*\}/,
    );
  });
});

