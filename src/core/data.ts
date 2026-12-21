import type { Element, EggType, EnemyKind, Reward, Role, SpeciesId } from './types';

export interface SpeciesDef {
  /** Légendaire : jamais dans les œufs normaux, très rare dans l'œuf étoilé et les œufs d'élément. */
  legendary?: boolean;
  id: SpeciesId;
  name: string;
  element: Element;
  role: Role;
  body: string;
  belly: string;
  accent: string;
  /** forme de base pour l'art procédural de secours */
  shape: 'blob' | 'bunny' | 'cub' | 'puff' | 'drop' | 'bubble' | 'pup' | 'moth';
}

export const SPECIES: SpeciesDef[] = [
  { id: 'sproutle', name: 'Sproutle', element: 'leaf', role: 'guardian', body: '#7ed68a', belly: '#d6f5c9', accent: '#3f9f58', shape: 'blob' },
  { id: 'mossbun', name: 'Mossbun', element: 'leaf', role: 'healer', body: '#9ccc6e', belly: '#f1f7d8', accent: '#5d8a3a', shape: 'bunny' },
  { id: 'embit', name: 'Embit', element: 'flame', role: 'striker', body: '#ff9a56', belly: '#ffe2b8', accent: '#ff5a36', shape: 'cub' },
  { id: 'cinderpuff', name: 'Cinderpuff', element: 'flame', role: 'mage', body: '#ff6b6b', belly: '#ffd1c4', accent: '#ffb347', shape: 'puff' },
  { id: 'drippo', name: 'Drippo', element: 'wave', role: 'guardian', body: '#5db7f5', belly: '#d4efff', accent: '#2f7fd1', shape: 'drop' },
  { id: 'bubblin', name: 'Bubblin', element: 'wave', role: 'mage', body: '#6fe3e0', belly: '#e0fffb', accent: '#2cb5b0', shape: 'bubble' },
  { id: 'zapkin', name: 'Zapkin', element: 'spark', role: 'striker', body: '#ffd84d', belly: '#fff4bd', accent: '#f2a900', shape: 'pup' },
  { id: 'glimmoth', name: 'Glimmoth', element: 'spark', role: 'healer', body: '#c7a6ff', belly: '#f1e6ff', accent: '#8c63e8', shape: 'moth' },
  { id: 'sporlet', name: 'Sporlet', element: 'leaf', role: 'striker', body: '#ff9ec0', belly: '#fff0d6', accent: '#e0557f', shape: 'puff' },
  { id: 'cactot', name: 'Cactot', element: 'leaf', role: 'mage', body: '#7fd69a', belly: '#e2f8d4', accent: '#e07a4f', shape: 'blob' },
  { id: 'wispip', name: 'Wispip', element: 'flame', role: 'healer', body: '#fff0d0', belly: '#ffffff', accent: '#ffa63d', shape: 'drop' },
  { id: 'dragnub', name: 'Dragnub', element: 'flame', role: 'guardian', body: '#ff7a5c', belly: '#ffe6b8', accent: '#ffb347', shape: 'cub' },
  { id: 'finnlet', name: 'Finnlet', element: 'wave', role: 'striker', body: '#5fb0f0', belly: '#c9f0ff', accent: '#2f7fd1', shape: 'drop' },
  { id: 'axoloo', name: 'Axoloo', element: 'wave', role: 'healer', body: '#ffb3d1', belly: '#c9f5ee', accent: '#59c9c0', shape: 'bunny' },
  { id: 'hootzap', name: 'Hootzap', element: 'spark', role: 'mage', body: '#ffe66d', belly: '#fff8c9', accent: '#b794f6', shape: 'puff' },
  { id: 'petalpaw', name: 'Petalpaw', element: 'leaf', role: 'healer', body: '#ffb3cf', belly: '#fff0f5', accent: '#ff7fae', shape: 'cub' },
  { id: 'turtleaf', name: 'Turtleaf', element: 'leaf', role: 'guardian', body: '#8fd68a', belly: '#e8f8c8', accent: '#3f9a4f', shape: 'blob' },
  { id: 'magmole', name: 'Magmole', element: 'flame', role: 'mage', body: '#e8873f', belly: '#ffd9a8', accent: '#ff5a3c', shape: 'blob' },
  { id: 'foxember', name: 'Foxember', element: 'flame', role: 'striker', body: '#f26a3a', belly: '#fff0dc', accent: '#ffb02e', shape: 'pup' },
  { id: 'jellyp', name: 'Jellyp', element: 'wave', role: 'mage', body: '#a8dcff', belly: '#e6f6ff', accent: '#5ab4f0', shape: 'bubble' },
  { id: 'shellbo', name: 'Shellbo', element: 'wave', role: 'guardian', body: '#4a9be0', belly: '#ffe3cf', accent: '#f2a98c', shape: 'blob' },
  { id: 'staroo', name: 'Staroo', element: 'spark', role: 'striker', body: '#ffe27a', belly: '#fff6cf', accent: '#a98be6', shape: 'moth' },
  { id: 'boltail', name: 'Boltail', element: 'spark', role: 'striker', body: '#ffe58a', belly: '#fffbe8', accent: '#ffc61a', shape: 'pup' },
  { id: 'honeybun', name: 'Honeybun', element: 'leaf', role: 'healer', body: '#ffd54a', belly: '#fff3c4', accent: '#7a4a1e', shape: 'cub' },
  { id: 'mossling', name: 'Mossling', element: 'leaf', role: 'guardian', body: '#d9a066', belly: '#f6e2c0', accent: '#6bbf59', shape: 'pup' },
  { id: 'mistfin', name: 'Mistfin', element: 'wave', role: 'healer', body: '#8fd8d0', belly: '#e8fbf8', accent: '#5aa8c8', shape: 'cub' },
  { id: 'pebblet', name: 'Pebblet', element: 'wave', role: 'guardian', body: '#9a8fb0', belly: '#e6dff0', accent: '#6fd4ff', shape: 'blob' },
  { id: 'cinderlamb', name: 'Cinderlamb', element: 'flame', role: 'guardian', body: '#4a3b4f', belly: '#6b5570', accent: '#ff7a2e', shape: 'puff' },
  { id: 'sunpip', name: 'Sunpip', element: 'flame', role: 'striker', body: '#ff9d3d', belly: '#ffe3a8', accent: '#ffd23f', shape: 'puff' },
  { id: 'thunderhop', name: 'Thunderhop', element: 'spark', role: 'striker', body: '#ffe14d', belly: '#fff6b8', accent: '#b794f6', shape: 'bubble' },
  { id: 'lunamew', name: 'Lunamew', element: 'spark', role: 'mage', body: '#c9a8ff', belly: '#f1e6ff', accent: '#ffd84d', shape: 'cub' },
  { id: 'verdantis', name: 'Verdantis', element: 'leaf', role: 'guardian', legendary: true, body: '#9bd66b', belly: '#f1ffd8', accent: '#3f8f3a', shape: 'pup' },
  { id: 'pyrovia', name: 'Pyrovia', element: 'flame', role: 'mage', legendary: true, body: '#ff8a2e', belly: '#ffe08a', accent: '#e8342e', shape: 'moth' },
  { id: 'aquoria', name: 'Aquoria', element: 'wave', role: 'healer', legendary: true, body: '#7fd8f0', belly: '#e6fbff', accent: '#2f9ad1', shape: 'drop' },
  { id: 'voltaris', name: 'Voltaris', element: 'spark', role: 'striker', legendary: true, body: '#9a7be0', belly: '#efe6ff', accent: '#ffd84d', shape: 'pup' },
  { id: 'snowpuff', name: 'Snowpuff', element: 'wave', role: 'striker', body: '#f4f9ff', belly: '#ffffff', accent: '#7cc4ff', shape: 'pup' },
  { id: 'candyfin', name: 'Candyfin', element: 'wave', role: 'healer', body: '#ffb3d9', belly: '#c9f5e6', accent: '#59d4b0', shape: 'drop' },
  { id: 'dunefox', name: 'Dunefox', element: 'flame', role: 'healer', body: '#f3c88a', belly: '#fff0d6', accent: '#e8a14a', shape: 'pup' },
  { id: 'ashcub', name: 'Ashcub', element: 'flame', role: 'guardian', body: '#4a4450', belly: '#6b6370', accent: '#ff7a2e', shape: 'cub' },
  { id: 'bloomoth', name: 'Bloomoth', element: 'leaf', role: 'healer', body: '#a8e07a', belly: '#f1ffd8', accent: '#ff8fb1', shape: 'moth' },
  { id: 'crystalpaw', name: 'Crystalpaw', element: 'spark', role: 'guardian', body: '#b79cf0', belly: '#efe6ff', accent: '#8a5cd8', shape: 'pup' },
  { id: 'gloweel', name: 'Gloweel', element: 'spark', role: 'mage', body: '#2f4aa0', belly: '#6f8be0', accent: '#ffe14d', shape: 'drop' },
  { id: 'acornub', name: 'Acornub', element: 'leaf', role: 'striker', body: '#b9803f', belly: '#f6e2c0', accent: '#7a4a1e', shape: 'cub' },
  { id: 'lilypod', name: 'Lilypod', element: 'leaf', role: 'healer', body: '#9be37a', belly: '#e8f8c8', accent: '#ff8fb1', shape: 'blob' },
  { id: 'berrybee', name: 'Berrybee', element: 'leaf', role: 'mage', body: '#e8433e', belly: '#ffd3c4', accent: '#7a3fa8', shape: 'puff' },
  { id: 'fernfawn', name: 'Fernfawn', element: 'leaf', role: 'guardian', body: '#4ec4ae', belly: '#d4f5ea', accent: '#3a9a6a', shape: 'pup' },
  { id: 'sunflowl', name: 'Sunflowl', element: 'leaf', role: 'healer', body: '#ffd84d', belly: '#fff3c4', accent: '#ff9d2e', shape: 'puff' },
  { id: 'vinewyrm', name: 'Vinewyrm', element: 'leaf', role: 'striker', body: '#8fdc6a', belly: '#e8f8c8', accent: '#e8433e', shape: 'drop' },
  { id: 'pumpkit', name: 'Pumpkit', element: 'leaf', role: 'mage', body: '#ff9a2e', belly: '#ffd9a8', accent: '#4aa83a', shape: 'cub' },
  { id: 'bamboop', name: 'Bamboop', element: 'leaf', role: 'guardian', body: '#f4f6d8', belly: '#ffffff', accent: '#3a3a3a', shape: 'cub' },
  { id: 'pricklit', name: 'Pricklit', element: 'spark', role: 'guardian', body: '#8d86a8', belly: '#ffe8cf', accent: '#ffd23f', shape: 'cub' },
  { id: 'cloudlamb', name: 'Cloudlamb', element: 'spark', role: 'mage', body: '#f4f8ff', belly: '#ffffff', accent: '#ffd23f', shape: 'puff' },
  { id: 'magmaduck', name: 'Magmaduck', element: 'flame', role: 'striker', body: '#e8433e', belly: '#ff9a5a', accent: '#3a2f3a', shape: 'bubble' },
  { id: 'reefray', name: 'Reefray', element: 'wave', role: 'healer', body: '#4fd6c8', belly: '#c8f7f0', accent: '#ff9fb8', shape: 'drop' },
  { id: 'gemlynx', name: 'Gemlynx', element: 'spark', role: 'striker', body: '#b79cf0', belly: '#efe6ff', accent: '#8a5cd8', shape: 'pup' },
  { id: 'icepeng', name: 'Icepeng', element: 'wave', role: 'guardian', body: '#bfe4ff', belly: '#f4fbff', accent: '#6fb8ff', shape: 'bubble' },
  { id: 'torchmouse', name: 'Torchmouse', element: 'flame', role: 'striker', body: '#ff9a3d', belly: '#ffe0b8', accent: '#ff4d2e', shape: 'cub' },
  { id: 'dewdrop', name: 'Dewdrop', element: 'wave', role: 'healer', body: '#7fd8ff', belly: '#d8f4ff', accent: '#6ccf7a', shape: 'drop' },
  { id: 'starfin', name: 'Starfin', element: 'spark', role: 'mage', body: '#ffd84d', belly: '#fff3c4', accent: '#ff9d2e', shape: 'drop' },
  { id: 'cottonbat', name: 'Cottonbat', element: 'leaf', role: 'healer', body: '#ffd1e6', belly: '#ffffff', accent: '#d9a3f0', shape: 'moth' },
  { id: 'peachpup', name: 'Peachpup', element: 'leaf', role: 'striker', body: '#ffc7a0', belly: '#fff0e0', accent: '#6ccf7a', shape: 'pup' },
  { id: 'lanternail', name: 'Lanternail', element: 'flame', role: 'guardian', body: '#ff9d3d', belly: '#ffe3b8', accent: '#fff0c8', shape: 'blob' },
  { id: 'kelpkit', name: 'Kelpkit', element: 'wave', role: 'mage', body: '#4fc08a', belly: '#c8f2dc', accent: '#f6e8d8', shape: 'pup' },
  { id: 'quartzbug', name: 'Quartzbug', element: 'spark', role: 'guardian', body: '#9a95b8', belly: '#d8d4ee', accent: '#bfe9ff', shape: 'blob' },
  { id: 'cometkit', name: 'Cometkit', element: 'spark', role: 'mage', body: '#2f4aa0', belly: '#6f8be0', accent: '#7fd8ff', shape: 'pup' },
  { id: 'sparkpig', name: 'Sparkpig', element: 'leaf', role: 'striker', body: '#ff9fc0', belly: '#ffd9e6', accent: '#ffe14d', shape: 'cub' },
  { id: 'blazefinch', name: 'Blazefinch', element: 'flame', role: 'striker', body: '#ff5a2e', belly: '#ffd23f', accent: '#ff9a2e', shape: 'puff' },
  { id: 'kindlefawn', name: 'Kindlefawn', element: 'flame', role: 'healer', body: '#f6dcb8', belly: '#fff3df', accent: '#ff8a3a', shape: 'pup' },
  { id: 'toastlet', name: 'Toastlet', element: 'flame', role: 'healer', body: '#e8a44a', belly: '#ffe0a0', accent: '#ff7a2e', shape: 'blob' },
  { id: 'wickowl', name: 'Wickowl', element: 'flame', role: 'mage', body: '#5a4a52', belly: '#b8a8a8', accent: '#ffb43a', shape: 'puff' },
  { id: 'bubbleseal', name: 'Bubbleseal', element: 'wave', role: 'healer', body: '#7fc8ff', belly: '#e8f6ff', accent: '#bfe9ff', shape: 'drop' },
  { id: 'pearloyster', name: 'Pearloyster', element: 'wave', role: 'mage', body: '#ff9fc0', belly: '#ffd9e6', accent: '#4fb8c0', shape: 'blob' },
  { id: 'mintotter', name: 'Mintotter', element: 'wave', role: 'striker', body: '#9be0b8', belly: '#e8f8e8', accent: '#6ccfd8', shape: 'cub' },
  { id: 'halobun', name: 'Halobun', element: 'spark', role: 'healer', body: '#fff0d6', belly: '#ffffff', accent: '#ffd23f', shape: 'cub' },
  { id: 'lumifrog', name: 'Lumifrog', element: 'spark', role: 'striker', body: '#b8e84a', belly: '#f4ffb8', accent: '#ffd23f', shape: 'blob' },
  { id: 'sylvanthos', name: 'Sylvanthos', element: 'leaf', role: 'striker', legendary: true, body: '#8fd67a', belly: '#f1ffd8', accent: '#ff8fb1', shape: 'pup' },
  { id: 'gaiaroot', name: 'Gaiaroot', element: 'leaf', role: 'guardian', legendary: true, body: '#6aa84f', belly: '#cfe8b0', accent: '#8a6a3a', shape: 'blob' },
  { id: 'solarion', name: 'Solarion', element: 'flame', role: 'striker', legendary: true, body: '#ffc83a', belly: '#fff0b0', accent: '#ff7a1e', shape: 'pup' },
  { id: 'ashenphoenix', name: 'Ashenphoenix', element: 'flame', role: 'mage', legendary: true, body: '#3a2f3a', belly: '#8a2f3a', accent: '#ff7a2e', shape: 'puff' },
  { id: 'tidalune', name: 'Tidalune', element: 'wave', role: 'healer', legendary: true, body: '#3a3f9a', belly: '#bcd0ff', accent: '#ffe14d', shape: 'drop' },
  { id: 'coralisse', name: 'Coralisse', element: 'wave', role: 'mage', legendary: true, body: '#4fd6c8', belly: '#f0e6ff', accent: '#ff9fb8', shape: 'drop' },
  { id: 'stormaris', name: 'Stormaris', element: 'spark', role: 'mage', legendary: true, body: '#7a6fd0', belly: '#d8d0ff', accent: '#ffd84d', shape: 'puff' },
  { id: 'auroraeon', name: 'Auroraeon', element: 'spark', role: 'healer', legendary: true, body: '#ffffff', belly: '#e8f4ff', accent: '#7fe0c8', shape: 'pup' },
];
export const SPECIES_BY_ID = Object.fromEntries(SPECIES.map((s) => [s.id, s])) as Record<SpeciesId, SpeciesDef>;

export interface RarityDef { name: string; color: string; hue: number; sat: number; light: number; gold?: boolean }
export const RARITIES: RarityDef[] = [
  { name: 'Common', color: '#b9b4c9', hue: 0, sat: 1, light: 0 },
  { name: 'Uncommon', color: '#7ed68a', hue: 40, sat: 1, light: 0.02 },
  { name: 'Rare', color: '#5db7f5', hue: -55, sat: 1.05, light: 0.02 },
  { name: 'Epic', color: '#c77dff', hue: 150, sat: 1.1, light: 0.03 },
  { name: 'Legendary', color: '#ffc83d', hue: 0, sat: 1.25, light: 0.08, gold: true },
];

export const ELEMENT_COLOR: Record<Element, string> = {
  leaf: '#58c26a', flame: '#ff7a3d', wave: '#4aa8ff', spark: '#f5c518',
};
/** Qui bat qui : leaf > wave > flame > leaf. */
export const ELEMENT_BEATS: Partial<Record<Element, Element>> = { leaf: 'wave', wave: 'flame', flame: 'leaf' };

export const EGG_TYPES: EggType[] = ['plain', 'shiny', 'starry', 'leaf', 'flame', 'wave', 'spark'];
/** Œufs d'élément : ne donnent que des créatures de leur élément. */
export const ELEMENT_EGGS: EggType[] = ['leaf', 'flame', 'wave', 'spark'];
export const EGG_NAMES: Record<EggType, string> = { plain: 'Plain Egg', shiny: 'Shiny Egg', starry: 'Starry Egg', leaf: 'Leaf Egg', flame: 'Flame Egg', wave: 'Wave Egg', spark: 'Spark Egg' };

export interface ZoneDef { id: string; name: string; element: Element; skyTop: string; skyBottom: string; ground: string; enemyHue: number }
export const ZONE_DEFS: ZoneDef[] = [
  { id: 'meadow', name: 'Sunny Meadow', element: 'leaf', skyTop: '#8fd8ff', skyBottom: '#e8f9ff', ground: '#8fdc7a', enemyHue: 0 },
  { id: 'grove', name: 'Mushroom Grove', element: 'leaf', skyTop: '#b9a5f5', skyBottom: '#f3e8ff', ground: '#7bc99a', enemyHue: 40 },
  { id: 'creek', name: 'Crystal Creek', element: 'wave', skyTop: '#6fc9f5', skyBottom: '#dbf6ff', ground: '#8fd6c9', enemyHue: 160 },
  { id: 'canyon', name: 'Ember Canyon', element: 'flame', skyTop: '#ff9d6e', skyBottom: '#ffe4c4', ground: '#e8a468', enemyHue: -30 },
  { id: 'frost', name: 'Frostbell Hills', element: 'wave', skyTop: '#a9d4ff', skyBottom: '#f4fbff', ground: '#e4f1fb', enemyHue: 190 },
  { id: 'marsh', name: 'Candy Marsh', element: 'leaf', skyTop: '#ff9fd1', skyBottom: '#ffe8f4', ground: '#f0a8d0', enemyHue: 300 },
  { id: 'dunes', name: 'Starlit Dunes', element: 'spark', skyTop: '#4b4a9c', skyBottom: '#c7a6ff', ground: '#d9b86a', enemyHue: 230 },
  { id: 'clouds', name: 'Cloud Kingdom', element: 'spark', skyTop: '#ffd78a', skyBottom: '#fff6dc', ground: '#fff2c9', enemyHue: 90 },
];

export const ENEMY_NAMES: Record<EnemyKind, string> = {
  grumblin: 'Grumblin', spitto: 'Spitto', rumblo: 'Rumblo', grumblord: 'Grumblord',
  meadowking: 'Meadowking', sporemother: 'Sporemother', tidecrab: 'Tidecrab', magmaw: 'Magmaw', frostbeard: 'Frostbeard', gummadrake: 'Gummadrake', dunescorpio: 'Dunescorpio', stormemperor: 'Storm Emperor',
  snowgrub: 'Snowgrub', gumdrake: 'Gumdrake', sandsnap: 'Sandsnap', puffstorm: 'Puffstorm', icicrawler: 'Icicrawler', jellimimic: 'Jellimimic', dustwisp: 'Dustwisp', thundermite: 'Thundermite',
  mossbat: 'Mossbat', stonepup: 'Stonepup', sludgey: 'Sludgey', bonelet: 'Bonelet', emberimp: 'Emberimp', frostlump: 'Frostlump', cloudling: 'Cloudling', gloomcap: 'Gloomcap',
};

/* ------------------------------ Missions ------------------------------ */
export type StatKey =
  | 'hatched' | 'merged' | 'fed' | 'wins' | 'ads' | 'eggsBought' | 'idleCollects' | 'bossKills';

export interface MissionDef { id: string; text: string; stat: StatKey; target: number; reward: Reward }
export const MISSION_POOL: MissionDef[] = [
  { id: 'hatch3', text: 'Hatch {n} eggs', stat: 'hatched', target: 3, reward: { gems: 5 } },
  { id: 'hatch6', text: 'Hatch {n} eggs', stat: 'hatched', target: 6, reward: { eggs: { plain: 2 } } },
  { id: 'merge1', text: 'Fuse {n} pair of Hatchlets', stat: 'merged', target: 1, reward: { gems: 5 } },
  { id: 'merge3', text: 'Fuse {n} pairs of Hatchlets', stat: 'merged', target: 3, reward: { eggs: { plain: 2 } } },
  { id: 'feed10', text: 'Feed Hatchlets {n} times', stat: 'fed', target: 10, reward: { berryUnits: 8 } },
  { id: 'feed25', text: 'Feed Hatchlets {n} times', stat: 'fed', target: 25, reward: { gems: 8 } },
  { id: 'win8', text: 'Win {n} battles', stat: 'wins', target: 8, reward: { berryUnits: 10 } },
  { id: 'win20', text: 'Win {n} battles', stat: 'wins', target: 20, reward: { gems: 8 } },
  { id: 'ad1', text: 'Watch {n} reward video', stat: 'ads', target: 1, reward: { gems: 5 } },
  { id: 'idle1', text: 'Collect your wandering loot', stat: 'idleCollects', target: 1, reward: { berryUnits: 6 } },
  { id: 'buy2', text: 'Buy {n} eggs', stat: 'eggsBought', target: 2, reward: { berryUnits: 8 } },
];
export const MISSIONS_PER_DAY = 4;
export const DAILY_CHEST: Reward = { gems: 15, eggs: { shiny: 1 } };

/* ------------------------------ Succès ------------------------------ */
export type AchStat = StatKey | 'dex' | 'maxStars' | 'zones' | 'epicFound' | 'legendFound' | 'loginStreak';
export interface AchDef { id: string; name: string; stat: AchStat; tiers: { target: number; gems: number }[] }
export const ACHIEVEMENTS: AchDef[] = [
  { id: 'hatcher', name: 'Egg Whisperer', stat: 'hatched', tiers: [{ target: 10, gems: 10 }, { target: 100, gems: 30 }, { target: 500, gems: 100 }] },
  { id: 'fuser', name: 'Fusion Fan', stat: 'merged', tiers: [{ target: 5, gems: 10 }, { target: 50, gems: 30 }, { target: 300, gems: 100 }] },
  { id: 'feeder', name: 'Snack Master', stat: 'fed', tiers: [{ target: 50, gems: 10 }, { target: 500, gems: 40 }, { target: 3000, gems: 100 }] },
  { id: 'fighter', name: 'Meadow Defender', stat: 'wins', tiers: [{ target: 25, gems: 10 }, { target: 250, gems: 40 }, { target: 2000, gems: 120 }] },
  { id: 'zones', name: 'Explorer', stat: 'zones', tiers: [{ target: 1, gems: 15 }, { target: 4, gems: 50 }, { target: 8, gems: 150 }] },
  { id: 'dex', name: 'Collector', stat: 'dex', tiers: [{ target: 8, gems: 15 }, { target: 20, gems: 50 }, { target: 40, gems: 150 }] },
  { id: 'stars', name: 'Shooting Star', stat: 'maxStars', tiers: [{ target: 3, gems: 10 }, { target: 5, gems: 40 }, { target: 7, gems: 150 }] },
  { id: 'epic', name: 'Purple Patch', stat: 'epicFound', tiers: [{ target: 1, gems: 15 }, { target: 10, gems: 60 }] },
  { id: 'legend', name: 'Golden Touch', stat: 'legendFound', tiers: [{ target: 1, gems: 50 }, { target: 5, gems: 150 }] },
  { id: 'boss', name: 'Grumble Tamer', stat: 'bossKills', tiers: [{ target: 1, gems: 10 }, { target: 8, gems: 60 }, { target: 50, gems: 150 }] },
  { id: 'streak', name: 'Loyal Warden', stat: 'loginStreak', tiers: [{ target: 3, gems: 10 }, { target: 7, gems: 30 }, { target: 30, gems: 120 }] },
  { id: 'adfan', name: 'Helping Hand', stat: 'ads', tiers: [{ target: 5, gems: 10 }, { target: 50, gems: 40 }] },
];

/* ------------------------------ Connexion 7 jours ------------------------------ */
export const LOGIN_REWARDS: Reward[] = [
  { berryUnits: 10 }, { eggs: { plain: 2 } }, { gems: 10 }, { berryUnits: 20 },
  { eggs: { shiny: 1 } }, { gems: 20 }, { eggs: { starry: 1 }, gems: 20 },
];
export const DEX_SET_REWARD: Reward = { gems: 25 };

/* ------------------------------ Événements (rotation 4 jours) ------------------------------ */
export interface EventDef {
  id: string; name: string; desc: string;
  berryMult?: number; hatchTimeMult?: number; luckyBonus?: number;
  goalStat: StatKey; goal: number; reward: Reward;
}
export const EVENT_DAYS = 4;
export const EVENTS: EventDef[] = [
  { id: 'berry', name: 'Berry Bonanza', desc: '+50% Berries from battles', berryMult: 1.5, goalStat: 'wins', goal: 40, reward: { gems: 30, eggs: { shiny: 1 } } },
  { id: 'frenzy', name: 'Egg Frenzy', desc: 'Eggs hatch twice as fast', hatchTimeMult: 0.5, goalStat: 'hatched', goal: 8, reward: { gems: 30, eggs: { plain: 3 } } },
  { id: 'fever', name: 'Fusion Fever', desc: '+15% chance of a lucky fusion', luckyBonus: 0.15, goalStat: 'merged', goal: 6, reward: { gems: 30, eggs: { shiny: 1 } } },
];

/* ------------------------------ Boutique ------------------------------ */
export interface ProductDef {
  id: string; name: string; desc: string; fallbackPrice: string;
  kind: 'consumable' | 'once' | 'subscription';
  grant?: Reward;
}
export const PRODUCTS: ProductDef[] = [
  { id: 'starter_nest', name: 'Starter Nest', desc: '100 gems + 3 Shiny Eggs + 1 Starry Egg + loot. One time only.', fallbackPrice: '2,99 €', kind: 'once', grant: { gems: 100, berryUnits: 50, eggs: { shiny: 3, starry: 1 } } },
  { id: 'egg_pack_s', name: 'Egg Pack S', desc: '5 Shiny Eggs', fallbackPrice: '1,99 €', kind: 'consumable', grant: { eggs: { shiny: 5 } } },
  { id: 'egg_pack_m', name: 'Egg Pack M', desc: '12 Shiny Eggs + 1 Starry Egg', fallbackPrice: '4,99 €', kind: 'consumable', grant: { eggs: { shiny: 12, starry: 1 } } },
  { id: 'egg_pack_l', name: 'Egg Pack L', desc: '30 Shiny Eggs + 4 Starry Eggs', fallbackPrice: '9,99 €', kind: 'consumable', grant: { eggs: { shiny: 30, starry: 4 } } },
  { id: 'gems_80', name: '80 Gems', desc: 'A small pouch of gems', fallbackPrice: '0,99 €', kind: 'consumable', grant: { gems: 80 } },
  { id: 'gems_450', name: '450 Gems', desc: 'A sack of gems', fallbackPrice: '4,99 €', kind: 'consumable', grant: { gems: 450 } },
  { id: 'gems_1000', name: '1000 Gems', desc: 'A treasure chest of gems', fallbackPrice: '9,99 €', kind: 'consumable', grant: { gems: 1000 } },
  { id: 'vip_monthly', name: 'VIP Pass', desc: '+1 incubator, +50% Berries, 30 gems every day, 12h wandering. Monthly subscription, cancel anytime.', fallbackPrice: '4,99 €/mo', kind: 'subscription' },
];
