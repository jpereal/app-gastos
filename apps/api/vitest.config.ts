import { defineConfig } from 'vitest/config';
import swc from 'unplugin-swc';
import * as path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    root: './',
  },
  plugins: [
    swc.vite({
      module: { type: 'es6' },
    }),
  ],
  resolve: {
    alias: {
      '@gastos/shared': path.resolve(__dirname, '../../packages/shared/src/index.ts'),
    },
  },
});
