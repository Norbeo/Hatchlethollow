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
  | 'sylvanthos' | 'gaiaroot' | 'solarion' | 'ashenphoenix' | 'tidalune' | 'coralisse' | 'stormaris' | 'auroraeon'
  | 'cocoapup' | 'cinderbee' | 'pyrogecko' | 'coralfin' | 'tidepup' | 'zapcrab' | 'prismoose' | 'ionbun'
  // évolutions
  | 'thornfang' | 'petalune' | 'barkguard' | 'dewbloom' | 'blazefang' | 'cindermage' | 'forgeguard' | 'hearthling'
  | 'riptide' | 'moonwave' | 'shellguard' | 'brookling' | 'thunderpaw' | 'staticat' | 'ionshell' | 'auraling'
  | 'pyreleaf' | 'cinderbloom' | 'charbark' | 'warmsprout' | 'reedsnap' | 'lotusage' | 'mangroot' | 'mistbloom'
  | 'sparkvine' | 'lumishroom' | 'thundertrunk' | 'fireflora' | 'steamjet' | 'geysermage' | 'kettlerock' | 'hotspring'
  | 'plasmaw' | 'solarflare' | 'furnacore' | 'sunspark' | 'stormray' | 'squallmage' | 'buoyvolt' | 'rainglow'
  | 'sproutflare' | 'fumewisp' | 'stormdrop' | 'voltsprout' | 'smokebun' | 'prismbubble' | 'moonmoth' | 'twinfox'
  | 'blizzardpuff' | 'isleturtle' | 'lightowl' | 'honeyberry' | 'cosmochick' | 'abyssray' | 'desertling' | 'ampelope'
  | 'harvestling' | 'lumijelly' | 'geodemole' | 'fluffcloud' | 'stargem' | 'kelpseal' | 'angelbun' | 'pondprince'
  | 'hearthfawn' | 'brookotter' | 'prismbug' | 'peachpig' | 'thornlord' | 'worldoak' | 'infernyx' | 'emberglow'
  | 'leviatide' | 'aquahaven' | 'tempestor' | 'lumiara' | 'wildfirex' | 'autumnara' | 'bayoukrak' | 'lilyveil'
  | 'voltgrove' | 'glowstag' | 'steamlord' | 'geyserine' | 'solarcrown' | 'heliabell' | 'cyclonar' | 'rainbowa';
export type EnemyKind = 'grumblin' | 'spitto' | 'rumblo' | 'grumblord'
   | 'meadowking' | 'sporemother' | 'tidecrab' | 'magmaw' | 'frostbeard' | 'gummadrake' | 'dunescorpio' | 'stormemperor'
  | 'snowgrub' | 'gumdrake' | 'sandsnap' | 'puffstorm' | 'icicrawler' | 'jellimimic' | 'dustwisp' | 'thundermite'
  | 'mossbat' | 'stonepup' | 'sludgey' | 'bonelet' | 'emberimp' | 'frostlump' | 'cloudling' | 'gloomcap';

export interface Creature {
  id: number;
  species: SpeciesId;
  rarity: number; // 0..4
  stars: number; // 1..7 (★1-2 base, ★3-4 évoluée, ★5-7 finale)
  level: number;
  /** Ascensions : fusions ★7 + ★7, sans limite. */
  asc?: number;
  /** Favori verrouillé : jamais fusionné ni relâché. */
  locked?: boolean;
  /** Surnom choisi par le joueur. */
  nick?: string;
  /** Points d'amitié (caresses au Refuge) : voir `bondHearts`. */
  bond?: number;
  /** En expédition : ni équipe, ni fusion, ni relâche. */
  away?: boolean;
}

export interface Expedition { ids: number[]; zone: number; hours: number; startedAt: number; endAt: number; reward: Reward }
/** Décoration posée au Refuge : (x, y) = son pied, dans un décor de 360 × 300. */
export interface Decor { id: string; x: number; y: number; flip?: boolean }
export interface Profile { name: string; avatar: SpeciesId | null; title: string; theme: string }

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
  pets: number;
  expeditions: number;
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
    towerClaimed?: boolean;
    /** Caresses données aujourd'hui, visiteur mystère du jour et s'il a été accueilli. */
    pets?: number;
    visitor?: SpeciesId;
    greeted?: boolean;
  };
  login: { streak: number; lastDay: number; claimedDay: number };
  ach: Record<string, number>;        // paliers réclamés
  events: Record<string, { progress: number; claimed: boolean }>;
  pity: { shiny: number; starry: number };
  vip: boolean;
  boostUntil: number;
  purchased: Record<string, number>;
  settings: { sound: boolean; music: boolean; haptics: boolean; speed: 1 | 2 | 3; effects: boolean; lang: 'auto' | 'en' | 'fr' };
  tutorial: number;
  /** Tutoriel guidé : étape en cours, -1 = terminé. */
  guide: number;
  /** Tour infinie : étages réussis. */
  tower: { best: number };
  profile: Profile;
  /** Refuge : numéro du décor choisi. */
  refuge: { bg: number; decor: Decor[] };
  expeditions: (Expedition | null)[];
  createdAt: number;
  /** Dernier instant où le jeu était ouvert (écran de retour). */
  lastSeen: number;
}
