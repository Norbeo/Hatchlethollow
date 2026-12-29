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
export const unlocked = (s: GameState, x: { need?: Unlock }) => !x.need || achValue(s, x.need.stat) >= x.need.target;
export const titleOf = (s: GameState) => TITLES.find((x) => x.id === s.profile.title && unlocked(s, x)) ?? TITLES[0];
export const themeOf = (s: GameState) => THEMES.find((x) => x.id === s.profile.theme && unlocked(s, x)) ?? THEMES[0];
