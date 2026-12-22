/**
 * Art : uniquement les illustrations Canva de public/art (créatures et ennemis en WebP, œufs, fonds, icônes),
 * avec variantes de couleur par rareté. Plus aucun dessin de secours dessiné en code.
 */
import { ELEMENT_COLOR, ZONE_DEFS } from '../core/data';
import { EVOLUTIONS } from '../core/evolutions';
import type { EggType } from '../core/types';

const OUTLINE = '#4a2c5a';

/* ---------------------------- Assets optionnels ---------------------------- */
const images = new Map<string, HTMLImageElement>();
export function getImage(key: string): HTMLImageElement | undefined { return images.get(key); }

let readyTimer: ReturnType<typeof setTimeout> | undefined;
export async function loadAssets(keys: string[]): Promise<void> {
  await Promise.all(keys.map((k) => new Promise<void>((res) => {
    const img = new Image();
    img.onload = () => { images.set(k, img); res(); };
    img.onerror = () => res();
    img.src = `${import.meta.env.BASE_URL}art/${k}.${/^(creatures|enemies)\//.test(k) ? 'webp' : 'png'}`;
  })));
  // Un seul rafraîchissement même si beaucoup d'images arrivent en même temps.
  clearTimeout(readyTimer);
  readyTimer = setTimeout(() => window.dispatchEvent(new Event('art-ready')), 120);
}
let assetSet: Set<string> | null = null;
/** Vrai si le sprite de cet id est prêt (ou n'a pas d'illustration prévue) : on peut alors mettre son rendu en cache. */
export function artReady(id: string): boolean {
  assetSet ??= new Set([...ASSET_KEYS, ...EVO_KEYS]);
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
  'creatures/cloudlamb', 'creatures/magmaduck', 'creatures/reefray', 'creatures/gemlynx', 'creatures/icepeng', 'creatures/torchmouse', 'creatures/dewdrop', 'creatures/starfin', 'creatures/cottonbat', 'creatures/peachpup', 'creatures/lanternail', 'creatures/kelpkit', 'creatures/quartzbug', 'creatures/cometkit', 'creatures/sparkpig', 'creatures/blazefinch', 'creatures/kindlefawn', 'creatures/toastlet', 'creatures/wickowl', 'creatures/bubbleseal', 'creatures/pearloyster', 'creatures/mintotter', 'creatures/halobun', 'creatures/lumifrog', 'creatures/sylvanthos', 'creatures/gaiaroot', 'creatures/solarion', 'creatures/ashenphoenix', 'creatures/tidalune', 'creatures/coralisse', 'creatures/stormaris', 'creatures/auroraeon', 'creatures/cocoapup', 'creatures/cinderbee', 'creatures/pyrogecko', 'creatures/coralfin', 'creatures/tidepup', 'creatures/zapcrab', 'creatures/prismoose', 'creatures/ionbun',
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
  'eggs/plain', 'eggs/shiny', 'eggs/starry', 'eggs/leaf', 'eggs/flame', 'eggs/wave', 'eggs/spark', 'logo',
];

/** Évolutions : chargées en arrière-plan après le démarrage (ou à la demande), pour ne pas ralentir l'ouverture du jeu. */
export const EVO_KEYS = EVOLUTIONS.map((e) => `creatures/${e.id}`);

type Ctx = CanvasRenderingContext2D;
const ENEMY_IDS: string[] = ['snowgrub', 'gumdrake', 'sandsnap', 'puffstorm', 'icicrawler', 'jellimimic', 'dustwisp', 'thundermite', 'meadowking', 'sporemother', 'tidecrab', 'magmaw', 'frostbeard', 'gummadrake', 'dunescorpio', 'stormemperor', 'grumblin', 'spitto', 'rumblo', 'grumblord', 'mossbat', 'stonepup', 'sludgey', 'bonelet', 'emberimp', 'frostlump', 'cloudling', 'gloomcap'];

/* ---------------------------- Œufs ---------------------------- */
export function drawEgg(c: Ctx, type: EggType, wobble = 0) {
  const img = getImage(`eggs/${type}`);
  if (!img) return;
  c.save(); c.rotate(wobble); c.drawImage(img, -100, -110, 200, 220); c.restore();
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

/** Sprite mis à l'échelle de son cache, sans aucune recoloration : la rareté se voit au cadre et à l'aura, pas à la couleur. */
function scaleImage(img: HTMLImageElement): HTMLCanvasElement {
  const cv = document.createElement('canvas'); cv.width = S; cv.height = S;
  const c = cv.getContext('2d')!;
  const k = Math.min(S / img.width, S / img.height);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(img, (S - img.width * k) / 2, (S - img.height * k) / 2, img.width * k, img.height * k);
  return cv;
}

export function baseSprite(id: string, _rarity = 0, _enemyHue = 0): HTMLCanvasElement {
  const key = id;
  const hit = baseCache.get(key);
  if (hit) return hit;
  const isEnemy = ENEMY_IDS.includes(id);
  const img = getImage(`${isEnemy ? 'enemies' : 'creatures'}/${id}`);
  let cv: HTMLCanvasElement;
  if (img) cv = scaleImage(img);
  else { cv = document.createElement('canvas'); cv.width = S; cv.height = S; }
  if (!img && !artReady(id)) { lazyLoad(`${isEnemy ? 'enemies' : 'creatures'}/${id}`); return cv; } // illustration pas encore chargée : on ne garde pas le dessin de secours
  baseCache.set(key, cv);
  return cv;
}

/* ---------------------------- Créature complète (formes d'évolution) ---------------------------- */
/** Sprites dessinés tournés vers la gauche : on les retourne au combat pour que les alliés regardent à droite. */
export const FACES_LEFT = new Set(['foxember', 'lunamew', 'magmole', 'boltail', 'sunpip', 'dragnub', 'pricklit', 'fernfawn', 'starfin', 'peachpup', 'lanternail', 'kelpkit', 'cometkit', 'sparkpig', 'auroraeon', 'gemlynx', 'voltaris', 'ashenphoenix', 'solarion', 'ashcub', 'dunefox', 'blazefinch', 'stormaris', 'glimmoth', 'coralfin', 'ionbun', 'hearthling', 'brookling', 'desertling', 'geodemole', 'stargem', 'angelbun', 'pondprince', 'geyserine']);
/** Ennemis dessinés tournés vers la droite : retournés au combat pour faire face à l'équipe. */
export const FACES_RIGHT = new Set(['meadowking', 'frostbeard', 'emberimp', 'mossbat', 'stonepup', 'spitto', 'frostlump']);

const creatureScale = (id: string, size: number, stars: number) => (size / 200) * (ENEMY_IDS.includes(id) ? 1 : 0.84 + stars * 0.04);

const topCache = new Map<string, number>();
/** Position (relative au centre de drawCreature) du premier pixel opaque du sprite : sert à poser la barre de vie juste au-dessus de la tête. */
export function spriteTop(id: string, size: number, stars: number): number {
  let row = topCache.get(id);
  if (row === undefined) {
    const px = baseSprite(id).getContext('2d')!.getImageData(0, 0, S, S).data;
    row = 0;
    for (let i = 3; i < px.length; i += 4) if (px[i] > 60) { row = Math.floor(i / 4 / S) / S; break; }
    if (artReady(id)) topCache.set(id, row);
  }
  return (row * 256 - 134) * creatureScale(id, size, stars);
}

export function drawCreature(c: Ctx, id: string, rarity: number, stars: number, cx: number, cy: number, size: number, time = 0, opts: { enemyHue?: number; flip?: boolean; alpha?: number } = {}) {
  const base = baseSprite(id, rarity, opts.enemyHue ?? 0);
  const isEnemy = ENEMY_IDS.includes(id);
  const k = creatureScale(id, size, stars);
  c.save();
  c.globalAlpha = opts.alpha ?? 1;
  c.translate(cx, cy); c.scale(opts.flip ? -k : k, k);
  if (!isEnemy) {
    if (rarity >= 3) {
      const g = c.createRadialGradient(0, 0, 20, 0, 0, 130);
      const col = rarity === 4 ? '255,210,80' : '190,120,255';
      g.addColorStop(0, `rgba(${col},0.55)`); g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, 130, 0, Math.PI * 2); c.fill();
    }
  }
  c.drawImage(base, -128, -134, 256, 256);
  if (!isEnemy) {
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
  if (getImage(`eggs/${type}`)) dataCache.set(key, url);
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
export function drawBackground(c: Ctx, w: number, h: number, zone: number, _t: number) {
  const z = ZONE_DEFS[zone];
  const zbg = zoneBg(zone);
  if (zbg) { c.drawImage(zbg, 0, 0, w, h); return; }
  c.fillStyle = z.skyBottom; c.fillRect(0, 0, w, h); // le temps que l'illustration de la zone arrive
}

export { ELEMENT_COLOR };
