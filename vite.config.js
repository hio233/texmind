import { defineConfig } from 'vite';
import path from 'node:path';

export default defineConfig({
  root: path.resolve('src/web'),
  base: './',
  resolve: {
    alias: {
      '@core': path.resolve('src/core'),
    },
  },
  build: {
    outDir: path.resolve('dist'),
    emptyOutDir: true,
    sourcemap: false,
    chunkSizeWarningLimit: 1800,
  },
  server: {
    port: 5173,
    open: false,
  },
});
