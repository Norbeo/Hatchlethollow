export type Element = 'leaf' | 'flame' | 'wave' | 'spark';
export type Role = 'guardian' | 'striker' | 'mage' | 'healer';
export type EggType = 'plain' | 'shiny' | 'starry' | 'leaf' | 'flame' | 'wave' | 'spark';
export type SpeciesId =
  | 'sproutle' | 'mossbun' | 'embit' | 'cinderpuff'
  | 'drippo' | 'bubblin' | 'zapkin' | 'glimmoth'
  | 'sporlet' | 'cactot' | 'wispip' | 'dragnub' | 'finnlet' | 'axoloo' | 'hootzap' | 'pricklit'
  | 'petalpaw' | 'turtleaf' | 'magmole' | 'foxember' | 'jellyp' | 'shellbo' | 'staroo' | 'boltail'
  | 'verdantis' | 'pyrovia' | 'aquoria' | 'voltaris'
  | 'snowpuff' | 'candyfin' | 'dunefox' | 'crystalpaw' | 'gloweel' | 'bloomoth' | 'ashcub'
  | 'acornub' | 'lilypod' | 'berrybee' | 'fernfawn' | 'sunflowl' | 'vinewyrm' | 'pumpkit' | 'bamboop'
  | 'honeybun' | 'mistfin' | 'cinderlamb' | 'thunderhop' | 'mossling' | 'pebblet' | 'lunamew' | 'sunpip'
  | 'cloudlamb' | 'magmaduck' | 'reefray' | 'gemlynx' | 'icepeng' | 'torchmouse' | 'dewdrop' | 'starfin' | 'cottonbat' | 'peachpup' | 'lanternail' | 'kelpkit' | 'quartzbug' | 'cometkit' | 'sparkpig' | 'blazefinch'
  | 'kindlefawn' | 'toastlet' | 'wickowl' | 'bubbleseal' | 'pearloyster' | 'mintotter' | 'halobun' | 'lumifrog'
  | 'sylvanthos' | 'gaiaroot' | 'solarion' | 'ashenphoenix' | 'tidalune' | 'coralisse' | 'stormaris' | 'auroraeon';
export type EnemyKind = 'grumblin' | 'spitto' | 'rumblo' | 'grumblord'
   | 'meadowking' | 'sporemother' | 'tidecrab' | 'magmaw' | 'frostbeard' | 'gummadrake' | 'dunescorpio' | 'stormemperor'
  | 'snowgrub' | 'gumdrake' | 'sandsnap' | 'puffstorm' | 'icicrawler' | 'jellimimic' | 'dustwisp' | 'thundermite'
  | 'mossbat' | 'stonepup' | 'sludgey' | 'bonelet' | 'emberimp' | 'frostlump' | 'cloudling' | 'gloomcap';

export interface Creature {
  id: number;
  species: SpeciesId;
  rarity: number; // 0..4
  stars: number; // 1..5
  level: number;
}

export interface Incubator {
  egg: EggType;
  startedAt: number;
  readyAt: number;
}

export interface MissionState { id: string; progress: number; claimed: boolean }

export interface Stats {
  hatched: number;
  merged: number;
  fed: number;
  wins: number;
  losses: number;
  ads: number;
  luckyMerges: number;
  berriesEarned: number;
  eggsBought: number;
  maxStars: number;
  epicFound: number;
  legendFound: number;
  bossKills: number;
  idleCollects: number;
}

export interface Reward {
  berries?: number;      // valeur absolue
  berryUnits?: number;   // multiples d'une victoire à la meilleure étape
  gems?: number;
  eggs?: Partial<Record<EggType, number>>;
}

export interface GameState {
  v: number;
  berries: number;
  gems: number;
  eggs: Record<EggType, number>;
  creatures: Creature[];
  nextId: number;
  team: (number | null)[];
  incubators: (Incubator | null)[];
  incubatorSlots: number;
  rosterCap: number;
  cleared: number;     // nombre d'étapes terminées (0..80)
  farm: number;        // étape en cours de combat
  autoAdvance: boolean;
  idleSince: number;
  dex: Record<string, number>;       // "espèce:rareté" -> meilleures étoiles
  dexClaimed: Record<string, boolean>;
  stats: Stats;
  daily: {
    day: number;
    missions: MissionState[];
    chestClaimed: boolean;
    adEggsToday: number;
    adEggReadyAt: number;
    vipClaimed: boolean;
  };
  login: { streak: number; lastDay: number; claimedDay: number };
  ach: Record<string, number>;        // paliers réclamés
  events: Record<string, { progress: number; claimed: boolean }>;
  pity: { shiny: number; starry: number };
  vip: boolean;
  boostUntil: number;
  purchased: Record<string, number>;
  settings: { sound: boolean; music: boolean; haptics: boolean; lang: 'auto' | 'en' | 'fr' };
  tutorial: number;
  createdAt: number;
}
