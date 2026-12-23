import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './', // caminhos relativos: o dist funciona em qualquer subpasta
  build: { chunkSizeWarningLimit: 2000 },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 120_000 },
});
