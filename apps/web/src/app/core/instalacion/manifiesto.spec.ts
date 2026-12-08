import { describe, it, expect } from 'vitest';

interface NodeFs {
  existsSync(path: string): boolean;
  readFileSync(path: string, encoding: string): string;
}

interface NodePath {
  join(...paths: string[]): string;
}

interface NodeProcess {
  cwd(): string;
}

declare const require: (id: string) => NodeFs | NodePath;
declare const process: NodeProcess;

interface IconoManifiesto {
  src: string;
  sizes: string;
  type: string;
  purpose?: string;
}

interface AplicacionRelacionada {
  platform: string;
  url: string;
}

interface ManifiestoWeb {
  id: string;
  name: string;
  short_name: string;
  lang: string;
  start_url: string;
  scope: string;
  display: string;
  theme_color: string;
  background_color: string;
  prefer_related_applications: boolean;
  related_applications: AplicacionRelacionada[];
  icons: IconoManifiesto[];
}

describe('T339 · Manifiesto e iconos de instalación (RF-233, D-66)', () => {
  const fs = require('node:fs') as NodeFs;
  const path = require('node:path') as NodePath;
  const rutaPublic = path.join(process.cwd(), 'public');
  const rutaManifiesto = path.join(rutaPublic, 'site.webmanifest');

  it('el manifiesto existe y contiene todos los campos obligatorios de D-66', () => {
    expect(fs.existsSync(rutaManifiesto)).toBe(true);
    const manifiesto = JSON.parse(fs.readFileSync(rutaManifiesto, 'utf-8')) as ManifiestoWeb;

    expect(manifiesto.id).toBe('/');
    expect(manifiesto.start_url).toBe('/');
    expect(manifiesto.scope).toBe('/');
    expect(manifiesto.display).toBe('standalone');
    expect(manifiesto.lang).toBe('es');
    expect(manifiesto.name).toBe('Punto Claro');
    expect(manifiesto.short_name).toBe('Punto Claro');
    expect(manifiesto.theme_color).toBe('#0E3F4A');
    expect(manifiesto.background_color).toBe('#0E3F4A');
    expect(manifiesto.prefer_related_applications).toBe(false);
    expect(manifiesto.related_applications).toEqual([
      {
        platform: 'webapp',
        url: '/site.webmanifest',
      },
    ]);
  });

  it('declara los tres iconos (incluido el adaptable) y cada fichero existe en public/', () => {
    const manifiesto = JSON.parse(fs.readFileSync(rutaManifiesto, 'utf-8')) as ManifiestoWeb;

    expect(manifiesto.icons).toHaveLength(3);
    expect(manifiesto.icons).toEqual(
      expect.arrayContaining([
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ]),
    );

    for (const icono of manifiesto.icons) {
      const rutaIcono = path.join(rutaPublic, icono.src.replace(/^\//, ''));
      expect(fs.existsSync(rutaIcono)).toBe(true);
    }
  });
});
