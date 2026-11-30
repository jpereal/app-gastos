import { defineConfig } from 'vitest/config';
import swc from 'unplugin-swc';

export default defineConfig({
  plugins: [
    swc.vite({
      module: { type: 'es6' },
    }),
  ],
  test: {
    globals: true,
    environment: 'node',
    root: './',
    env: {
      PROCESO_PROGRAMADO_ACTIVO: 'false',
    },
    projects: [
      {
        extends: true,
        test: {
          name: 'api',
          include: ['src/**/*.spec.ts', 'test/**/*.spec.ts'],
          exclude: ['test/esquema.spec.ts', '**/node_modules/**'],
          sequence: {
            groupOrder: 1,
          },
        },
      },
      {
        extends: true,
        test: {
          name: 'esquema',
          include: ['test/esquema.spec.ts'],
          sequence: {
            groupOrder: 2,
          },
        },
      },
    ],
  },
});
