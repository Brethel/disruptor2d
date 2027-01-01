import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  root,
  base: './',
  server: { host: '127.0.0.1', fs: { allow: [fileURLToPath(new URL('../..', import.meta.url))] } },
  build: {
    outDir: fileURLToPath(new URL('../../dist/arcade/', import.meta.url)),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        compat: fileURLToPath(new URL('./compat.html', import.meta.url)),
        compatPlatformer: fileURLToPath(new URL('./compat-platformer.html', import.meta.url)),
        compatCollectStars: fileURLToPath(new URL('./compat-collect-stars.html', import.meta.url)),
        compatTutorial: fileURLToPath(new URL('./compat-tutorial.html', import.meta.url)),
      },
    },
  },
});
