import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const BUILD_ID = Date.now().toString(36);

/** Empreinte du contenu de chaque illustration : une image remplacée change d'adresse, l'ancienne ne peut plus sortir d'un cache. */
const ART_HASH = Object.fromEntries((readdirSync('public/art', { recursive: true }) as string[])
  .filter((f) => /\.(png|webp)$/.test(f))
  .map((f) => [f.replace(/\\/g, '/'), createHash('md5').update(readFileSync(`public/art/${f}`)).digest('hex').slice(0, 6)]));

// base './' : fonctionne à la fois sur GitHub Pages (sous-dossier) et dans Capacitor.
export default defineConfig({
  base: './',
  define: { __BUILD_ID__: JSON.stringify(BUILD_ID), __ART_HASH__: JSON.stringify(ART_HASH) },
  build: { target: 'es2020', outDir: 'dist', chunkSizeWarningLimit: 900 },
  server: { host: true },
  plugins: [{
    name: 'emit-version',
    generateBundle() { this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ id: BUILD_ID }) }); },
  }],
});
