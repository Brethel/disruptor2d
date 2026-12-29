import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  root,
  base: './',
  server: { host: '127.0.0.1' },
  build: {
    outDir: fileURLToPath(new URL('../../dist/arcade/', import.meta.url)),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        phaser: fileURLToPath(new URL('./phaser.html', import.meta.url)),
      },
    },
  },
});
