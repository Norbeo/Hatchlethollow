import { EVOLUTIONS } from './evolutions';
import type { Element, EggType, EnemyKind, Reward, Role, SpeciesId } from './types';

export interface SpeciesDef {
  /** Légendaire : jamais dans les œufs normaux, très rare dans l'œuf étoilé et les œufs d'élément. */
  legendary?: boolean;
  id: SpeciesId;
  name: string;
  element: Element;
  role: Role;
  /** 2 = forme évoluée (★3-4), 3 = forme finale (★5-7). Absent = espèce de base, seule à sortir des œufs. */
  tier?: 2 | 3;
  /** Paire d'éléments « a+b » dont la forme est issue. */
  pair?: string;
  /** Recette secrète : les deux espèces exactes à fusionner (dans n'importe quel ordre). */
  parents?: [SpeciesId, SpeciesId];
}

export const SPECIES: SpeciesDef[] = [
  { id: 'sproutle', name: 'Sproutle', element: 'leaf', role: 'guardian' },
  { id: 'mossbun', name: 'Mossbun', element: 'leaf', role: 'healer' },
  { id: 'embit', name: 'Embit', element: 'flame', role: 'striker' },
  { id: 'cinderpuff', name: 'Cinderpuff', element: 'flame', role: 'mage' },
  { id: 'drippo', name: 'Drippo', element: 'wave', role: 'guardian' },
  { id: 'bubblin', name: 'Bubblin', element: 'wave', role: 'mage' },
  { id: 'zapkin', name: 'Zapkin', element: 'spark', role: 'striker' },
  { id: 'glimmoth', name: 'Glimmoth', element: 'spark', role: 'healer' },
  { id: 'sporlet', name: 'Sporlet', element: 'leaf', role: 'striker' },
  { id: 'cactot', name: 'Cactot', element: 'leaf', role: 'mage' },
  { id: 'wispip', name: 'Wispip', element: 'flame', role: 'healer' },
  { id: 'dragnub', name: 'Dragnub', element: 'flame', role: 'guardian' },
  { id: 'finnlet', name: 'Finnlet', element: 'wave', role: 'striker' },
  { id: 'axoloo', name: 'Axoloo', element: 'wave', role: 'healer' },
  { id: 'hootzap', name: 'Hootzap', element: 'spark', role: 'mage' },
  { id: 'petalpaw', name: 'Petalpaw', element: 'leaf', role: 'healer' },
  { id: 'turtleaf', name: 'Turtleaf', element: 'leaf', role: 'guardian' },
  { id: 'magmole', name: 'Magmole', element: 'flame', role: 'mage' },
  { id: 'foxember', name: 'Foxember', element: 'flame', role: 'striker' },
  { id: 'jellyp', name: 'Jellyp', element: 'wave', role: 'mage' },
  { id: 'shellbo', name: 'Shellbo', element: 'wave', role: 'guardian' },
  { id: 'staroo', name: 'Staroo', element: 'spark', role: 'striker' },
  { id: 'boltail', name: 'Boltail', element: 'spark', role: 'striker' },
  { id: 'honeybun', name: 'Honeybun', element: 'leaf', role: 'healer' },
  { id: 'mossling', name: 'Mossling', element: 'leaf', role: 'guardian' },
  { id: 'mistfin', name: 'Mistfin', element: 'wave', role: 'healer' },
  { id: 'pebblet', name: 'Pebblet', element: 'wave', role: 'guardian' },
  { id: 'cinderlamb', name: 'Cinderlamb', element: 'flame', role: 'guardian' },
  { id: 'sunpip', name: 'Sunpip', element: 'flame', role: 'striker' },
  { id: 'thunderhop', name: 'Thunderhop', element: 'spark', role: 'striker' },
  { id: 'lunamew', name: 'Lunamew', element: 'spark', role: 'mage' },
  { id: 'verdantis', name: 'Verdantis', element: 'leaf', role: 'guardian', legendary: true },
  { id: 'pyrovia', name: 'Pyrovia', element: 'flame', role: 'mage', legendary: true },
  { id: 'aquoria', name: 'Aquoria', element: 'wave', role: 'healer', legendary: true },
  { id: 'voltaris', name: 'Voltaris', element: 'spark', role: 'striker', legendary: true },
  { id: 'snowpuff', name: 'Snowpuff', element: 'wave', role: 'striker' },
  { id: 'candyfin', name: 'Candyfin', element: 'wave', role: 'healer' },
  { id: 'dunefox', name: 'Dunefox', element: 'flame', role: 'healer' },
  { id: 'ashcub', name: 'Ashcub', element: 'flame', role: 'guardian' },
  { id: 'bloomoth', name: 'Bloomoth', element: 'leaf', role: 'healer' },
  { id: 'crystalpaw', name: 'Crystalpaw', element: 'spark', role: 'guardian' },
  { id: 'gloweel', name: 'Gloweel', element: 'spark', role: 'mage' },
  { id: 'acornub', name: 'Acornub', element: 'leaf', role: 'striker' },
  { id: 'lilypod', name: 'Lilypod', element: 'leaf', role: 'healer' },
  { id: 'berrybee', name: 'Berrybee', element: 'leaf', role: 'mage' },
  { id: 'fernfawn', name: 'Fernfawn', element: 'leaf', role: 'guardian' },
  { id: 'sunflowl', name: 'Sunflowl', element: 'leaf', role: 'healer' },
  { id: 'vinewyrm', name: 'Vinewyrm', element: 'leaf', role: 'striker' },
  { id: 'pumpkit', name: 'Pumpkit', element: 'leaf', role: 'mage' },
  { id: 'bamboop', name: 'Bamboop', element: 'leaf', role: 'guardian' },
  { id: 'pricklit', name: 'Pricklit', element: 'spark', role: 'guardian' },
  { id: 'cloudlamb', name: 'Cloudlamb', element: 'spark', role: 'mage' },
  { id: 'magmaduck', name: 'Magmaduck', element: 'flame', role: 'striker' },
  { id: 'reefray', name: 'Reefray', element: 'wave', role: 'healer' },
  { id: 'gemlynx', name: 'Gemlynx', element: 'spark', role: 'striker' },
  { id: 'icepeng', name: 'Icepeng', element: 'wave', role: 'guardian' },
  { id: 'torchmouse', name: 'Torchmouse', element: 'flame', role: 'striker' },
  { id: 'dewdrop', name: 'Dewdrop', element: 'wave', role: 'healer' },
  { id: 'starfin', name: 'Starfin', element: 'spark', role: 'mage' },
  { id: 'cottonbat', name: 'Cottonbat', element: 'leaf', role: 'healer' },
  { id: 'peachpup', name: 'Peachpup', element: 'leaf', role: 'striker' },
  { id: 'lanternail', name: 'Lanternail', element: 'flame', role: 'guardian' },
  { id: 'kelpkit', name: 'Kelpkit', element: 'wave', role: 'mage' },
  { id: 'quartzbug', name: 'Quartzbug', element: 'spark', role: 'guardian' },
  { id: 'cometkit', name: 'Cometkit', element: 'spark', role: 'mage' },
  { id: 'sparkpig', name: 'Sparkpig', element: 'leaf', role: 'striker' },
  { id: 'blazefinch', name: 'Blazefinch', element: 'flame', role: 'striker' },
  { id: 'kindlefawn', name: 'Kindlefawn', element: 'flame', role: 'healer' },
  { id: 'toastlet', name: 'Toastlet', element: 'flame', role: 'healer' },
  { id: 'wickowl', name: 'Wickowl', element: 'flame', role: 'mage' },
  { id: 'bubbleseal', name: 'Bubbleseal', element: 'wave', role: 'healer' },
  { id: 'pearloyster', name: 'Pearloyster', element: 'wave', role: 'mage' },
  { id: 'mintotter', name: 'Mintotter', element: 'wave', role: 'striker' },
  { id: 'halobun', name: 'Halobun', element: 'spark', role: 'healer' },
  { id: 'lumifrog', name: 'Lumifrog', element: 'spark', role: 'striker' },
  { id: 'sylvanthos', name: 'Sylvanthos', element: 'leaf', role: 'striker', legendary: true },
  { id: 'gaiaroot', name: 'Gaiaroot', element: 'leaf', role: 'guardian', legendary: true },
  { id: 'solarion', name: 'Solarion', element: 'flame', role: 'striker', legendary: true },
  { id: 'ashenphoenix', name: 'Ashenphoenix', element: 'flame', role: 'mage', legendary: true },
  { id: 'tidalune', name: 'Tidalune', element: 'wave', role: 'healer', legendary: true },
  { id: 'coralisse', name: 'Coralisse', element: 'wave', role: 'mage', legendary: true },
  { id: 'stormaris', name: 'Stormaris', element: 'spark', role: 'mage', legendary: true },
  { id: 'auroraeon', name: 'Aurorix', element: 'spark', role: 'healer', legendary: true },
  { id: 'cocoapup', name: 'Cocoapup', element: 'flame', role: 'guardian' },
  { id: 'cinderbee', name: 'Cinderbee', element: 'flame', role: 'healer' },
  { id: 'pyrogecko', name: 'Pyrogecko', element: 'flame', role: 'striker' },
  { id: 'coralfin', name: 'Coralfin', element: 'wave', role: 'striker' },
  { id: 'tidepup', name: 'Tidepup', element: 'wave', role: 'striker' },
  { id: 'zapcrab', name: 'Zapcrab', element: 'spark', role: 'guardian' },
  { id: 'prismoose', name: 'Prismoose', element: 'spark', role: 'healer' },
  { id: 'ionbun', name: 'Ionbun', element: 'spark', role: 'mage' },
  ...EVOLUTIONS,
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
/** Qui bat qui, en boucle : étincelle > vague > flamme > feuille > étincelle. */
export const ELEMENT_BEATS: Record<Element, Element> = { spark: 'wave', wave: 'flame', flame: 'leaf', leaf: 'spark' };
export const beatenBy = (e: Element): Element => (Object.keys(ELEMENT_BEATS) as Element[]).find((k) => ELEMENT_BEATS[k] === e)!;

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

/** Attaque spéciale de chaque boss (lancée quand son énergie est pleine). */
export type BossSkill = 'rally' | 'spores' | 'shell' | 'eruption' | 'freeze' | 'sticky' | 'sting' | 'storm';
export const BOSS_SKILLS: Partial<Record<EnemyKind, { skill: BossSkill; name: string; desc: string }>> = {
  meadowking: { skill: 'rally', name: 'Royal Rally!', desc: 'Heals himself and his minions.' },
  sporemother: { skill: 'spores', name: 'Toxic Spores!', desc: 'Poisons your whole team.' },
  tidecrab: { skill: 'shell', name: 'Pearl Shell!', desc: 'Hides behind a thick shield.' },
  magmaw: { skill: 'eruption', name: 'Eruption!', desc: 'Burns your whole team at once.' },
  frostbeard: { skill: 'freeze', name: 'Deep Freeze!', desc: 'Freezes your best attacker.' },
  gummadrake: { skill: 'sticky', name: 'Sticky Syrup!', desc: 'Slows your team and heals himself.' },
  dunescorpio: { skill: 'sting', name: 'Deadly Sting!', desc: 'Strikes your weakest Hatchlet very hard.' },
  stormemperor: { skill: 'storm', name: 'Thunderstorm!', desc: 'Throws a volley of lightning bolts.' },
};

/* ------------------------------ Missions ------------------------------ */
export type StatKey =
  | 'hatched' | 'merged' | 'fed' | 'wins' | 'ads' | 'eggsBought' | 'idleCollects' | 'bossKills' | 'pets' | 'expeditions';

export interface MissionDef { id: string; text: string; stat: StatKey; target: number; reward: Reward }
export const MISSION_POOL: MissionDef[] = [
  { id: 'hatch3', text: 'Hatch {n} eggs', stat: 'hatched', target: 3, reward: { gems: 5 } },
  { id: 'hatch6', text: 'Hatch {n} eggs', stat: 'hatched', target: 6, reward: { eggs: { plain: 2 } } },
  { id: 'pet3', text: 'Pet your Hatchlets {n} times', stat: 'pets', target: 3, reward: { gems: 5 } },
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
export type AchStat = StatKey | 'dex' | 'maxStars' | 'zones' | 'epicFound' | 'legendFound' | 'loginStreak' | 'tower';
export interface AchDef { id: string; name: string; stat: AchStat; tiers: { target: number; gems: number }[] }
export const ACHIEVEMENTS: AchDef[] = [
  { id: 'hatcher', name: 'Egg Whisperer', stat: 'hatched', tiers: [{ target: 10, gems: 10 }, { target: 100, gems: 30 }, { target: 500, gems: 100 }] },
  { id: 'fuser', name: 'Fusion Fan', stat: 'merged', tiers: [{ target: 5, gems: 10 }, { target: 50, gems: 30 }, { target: 300, gems: 100 }] },
  { id: 'feeder', name: 'Snack Master', stat: 'fed', tiers: [{ target: 50, gems: 10 }, { target: 500, gems: 40 }, { target: 3000, gems: 100 }] },
  { id: 'fighter', name: 'Meadow Defender', stat: 'wins', tiers: [{ target: 25, gems: 10 }, { target: 250, gems: 40 }, { target: 2000, gems: 120 }] },
  { id: 'zones', name: 'Explorer', stat: 'zones', tiers: [{ target: 1, gems: 15 }, { target: 4, gems: 50 }, { target: 8, gems: 150 }] },
  { id: 'dex', name: 'Collector', stat: 'dex', tiers: [{ target: 8, gems: 15 }, { target: 20, gems: 50 }, { target: 40, gems: 150 }, { target: 80, gems: 200 }, { target: 120, gems: 250 }, { target: 179, gems: 500 }] },
  { id: 'tower', name: 'Tower Climber', stat: 'tower', tiers: [{ target: 10, gems: 20 }, { target: 25, gems: 50 }, { target: 50, gems: 100 }, { target: 100, gems: 200 }] },
  { id: 'stars', name: 'Shooting Star', stat: 'maxStars', tiers: [{ target: 3, gems: 10 }, { target: 5, gems: 40 }, { target: 7, gems: 150 }] },
  { id: 'epic', name: 'Purple Patch', stat: 'epicFound', tiers: [{ target: 1, gems: 15 }, { target: 10, gems: 60 }] },
  { id: 'legend', name: 'Golden Touch', stat: 'legendFound', tiers: [{ target: 1, gems: 50 }, { target: 5, gems: 150 }] },
  { id: 'boss', name: 'Grumble Tamer', stat: 'bossKills', tiers: [{ target: 1, gems: 10 }, { target: 8, gems: 60 }, { target: 50, gems: 150 }] },
  { id: 'streak', name: 'Loyal Warden', stat: 'loginStreak', tiers: [{ target: 3, gems: 10 }, { target: 7, gems: 30 }, { target: 30, gems: 120 }] },
  { id: 'friend', name: 'Best Friend', stat: 'pets', tiers: [{ target: 10, gems: 10 }, { target: 50, gems: 30 }, { target: 200, gems: 100 }] },
  { id: 'scout', name: 'Trailblazer', stat: 'expeditions', tiers: [{ target: 3, gems: 10 }, { target: 25, gems: 40 }, { target: 100, gems: 120 }] },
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
