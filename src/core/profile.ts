/** Personnalisation du gardien : titres et thèmes, débloqués en jouant (jamais vendus). */
import { achValue } from './actions';
import type { AchStat } from './data';
import type { GameState } from './types';

interface Unlock { stat: AchStat; target: number }
export interface Title { id: string; name: string; need?: Unlock }
export interface Theme { id: string; name: string; need?: Unlock; vars: Record<string, string> }

export const TITLES: Title[] = [
  { id: 'warden', name: 'Warden' },
  { id: 'hatcher', name: 'Egg Whisperer', need: { stat: 'hatched', target: 100 } },
  { id: 'friend', name: 'Best Friend', need: { stat: 'pets', target: 50 } },
  { id: 'fuser', name: 'Alchemist', need: { stat: 'merged', target: 50 } },
  { id: 'scout', name: 'Trailblazer', need: { stat: 'expeditions', target: 25 } },
  { id: 'dex', name: 'Scholar of the Book', need: { stat: 'dex', target: 80 } },
  { id: 'boss', name: 'Grumble Tamer', need: { stat: 'bossKills', target: 50 } },
  { id: 'legend', name: 'Golden Touch', need: { stat: 'legendFound', target: 1 } },
  { id: 'tower', name: 'Tower Master', need: { stat: 'tower', target: 100 } },
  { id: 'hero', name: 'Hero of the Hollow', need: { stat: 'zones', target: 8 } },
];

const theme = (bg: string, line: string, pri: string, priD: string, soft: string, page: string, acc: string) => ({ '--bg': bg, '--line': line, '--pri': pri, '--pri-d': priD, '--soft': soft, '--page': page, '--acc': acc });
export const THEMES: Theme[] = [
  { id: 'honey', name: 'Honey', vars: theme('#fff4e0', '#ecd9c3', '#ff8fb1', '#e0658e', '#ffe3ee', '#f6e3c4', '#7bd6c4') },
  { id: 'mint', name: 'Mint', need: { stat: 'zones', target: 1 }, vars: theme('#e9f8ee', '#c3e2cf', '#6fd39b', '#3f9d68', '#d6f5e2', '#cfeedd', '#ffc46b') },
  { id: 'lavender', name: 'Lavender', need: { stat: 'dex', target: 20 }, vars: theme('#f4eeff', '#d9cdf0', '#b99bf5', '#8562d0', '#e9defF'.toLowerCase(), '#e2d6f7', '#ffb3d1') },
  { id: 'lagoon', name: 'Lagoon', need: { stat: 'tower', target: 10 }, vars: theme('#e6f5ff', '#bfdcee', '#74bdf5', '#3d86c4', '#d5ecff', '#cbe6f7', '#ffd166') },
  { id: 'ember', name: 'Ember', need: { stat: 'bossKills', target: 8 }, vars: theme('#fff0e8', '#f0cdb9', '#ff9d6e', '#d2683a', '#ffe0d0', '#f7d9c8', '#ffd23f') },
  { id: 'gold', name: 'Golden Hour', need: { stat: 'dex', target: 80 }, vars: theme('#fffbe3', '#eadc9c', '#ffd23f', '#b8890b', '#fff0b0', '#f5e9b4', '#ff9fb8') },
];
/** Décorations du Refuge ; `h` = hauteur à l'écran. */
export interface DecorDef { id: string; name: string; h: number; need?: Unlock }
export const DECORS: DecorDef[] = [
  { id: 'nest', name: 'Cozy nest', h: 46 },
  { id: 'bench', name: 'Garden bench', h: 58 },
  { id: 'flowers', name: 'Tulip bed', h: 58, need: { stat: 'pets', target: 5 } },
  { id: 'basket', name: 'Berry basket', h: 46, need: { stat: 'fed', target: 50 } },
  { id: 'campfire', name: 'Campfire', h: 62, need: { stat: 'expeditions', target: 3 } },
  { id: 'lamp', name: 'Lantern', h: 100, need: { stat: 'zones', target: 2 } },
  { id: 'bridge', name: 'Little bridge', h: 60, need: { stat: 'expeditions', target: 10 } },
  { id: 'swing', name: 'Swing', h: 92, need: { stat: 'pets', target: 30 } },
  { id: 'mushroom', name: 'Mushroom cottage', h: 104, need: { stat: 'dex', target: 30 } },
  { id: 'crystals', name: 'Glowing crystals', h: 74, need: { stat: 'zones', target: 4 } },
  { id: 'fountain', name: 'Fountain', h: 88, need: { stat: 'dex', target: 60 } },
  { id: 'windmill', name: 'Windmill', h: 118, need: { stat: 'tower', target: 25 } },
];
export const DECOR_AREA = { x0: 24, x1: 336, y0: 168, y1: 294 };
export function placeDecor(s: GameState, id: string, x: number, y: number): boolean {
  const def = DECORS.find((d) => d.id === id);
  if (!def || !unlocked(s, def)) return false;
  const A = DECOR_AREA, px = Math.round(Math.max(A.x0, Math.min(A.x1, x))), py = Math.round(Math.max(A.y0, Math.min(A.y1, y)));
  const old = s.refuge.decor.find((d) => d.id === id);
  if (old) { old.x = px; old.y = py; } else s.refuge.decor.push({ id, x: px, y: py });
  return true;
}
export const removeDecor = (s: GameState, id: string) => { s.refuge.decor = s.refuge.decor.filter((d) => d.id !== id); };

export const unlocked = (s: GameState, x: { need?: Unlock }) => !x.need || achValue(s, x.need.stat) >= x.need.target;
export const titleOf = (s: GameState) => TITLES.find((x) => x.id === s.profile.title && unlocked(s, x)) ?? TITLES[0];
export const themeOf = (s: GameState) => THEMES.find((x) => x.id === s.profile.theme && unlocked(s, x)) ?? THEMES[0];
