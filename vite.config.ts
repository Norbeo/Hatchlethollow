import { defineConfig } from 'vite';

const BUILD_ID = Date.now().toString(36);

// base './' : fonctionne à la fois sur GitHub Pages (sous-dossier) et dans Capacitor.
export default defineConfig({
  base: './',
  define: { __BUILD_ID__: JSON.stringify(BUILD_ID) },
  build: { target: 'es2020', outDir: 'dist', chunkSizeWarningLimit: 900 },
  server: { host: true },
  plugins: [{
    name: 'emit-version',
    generateBundle() { this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ id: BUILD_ID }) }); },
  }],
});
