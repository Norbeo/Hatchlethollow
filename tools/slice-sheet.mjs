// Découpe une planche de sprites sur fond uni (magenta ou rose foncé) en PNG transparents individuels.
// V2 : découpe par COMPOSANTES CONNEXES (et non plus par cases fixes) -> un sprite dont une aile ou une queue déborde
// de sa case n'est plus jamais coupé. Les petits éléments détachés (étoiles, bulles, étincelles) sont rattachés au sprite le plus proche.
// Variables : NOSHADOW=1 (ne pas chercher d'ombre au sol), NOTEXT=1 (jeter les légendes écrites sous les sprites).
// Usage : node tools/slice-sheet.mjs <planche> <dossier-sortie> <colonnes> <lignes> <nom1,nom2,...> [taille=512] [noms à nettoyer à fond]
// Dernier argument : sprites SANS violet/rose dans leur dessin, dont on efface toute trace magenta dans le tiers bas (ombre entre les pattes).
// Un nom précédé de « = » : sprite plein de la même couleur que le fond, on rebouche tous les trous enfermés dans son contour.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const [, , input, outDir, colsS, rowsS, namesS, sizeS, deepS] = process.argv;
if (!input || !outDir || !colsS || !rowsS || !namesS) { console.error('Usage: node tools/slice-sheet.mjs <sheet> <outDir> <cols> <rows> <name1,name2,..> [size]'); process.exit(1); }
const cols = +colsS, rows = +rowsS, names = namesS.split(','), size = +(sizeS ?? 512), deep = new Set((deepS ?? '').split(','));
mkdirSync(outDir, { recursive: true });

const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const orig = Buffer.from(data);
const corner = (x, y) => { const o = (y * W + x) * 4; return [data[o], data[o + 1], data[o + 2]]; };
const cs = [corner(2, 2), corner(W - 3, 2), corner(2, H - 3), corner(W - 3, H - 3)];
const med = (k) => cs.map((c) => c[k]).sort((a, b) => a - b)[1];
const [KR, KG, KB] = [med(0), med(1), med(2)];
console.log('fond détecté', KR, KG, KB);

// 1) Retrait du fond : propagation depuis les bords + poches enfermées très proches du fond.
const N = W * H, dist = new Float32Array(N);
for (let p = 0; p < N; p++) dist[p] = Math.hypot(KR - data[p * 4], KG - data[p * 4 + 1], KB - data[p * 4 + 2]);
const TOL = 75, FEATHER = 125;
const gone = new Uint8Array(N), stack = [];
const push = (p) => { if (!gone[p] && dist[p] < TOL) { gone[p] = 1; stack.push(p); } };
for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
while (stack.length) {
  const p = stack.pop(), x = p % W, y = (p - x) / W;
  if (x > 0) push(p - 1); if (x < W - 1) push(p + 1); if (y > 0) push(p - W); if (y < H - 1) push(p + W);
}
for (let p = 0; p < N; p++) if (!gone[p] && dist[p] < 28) gone[p] = 1;
// 2) Ombre portée posée au sol par le générateur : ellipse violet/magenta sombre sous le sprite. On ne la retire QUE dans le
//    bas (20 % inférieurs) de chaque sprite, jamais ailleurs, pour ne pas manger un monstre violet.
//    Ombre = la couleur du fond, simplement assombrie (même teinte) : une patte violette n'y ressemble pas.
const BG2 = KR * KR + KG * KG + KB * KB;
const isShadow = (p) => {
  if (process.env.NOSHADOW) return false;
  const r = data[p * 4], g = data[p * 4 + 1], b = data[p * 4 + 2];
  const k = (r * KR + g * KG + b * KB) / BG2;
  return k > 0.7 && k < 1.05 && Math.hypot(r - k * KR, g - k * KG, b - k * KB) < 20;
};
{
  // boîtes englobantes des sprites (avant retrait de l'ombre)
  const l0 = new Int32Array(N), boxes = [null];
  for (let s0 = 0; s0 < N; s0++) {
    if (l0[s0] || gone[s0]) continue;
    const id = boxes.length, bx = { y0: H, y1: 0, x0: W, x1: 0, area: 0 }; boxes.push(bx);
    const st = [s0]; l0[s0] = id;
    while (st.length) {
      const q = st.pop(), x = q % W, y = (q - x) / W; bx.area++;
      if (y < bx.y0) bx.y0 = y; if (y > bx.y1) bx.y1 = y; if (x < bx.x0) bx.x0 = x; if (x > bx.x1) bx.x1 = x;
      if (x > 0 && !l0[q - 1] && !gone[q - 1]) { l0[q - 1] = id; st.push(q - 1); }
      if (x < W - 1 && !l0[q + 1] && !gone[q + 1]) { l0[q + 1] = id; st.push(q + 1); }
      if (y > 0 && !l0[q - W] && !gone[q - W]) { l0[q - W] = id; st.push(q - W); }
      if (y < H - 1 && !l0[q + W] && !gone[q + W]) { l0[q + W] = id; st.push(q + W); }
    }
  }
  const lowZone = (p) => { const b = boxes[l0[p]]; if (!b || b.area < 2000) return false; const y = ((p / W) | 0); return y > b.y0 + (b.y1 - b.y0) * 0.8; };
  const mark = new Uint8Array(N), st = [];
  const cand = (q) => q >= 0 && q < N && !gone[q] && !mark[q] && isShadow(q) && lowZone(q);
  for (let p = 0; p < N; p++) if (gone[p]) { const x = p % W; for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (cand(q)) { mark[q] = 1; st.push(q); } }
  while (st.length) {
    const p = st.pop(), x = p % W;
    for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (cand(q)) { mark[q] = 1; st.push(q); }
  }
  let n = 0; for (let p = 0; p < N; p++) if (mark[p]) { gone[p] = 1; n++; }
  if (n) console.log('ombre au sol retirée :', n, 'px');
}
// 3) Bord adouci + décontamination de la couleur de fond.
for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
  const p = y * W + x; if (gone[p]) continue;
  if (!(gone[p - 1] || gone[p + 1] || gone[p - W] || gone[p + W])) continue;
  const d = dist[p]; if (d >= FEATHER) continue;
  const a = Math.max(0.15, (d - TOL) / (FEATHER - TOL)), o = p * 4;
  data[o + 3] = Math.round(a * 255);
  for (let c = 0; c < 3; c++) { const k = [KR, KG, KB][c]; data[o + c] = Math.max(0, Math.min(255, Math.round((data[o + c] - (1 - a) * k) / a))); }
}
for (let p = 0; p < N; p++) if (gone[p]) data[p * 4 + 3] = 0;

// 4) Composantes connexes (8 voisins) sur toute la planche.
const lab = new Int32Array(N), comps = [null];
for (let s = 0; s < N; s++) {
  if (lab[s] || data[s * 4 + 3] === 0) continue;
  const id = comps.length; const c = { id, area: 0, x0: W, y0: H, x1: 0, y1: 0, sx: 0, sy: 0 }; comps.push(c);
  const st = [s]; lab[s] = id;
  while (st.length) {
    const p = st.pop(), x = p % W, y = (p - x) / W;
    c.area++; c.sx += x; c.sy += y; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const q = ny * W + nx; if (!lab[q] && data[q * 4 + 3] > 0) { lab[q] = id; st.push(q); }
    }
  }
}
const real = comps.filter(Boolean).sort((a, b) => b.area - a.area);
const mains = real.filter((c) => c.area >= real[0].area * 0.12).slice(0, names.length + 4);
if (mains.length !== names.length) console.warn(`ATTENTION : ${mains.length} sprites détectés pour ${names.length} noms (deux sprites collés ou un sprite éclaté ?)`);
// Ordre de lecture : par ligne de la grille puis par colonne.
const cw = W / cols, ch = H / rows;
mains.forEach((m) => { m.cx = m.sx / m.area; m.cy = m.sy / m.area; m.cell = Math.min(rows - 1, Math.floor(m.cy / ch)) * cols + Math.min(cols - 1, Math.floor(m.cx / cw)); });
mains.sort((a, b) => a.cell - b.cell || a.cx - b.cx);
// Les cellules qui contiennent exactement un sprite : ordre naturel ; sinon tri géométrique ligne puis colonne.
if (new Set(mains.map((m) => m.cell)).size !== mains.length) mains.sort((a, b) => (Math.round(a.cy / ch) - Math.round(b.cy / ch)) || a.cx - b.cx);
// Éléments détachés : rattachés au sprite le plus proche (distance entre boîtes), sinon abandonnés (poussière).
const owner = new Map();
mains.forEach((m, i) => owner.set(m.id, i));
for (const c of real) {
  if (owner.has(c.id) || c.area < 30) continue;
  if (process.env.NOTEXT) { const cx = (c.x0 + c.x1) / 2, m = mains.find((k) => cx > k.x0 - 40 && cx < k.x1 + 40 && c.y0 > k.y1 - 25 && c.y0 < k.y1 + 120); if (m) continue; }
  let best = -1, bd = Infinity;
  mains.forEach((m, i) => {
    const dx = Math.max(m.x0 - c.x1, c.x0 - m.x1, 0), dy = Math.max(m.y0 - c.y1, c.y0 - m.y1, 0), d = Math.hypot(dx, dy);
    if (d < bd) { bd = d; best = i; }
  });
  const m = mains[best];
  if (best >= 0 && bd < Math.max(m.x1 - m.x0, m.y1 - m.y0) * 0.22) owner.set(c.id, best);
}
for (let n = 0; n < Math.min(names.length, mains.length); n++) {
  const ids = new Set([...owner].filter(([, v]) => v === n).map(([k]) => k));
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (const id of ids) { const c = comps[id]; x0 = Math.min(x0, c.x0); y0 = Math.min(y0, c.y0); x1 = Math.max(x1, c.x1); y1 = Math.max(y1, c.y1); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, buf = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = (y0 + y) * W + x0 + x; if (!ids.has(lab[p])) continue;
    const o = (y * w + x) * 4; buf[o] = data[p * 4]; buf[o + 1] = data[p * 4 + 1]; buf[o + 2] = data[p * 4 + 2]; buf[o + 3] = data[p * 4 + 3];
  }
  if (deep.has(names[n])) for (let o = Math.floor(h * 0.66) * w * 4; o < buf.length; o += 4) {
    const r = buf[o], g = buf[o + 1], b = buf[o + 2];
    if (buf[o + 3] && r > 55 && b > 60 && b > g * 1.35 && r > g * 1.3) buf[o + 3] = 0;
  }
  if (deep.has(names[n])) { // poussières semi-transparentes laissées par le contour de l'ombre
    const al = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : buf[(y * w + x) * 4 + 3]);
    const kill = [];
    for (let y = Math.floor(h * 0.66); y < h; y++) for (let x = 0; x < w; x++) {
      const v = al(x, y); if (!v) continue;
      let solid = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (al(x + dx, y + dy) > 200) solid++;
      if (solid < 6) kill.push((y * w + x) * 4 + 3);
    }
    for (const o of kill) buf[o] = 0;
  }
  if (deep.has('=' + names[n])) {
    const out = new Uint8Array(w * h), st = [];
    const go = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const q = y * w + x; if (!out[q] && buf[q * 4 + 3] < 128) { out[q] = 1; st.push(q); } };
    for (let x = 0; x < w; x++) { go(x, 0); go(x, h - 1); } for (let y = 0; y < h; y++) { go(0, y); go(w - 1, y); }
    while (st.length) { const q = st.pop(), x = q % w, y = (q - x) / w; go(x - 1, y); go(x + 1, y); go(x, y - 1); go(x, y + 1); }
    for (let q = 0; q < w * h; q++) if (!out[q] && buf[q * 4 + 3] < 255) { const P = (y0 + ((q / w) | 0)) * W + x0 + (q % w); for (let c = 0; c < 3; c++) buf[q * 4 + c] = orig[P * 4 + c]; buf[q * 4 + 3] = 255; }
  }
  const m = Math.round(size * 0.06), inner = size - 2 * m;
  await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: m, bottom: m, left: m, right: m, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png().toFile(`${outDir}/${names[n]}.png`);
  console.log('wrote', `${outDir}/${names[n]}.png`, `${w}x${h}`);
}
