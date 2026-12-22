import { B, STAGES_PER_ZONE } from './balance';
import { BOSS_SKILLS, ELEMENT_BEATS, SPECIES_BY_ID, ZONE_DEFS } from './data';
import { creatureStats } from './creatures';
import { makeRng, pickWeighted, type Rng } from './rng';
import type { Creature, Element, EnemyKind, Role } from './types';

export interface BUnit {
  uid: number; side: 'ally' | 'enemy'; slot: number;
  sprite: string; rarity: number; stars: number; hue: number; boss: boolean;
  role: Role; element: Element;
  hp: number; maxHp: number; atk: number; interval: number; armor: number;
  cd: number; energy: number; shield: number; alive: boolean;
  /** Effets des boss, en secondes restantes. */
  stun: number; slow: number; poison: number; poisonDmg: number;
}

export type BEvent =
  | { t: 'hit'; from: number; to: number; dmg: number; mult: number }
  | { t: 'heal'; from: number; to: number; amt: number }
  | { t: 'special'; from: number; role: Role; name?: string }
  | { t: 'die'; uid: number }
  | { t: 'wave'; n: number }
  | { t: 'end'; win: boolean };

export interface EnemySpec {
  kind: EnemyKind; element: Element; role: Role; hp: number; atk: number; interval: number; armor: number; boss: boolean; hue: number;
}

export interface Battle {
  idx: number; allies: BUnit[]; enemies: BUnit[]; waves: EnemySpec[][]; wave: number;
  time: number; over: boolean; win: boolean; events: BEvent[]; rng: Rng; nextUid: number; delay: number;
}

const ZONE_BOSSES: EnemyKind[] = ['meadowking', 'sporemother', 'tidecrab', 'magmaw', 'frostbeard', 'gummadrake', 'dunescorpio', 'stormemperor'];

/** Sbires par zone : [frappeur, mage, gardien]. */
const ZONE_MINIONS: EnemyKind[][] = [
  ['grumblin', 'spitto', 'rumblo'],
  ['gloomcap', 'sludgey', 'rumblo'],
  ['mossbat', 'sludgey', 'stonepup'],
  ['bonelet', 'emberimp', 'stonepup'],
  ['snowgrub', 'icicrawler', 'frostlump'],
  ['gumdrake', 'sludgey', 'jellimimic'],
  ['bonelet', 'dustwisp', 'sandsnap'],
  ['thundermite', 'puffstorm', 'frostlump'],
];

export function isBossStage(idx: number) { return idx % STAGES_PER_ZONE === STAGES_PER_ZONE - 1; }

/** Zones traversées par la Tour, un décor (et un élément dominant) tous les 5 étages. */
const TOWER_ZONES = [0, 3, 2, 6, 1, 4, 5, 7];
export const isTowerBoss = (floor: number) => floor % 10 === 9;
export const towerZone = (floor: number) => (isTowerBoss(floor) ? Math.floor(floor / 10) % 8 : TOWER_ZONES[Math.floor(floor / 5) % 8]);
export const zoneOf = (idx: number, tower = false) => (tower ? towerZone(idx) : Math.floor(idx / STAGES_PER_ZONE));
export const bossOf = (idx: number, tower = false): EnemyKind | null => ((tower ? isTowerBoss(idx) : isBossStage(idx)) ? ZONE_BOSSES[zoneOf(idx, tower)] : null);
export const towerLevel = (floor: number) => B.towerStart + B.towerStep * Math.min(floor, B.towerSoft) + B.towerStepLate * Math.max(0, floor - B.towerSoft);

export function buildWaves(idx: number, tower = false): EnemySpec[][] {
  const zone = zoneOf(idx, tower);
  const zdef = ZONE_DEFS[zone];
  const level = tower ? towerLevel(idx) : idx;
  const r = makeRng(idx * 7919 + (tower ? 77 : 13));
  const base = tower ? Math.min(4, 2 + Math.floor(idx / 20)) : idx < 3 ? 1 : Math.min(4, 2 + (zone >= 2 ? 1 : 0) + (zone >= 5 ? 1 : 0));
  const boss = tower ? isTowerBoss(idx) : isBossStage(idx);
  const ease = tower ? 1 : B.enemyEase(idx);
  const hpS = B.enemyScale(level) * ease;
  const atkS = B.enemyAtkScale(level) * ease;
  const elements: Element[] = ['leaf', 'flame', 'wave', 'spark'];
  const mk = (kind: EnemyKind, isBoss = false): EnemySpec => {
    const d = B.enemies[kind];
    const el = r() < 0.7 ? zdef.element : elements[Math.floor(r() * 4)];
    return {
      kind, element: el, role: d.role, hp: Math.round(d.hp * hpS), atk: d.atk * atkS, interval: d.interval,
      armor: d.role === 'guardian' ? 0.2 : 0, boss: isBoss, hue: zdef.enemyHue,
    };
  };
  const minion = (): EnemySpec => {
    const x = r();
    const pool = ZONE_MINIONS[zone] ?? ZONE_MINIONS[0];
    return mk(x < 0.5 ? pool[0] : x < 0.78 ? pool[1] : pool[2]);
  };
  const waves: EnemySpec[][] = [];
  for (let w = 0; w < 3; w++) {
    const n = Math.min(4, base + (w === 2 ? 1 : 0) - (boss && w === 2 ? 2 : 0));
    const list: EnemySpec[] = [];
    if (boss && w === 2) list.push(mk(ZONE_BOSSES[zone] ?? 'grumblord', true));
    for (let i = 0; i < n; i++) list.push(minion());
    waves.push(list);
  }
  return waves;
}

function toUnit(b: Battle, side: 'ally' | 'enemy', slot: number, p: Partial<BUnit> & Pick<BUnit, 'sprite' | 'role' | 'element' | 'hp' | 'atk' | 'interval' | 'armor'>): BUnit {
  return {
    uid: b.nextUid++, side, slot, rarity: 0, stars: 1, hue: 0, boss: false,
    maxHp: p.hp, cd: p.interval * (0.35 + 0.12 * slot), energy: 0, shield: 0, alive: true, stun: 0, slow: 0, poison: 0, poisonDmg: 0, ...p,
  };
}

export interface BattleOpts { tower?: boolean; /** bonus permanent de la Tour */ mult?: number }

export function createBattle(team: Creature[], idx: number, seed = 1, opts: BattleOpts = {}): Battle {
  const m = opts.mult ?? 1;
  const b: Battle = {
    idx, allies: [], enemies: [], waves: buildWaves(idx, opts.tower), wave: -1, time: 0, over: false, win: false,
    events: [], rng: makeRng(seed), nextUid: 1, delay: 0.3,
  };
  team.forEach((c, i) => {
    const s = creatureStats(c);
    b.allies.push(toUnit(b, 'ally', i, {
      sprite: c.species, rarity: c.rarity, stars: c.stars, role: s.role, element: s.element,
      hp: Math.round(s.hp * m), atk: s.atk * m, interval: s.interval, armor: s.armor,
    }));
  });
  spawnWave(b);
  return b;
}

function spawnWave(b: Battle) {
  b.wave++;
  const spec = b.waves[b.wave];
  b.enemies = spec.map((e, i) => toUnit(b, 'enemy', i, {
    sprite: e.kind, role: e.role, element: e.element, hp: e.hp, atk: e.atk, interval: e.interval, armor: e.armor, boss: e.boss, hue: e.hue,
  }));
  b.delay = B.waveDelay;
  b.events.push({ t: 'wave', n: b.wave });
}

export function elementMult(att: Element, def: Element): number {
  if (ELEMENT_BEATS[att] === def) return B.elementAdv;
  if (ELEMENT_BEATS[def] === att) return B.elementDis;
  return 1;
}

function alive(list: BUnit[]) { return list.filter((u) => u.alive); }

function damage(b: Battle, from: BUnit, to: BUnit, mult: number) {
  const em = elementMult(from.element, to.element);
  let dmg = from.atk * mult * em * (1 - to.armor) * (0.92 + b.rng() * 0.16);
  dmg = Math.max(1, Math.round(dmg));
  let left = dmg;
  if (to.shield > 0) { const a = Math.min(to.shield, left); to.shield -= a; left -= a; }
  to.hp -= left;
  to.energy = Math.min(100, to.energy + B.energyPerHit);
  b.events.push({ t: 'hit', from: from.uid, to: to.uid, dmg, mult: em });
  if (to.hp <= 0) { to.hp = 0; to.alive = false; b.events.push({ t: 'die', uid: to.uid }); }
}

function heal(b: Battle, from: BUnit, to: BUnit, amt: number) {
  const a = Math.min(to.maxHp - to.hp, Math.round(amt));
  if (a <= 0) return;
  to.hp += a;
  b.events.push({ t: 'heal', from: from.uid, to: to.uid, amt: a });
}

function foe(b: Battle, u: BUnit): BUnit[] { return alive(u.side === 'ally' ? b.enemies : b.allies); }
function friends(b: Battle, u: BUnit): BUnit[] { return alive(u.side === 'ally' ? b.allies : b.enemies); }

function pickTarget(b: Battle, u: BUnit): BUnit | null {
  const f = foe(b, u);
  if (!f.length) return null;
  if (u.side === 'ally') {
    if (u.role === 'striker') return f.reduce((a, c) => (c.hp < a.hp ? c : a));
    return f[0];
  }
  return f[pickWeighted(b.rng, f.map((x) => (x.role === 'guardian' ? B.guardianTaunt : 1)))];
}

/** Attaque spéciale propre à chaque boss. Renvoie false si l'ennemi n'en a pas. */
function bossSkill(b: Battle, u: BUnit): boolean {
  const def = BOSS_SKILLS[u.sprite as EnemyKind];
  if (!def) return false;
  b.events.push({ t: 'special', from: u.uid, role: u.role, name: def.name });
  const targets = foe(b, u);
  switch (def.skill) {
    case 'rally': for (const a of friends(b, u)) heal(b, u, a, a.maxHp * (a.boss ? 0.06 : 0.35)); break;
    case 'spores': for (const e of targets) { e.poison = 5; e.poisonDmg = Math.max(e.poisonDmg, u.atk * 0.55); } break;
    case 'shell': u.shield = Math.max(u.shield, u.maxHp * 0.16); break;
    case 'eruption': for (const e of targets) damage(b, u, e, 1.9); break;
    case 'freeze': { const e = targets.reduce((x, y) => (y.atk > x.atk ? y : x)); e.stun = 3; damage(b, u, e, 1.2); break; }
    case 'sticky': for (const e of targets) e.slow = 5; heal(b, u, u, u.maxHp * 0.05); break;
    case 'sting': damage(b, u, targets.reduce((x, y) => (y.hp < x.hp ? y : x)), 2.5); break;
    case 'storm': for (let i = 0; i < 5; i++) { const l = foe(b, u); if (l.length) damage(b, u, l[Math.floor(b.rng() * l.length)], 1.3); } break;
  }
  return true;
}

function act(b: Battle, u: BUnit) {
  const t = pickTarget(b, u);
  if (!t) return;
  if (u.energy >= 100) {
    u.energy = 0;
    if (u.boss && bossSkill(b, u)) return;
    b.events.push({ t: 'special', from: u.uid, role: u.role });
    switch (u.role) {
      case 'guardian': for (const a of friends(b, u)) a.shield += u.maxHp * 0.12; break;
      case 'striker': damage(b, u, t, 3); break;
      case 'mage': for (const e of foe(b, u)) damage(b, u, e, 1.5); break;
      case 'healer': for (const a of friends(b, u)) heal(b, u, a, u.atk * 4); break;
    }
    return;
  }
  u.energy = Math.min(100, u.energy + B.energyPerAttack);
  if (u.role === 'healer') {
    const hurt = friends(b, u).filter((a) => a.hp < a.maxHp * 0.95).sort((a, c) => a.hp / a.maxHp - c.hp / c.maxHp)[0];
    if (hurt) { heal(b, u, hurt, u.atk * 3); return; }
  }
  damage(b, u, t, 1);
  if (u.role === 'mage') for (const e of foe(b, u)) if (e !== t) damage(b, u, e, 0.5);
}

export function stepBattle(b: Battle, dt: number) {
  if (b.over) return;
  b.time += dt;
  if (b.time > B.maxBattleTime) { b.over = true; b.win = false; b.events.push({ t: 'end', win: false }); return; }
  if (b.delay > 0) { b.delay -= dt; return; }
  if (!alive(b.allies).length) { b.over = true; b.win = false; b.events.push({ t: 'end', win: false }); return; }
  if (!alive(b.enemies).length) {
    if (b.wave >= b.waves.length - 1) { b.over = true; b.win = true; b.events.push({ t: 'end', win: true }); return; }
    spawnWave(b);
    return;
  }
  for (const u of [...b.allies, ...b.enemies]) {
    if (!u.alive) continue;
    if (u.poison > 0) {
      const before = Math.ceil(u.poison);
      u.poison -= dt;
      if (Math.ceil(u.poison) < before) {
        const dmg = Math.max(1, Math.round(u.poisonDmg));
        u.hp -= dmg;
        b.events.push({ t: 'hit', from: 0, to: u.uid, dmg, mult: 1 });
        if (u.hp <= 0) { u.hp = 0; u.alive = false; b.events.push({ t: 'die', uid: u.uid }); continue; }
      }
      if (u.poison <= 0) u.poisonDmg = 0;
    }
    if (u.stun > 0) { u.stun -= dt; continue; }
    if (u.slow > 0) u.slow -= dt;
    u.cd -= u.slow > 0 ? dt * 0.6 : dt;
    if (u.cd <= 0) { act(b, u); u.cd += u.interval; }
  }
}

/** Simule un combat complet (sans rendu). */
export function simulateBattle(team: Creature[], idx: number, seed = 1, opts: BattleOpts = {}): { win: boolean; time: number } {
  const b = createBattle(team, idx, seed, opts);
  let guard = 0;
  while (!b.over && guard++ < 5000) { stepBattle(b, 0.05); b.events.length = 0; }
  return { win: b.win, time: b.time };
}

export const speciesRole = (id: string) => SPECIES_BY_ID[id as keyof typeof SPECIES_BY_ID]?.role;
