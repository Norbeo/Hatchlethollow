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
// Retrait du fond par propagation depuis les bords : seuls les pixels proches de la couleur de fond ET connectés
// au bord de l'image sont supprimés, donc les zones pastel à l'intérieur d'un contour restent intactes.
const N = W * H, dist = new Float32Array(N);
for (let p = 0; p < N; p++) dist[p] = Math.hypot(KR - data[p * 4], KG - data[p * 4 + 1], KB - data[p * 4 + 2]);
const TOL = 75, FEATHER = 125;
const gone = new Uint8Array(N), stack = [];
const push = p => { if (!gone[p] && dist[p] < TOL) { gone[p] = 1; stack.push(p); } };
for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
while (stack.length) {
  const p = stack.pop(), x = p % W, y = (p - x) / W;
  if (x > 0) push(p - 1); if (x < W - 1) push(p + 1); if (y > 0) push(p - W); if (y < H - 1) push(p + W);
}
// Poches de fond enfermées (entre un bras et le corps…) : pixels quasi identiques au fond, plus strict.
for (let p = 0; p < N; p++) if (!gone[p] && dist[p] < 28) gone[p] = 1;
// Bord adouci : pixels voisins d'un pixel supprimé, encore teintés de fond -> alpha partiel + décontamination.
const out = new Uint8Array(N);
for (let p = 0; p < N; p++) if (gone[p]) out[p] = 1;
for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
  const p = y * W + x; if (gone[p]) continue;
  if (!(gone[p - 1] || gone[p + 1] || gone[p - W] || gone[p + W])) continue;
  const d = dist[p]; if (d >= FEATHER) continue;
  const a = Math.max(0.15, (d - TOL) / (FEATHER - TOL)), o = p * 4;
  data[o + 3] = Math.round(a * 255);
  for (let c = 0; c < 3; c++) { const k = [KR, KG, KB][c]; data[o + c] = Math.max(0, Math.min(255, Math.round((data[o + c] - (1 - a) * k) / a))); }
}
for (let p = 0; p < N; p++) if (gone[p]) data[p * 4 + 3] = 0;
// Supprime les petits îlots (morceaux de sprites voisins coupés par la découpe en cellules).
function cleanCell(x0, y0, w, h) {
  const lab = new Int32Array(w * h), areas = [0];
  for (let i = 0; i < w * h; i++) {
    if (lab[i] || data[((y0 + ((i / w) | 0)) * W + x0 + (i % w)) * 4 + 3] === 0) continue;
    const id = areas.length; areas.push(0); const st = [i]; lab[i] = id;
    while (st.length) {
      const q = st.pop(); areas[id]++; const qx = q % w, qy = (q - qx) / w;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = qx + dx, ny = qy + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const n = ny * w + nx; if (!lab[n] && data[((y0 + ny) * W + x0 + nx) * 4 + 3] > 0) { lab[n] = id; st.push(n); }
      }
    }
  }
  const max = Math.max(...areas);
  for (let i = 0; i < w * h; i++) if (lab[i] && areas[lab[i]] < max * 0.04) data[((y0 + ((i / w) | 0)) * W + x0 + (i % w)) * 4 + 3] = 0;
}
for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cleanCell(c * Math.floor(W / cols), r * Math.floor(H / rows), Math.floor(W / cols), Math.floor(H / rows));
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
