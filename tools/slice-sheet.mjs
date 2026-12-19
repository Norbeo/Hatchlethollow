// Découpe une feuille de sprites générée sur fond magenta #FF00FF en PNG transparents individuels.
// Usage : node tools/slice-sheet.mjs <feuille.png> <dossier-sortie> <colonnes> <lignes> <nom1,nom2,...> [taille=512]
// Exemple : node tools/slice-sheet.mjs creatures_a.png public/art/creatures 2 2 sproutle,mossbun,embit,cinderpuff
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const [, , input, outDir, colsS, rowsS, namesS, sizeS] = process.argv;
if (!input || !outDir || !colsS || !rowsS || !namesS) { console.error('Usage: node tools/slice-sheet.mjs <sheet.png> <outDir> <cols> <rows> <name1,name2,..> [size]'); process.exit(1); }
const cols = +colsS, rows = +rowsS, names = namesS.split(','), size = +(sizeS ?? 512);
mkdirSync(outDir, { recursive: true });

const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
// Couleur de fond : médiane des 4 coins (le générateur ne produit pas toujours du #FF00FF exact).
const corner = (x, y) => { const o = (y * W + x) * 4; return [data[o], data[o + 1], data[o + 2]]; };
const cs = [corner(2, 2), corner(W - 3, 2), corner(2, H - 3), corner(W - 3, H - 3)];
const med = k => cs.map(c => c[k]).sort((a, b) => a - b)[1];
const [KR, KG, KB] = [med(0), med(1), med(2)];
console.log('fond détecté', KR, KG, KB);
// Chroma key : distance à la couleur de fond, avec bord adouci et suppression de la frange.
for (let i = 0; i < data.length; i += 4) {
  const r = data[i], g = data[i + 1], b = data[i + 2];
  const d = Math.hypot(KR - r, KG - g, KB - b); // 0 = couleur de fond
  if (d < 90) data[i + 3] = 0;
  else if (d < 160) { data[i + 3] = Math.round(((d - 90) / 70) * 255); const k = 0.5 * (1 - (d - 90) / 70); data[i] = Math.round(r - (r - g) * k); data[i + 2] = Math.round(b - (b - g) * k); }
}
const keyed = sharp(data, { raw: { width: W, height: H, channels: 4 } });
const cw = Math.floor(W / cols), ch = Math.floor(H / rows);
for (let n = 0; n < names.length; n++) {
  const c = n % cols, r = Math.floor(n / cols);
  const cell = await keyed.clone().extract({ left: c * cw, top: r * ch, width: cw, height: ch }).png().toBuffer();
  const trimmed = await sharp(cell).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 }).toBuffer({ resolveWithObject: true });
  const side = Math.max(trimmed.info.width, trimmed.info.height);
  const pad = Math.round(side * 0.06);
  await sharp(trimmed.data).resize(size - 2 * Math.round(size * 0.06), size - 2 * Math.round(size * 0.06), { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: Math.round(size * 0.06), bottom: Math.round(size * 0.06), left: Math.round(size * 0.06), right: Math.round(size * 0.06), background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png().toFile(`${outDir}/${names[n]}.png`);
  void pad;
  console.log('wrote', `${outDir}/${names[n]}.png`);
}
