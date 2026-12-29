// Robot qui enchaîne des actions au hasard et vérifie que la partie reste saine : npm run test:fuzz
import * as A from '../src/core/actions';
import { ACHIEVEMENTS, EGG_TYPES, SPECIES, SPECIES_BY_ID } from '../src/core/data';
import { B } from '../src/core/balance';
import { levelCap } from '../src/core/creatures';
import { makeRng } from '../src/core/rng';
import { migrate } from '../src/core/state';
import type { GameState } from '../src/core/types';

const STEPS = Number(process.argv[2] ?? 30000), GAMES = 12;
function check(s: GameState, last: string) {
  const bad = (m: string): never => { throw new Error(`${m} après ${last}`); };
  for (const k of ['berries', 'gems', 'cleared', 'farm'] as const) if (!Number.isFinite(s[k]) || s[k] < 0) bad(`${k}=${s[k]}`);
  for (const [k, v] of Object.entries(s.eggs)) if (!Number.isInteger(v) || v < 0) bad(`oeufs ${k}=${v}`);
  const ids = new Set(s.creatures.map((c) => c.id));
  if (ids.size !== s.creatures.length) bad('identifiants en double');
  const team = s.team.filter((x) => x != null);
  if (new Set(team).size !== team.length) bad('doublon dans l’équipe');
  for (const id of team) if (!ids.has(id!)) bad(`équipe : ${id} n’existe plus`);
  if (s.team.length !== 4) bad('taille d’équipe');
  for (const c of s.creatures) {
    if (!SPECIES_BY_ID[c.species]) bad(`espèce ${c.species}`);
    if (c.level < 1 || c.level > levelCap(c.stars)) bad(`niveau ${c.level} ★${c.stars}`);
    if (c.stars < 1 || c.stars > B.maxStars || c.rarity < 0 || c.rarity > 4) bad('étoiles/rareté');
  }
  const out = s.expeditions.flatMap((e) => e?.ids ?? []);
  if (new Set(out).size !== out.length) bad('deux expéditions pour le même');
  for (const id of out) if (!s.creatures.find((c) => c.id === id)?.away) bad(`expédition : ${id} absent ou libre`);
  if (s.creatures.filter((c) => c.away).length !== out.length) bad('parti sans expédition');
  if (team.some((id) => out.includes(id!))) bad('en équipe et en expédition');
  if ((s.daily.pets ?? 0) > B.petsPerDay) bad('trop de caresses');
  if (s.farm > s.cleared) bad(`farm ${s.farm} > cleared ${s.cleared}`);
}
for (let g = 0; g < GAMES; g++) {
  const r = makeRng(1000 + g); let now = Date.UTC(2026, 0, 1, 12), s = migrate(null, now);
  const pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)];
  const cid = () => (s.creatures.length ? pick(s.creatures).id : 1);
  const acts: Record<string, () => unknown> = {
    temps: () => { now += r() < 0.05 ? -3600e3 * 30 * r() : r() < 0.1 ? 864e5 * 3 * r() : 6e5 * r(); A.ensureDay(s, now); },
    oeuf: () => A.buyEgg(s, pick(EGG_TYPES), now),
    couver: () => A.startHatch(s, Math.floor(r() * 5), pick(EGG_TYPES), now),
    eclore: () => A.collectHatch(s, Math.floor(r() * 5), now, r),
    nourrir: () => A.feedMany(s, cid(), pick([1, 10, 999]), now),
    fusion: () => A.fuse(s, cid(), cid(), now, r),
    toutFusionner: () => A.autoFuseAll(s, now, r),
    relacher: () => A.release(s, cid()),
    verrou: () => A.setLocked(s, cid(), r() < 0.3),
    equipe: () => (r() < 0.4 ? A.autoTeam(s) : A.setTeamSlot(s, Math.floor(r() * 4), r() < 0.2 ? null : cid())),
    combat: () => { const w = r() < 0.7; A.completeBattle(s, Math.min(s.farm, 79), w, now, r, r() < 0.2); if (s.autoAdvance && s.farm < Math.min(s.cleared, 79)) s.farm++; },
    tour: () => A.completeTower(s, s.tower.best, r() < 0.6, now),
    tribut: () => A.claimTowerDaily(s), butin: () => A.collectIdle(s, now, r() < 0.5), pub: () => A.grantAdEgg(s, now),
    caresse: () => A.pet(s, cid(), now), visiteur: () => A.greetVisitor(s), surnom: () => A.setNick(s, cid(), pick(['', 'Bob', 'Un nom beaucoup trop long'])),
    partir: () => { const z = Math.floor(r() * A.expeditionZones(s)); return A.startExpedition(s, Math.floor(r() * 3), r() < 0.7 ? A.expeditionPick(s, z).slice(0, 3).map((c) => c.id) : [cid(), cid()], z, pick(B.expeditionHours), now); },
    revenir: () => (r() < 0.9 ? A.claimExpedition(s, Math.floor(r() * 2), now) : A.recallExpedition(s, Math.floor(r() * 2))),
    connexion: () => A.claimLogin(s), tout: () => { const n = A.claimable(s, now); if (n && !A.claimAll(s, now).count) throw new Error("claimable " + n + " mais rien reçu"); if (A.claimable(s, now)) throw new Error("reste à réclamer"); }, succes: () => A.claimAch(s, pick(ACHIEVEMENTS).id), livre: () => A.claimDex(s, pick(SPECIES).id),
    place: () => A.expandRoster(s), incubateur: () => A.buyIncubator(s), boost: () => A.activateBoost(s, now), accelerer: () => A.speedUpAd(s, Math.floor(r() * 3), now),
    sauvegarde: () => { s = migrate(JSON.parse(JSON.stringify(s)), now); },
  };

  const names = Object.keys(acts);
  for (let i = 0; i < STEPS; i++) { const n = pick(names); acts[n](); check(s, `${n} (partie ${g}, coup ${i})`); }
  console.log(`partie ${g}: ok, ${s.creatures.length} monstres, étape ${s.cleared}, tour ${s.tower.best}, livre ${A.dexCount(s)}`);
}
