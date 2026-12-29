/**
 * Toute la logique de jeu qui modifie l'état. Aucune dépendance DOM, `now` est toujours injecté
 * (la simulation d'équilibrage et les tests peuvent donc remonter le temps).
 */
import { B, TOTAL_STAGES, STAGES_PER_ZONE } from './balance';
import { elementMult, isBossStage, isTowerBoss, towerLevel, zoneOf } from './battle';
import { bondHearts, canFuse, creatureStats, feedCost, fusablePairs, fusionResult, levelCap, powerOf } from './creatures';
import {
  ACHIEVEMENTS, DAILY_CHEST, DEX_SET_REWARD, ELEMENT_EGGS, EVENT_DAYS, EVENTS, LOGIN_REWARDS, MISSION_POOL,
  MISSIONS_PER_DAY, PRODUCTS, SPECIES, SPECIES_BY_ID, ZONE_DEFS, type AchStat, type EventDef, type StatKey,
} from './data';
import { makeRng, pickWeighted, type Rng } from './rng';
import { dayIndex } from './state';
import type { Creature, EggType, Element, GameState, Reward, Role, SpeciesId } from './types';

export interface Result { ok: boolean; reason?: string }

/* ------------------------------ Helpers ------------------------------ */
export const bestIdx = (s: GameState) => Math.max(0, s.cleared - 1);
export const berryUnit = (s: GameState) => B.stageBerries(bestIdx(s));
export const effectiveSlots = (s: GameState) => s.incubatorSlots + (s.vip ? B.incubatorVipBonus : 0);
export const byId = (s: GameState, id: number | null) => (id == null ? undefined : s.creatures.find((c) => c.id === id));
export const teamCreatures = (s: GameState): Creature[] => s.team.map((id) => byId(s, id)).filter(Boolean) as Creature[];

export function activeEvent(now: number): { def: EventDef; instance: string; daysLeft: number } {
  const d = dayIndex(now);
  const slot = Math.floor(d / EVENT_DAYS);
  const def = EVENTS[slot % EVENTS.length];
  return { def, instance: `${def.id}@${slot}`, daysLeft: (slot + 1) * EVENT_DAYS - d };
}

export function berryMult(s: GameState, now: number): number {
  return (s.vip ? 1 + B.vipBerryBonus : 1) * (activeEvent(now).def.berryMult ?? 1);
}

/* ------------------------------ Récompenses ------------------------------ */
export function resolveReward(s: GameState, r: Reward): Reward {
  return { ...r, berries: (r.berries ?? 0) + (r.berryUnits ?? 0) * berryUnit(s), berryUnits: undefined };
}

export function grant(s: GameState, r: Reward): Reward {
  const rr = resolveReward(s, r);
  if (rr.berries) { s.berries += rr.berries; s.stats.berriesEarned += rr.berries; }
  if (rr.gems) s.gems += rr.gems;
  if (rr.eggs) for (const [k, n] of Object.entries(rr.eggs)) s.eggs[k as EggType] += n ?? 0;
  return rr;
}

/* ------------------------------ Suivi (missions, succès, événements) ------------------------------ */
export function track(s: GameState, stat: StatKey, n: number, now: number) {
  if (stat in s.stats) (s.stats as unknown as Record<string, number>)[stat] += n;
  for (const m of s.daily.missions) {
    const def = MISSION_POOL.find((d) => d.id === m.id);
    if (def && def.stat === stat && !m.claimed) m.progress = Math.min(def.target, m.progress + n);
  }
  const ev = activeEvent(now);
  if (ev.def.goalStat === stat) {
    const e = (s.events[ev.instance] ??= { progress: 0, claimed: false });
    e.progress = Math.min(ev.def.goal, e.progress + n);
  }
}

/** Nouveau jour : missions, connexion, compteurs journaliers. Renvoie true si un nouveau jour a commencé. */
export function ensureDay(s: GameState, now: number): boolean {
  const d = dayIndex(now);
  if (s.daily.day === d) return false;
  const rng = makeRng(d * 2654435761);
  const pool = [...MISSION_POOL];
  const missions = [];
  const usedStats = new Set<string>();
  while (missions.length < MISSIONS_PER_DAY && pool.length) {
    const i = Math.floor(rng() * pool.length);
    const m = pool.splice(i, 1)[0];
    if (usedStats.has(m.stat)) continue;
    usedStats.add(m.stat);
    missions.push({ id: m.id, progress: 0, claimed: false });
  }
  s.daily = { day: d, missions, chestClaimed: false, adEggsToday: 0, adEggReadyAt: 0, vipClaimed: false, towerClaimed: false, pets: 0, visitor: visitorOf(s, d), greeted: false };
  s.login.streak = s.login.lastDay === d - 1 ? s.login.streak + 1 : 1;
  s.login.lastDay = d;
  return true;
}

export function achValue(s: GameState, stat: AchStat): number {
  switch (stat) {
    case 'dex': return dexCount(s);
    case 'zones': return Math.floor(s.cleared / STAGES_PER_ZONE);
    case 'loginStreak': return s.login.streak;
    case 'tower': return s.tower.best;
    case 'maxStars': return s.stats.maxStars;
    default: return (s.stats as unknown as Record<string, number>)[stat] ?? 0;
  }
}

/* ------------------------------ Créatures ------------------------------ */
function addDex(s: GameState, c: Creature) {
  const k = `${c.species}:${c.rarity}`;
  s.dex[k] = Math.max(s.dex[k] ?? 0, c.stars);
  s.stats.maxStars = Math.max(s.stats.maxStars, c.stars);
}

export function rollEgg(s: GameState, type: EggType, rng: Rng): Creature {
  const odds = B.odds[type];
  let r = pickWeighted(rng, odds);
  if (type === 'shiny' || type === 'starry') {
    const minR = type === 'shiny' ? 2 : 3;
    const limit = type === 'shiny' ? B.pityShiny : B.pityStarry;
    const counter = (type === 'shiny' ? s.pity.shiny : s.pity.starry) + 1;
    if (r < minR && counter >= limit) r = minR + pickWeighted(rng, odds.slice(minR));
    const next = r >= minR ? 0 : counter;
    if (type === 'shiny') s.pity.shiny = next; else s.pity.starry = next;
  }
  const normal = SPECIES.filter((sp) => !sp.legendary && !sp.tier);
  if (rng() < (B.legendaryChance[type] ?? 0)) {
    const legs = SPECIES.filter((sp) => sp.legendary && (!ELEMENT_EGGS.includes(type) || sp.element === type));
    return { id: s.nextId++, species: legs[Math.floor(rng() * legs.length)].id, rarity: Math.max(r, 3), stars: 1, level: 1 };
  }
  const pool = ELEMENT_EGGS.includes(type) ? normal.filter((sp) => sp.element === type) : normal;
  const species = pool[Math.floor(rng() * pool.length)].id;
  return { id: s.nextId++, species, rarity: r, stars: 1, level: 1 };
}

/** Meilleure équipe contre l'élément dominant de l'étape en cours (ou de `foe`). */
export function autoTeam(s: GameState, foe: Element = ZONE_DEFS[Math.min(7, zoneOf(s.farm))].element) {
  const score = (c: Creature) => powerOf(c) * Math.pow(elementMult(SPECIES_BY_ID[c.species].element, foe), 0.7);
  const sorted = s.creatures.filter((c) => !c.away).sort((a, b) => score(b) - score(a));
  const chosen: Creature[] = [];
  const take = (role: Role) => {
    const c = sorted.find((x) => creatureStats(x).role === role && !chosen.includes(x));
    if (c) chosen.push(c);
  };
  take('guardian'); take('healer');
  for (const c of sorted) if (chosen.length < 4 && !chosen.includes(c)) chosen.push(c);
  const order: Role[] = ['guardian', 'striker', 'mage', 'healer'];
  chosen.sort((a, b) => order.indexOf(creatureStats(a).role) - order.indexOf(creatureStats(b).role));
  s.team = [0, 1, 2, 3].map((i) => chosen[i]?.id ?? null);
}

export function setTeamSlot(s: GameState, slot: number, id: number | null) {
  if (id != null && (!byId(s, id) || byId(s, id)!.away)) return;
  if (id != null) s.team = s.team.map((t) => (t === id ? null : t));
  s.team[slot] = id;
}

/* ------------------------------ Éclosion ------------------------------ */
export function hatchSeconds(s: GameState, type: EggType, now: number): number {
  return B.eggs[type].seconds * (activeEvent(now).def.hatchTimeMult ?? 1) * (boostActive(s, now) ? B.boostHatchMult : 1);
}

export function startHatch(s: GameState, slot: number, type: EggType, now: number): Result {
  if (slot >= effectiveSlots(s)) return { ok: false, reason: 'locked' };
  while (s.incubators.length < effectiveSlots(s)) s.incubators.push(null);
  if (s.incubators[slot]) return { ok: false, reason: 'busy' };
  if (s.eggs[type] <= 0) return { ok: false, reason: 'noegg' };
  s.eggs[type]--;
  s.incubators[slot] = { egg: type, startedAt: now, readyAt: now + hatchSeconds(s, type, now) * 1000 };
  return { ok: true };
}

export function startHatchAny(s: GameState, type: EggType, now: number): number {
  for (let i = 0; i < effectiveSlots(s); i++) if (!s.incubators[i] && startHatch(s, i, type, now).ok) return i;
  return -1;
}

export function collectHatch(s: GameState, slot: number, now: number, rng: Rng): { ok: boolean; reason?: string; creature?: Creature } {
  const inc = s.incubators[slot];
  if (!inc) return { ok: false, reason: 'empty' };
  if (now < inc.readyAt) return { ok: false, reason: 'notready' };
  if (s.creatures.length >= s.rosterCap) return { ok: false, reason: 'full' };
  const c = rollEgg(s, inc.egg, rng);
  s.creatures.push(c);
  s.incubators[slot] = null;
  addDex(s, c);
  if (c.rarity === 3) s.stats.epicFound++;
  if (c.rarity === 4) s.stats.legendFound++;
  track(s, 'hatched', 1, now);
  if (s.team.some((t) => t == null) || s.creatures.length <= 4) autoTeamIfEmpty(s);
  return { ok: true, creature: c };
}

function autoTeamIfEmpty(s: GameState) {
  if (s.team.filter((t) => t != null).length < 4) autoTeam(s);
}

export function remainingSec(s: GameState, slot: number, now: number): number {
  const inc = s.incubators[slot];
  return inc ? Math.max(0, (inc.readyAt - now) / 1000) : 0;
}

export function gemSkipCost(sec: number): number { return Math.max(1, Math.ceil(sec / 300) * B.skipGemPer5min); }

export function speedUpAd(s: GameState, slot: number, _now: number): Result {
  const inc = s.incubators[slot];
  if (!inc) return { ok: false, reason: 'empty' };
  const total = (inc.readyAt - inc.startedAt) / 1000;
  const cut = Math.max(B.adSpeedMinSec, total * B.adSpeedFraction);
  inc.readyAt -= cut * 1000;
  return { ok: true };
}

export function speedUpGems(s: GameState, slot: number, now: number): Result {
  const inc = s.incubators[slot];
  if (!inc) return { ok: false, reason: 'empty' };
  const cost = gemSkipCost(remainingSec(s, slot, now));
  if (s.gems < cost) return { ok: false, reason: 'gems' };
  s.gems -= cost;
  inc.readyAt = now;
  return { ok: true };
}

export function canAdEgg(s: GameState, now: number): { ok: boolean; waitSec: number } {
  if (s.daily.adEggsToday >= B.adEggMaxPerDay) return { ok: false, waitSec: -1 };
  const w = Math.max(0, (s.daily.adEggReadyAt - now) / 1000);
  return { ok: w <= 0, waitSec: w };
}

export function grantAdEgg(s: GameState, now: number): Result {
  if (!canAdEgg(s, now).ok) return { ok: false, reason: 'cooldown' };
  s.eggs.plain++;
  s.daily.adEggsToday++;
  s.daily.adEggReadyAt = now + (B.adEggCooldownSec * (s.vip ? 0.5 : 1)) * 1000;
  return { ok: true };
}

export const boostActive = (s: GameState, now: number) => s.boostUntil > now;
/** Pub récompensée : gains ×2 pendant quelques minutes (cumulable jusqu'au plafond). */
export function activateBoost(s: GameState, now: number) {
  s.boostUntil = Math.min(now + B.boostMaxMinutes * 60000, Math.max(now, s.boostUntil) + B.boostMinutes * 60000);
}

/* ------------------------------ Nourrir & fusionner ------------------------------ */
export function feed(s: GameState, id: number, now: number): Result {
  const c = byId(s, id);
  if (!c) return { ok: false, reason: 'missing' };
  if (c.level >= levelCap(c.stars)) return { ok: false, reason: 'cap' };
  const cost = feedCost(c);
  if (s.berries < cost) return { ok: false, reason: 'berries' };
  s.berries -= cost;
  c.level++;
  track(s, 'fed', 1, now);
  return { ok: true };
}

/** Nourrit jusqu'à n niveaux, tant que les baies suffisent. Renvoie le nombre de niveaux gagnés. */
export function feedMany(s: GameState, id: number, n: number, now: number): number {
  let done = 0;
  while (done < n && feed(s, id, now).ok) done++;
  return done;
}

export function setLocked(s: GameState, id: number, on: boolean) {
  s.creatures = s.creatures.map((c) => (c.id === id ? { ...c, locked: on || undefined } : c));
}

export function fuse(s: GameState, aId: number, bId: number, now: number, rng: Rng): { ok: boolean; reason?: string; creature?: Creature; lucky?: boolean; isNew?: boolean } {
  const a = byId(s, aId), b = byId(s, bId);
  if (!a || !b || !canFuse(a, b)) return { ok: false, reason: 'invalid' };
  let rarity = Math.max(a.rarity, b.rarity);
  let lucky = false;
  if (a.rarity === b.rarity && rarity < 4 && rng() < B.luckyMergeChance + (activeEvent(now).def.luckyBonus ?? 0)) {
    rarity++; lucky = true; s.stats.luckyMerges++;
  }
  const res: Creature = { id: s.nextId++, species: fusionResult(a, b), rarity, stars: Math.min(B.maxStars, a.stars + 1), level: Math.max(a.level, b.level) };
  if (a.stars >= B.maxStars) res.asc = (a.asc ?? 0) + (b.asc ?? 0) + 1;
  const nick = a.nick ?? b.nick, bond = Math.max(a.bond ?? 0, b.bond ?? 0); // le surnom et l'amitié suivent la fusion
  if (nick) res.nick = nick;
  if (bond) res.bond = bond;
  const idx = s.team.findIndex((t) => t === a.id || t === b.id);
  s.team = s.team.map((t) => (t === a.id || t === b.id ? null : t));
  if (idx >= 0) s.team[idx] = res.id;
  s.creatures = s.creatures.filter((c) => c.id !== a.id && c.id !== b.id);
  s.creatures.push(res);
  const isNew = !discovered(s, res.species);
  addDex(s, res);
  if (rarity === 3 && !lucky) { /* pas de bonus */ }
  track(s, 'merged', 1, now);
  return { ok: true, creature: res, lucky, isNew };
}

export function autoFuseAll(s: GameState, now: number, rng: Rng): number {
  let n = 0;
  for (let guard = 0; guard < 500; guard++) {
    const groups = fusablePairs(s.creatures);
    if (!groups.size) break;
    const g = [...groups.values()][0].sort((a, b) => b.rarity - a.rarity || b.level - a.level);
    const twin = g.slice(1).find((o) => o.species === g[0].species) ?? g[1];
    if (!fuse(s, g[0].id, twin.id, now, rng).ok) break;
    n++;
  }
  if (n && s.team.some((t) => t == null)) autoTeamIfEmpty(s);
  return n;
}

export function release(s: GameState, id: number): { ok: boolean; reason?: string; berries?: number } {
  const c = byId(s, id);
  if (!c) return { ok: false, reason: 'missing' };
  if (s.team.includes(id)) return { ok: false, reason: 'team' };
  if (c.locked) return { ok: false, reason: 'locked' };
  if (c.away) return { ok: false, reason: 'away' };
  const n = Math.round(B.releaseBerryUnits[c.stars - 1] * berryUnit(s) * (1 + c.rarity * 0.5));
  s.creatures = s.creatures.filter((x) => x.id !== id);
  s.berries += n;
  return { ok: true, berries: n };
}

/* ------------------------------ Boutique & capacité ------------------------------ */
export function eggPrice(s: GameState, type: EggType) {
  const e = B.eggs[type];
  return { berries: e.berryPrice(bestIdx(s)), gems: e.gemPrice };
}

export function buyEgg(s: GameState, type: EggType, now: number): Result {
  const p = eggPrice(s, type);
  if (p.gems) { if (s.gems < p.gems) return { ok: false, reason: 'gems' }; s.gems -= p.gems; }
  else { if (s.berries < p.berries) return { ok: false, reason: 'berries' }; s.berries -= p.berries; }
  s.eggs[type]++;
  track(s, 'eggsBought', 1, now);
  return { ok: true };
}

export function buyIncubator(s: GameState): Result {
  if (s.incubatorSlots >= B.incubatorMax - B.incubatorVipBonus) return { ok: false, reason: 'max' };
  if (s.gems < B.incubatorGemCost) return { ok: false, reason: 'gems' };
  s.gems -= B.incubatorGemCost;
  s.incubatorSlots++;
  while (s.incubators.length < effectiveSlots(s)) s.incubators.push(null);
  return { ok: true };
}

export function expandRoster(s: GameState): Result {
  if (s.rosterCap >= B.rosterMax) return { ok: false, reason: 'max' };
  const cost = B.rosterGemCost(s.rosterCap);
  if (s.gems < cost) return { ok: false, reason: 'gems' };
  s.gems -= cost;
  s.rosterCap += B.rosterStep;
  return { ok: true };
}

export function applyProduct(s: GameState, id: string, now: number): Result {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) return { ok: false, reason: 'unknown' };
  if (p.kind === 'once') {
    if (s.purchased[id]) return { ok: false, reason: 'owned' };
    s.purchased[id] = now;
  }
  if (p.kind === 'subscription') { setVip(s, true, now); return { ok: true }; }
  if (p.grant) grant(s, p.grant);
  return { ok: true };
}

export function setVip(s: GameState, on: boolean, now: number) {
  if (s.vip === on) return;
  s.vip = on;
  while (s.incubators.length < effectiveSlots(s)) s.incubators.push(null);
  if (!on) {
    // les œufs en cours dans l'incubateur VIP restent jusqu'à éclosion (on garde le tableau)
    void now;
  }
}

export function claimVipDaily(s: GameState): Result {
  if (!s.vip) return { ok: false, reason: 'novip' };
  if (s.daily.vipClaimed) return { ok: false, reason: 'claimed' };
  s.daily.vipClaimed = true;
  s.gems += B.vipDailyGems;
  return { ok: true };
}

/* ------------------------------ Combat : récompenses & idle ------------------------------ */
export interface BattleSummary {
  win: boolean; berries: number; egg: boolean; firstClear: boolean; gems: number; shinyEgg: boolean; bossClear: boolean;
}

export function completeBattle(s: GameState, idx: number, win: boolean, now: number, rng: Rng, doubled: boolean): BattleSummary {
  const sum: BattleSummary = { win, berries: 0, egg: false, firstClear: false, gems: 0, shinyEgg: false, bossClear: false };
  if (!win) {
    s.stats.losses++;
    if (s.autoAdvance && s.farm > 0) s.farm = Math.max(0, Math.min(s.farm, s.cleared) - 1);
    return sum;
  }
  track(s, 'wins', 1, now);
  const boss = isBossStage(idx);
  sum.berries = Math.round(B.stageBerries(idx) * berryMult(s, now) * (doubled ? B.adDouble : 1));
  s.berries += sum.berries;
  s.stats.berriesEarned += sum.berries;
  if (rng() < B.eggDropChance) { s.eggs.plain++; sum.egg = true; }
  if (idx === s.cleared && s.cleared < TOTAL_STAGES) {
    s.cleared++;
    sum.firstClear = true;
    s.gems += B.firstClearGems; sum.gems += B.firstClearGems;
    s.eggs.plain += B.firstClearEgg;
    if (boss) {
      s.gems += B.bossGems; sum.gems += B.bossGems;
      s.eggs.shiny += B.bossShinyEggs; sum.shinyEgg = true; sum.bossClear = true;
      track(s, 'bossKills', 1, now);
    }
  } else if (boss) track(s, 'bossKills', 1, now);
  if (s.autoAdvance) s.farm = Math.min(s.cleared, TOTAL_STAGES - 1, idx + 1 <= s.cleared ? idx + 1 : s.cleared);
  return sum;
}

export function idlePerMin(s: GameState, now: number): number {
  return B.stageBerries(bestIdx(s)) * B.idleFactor * berryMult(s, now);
}

export function idlePreview(s: GameState, now: number): { berries: number; minutes: number; capped: boolean } {
  const cap = (s.vip ? B.idleCapHoursVip : B.idleCapHours) * 60;
  const raw = Math.max(0, (now - s.idleSince) / 60000);
  const minutes = Math.min(cap, raw);
  return { berries: Math.floor(minutes * idlePerMin(s, now)), minutes, capped: raw >= cap };
}

export function collectIdle(s: GameState, now: number, doubled: boolean): number {
  const p = idlePreview(s, now);
  const n = Math.round(p.berries * (doubled ? B.adDouble : 1));
  s.berries += n; s.stats.berriesEarned += n;
  s.idleSince = now;
  track(s, 'idleCollects', 1, now);
  return n;
}

/* ------------------------------ Tour infinie ------------------------------ */
export const towerUnlocked = (s: GameState) => s.cleared >= B.towerUnlock;
/** Multiplicateur permanent de PV et d'ATK gagné dans la Tour (valable aussi dans l'aventure). */
export const towerMult = (s: GameState) => 1 + B.towerBonusPer10 * Math.floor(s.tower.best / 10);
export const towerDaily = (s: GameState) => Math.min(B.towerDailyMax, B.towerDailyPer10 * Math.floor(s.tower.best / 10));

/** Toutes les récompenses disponibles d'un coup (connexion, événement, missions, coffre, succès). */
export function claimAll(s: GameState, now: number): { count: number; reward: Reward } {
  const berries = s.berries, gems = s.gems, eggs = { ...s.eggs };
  let count = 0;
  const go = (ok: boolean) => { if (ok) count++; return ok; };
  if (loginReady(s)) go(claimLogin(s).ok);
  go(claimEvent(s, now).ok);
  for (const m of s.daily.missions) go(claimMission(s, m.id).ok);
  if (chestReady(s)) go(claimChest(s).ok);
  for (const a of ACHIEVEMENTS) while (achTier(s, a.id).ready && go(claimAch(s, a.id).ok));
  const won: Partial<Record<EggType, number>> = {};
  for (const [k, v] of Object.entries(s.eggs) as [EggType, number][]) if (v > eggs[k]) won[k] = v - eggs[k];
  return { count, reward: { berries: s.berries - berries, gems: s.gems - gems, eggs: won } };
}
/** Nombre de récompenses à réclamer dans l'onglet Quêtes. */
export function claimable(s: GameState, now: number): number {
  const ev = activeEvent(now), p = s.events[ev.instance];
  return Number(loginReady(s)) + Number(!!p && !p.claimed && p.progress >= ev.def.goal) + Number(chestReady(s))
    + s.daily.missions.filter((m) => !m.claimed && m.progress >= MISSION_POOL.find((d) => d.id === m.id)!.target).length
    + ACHIEVEMENTS.filter((a) => achTier(s, a.id).ready).length;
}

/** Récompense de la première victoire à cet étage. */
export function towerReward(floor: number): Reward {
  const n = floor + 1;
  const r: Reward = { berries: B.stageBerries(Math.round(towerLevel(floor))) * 3, gems: B.towerFloorGems };
  if (isTowerBoss(floor)) { r.gems = B.towerBossGems; r.eggs = n % 50 === 0 ? { starry: 1 } : { shiny: 1 }; }
  else if (n % 5 === 0) r.eggs = { plain: 2 };
  return r;
}

export function completeTower(s: GameState, floor: number, win: boolean, now: number): { win: boolean; reward?: Reward; bonusUp: boolean } {
  if (!win) { s.stats.losses++; return { win, bonusUp: false }; }
  track(s, 'wins', 1, now);
  if (isTowerBoss(floor)) track(s, 'bossKills', 1, now);
  if (floor !== s.tower.best) return { win, bonusUp: false };
  const before = towerMult(s);
  s.tower.best++;
  return { win, reward: grant(s, towerReward(floor)), bonusUp: towerMult(s) > before };
}

export function claimTowerDaily(s: GameState): Result {
  if (s.daily.towerClaimed || !towerDaily(s)) return { ok: false };
  s.daily.towerClaimed = true;
  s.gems += towerDaily(s);
  return { ok: true };
}

/* ------------------------------ Refuge : caresses, visiteur, expéditions ------------------------------ */
/** Visiteur mystère du jour : une espèce pas encore découverte (n'importe laquelle si le Livre est complet). */
function visitorOf(s: GameState, day: number) {
  const missing = SPECIES.filter((sp) => !discovered(s, sp.id)), pool = missing.length ? missing : SPECIES;
  return pool[Math.floor(makeRng(day * 7919 + 13)() * pool.length)].id;
}
export const petsLeft = (s: GameState) => Math.max(0, B.petsPerDay - (s.daily.pets ?? 0));
export function pet(s: GameState, id: number, now: number): { ok: boolean; berries?: number; heartUp?: boolean } {
  const c = byId(s, id);
  if (!c || c.away || !petsLeft(s)) return { ok: false };
  const before = bondHearts(c), berries = Math.round(berryUnit(s) * B.petBerryUnits);
  c.bond = (c.bond ?? 0) + 1;
  s.daily.pets = (s.daily.pets ?? 0) + 1;
  grant(s, { berries });
  track(s, 'pets', 1, now);
  return { ok: true, berries, heartUp: bondHearts(c) > before };
}
export const visitorHere = (s: GameState) => !!s.daily.visitor && !s.daily.greeted && s.creatures.length >= 2;
export function greetVisitor(s: GameState): { ok: boolean; reward?: Reward; species?: SpeciesId } {
  if (!visitorHere(s)) return { ok: false };
  s.daily.greeted = true;
  return { ok: true, reward: grant(s, B.visitorReward), species: s.daily.visitor };
}
export function setNick(s: GameState, id: number, nick: string) {
  const c = byId(s, id), v = nick.replace(/\s+/g, ' ').trim().slice(0, 12);
  if (c) { if (v) c.nick = v; else delete c.nick; }
}

export const expeditionOpen = (s: GameState, slot: number) => s.cleared >= (B.expeditionUnlock[slot] ?? Infinity);
export const expeditionZones = (s: GameState) => Math.min(ZONE_DEFS.length, Math.floor(s.cleared / STAGES_PER_ZONE) + 1);
/** Butin prévu : plus d'étoiles = plus de baies, et bonus pour l'élément de la région. */
export function expeditionReward(s: GameState, ids: number[], zone: number, hours: number, now: number): Reward {
  const el = ZONE_DEFS[zone].element;
  const w = ids.reduce((a, id) => { const c = byId(s, id); return c ? a + (0.6 + 0.1 * c.stars) * (SPECIES_BY_ID[c.species].element === el ? B.expeditionMatch : 1) : a; }, 0);
  const r: Reward = { berries: Math.max(1, Math.round(idlePerMin(s, now) * 60 * hours * B.expeditionFactor * w)) };
  if (ids.length >= B.expeditionSize) { // l'équipe complète rapporte aussi un œuf
    if (hours >= 8) { r.eggs = { [el]: 1 }; r.gems = 3; } else if (hours >= 4) r.eggs = { plain: 1 };
  }
  return r;
}
export function startExpedition(s: GameState, slot: number, ids: number[], zone: number, hours: number, now: number): Result {
  if (!expeditionOpen(s, slot) || s.expeditions[slot]) return { ok: false, reason: 'busy' };
  if (zone < 0 || zone >= expeditionZones(s) || !B.expeditionHours.includes(hours)) return { ok: false, reason: 'invalid' };
  if (!ids.length || ids.length > B.expeditionSize || new Set(ids).size !== ids.length) return { ok: false, reason: 'invalid' };
  if (ids.some((id) => !byId(s, id) || byId(s, id)!.away || s.team.includes(id))) return { ok: false, reason: 'unavailable' };
  s.expeditions[slot] = { ids: [...ids], zone, hours, startedAt: now, endAt: now + hours * 3600000, reward: expeditionReward(s, ids, zone, hours, now) };
  for (const id of ids) byId(s, id)!.away = true;
  return { ok: true };
}
export const expeditionReady = (s: GameState, slot: number, now: number) => !!s.expeditions[slot] && now >= s.expeditions[slot]!.endAt;
function endExpedition(s: GameState, slot: number) {
  for (const id of s.expeditions[slot]!.ids) { const c = byId(s, id); if (c) delete c.away; }
  s.expeditions[slot] = null;
}
export function claimExpedition(s: GameState, slot: number, now: number): { ok: boolean; reward?: Reward } {
  if (!expeditionReady(s, slot, now)) return { ok: false };
  const reward = grant(s, s.expeditions[slot]!.reward);
  endExpedition(s, slot);
  track(s, 'expeditions', 1, now);
  return { ok: true, reward };
}
/** Rappel anticipé : tout le monde rentre, sans butin. */
export function recallExpedition(s: GameState, slot: number): Result {
  if (!s.expeditions[slot]) return { ok: false };
  endExpedition(s, slot);
  return { ok: true };
}
/** Les meilleurs volontaires pour une région : hors équipe, bon élément d'abord. */
export function expeditionPick(s: GameState, zone: number): Creature[] {
  const el = ZONE_DEFS[zone].element, v = (c: Creature) => (0.6 + 0.1 * c.stars) * (SPECIES_BY_ID[c.species].element === el ? B.expeditionMatch : 1);
  return s.creatures.filter((c) => !c.away && !s.team.includes(c.id)).sort((a, b) => v(b) - v(a) || b.stars - a.stars);
}

/** Succès le plus proche d'être atteint (hors publicités et connexion). */
export function nextGoal(s: GameState) {
  return ACHIEVEMENTS.filter((a) => a.id !== 'adfan' && a.id !== 'streak').map((a) => achTier(s, a.id)).filter((a) => a.next && !a.ready)
    .sort((a, b) => b.value / b.next!.target - a.value / a.next!.target)[0];
}

/* ------------------------------ Réclamations ------------------------------ */
export function claimMission(s: GameState, id: string): { ok: boolean; reward?: Reward } {
  const m = s.daily.missions.find((x) => x.id === id);
  const def = MISSION_POOL.find((x) => x.id === id);
  if (!m || !def || m.claimed || m.progress < def.target) return { ok: false };
  m.claimed = true;
  return { ok: true, reward: grant(s, def.reward) };
}

export function chestReady(s: GameState) {
  return !s.daily.chestClaimed && s.daily.missions.length > 0 && s.daily.missions.every((m) => m.claimed);
}
export function claimChest(s: GameState): { ok: boolean; reward?: Reward } {
  if (!chestReady(s)) return { ok: false };
  s.daily.chestClaimed = true;
  return { ok: true, reward: grant(s, DAILY_CHEST) };
}

export function achTier(s: GameState, id: string) {
  const def = ACHIEVEMENTS.find((a) => a.id === id)!;
  const claimed = s.ach[id] ?? 0;
  const value = achValue(s, def.stat);
  const next = def.tiers[claimed];
  return { def, claimed, value, next, ready: !!next && value >= next.target };
}
export function claimAch(s: GameState, id: string): { ok: boolean; gems?: number } {
  const t = achTier(s, id);
  if (!t.ready || !t.next) return { ok: false };
  s.ach[id] = t.claimed + 1;
  s.gems += t.next.gems;
  return { ok: true, gems: t.next.gems };
}

export function loginReady(s: GameState) { return s.login.claimedDay !== s.daily.day; }
export function claimLogin(s: GameState): { ok: boolean; reward?: Reward } {
  if (!loginReady(s)) return { ok: false };
  s.login.claimedDay = s.daily.day;
  return { ok: true, reward: grant(s, LOGIN_REWARDS[(s.login.streak - 1) % LOGIN_REWARDS.length]) };
}

export function claimEvent(s: GameState, now: number): { ok: boolean; reward?: Reward } {
  const ev = activeEvent(now);
  const e = s.events[ev.instance];
  if (!e || e.claimed || e.progress < ev.def.goal) return { ok: false };
  e.claimed = true;
  return { ok: true, reward: grant(s, ev.def.reward) };
}

/** Nombre d'espèces différentes découvertes (le Livre a une case par espèce, toutes raretés confondues). */
export function dexCount(s: GameState): number {
  return SPECIES.filter((sp) => discovered(s, sp.id)).length;
}
export function discovered(s: GameState, species: string): boolean {
  return [0, 1, 2, 3, 4].some((r) => s.dex[`${species}:${r}`]);
}
export function dexSetComplete(s: GameState, species: string) {
  return [0, 1, 2, 3, 4].every((r) => s.dex[`${species}:${r}`]);
}
export function claimDex(s: GameState, species: string): Result {
  if (s.dexClaimed[species] || !dexSetComplete(s, species)) return { ok: false };
  s.dexClaimed[species] = true;
  grant(s, DEX_SET_REWARD);
  return { ok: true };
}
