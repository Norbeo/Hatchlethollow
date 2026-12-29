/**
 * TOUS les chiffres d'équilibrage sont ici (la simulation `npm run sim` lit ce fichier).
 */
import type { EggType, Role } from './types';

export const STAGES_PER_ZONE = 10;
export const ZONES = 8;
export const TOTAL_STAGES = STAGES_PER_ZONE * ZONES;

export const B = {
  roles: {
    guardian: { hp: 100, atk: 6, interval: 1.3, armor: 0.2 },
    striker: { hp: 60, atk: 12, interval: 0.9, armor: 0 },
    mage: { hp: 55, atk: 9, interval: 1.6, armor: 0 },
    healer: { hp: 70, atk: 4, interval: 1.4, armor: 0 },
  } as Record<Role, { hp: number; atk: number; interval: number; armor: number }>,
  rarityMult: [1, 1.25, 1.6, 2.1, 3],
  starMult: [1, 2, 3.6, 6.4, 11, 19, 32],
  levelStep: 0.1,
  levelCapPerStar: 10,
  luckyMergeChance: 0.1,
  maxStars: 7,
  evolveStars: 3, // première évolution
  ascBonus: 0.1, // PV et ATK par ascension (★7 + ★7)
  finalStars: 5, // forme finale

  // nourrir
  feedBase: 10,
  feedGrowth: 1.12,
  feedStarFactor: 0.3,

  // combat
  elementAdv: 1.25,
  elementDis: 0.8,
  energyPerAttack: 25,
  energyPerHit: 8,
  /** Chance qu'un œuf donne un légendaire (rareté ≥ Épique). */
  legendaryChance: { starry: 0.03, leaf: 0.015, flame: 0.015, wave: 0.015, spark: 0.015 } as Record<string, number>,
  guardianTaunt: 3,
  maxBattleTime: 90,
  waveDelay: 0.8,
  enemies: {
    grumblin: { role: 'striker', hp: 70, atk: 7, interval: 1.2 },
    spitto: { role: 'mage', hp: 45, atk: 10, interval: 1.6 },
    rumblo: { role: 'guardian', hp: 160, atk: 8, interval: 1.8 },
    grumblord: { role: 'mage', hp: 700, atk: 14, interval: 1.4 },
    meadowking: { role: 'mage', hp: 680, atk: 13, interval: 1.4 },
    sporemother: { role: 'mage', hp: 640, atk: 12, interval: 1.4 },
    tidecrab: { role: 'guardian', hp: 720, atk: 22, interval: 1.6 },
    magmaw: { role: 'mage', hp: 620, atk: 14, interval: 1.6 },
    frostbeard: { role: 'mage', hp: 720, atk: 13, interval: 1.5 },
    gummadrake: { role: 'mage', hp: 700, atk: 13.5, interval: 1.4 },
    dunescorpio: { role: 'striker', hp: 600, atk: 20, interval: 0.95 },
    stormemperor: { role: 'mage', hp: 720, atk: 14, interval: 1.3 },
    snowgrub: { role: 'striker', hp: 70, atk: 7, interval: 1.2 },
    gumdrake: { role: 'striker', hp: 65, atk: 7.5, interval: 1.1 },
    sandsnap: { role: 'guardian', hp: 150, atk: 8, interval: 1.8 },
    puffstorm: { role: 'mage', hp: 45, atk: 10, interval: 1.6 },
    icicrawler: { role: 'mage', hp: 45, atk: 10, interval: 1.5 },
    jellimimic: { role: 'guardian', hp: 160, atk: 8, interval: 1.8 },
    dustwisp: { role: 'mage', hp: 45, atk: 10, interval: 1.5 },
    thundermite: { role: 'striker', hp: 65, atk: 7.5, interval: 1.1 },
    mossbat: { role: 'striker', hp: 65, atk: 7.5, interval: 1.1 },
    stonepup: { role: 'guardian', hp: 150, atk: 8, interval: 1.8 },
    sludgey: { role: 'mage', hp: 45, atk: 10, interval: 1.6 },
    bonelet: { role: 'striker', hp: 70, atk: 7, interval: 1.2 },
    emberimp: { role: 'mage', hp: 45, atk: 10, interval: 1.5 },
    frostlump: { role: 'guardian', hp: 160, atk: 8, interval: 1.8 },
    cloudling: { role: 'mage', hp: 45, atk: 10, interval: 1.6 },
    gloomcap: { role: 'striker', hp: 75, atk: 7, interval: 1.2 },
  } as Record<string, { role: Role; hp: number; atk: number; interval: number }>,
  /** Les toutes premières étapes sont adoucies pour que le départ soit toujours gagnable. */
  enemyEase: (idx: number) => (idx < 6 ? 0.4 + 0.1 * idx : 1),
  enemyScale: (idx: number) => Math.pow(1.075, idx),
  enemyAtkScale: (idx: number) => Math.pow(1.075, idx),

  // Tour infinie : le 1er étage vaut l'étape `towerStart`, puis chaque étage ajoute `towerStep` étape de difficulté.
  towerUnlock: 20,
  towerStart: 14,
  towerStep: 0.6,
  towerSoft: 100,       // au-delà, la pente s’adoucit : l’ascension permet toujours d’avancer
  towerStepLate: 0.2,
  towerFloorGems: 2,
  towerBossGems: 15,
  towerBonusPer10: 0.02, // bonus permanent de PV et d'ATK pour tous les Hatchlets, tous les 10 étages
  towerDailyPer10: 3,    // gemmes par jour, tous les 10 étages…
  towerDailyMax: 30,     // …dans cette limite

  // récompenses
  stageBerries: (idx: number) => Math.round(14 * Math.pow(1.09, idx)),
  eggDropChance: 0.08,
  firstClearEgg: 1,
  firstClearGems: 3,
  bossGems: 25,
  bossShinyEggs: 1,
  idleFactor: 0.1, // × baies d'une victoire, par minute (8 h ≈ 48 victoires)
  idleCapHours: 8,
  idleCapHoursVip: 12,
  vipBerryBonus: 0.5,
  vipDailyGems: 30,

  // œufs
  eggs: {
    plain: { seconds: 180, berryPrice: (best: number) => Math.round(4 * 14 * Math.pow(1.09, best)), gemPrice: 0 },
    shiny: { seconds: 1200, berryPrice: (_b: number) => 0, gemPrice: 40 },
    starry: { seconds: 7200, berryPrice: (_b: number) => 0, gemPrice: 220 },
    leaf: { seconds: 600, berryPrice: (_b: number) => 0, gemPrice: 25 },
    flame: { seconds: 600, berryPrice: (_b: number) => 0, gemPrice: 25 },
    wave: { seconds: 600, berryPrice: (_b: number) => 0, gemPrice: 25 },
    spark: { seconds: 600, berryPrice: (_b: number) => 0, gemPrice: 25 },
  } as Record<EggType, { seconds: number; berryPrice: (best: number) => number; gemPrice: number }>,
  odds: {
    plain: [0.68, 0.25, 0.065, 0.005, 0],
    shiny: [0.25, 0.4, 0.28, 0.065, 0.005],
    starry: [0, 0.2, 0.55, 0.22, 0.03],
    // œufs d'élément : meilleurs que le plain, sans pitié, élément garanti
    leaf: [0.42, 0.38, 0.17, 0.03, 0],
    flame: [0.42, 0.38, 0.17, 0.03, 0],
    wave: [0.42, 0.38, 0.17, 0.03, 0],
    spark: [0.42, 0.38, 0.17, 0.03, 0],
  } as Record<EggType, number[]>,
  pityShiny: 12,  // ≥ Rare garanti
  pityStarry: 10, // ≥ Epic garanti
  incubatorGemCost: 150,
  incubatorBase: 2,
  incubatorMax: 4,
  incubatorVipBonus: 1,
  rosterBase: 50,
  rosterStep: 10,
  rosterMax: 100,
  rosterGemCost: (cap: number) => 30 + (cap - 50),
  releaseBerryUnits: [0.5, 1, 2, 4, 8, 16, 32], // × victoire, selon les étoiles
  skipGemPer5min: 1,

  // Refuge : amitié et expéditions
  petsPerDay: 5,
  bondSteps: [1, 3, 6, 10, 15], // caresses nécessaires pour chaque cœur
  bondBonus: 0.02,              // PV et ATK par cœur
  petBerryUnits: 1,
  visitorReward: { berryUnits: 8, gems: 2 },
  expeditionHours: [1, 4, 8],
  expeditionSize: 3,
  expeditionUnlock: [3, 20],    // étapes terminées pour ouvrir chaque emplacement
  expeditionFactor: 0.2,        // × butin passif de la même durée, pour 3 Hatchlets « moyens »
  expeditionMatch: 1.5,
  speed3Unlock: 20,

  // pubs
  adSpeedFraction: 0.3,
  adSpeedMinSec: 180,
  adEggCooldownSec: 1800,
  adEggMaxPerDay: 5,
  adDouble: 2,
  boostMinutes: 10,
  boostHatchMult: 0.67, // pendant le boost pub, les nouveaux œufs éclosent plus vite
  boostMaxMinutes: 30,
};

export const maxIncubators = (vip: boolean) => B.incubatorMax + (vip ? 0 : 0);
