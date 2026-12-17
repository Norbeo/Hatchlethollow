import { defineConfig } from 'vite';

// base './' : fonctionne à la fois sur GitHub Pages (sous-dossier) et dans Capacitor.
export default defineConfig({
  base: './',
  build: { target: 'es2020', outDir: 'dist', chunkSizeWarningLimit: 900 },
  server: { host: true },
});
