/**
 * Simulation d'équilibrage : un « bot » joue des sessions réparties sur plusieurs jours
 * avec les vraies fonctions du jeu (src/core). Usage : npm run sim [-- --days=40]
 */
import { B, TOTAL_STAGES, STAGES_PER_ZONE } from '../src/core/balance';
import {
  achTier, autoFuseAll, autoTeam, buyEgg, canAdEgg, claimAch, claimChest, claimLogin, claimMission,
  collectHatch, pet, petsLeft, greetVisitor, claimExpedition, expeditionOpen, expeditionZones, startExpedition, expeditionPick, collectIdle, completeBattle, eggPrice, ensureDay, feed, fuse, grantAdEgg, idlePreview,
  speedUpAd, activateBoost, claimTowerDaily, completeTower, towerMult, towerUnlocked, startHatchAny, teamCreatures, effectiveSlots, release,
} from '../src/core/actions';
import { createBattle, simulateBattle } from '../src/core/battle';
import { powerOf, feedCost, levelCap } from '../src/core/creatures';
import { ACHIEVEMENTS, MISSION_POOL } from '../src/core/data';
import { makeRng } from '../src/core/rng';
import { migrate } from '../src/core/state';
import type { GameState } from '../src/core/types';

const DAY = 86400000;
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const DAYS = Number(args.days ?? 40);

interface Profile { name: string; sessions: number; minutes: number; ads: boolean; vip?: boolean; eggShare: number }
const PROFILES: Profile[] = [
  { name: 'Light (1x5min/day, no ads)', sessions: 1, minutes: 5, ads: false, eggShare: 0.4 },
  { name: 'Casual (3x6min/day, no ads)', sessions: 3, minutes: 6, ads: false, eggShare: 0.4 },
  { name: 'Casual + ads', sessions: 3, minutes: 6, ads: true, eggShare: 0.4 },
  { name: 'Engaged (5x10min/day, ads)', sessions: 5, minutes: 10, ads: true, eggShare: 0.4 },
  { name: 'Casual + VIP', sessions: 3, minutes: 6, ads: true, vip: true, eggShare: 0.4 },
];

function run(p: Profile) {
  const start = Date.UTC(2026, 0, 1, 0, 0, 0);
  let now = start;
  const rng = makeRng(Number(args.seed ?? 42));
  const s: GameState = migrate(null, now);
  if (p.vip) { s.vip = true; s.incubators.push(null); }
  const log: { day: number; cleared: number; power: number; creatures: number; tower: number }[] = [];
  const zoneDay: (number | null)[] = Array(8).fill(null);
  let battles = 0, wins = 0, boostsToday = 0, boostDay = -1;

  const claimAll = () => {
    ensureDay(s, now);
    claimLogin(s);
    for (const m of [...s.daily.missions]) if (MISSION_POOL.find((d) => d.id === m.id)) claimMission(s, m.id);
    claimChest(s);
    for (const a of ACHIEVEMENTS) while (achTier(s, a.id).ready) claimAch(s, a.id);
  };

  const manage = () => {
    if (!process.argv.includes('--norefuge')) {
      while (petsLeft(s) && s.team.some((x) => x != null)) { const t = teamCreatures(s).sort((a, b) => (a.bond ?? 0) - (b.bond ?? 0))[0]; if (!t || !pet(s, t.id, now).ok) break; }
      greetVisitor(s);
      for (const i of [0, 1]) { claimExpedition(s, i, now); }
    }
    // éclosions
    for (let i = 0; i < effectiveSlots(s); i++) collectHatch(s, i, now, rng);
    autoFuseAll(s, now, rng);
    // ascension : les ★7 hors équipe renforcent le meilleur ★7
    for (;;) {
      const max = s.creatures.filter((c) => c.stars === 7).sort((a, b) => powerOf(b) - powerOf(a));
      if (max.length <= 4) break;
      if (!fuse(s, max[max.length % 4].id, max[max.length - 1].id, now, rng).ok) break;
    }
    // faire de la place : relâcher les ★5 hors équipe puis les plus faibles doublons non fusionnables
    if (s.creatures.length > s.rosterCap - 6) {
      const spare = s.creatures.filter((c) => !s.team.includes(c.id)).sort((a, b) => (b.stars === 7 ? 1 : 0) - (a.stars === 7 ? 1 : 0) || powerOf(a) - powerOf(b));
      for (const c of spare) { if (s.creatures.length <= s.rosterCap - 12) break; if (c.stars <= 2) release(s, c.id); }
    }
    // gemmes -> œufs shiny (sans toucher à une réserve)
    while (s.gems >= 40) { s.gems -= 40; s.eggs.shiny++; }
    // lancer les œufs (meilleurs d'abord)
    for (const t of ['starry', 'shiny', 'plain'] as const) while (s.eggs[t] > 0 && startHatchAny(s, t, now) >= 0) { /* rempli */ }
    // dépenses : nourrir l'équipe ou acheter des œufs
    let spentEgg = 0, spentFeed = 0;
    for (let guard = 0; guard < 400; guard++) {
      const team = teamCreatures(s);
      const price = eggPrice(s, 'plain').berries;
      const wantEgg = spentEgg <= (spentFeed + spentEgg) * p.eggShare && s.eggs.plain < 3 && s.creatures.length < s.rosterCap - 2;
      if (wantEgg && s.berries >= price) { buyEgg(s, 'plain', now); s.berries; spentEgg += price; startHatchAny(s, 'plain', now); continue; }
      const cand = team.filter((c) => c.level < levelCap(c.stars)).sort((a, b) => feedCost(a) - feedCost(b))[0];
      if (cand && s.berries >= feedCost(cand)) { const c = feedCost(cand); feed(s, cand.id, now); spentFeed += c; continue; }
      if (s.berries >= price && s.eggs.plain < 3 && s.creatures.length < s.rosterCap - 2) { buyEgg(s, 'plain', now); spentEgg += price; startHatchAny(s, 'plain', now); continue; }
      break;
    }
    autoTeam(s);
    // en fin de session seulement : ceux qui n'ont pas pu fusionner partent en expédition
    if (!process.argv.includes('--norefuge')) for (const i of [0, 1]) if (!s.expeditions[i] && expeditionOpen(s, i)) { const z = expeditionZones(s) - 1; startExpedition(s, i, expeditionPick(s, z).slice(0, 3).map((c) => c.id), z, 8, now); }
  };

  const session = (minutes: number) => {
    claimAll();
    if (boostDay !== s.daily.day) { boostDay = s.daily.day; boostsToday = 0; }
    const pv = idlePreview(s, now);
    if (pv.berries > 0) collectIdle(s, now, p.ads);
    if (p.ads) {
      // pubs : œufs bonus, accélérations d'incubation
      for (let i = 0; i < 3 && canAdEgg(s, now).ok; i++) grantAdEgg(s, now);
      for (let i = 0; i < effectiveSlots(s); i++) if (s.incubators[i]) { speedUpAd(s, i, now); }
    }
    manage();
    const end = now + minutes * 60000;
    while (now < end) {
      const team = teamCreatures(s);
      if (!team.length) { now += 20000; manage(); continue; }
      const idx = Math.min(s.farm, TOTAL_STAGES - 1);
      const r = simulateBattle(team, idx, battles + 1, { mult: towerMult(s) });
      battles++;
      now += (r.time + 3) * 1000;
      if (p.ads && s.boostUntil < now + 120000 && boostsToday < 3) { activateBoost(s, now); boostsToday++; }
      const sum = completeBattle(s, idx, r.win, now, rng, s.boostUntil > now);
      if (r.win) wins++;
      if (sum.firstClear) {
        const z = Math.floor((s.cleared - 1) / STAGES_PER_ZONE);
        if ((s.cleared) % STAGES_PER_ZONE === 0 && zoneDay[z] == null) zoneDay[z] = (now - start) / DAY;
      }
      manage();
    }
    // Tour : on monte jusqu'à la première défaite
    if (towerUnlocked(s)) {
      claimTowerDaily(s);
      for (let k = 0; k < 15; k++) {
        const r = simulateBattle(teamCreatures(s), s.tower.best, battles + 1, { tower: true, mult: towerMult(s) });
        battles++;
        completeTower(s, s.tower.best, r.win, now);
        if (!r.win) break;
        manage();
      }
    }
  };

  for (let d = 0; d < DAYS; d++) {
    for (let k = 0; k < p.sessions; k++) {
      now = start + d * DAY + (8 + k * (12 / Math.max(1, p.sessions))) * 3600000 + 600000 * k;
      session(p.minutes);
    }
    if ([0, 1, 2, 4, 6, 9, 13, 20, 29, 39, 59, 89].includes(d))
      log.push({ day: d + 1, cleared: s.cleared, power: teamCreatures(s).reduce((a, c) => a + powerOf(c), 0), creatures: s.creatures.length, tower: s.tower.best });
  }
  return { s, log, zoneDay, battles, wins };
}

function fmt(n: number | null) { return n == null ? ' --- ' : n.toFixed(1).padStart(5); }
for (const p of PROFILES) {
  const r = run(p);
  console.log(`\n=== ${p.name} — ${DAYS} jours ===`);
  console.log('Zone cleared (jour):', r.zoneDay.map(fmt).join(' | '));
  console.log('Jour: étapes terminées / puissance équipe / nb créatures');
  console.log(r.log.map((l) => `  J${String(l.day).padStart(2)}: ${String(l.cleared).padStart(2)}/80  pow ${String(l.power).padStart(6)}  roster ${l.creatures}  tour ${l.tower}`).join('\n'));
  const st = r.s.stats;
  console.log(`Total: ${r.battles} combats (${r.wins} victoires), éclos ${st.hatched}, fusions ${st.merged} (chanceuses ${st.luckyMerges}), nourris ${st.fed}, ★max ${st.maxStars}, baies gagnées ${st.berriesEarned}, gemmes ${r.s.gems}`);
}
void B; void createBattle;
