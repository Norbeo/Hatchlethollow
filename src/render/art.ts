/**
 * Art : sprites de base (PNG Canva si présents dans public/art, sinon dessin procédural de secours),
 * variantes de couleur par rareté, accessoires d'évolution dessinés en code.
 */
import { ELEMENT_COLOR, RARITIES, SPECIES_BY_ID, ZONE_DEFS } from '../core/data';
import type { EggType, EnemyKind, SpeciesId } from '../core/types';

const OUTLINE = '#4a2c5a';

/* ---------------------------- Couleurs ---------------------------- */
function hexToRgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h = ((h % 360) + 360) % 360 / 360;
  if (s === 0) { const v = Math.round(l * 255); return [v, v, v]; }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t: number) => {
    if (t < 0) t += 1; if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [Math.round(f(h + 1 / 3) * 255), Math.round(f(h) * 255), Math.round(f(h - 1 / 3) * 255)];
}
const toHex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');

export function shiftHex(hex: string, rarity: number): string {
  const d = RARITIES[rarity];
  const [r, g, b] = hexToRgb(hex);
  let [h, s, l] = rgbToHsl(r, g, b);
  if (d.gold) { h = 38 + (h % 40) * 0.25; s = Math.min(1, s * d.sat); }
  else { h += d.hue; s = Math.min(1, s * d.sat); }
  l = Math.min(0.97, l + d.light);
  return toHex(...hslToRgb(h, s, l));
}
export function hueHex(hex: string, deg: number, sat = 1, light = 0): string {
  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  return toHex(...hslToRgb(h + deg, Math.min(1, s * sat), Math.min(0.97, l + light)));
}

/* ---------------------------- Assets optionnels ---------------------------- */
const images = new Map<string, HTMLImageElement>();
export function getImage(key: string): HTMLImageElement | undefined { return images.get(key); }

export async function loadAssets(keys: string[]): Promise<void> {
  await Promise.all(keys.map((k) => new Promise<void>((res) => {
    const img = new Image();
    img.onload = () => { images.set(k, img); res(); };
    img.onerror = () => res();
    img.src = `${import.meta.env.BASE_URL}art/${k}.${/^(creatures|enemies)\//.test(k) ? 'webp' : 'png'}`;
  })));
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('art-ready'));
}
let assetSet: Set<string> | null = null;
/** Vrai si le sprite de cet id est prêt (ou n'a pas d'illustration prévue) : on peut alors mettre son rendu en cache. */
export function artReady(id: string): boolean {
  assetSet ??= new Set(ASSET_KEYS);
  const key = `${ENEMY_IDS.includes(id) ? 'enemies' : 'creatures'}/${id}`;
  return images.has(key) || !assetSet.has(key);
}
const lazyStarted = new Set<string>();
function lazyLoad(key: string) {
  if (lazyStarted.has(key) || images.has(key)) return;
  lazyStarted.add(key);
  void loadAssets([key]);
}
export const ASSET_KEYS = [
  'creatures/sproutle', 'creatures/mossbun', 'creatures/embit', 'creatures/cinderpuff',
  'creatures/drippo', 'creatures/bubblin', 'creatures/zapkin', 'creatures/glimmoth',
  'creatures/sporlet', 'creatures/cactot', 'creatures/wispip', 'creatures/dragnub',
  'creatures/finnlet', 'creatures/axoloo', 'creatures/hootzap', 'creatures/pricklit',
  'creatures/petalpaw', 'creatures/turtleaf', 'creatures/magmole', 'creatures/foxember',
  'creatures/jellyp', 'creatures/shellbo', 'creatures/staroo', 'creatures/boltail',
  'fx/burst0', 'fx/burst1', 'fx/burst2', 'fx/burst3',
  'creatures/verdantis', 'creatures/pyrovia', 'creatures/aquoria', 'creatures/voltaris',
  'creatures/snowpuff', 'creatures/candyfin', 'creatures/dunefox',
  'creatures/crystalpaw', 'creatures/gloweel', 'creatures/bloomoth', 'creatures/ashcub',
  'creatures/acornub', 'creatures/lilypod', 'creatures/berrybee', 'creatures/fernfawn',
  'creatures/sunflowl', 'creatures/vinewyrm', 'creatures/pumpkit', 'creatures/bamboop',
  'creatures/honeybun', 'creatures/mistfin', 'creatures/cinderlamb', 'creatures/thunderhop',
  'creatures/mossling', 'creatures/pebblet', 'creatures/lunamew', 'creatures/sunpip',
  'creatures/cloudlamb', 'creatures/magmaduck', 'creatures/reefray', 'creatures/gemlynx', 'creatures/icepeng', 'creatures/torchmouse', 'creatures/dewdrop', 'creatures/starfin', 'creatures/cottonbat', 'creatures/peachpup', 'creatures/lanternail', 'creatures/kelpkit', 'creatures/quartzbug', 'creatures/cometkit', 'creatures/sparkpig', 'creatures/blazefinch', 'creatures/kindlefawn', 'creatures/toastlet', 'creatures/wickowl', 'creatures/bubbleseal', 'creatures/pearloyster', 'creatures/mintotter', 'creatures/halobun', 'creatures/lumifrog', 'creatures/sylvanthos', 'creatures/gaiaroot', 'creatures/solarion', 'creatures/ashenphoenix', 'creatures/tidalune', 'creatures/coralisse', 'creatures/stormaris', 'creatures/auroraeon',
  'enemies/grumblin', 'enemies/spitto', 'enemies/rumblo', 'enemies/grumblord',
  'enemies/meadowking',
  'enemies/sporemother',
  'enemies/tidecrab',
  'enemies/magmaw',
  'enemies/frostbeard',
  'enemies/gummadrake',
  'enemies/dunescorpio',
  'enemies/stormemperor',
  'enemies/snowgrub',
  'enemies/gumdrake',
  'enemies/sandsnap',
  'enemies/puffstorm',
  'enemies/icicrawler',
  'enemies/jellimimic',
  'enemies/dustwisp',
  'enemies/thundermite',
  'enemies/mossbat', 'enemies/stonepup', 'enemies/sludgey', 'enemies/bonelet',
  'enemies/emberimp', 'enemies/frostlump', 'enemies/cloudling', 'enemies/gloomcap',
  'eggs/plain', 'eggs/shiny', 'eggs/starry', 'eggs/leaf', 'eggs/flame', 'eggs/wave', 'eggs/spark', 'bg', 'logo',
];

/* ---------------------------- Primitives de dessin ---------------------------- */
type Ctx = CanvasRenderingContext2D;
function ell(c: Ctx, x: number, y: number, rx: number, ry: number, fill?: string, stroke = true, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = OUTLINE; c.lineWidth = 5; c.stroke(); }
}
function poly(c: Ctx, pts: number[][], fill: string, stroke = true) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
  if (stroke) { c.strokeStyle = OUTLINE; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke(); }
}
function face(c: Ctx, y = -4, spread = 32, size = 1, mouth = 'smile') {
  for (const sx of [-1, 1]) {
    ell(c, sx * spread, y, 13 * size, 17 * size, '#2b1b3a', false);
    ell(c, sx * spread - 4 * size, y - 6 * size, 5 * size, 5.5 * size, '#fff', false);
    ell(c, sx * spread + 4 * size, y + 6 * size, 2.5 * size, 2.5 * size, '#fff', false);
    ell(c, sx * (spread + 20), y + 20, 11 * size, 7 * size, 'rgba(255,120,150,0.55)', false);
  }
  c.strokeStyle = OUTLINE; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath();
  if (mouth === 'smile') c.arc(0, y + 16, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  else { c.moveTo(-7, y + 22); c.lineTo(7, y + 22); }
  c.stroke();
}

export interface Pal { body: string; belly: string; accent: string }

/* ---------------------------- Créatures procédurales ---------------------------- */
function drawProc(c: Ctx, id: SpeciesId, p: Pal) {
  const sp = SPECIES_BY_ID[id];
  c.lineJoin = 'round';
  switch (sp.shape) {
    case 'blob':
      ell(c, 0, 14, 80, 72, p.body);
      ell(c, 0, 36, 44, 34, p.belly, false);
      // pousse
      c.save(); c.translate(0, -52);
      ell(c, -16, -14, 18, 10, p.accent, true, -0.6); ell(c, 16, -14, 18, 10, p.accent, true, 0.6);
      c.strokeStyle = OUTLINE; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -8); c.stroke();
      c.restore();
      face(c, 4); break;
    case 'bunny':
      for (const sx of [-1, 1]) { ell(c, sx * 36, -62, 18, 48, p.body, true, sx * 0.15); ell(c, sx * 36, -58, 8, 32, '#ffc2d4', false, sx * 0.15); }
      ell(c, 0, 20, 72, 68, p.body);
      ell(c, 0, 42, 40, 30, p.belly, false);
      ell(c, -30, -34, 18, 10, p.accent, false, -0.4); // mousse
      face(c, 6); break;
    case 'cub':
      for (const sx of [-1, 1]) poly(c, [[sx * 38, -40], [sx * 70, -78], [sx * 72, -28]], p.body);
      ell(c, 0, 16, 76, 68, p.body);
      ell(c, 0, 38, 42, 32, p.belly, false);
      c.beginPath(); c.moveTo(-18, -48); c.quadraticCurveTo(-30, -90, 0, -112); c.quadraticCurveTo(6, -86, 24, -80); c.quadraticCurveTo(26, -56, 18, -48); c.closePath();
      c.fillStyle = p.accent; c.fill(); c.strokeStyle = OUTLINE; c.lineWidth = 5; c.stroke();
      face(c, 4); break;
    case 'puff':
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; ell(c, Math.cos(a) * 62, 10 + Math.sin(a) * 58, 26, 26, p.body); }
      ell(c, 0, 10, 66, 62, p.body, false);
      ell(c, 0, 30, 36, 28, p.belly, false);
      ell(c, -52, 22, 11, 11, p.accent, false); ell(c, 52, 22, 11, 11, p.accent, false);
      face(c, -2); break;
    case 'drop': {
      c.beginPath(); c.moveTo(0, -96); c.bezierCurveTo(30, -50, 82, -10, 80, 34); c.bezierCurveTo(78, 76, 40, 92, 0, 92); c.bezierCurveTo(-40, 92, -78, 76, -80, 34); c.bezierCurveTo(-82, -10, -30, -50, 0, -96); c.closePath();
      c.fillStyle = p.body; c.fill(); c.strokeStyle = OUTLINE; c.lineWidth = 5; c.stroke();
      ell(c, 0, 50, 42, 30, p.belly, false);
      ell(c, -34, -4, 9, 16, 'rgba(255,255,255,0.55)', false, 0.4);
      // coquille-casquette
      c.beginPath(); c.arc(0, -38, 34, Math.PI, 0); c.closePath(); c.fillStyle = p.accent; c.fill(); c.strokeStyle = OUTLINE; c.lineWidth = 5; c.stroke();
      face(c, 12); break; }
    case 'bubble':
      c.globalAlpha = 0.92; ell(c, 0, 12, 76, 72, p.body); c.globalAlpha = 1;
      ell(c, -36, -22, 14, 8, 'rgba(255,255,255,0.7)', false, -0.6);
      ell(c, 0, 38, 40, 28, p.belly, false);
      ell(c, 62, -52, 16, 16, p.belly); ell(c, -66, -40, 11, 11, p.belly); ell(c, 76, -18, 8, 8, p.belly);
      face(c, 4); break;
    case 'pup':
      for (const sx of [-1, 1]) poly(c, [[sx * 30, -52], [sx * 62, -100], [sx * 54, -64], [sx * 86, -62], [sx * 50, -30]], p.accent);
      poly(c, [[66, 40], [104, 20], [90, 48], [114, 46], [78, 80]], p.accent);
      ell(c, 0, 16, 74, 66, p.body);
      ell(c, 0, 38, 40, 30, p.belly, false);
      face(c, 2); break;
    case 'moth':
      for (const sx of [-1, 1]) { ell(c, sx * 78, -8, 44, 58, p.belly, true, sx * 0.4); ell(c, sx * 78, -8, 22, 32, p.accent, false, sx * 0.4); }
      c.strokeStyle = OUTLINE; c.lineWidth = 5; c.lineCap = 'round';
      for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 18, -52); c.quadraticCurveTo(sx * 34, -86, sx * 52, -92); c.stroke(); ell(c, sx * 54, -94, 8, 8, p.accent); }
      ell(c, 0, 14, 62, 64, p.body);
      ell(c, 0, 36, 34, 30, p.belly, false);
      face(c, 0, 28, 0.95); break;
  }
}

const ENEMY_IDS: string[] = ['snowgrub', 'gumdrake', 'sandsnap', 'puffstorm', 'icicrawler', 'jellimimic', 'dustwisp', 'thundermite', 'meadowking', 'sporemother', 'tidecrab', 'magmaw', 'frostbeard', 'gummadrake', 'dunescorpio', 'stormemperor', 'grumblin', 'spitto', 'rumblo', 'grumblord', 'mossbat', 'stonepup', 'sludgey', 'bonelet', 'emberimp', 'frostlump', 'cloudling', 'gloomcap'];

/** Dessin d'un ennemi (boue) : teinte selon la zone. */
function drawProcEnemy(c: Ctx, kind: EnemyKind, hue: number) {
  const body = hueHex('#8a6a55', hue, 1.1), dark = hueHex('#5e4538', hue, 1.1), light = hueHex('#b89a82', hue, 1);
  c.lineJoin = 'round';
  const brows = (y: number, sp: number) => {
    c.strokeStyle = OUTLINE; c.lineWidth = 6; c.lineCap = 'round';
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * (sp + 18), y - 22); c.lineTo(sx * (sp - 14), y - 8); c.stroke(); }
  };
  const eyes = (y: number, sp: number, r = 1) => {
    for (const sx of [-1, 1]) { ell(c, sx * sp, y, 13 * r, 15 * r, '#fff'); ell(c, sx * sp + sx * -2, y + 2, 6 * r, 8 * r, '#2b1b3a', false); }
  };
  switch (kind) {
    case 'snowgrub': case 'gumdrake': case 'thundermite':
    case 'mossbat': case 'bonelet': case 'gloomcap':
    case 'grumblin':
      for (const sx of [-1, 1]) poly(c, [[sx * 36, -44], [sx * 52, -86], [sx * 62, -36]], light);
      ell(c, 0, 18, 76, 62, body); ell(c, 0, 40, 40, 26, light, false);
      eyes(0, 30); brows(0, 30);
      c.strokeStyle = OUTLINE; c.lineWidth = 5; c.beginPath(); c.arc(0, 40, 14, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); break;
    case 'puffstorm': case 'icicrawler': case 'dustwisp':
    case 'sludgey': case 'emberimp': case 'cloudling':
    case 'spitto':
      ell(c, 0, 8, 52, 82, body); ell(c, 0, 40, 30, 30, light, false);
      eyes(-22, 22, 0.9); brows(-22, 22);
      ell(c, 0, 24, 24, 20, '#2b1b3a'); ell(c, 0, 30, 14, 8, '#e06a8a', false);
      ell(c, 62, 14, 14, 14, dark); break;
    case 'sandsnap': case 'jellimimic':
    case 'stonepup': case 'frostlump':
    case 'rumblo':
      ell(c, 0, 16, 92, 76, dark);
      for (const [x, y, r] of [[-56, -34, 18], [20, -64, 20], [60, -30, 16]]) ell(c, x, y, r, r, body);
      ell(c, 0, 30, 52, 40, body, false);
      eyes(2, 34, 0.8); brows(2, 34);
      c.strokeStyle = OUTLINE; c.lineWidth = 5; c.beginPath(); c.moveTo(-18, 48); c.lineTo(18, 48); c.stroke(); break;
    case 'meadowking': case 'sporemother': case 'tidecrab': case 'magmaw':
    case 'frostbeard': case 'gummadrake': case 'dunescorpio': case 'stormemperor':
    case 'grumblord':
      ell(c, 0, 24, 84, 70, body); ell(c, 0, 46, 46, 30, light, false);
      poly(c, [[-48, -40], [-34, -92], [-14, -52], [0, -102], [14, -52], [34, -92], [48, -40]], '#ffcf45');
      ell(c, 0, -46, 8, 8, '#ff6b6b');
      eyes(6, 32); brows(6, 32);
      poly(c, [[-18, 46], [-8, 70], [2, 46]], '#fff'); poly(c, [[2, 46], [12, 70], [22, 46]], '#fff');
      c.strokeStyle = OUTLINE; c.lineWidth = 5; c.beginPath(); c.moveTo(-26, 46); c.lineTo(26, 46); c.stroke(); break;
  }
}

/* ---------------------------- Œufs ---------------------------- */
export function drawEgg(c: Ctx, type: EggType, wobble = 0) {
  const img = getImage(`eggs/${type}`);
  c.save(); c.rotate(wobble);
  if (img) { c.drawImage(img, -100, -110, 200, 220); c.restore(); return; }
  const EGG_COL: Record<EggType, [string, string]> = {
    plain: ['#fff3d6', '#9ad98f'], shiny: ['#ffd1ec', '#8fe3f2'], starry: ['#3d3a8c', '#ffd84d'],
    leaf: ['#9be37a', '#ffffff'], flame: ['#ff8a4d', '#ffd84d'], wave: ['#7cc4ff', '#ffffff'], spark: ['#ffe45c', '#b794f6'],
  };
  const [base, spot] = EGG_COL[type];
  c.beginPath(); c.moveTo(0, -100); c.bezierCurveTo(70, -90, 86, 20, 70, 56); c.bezierCurveTo(56, 92, 20, 100, 0, 100); c.bezierCurveTo(-20, 100, -56, 92, -70, 56); c.bezierCurveTo(-86, 20, -70, -90, 0, -100); c.closePath();
  c.fillStyle = base; c.fill(); c.strokeStyle = OUTLINE; c.lineWidth = 5; c.stroke();
  c.save(); c.clip();
  if (type === 'starry') {
    for (const [x, y, r] of [[-30, -40, 9], [28, -10, 7], [-10, 30, 8], [34, 52, 6], [-42, 14, 5]]) star(c, x, y, r, spot);
  } else {
    for (const [x, y, r] of [[-30, -40, 14], [30, -20, 11], [-14, 24, 15], [34, 50, 10], [-46, 40, 8]]) ell(c, x, y, r, r, spot, false);
  }
  c.restore();
  ell(c, -30, -46, 10, 22, 'rgba(255,255,255,0.55)', false, 0.3);
  c.beginPath(); c.moveTo(0, -100); c.bezierCurveTo(70, -90, 86, 20, 70, 56); c.bezierCurveTo(56, 92, 20, 100, 0, 100); c.bezierCurveTo(-20, 100, -56, 92, -70, 56); c.bezierCurveTo(-86, 20, -70, -90, 0, -100); c.closePath();
  c.strokeStyle = OUTLINE; c.lineWidth = 5; c.stroke();
  c.restore();
}

export function star(c: Ctx, x: number, y: number, r: number, fill: string, stroke = false) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
  if (stroke) { c.strokeStyle = OUTLINE; c.lineWidth = 3; c.stroke(); }
}

/* ---------------------------- Sprites de base mis en cache ---------------------------- */
const baseCache = new Map<string, HTMLCanvasElement>();
const S = 384;

function recolorImage(img: HTMLImageElement, rarity: number): HTMLCanvasElement {
  const cv = document.createElement('canvas'); cv.width = S; cv.height = S;
  const c = cv.getContext('2d')!;
  const k = Math.min(S / img.width, S / img.height);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(img, (S - img.width * k) / 2, (S - img.height * k) / 2, img.width * k, img.height * k);
  if (rarity === 0) return cv;
  const d = RARITIES[rarity];
  const data = c.getImageData(0, 0, S, S);
  const px = data.data;
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 8) continue;
    let [h, s, l] = rgbToHsl(px[i], px[i + 1], px[i + 2]);
    if (l < 0.22) continue; // garde les contours sombres
    if (d.gold) { h = 38 + (h % 40) * 0.25; } else { h += d.hue; }
    s = Math.min(1, s * d.sat); l = Math.min(0.97, l + d.light);
    const [r, g, b] = hslToRgb(h, s, l);
    px[i] = r; px[i + 1] = g; px[i + 2] = b;
  }
  c.putImageData(data, 0, 0);
  return cv;
}

export function baseSprite(id: string, rarity: number, enemyHue = 0): HTMLCanvasElement {
  const key = `${id}:${rarity}:${enemyHue}`;
  const hit = baseCache.get(key);
  if (hit) return hit;
  const isEnemy = ENEMY_IDS.includes(id);
  const img = getImage(`${isEnemy ? 'enemies' : 'creatures'}/${id}`);
  let cv: HTMLCanvasElement;
  if (img) cv = recolorImage(img, isEnemy ? 0 : rarity);
  else {
    cv = document.createElement('canvas'); cv.width = S; cv.height = S;
    const c = cv.getContext('2d')!;
    c.translate(S / 2, S / 2 + 6); c.scale(S / 280, S / 280);
    if (isEnemy) drawProcEnemy(c, id as EnemyKind, enemyHue);
    else {
      const sp = SPECIES_BY_ID[id as SpeciesId];
      drawProc(c, sp.id, { body: shiftHex(sp.body, rarity), belly: shiftHex(sp.belly, rarity), accent: shiftHex(sp.accent, rarity) });
    }
  }
  if (!img && !artReady(id)) { lazyLoad(`${isEnemy ? 'enemies' : 'creatures'}/${id}`); return cv; } // illustration pas encore chargée : on ne garde pas le dessin de secours
  baseCache.set(key, cv);
  return cv;
}

/* ---------------------------- Créature complète (formes d'évolution) ---------------------------- */
/** Sprites dessinés tournés vers la gauche : on les retourne au combat pour que les alliés regardent à droite. */
export const FACES_LEFT = new Set(['foxember', 'lunamew', 'magmole', 'boltail', 'sunpip', 'dragnub', 'pricklit', 'thunderhop', 'mistfin', 'fernfawn', 'starfin', 'peachpup', 'lanternail', 'kelpkit', 'cometkit', 'sparkpig', 'auroraeon']);

export function drawCreature(c: Ctx, id: string, rarity: number, stars: number, cx: number, cy: number, size: number, time = 0, opts: { enemyHue?: number; flip?: boolean; alpha?: number } = {}) {
  const base = baseSprite(id, rarity, opts.enemyHue ?? 0);
  const isEnemy = ENEMY_IDS.includes(id);
  const k = (size / 200) * (isEnemy ? 1 : 0.84 + stars * 0.04);
  c.save();
  c.globalAlpha = opts.alpha ?? 1;
  c.translate(cx, cy); c.scale(opts.flip ? -k : k, k);
  if (!isEnemy) {
    if (rarity >= 3 || stars >= 6) {
      const g = c.createRadialGradient(0, 0, 20, 0, 0, 130);
      const col = stars >= 7 ? '255,120,220' : rarity === 4 ? '255,210,80' : '190,120,255';
      g.addColorStop(0, `rgba(${col},0.55)`); g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, 130, 0, Math.PI * 2); c.fill();
    }
    if (stars >= 4) { // ailes
      c.save(); c.translate(0, -6);
      const flap = Math.sin(time * 6) * 0.08;
      for (const sx of [-1, 1]) { c.save(); c.scale(sx, 1); c.rotate(0.35 + flap); ell(c, 82, -24, 38, 20, '#ffffff', true, -0.5); ell(c, 74, -6, 26, 13, '#e8f4ff', false, -0.2); c.restore(); }
      c.restore();
    }
  }
  c.drawImage(base, -128, -128 - 6, 256, 256);
  if (!isEnemy) {
    if (stars >= 3) { // écharpe
      c.strokeStyle = '#ff6b8a'; c.lineWidth = 12; c.lineCap = 'round';
      c.beginPath(); c.arc(0, 44, 56, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      c.strokeStyle = OUTLINE; c.lineWidth = 3; c.stroke();
    }
    if (stars >= 2) { // nœud
      c.save(); c.translate(58, -66);
      poly(c, [[0, 0], [-24, -14], [-24, 14]], '#ff8fb1'); poly(c, [[0, 0], [24, -14], [24, 14]], '#ff8fb1');
      ell(c, 0, 0, 7, 7, '#ffd84d'); c.restore();
    }
    if (stars >= 5) { // couronne
      c.save(); c.translate(0, -96);
      poly(c, [[-32, 18], [-36, -10], [-18, 4], [0, -18], [18, 4], [36, -10], [32, 18]], '#ffd23f');
      ell(c, 0, 6, 5, 5, '#ff5d73', false); c.restore();
    }
    if (stars >= 6) { // étincelles en orbite
      for (let i = 0; i < (stars >= 7 ? 5 : 3); i++) {
        const a = time * 2 + (i * Math.PI * 2) / (stars >= 7 ? 5 : 3);
        star(c, Math.cos(a) * 108, Math.sin(a) * 70 - 10, 9, stars >= 7 ? '#ff9de6' : '#fff2a8', true);
      }
    }
    if (rarity === 4) { const a = (time * 1.5) % 1; star(c, -70 + a * 30, -50 - a * 20, 8 * (1 - a), '#fff7c2'); }
  }
  c.restore();
}

/* ---------------------------- Images d'UI (cachées) ---------------------------- */
const dataCache = new Map<string, string>();
export function creatureImage(id: string, rarity: number, stars: number): string {
  const key = `${id}:${rarity}:${stars}`;
  const hit = dataCache.get(key);
  if (hit) return hit;
  const cv = document.createElement('canvas'); cv.width = 192; cv.height = 192;
  drawCreature(cv.getContext('2d')!, id, rarity, stars, 96, 104, 112, 0.3);
  const url = cv.toDataURL('image/png');
  if (artReady(id)) dataCache.set(key, url);
  return url;
}
export function eggImage(type: EggType): string {
  const key = `egg:${type}`;
  const hit = dataCache.get(key);
  if (hit) return hit;
  const cv = document.createElement('canvas'); cv.width = 120; cv.height = 140;
  const c = cv.getContext('2d')!; c.translate(60, 72); c.scale(0.58, 0.58); drawEgg(c, type);
  const url = cv.toDataURL('image/png');
  dataCache.set(key, url);
  return url;
}
export function silhouetteImage(id: string): string {
  const key = `sil:${id}`;
  const hit = dataCache.get(key);
  if (hit) return hit;
  const src = baseSprite(id, 0);
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
  const c = cv.getContext('2d')!; c.drawImage(src, 0, 0, 128, 128);
  c.globalCompositeOperation = 'source-in'; c.fillStyle = '#c9bfd9'; c.fillRect(0, 0, 128, 128);
  const url = cv.toDataURL('image/png');
  if (artReady(id)) dataCache.set(key, url);
  return url;
}

/* ---------------------------- Décors ---------------------------- */
/** Fond propre à une zone (art/bg/z<N>.png), chargé à la demande ; absent = fond commun teinté. */
const zoneBgs = new Map<number, HTMLImageElement | null>();
function zoneBg(zone: number): HTMLImageElement | undefined {
  const hit = zoneBgs.get(zone);
  if (hit) return hit;
  if (hit === undefined) {
    zoneBgs.set(zone, null);
    const img = new Image();
    img.onload = () => zoneBgs.set(zone, img);
    img.src = `${import.meta.env.BASE_URL}art/bg/z${zone}.png`;
  }
  return undefined;
}
export function drawBackground(c: Ctx, w: number, h: number, zone: number, t: number) {
  const z = ZONE_DEFS[zone];
  const zbg = zoneBg(zone);
  if (zbg) { c.drawImage(zbg, 0, 0, w, h); return; }
  const img = getImage('bg');
  if (img) {
    c.drawImage(img, 0, 0, w, h);
    // teinte par zone : voile coloré
    c.globalCompositeOperation = 'soft-light'; c.fillStyle = z.skyTop; c.globalAlpha = 0.55; c.fillRect(0, 0, w, h);
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    return;
  }
  const g = c.createLinearGradient(0, 0, 0, h * 0.62);
  g.addColorStop(0, z.skyTop); g.addColorStop(1, z.skyBottom);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  // nuages
  c.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 4; i++) {
    const x = ((i * 130 + t * 6) % (w + 120)) - 60, y = 24 + i * 22;
    ell(c, x, y, 34, 12, undefined, false); c.beginPath(); c.ellipse(x, y, 34, 12, 0, 0, 7); c.ellipse(x + 20, y - 6, 22, 11, 0, 0, 7); c.ellipse(x - 20, y - 4, 20, 10, 0, 0, 7); c.fill();
  }
  // collines
  c.fillStyle = shiftTone(z.ground, -0.12);
  c.beginPath(); c.moveTo(0, h * 0.62); c.quadraticCurveTo(w * 0.25, h * 0.38, w * 0.5, h * 0.6); c.quadraticCurveTo(w * 0.75, h * 0.42, w, h * 0.58); c.lineTo(w, h); c.lineTo(0, h); c.fill();
  c.fillStyle = z.ground; c.fillRect(0, h * 0.6, w, h * 0.4);
  c.fillStyle = 'rgba(255,255,255,0.18)';
  for (let i = 0; i < 9; i++) ell(c, (i * 47 + 20) % w, h * 0.66 + ((i * 29) % 70), 18, 4, undefined, false), c.fill();
  // grand arbre lointain
  c.fillStyle = shiftTone(z.ground, -0.22); c.fillRect(w * 0.47, h * 0.34, 10, h * 0.26);
  c.beginPath(); c.arc(w * 0.47 + 5, h * 0.32, 34, 0, Math.PI * 2); c.arc(w * 0.47 - 20, h * 0.38, 24, 0, Math.PI * 2); c.arc(w * 0.47 + 30, h * 0.38, 24, 0, Math.PI * 2); c.fill();
}
function shiftTone(hex: string, dl: number) { const [r, g, b] = hexToRgb(hex); const [h, s, l] = rgbToHsl(r, g, b); return toHex(...hslToRgb(h, s, Math.max(0, Math.min(1, l + dl)))); }

export { ELEMENT_COLOR };
