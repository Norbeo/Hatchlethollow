// Convertit les sprites PNG (creatures/, enemies/) en WebP léger (même qualité visuelle, ~10x plus petit) puis supprime les PNG.
// Usage : node tools/optimize-art.mjs   (à lancer après tools/slice-sheet.mjs)
import sharp from 'sharp';
import { readdirSync, unlinkSync } from 'node:fs';
for (const dir of ['public/art/creatures', 'public/art/enemies', 'public/art/eggs', 'public/art/fx', 'public/art/icons', 'public/art/bg', 'public/art']) {
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.png'))) {
    const out = `${dir}/${f.replace(/\.png$/, '.webp')}`;
    await sharp(`${dir}/${f}`).webp({ quality: 90, alphaQuality: 100, effort: 5 }).toFile(out);
    unlinkSync(`${dir}/${f}`);
    console.log('webp', out);
  }
}
