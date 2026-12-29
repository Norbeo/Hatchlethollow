// Tests de la logique pure : npm run test:core
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  autoFuseAll, buyEgg, claimLogin, collectHatch, collectIdle, completeBattle, ensureDay, feed, fuse, grantAdEgg,
  idlePreview, release, rollEgg, speedUpAd, startHatch, track, canAdEgg,
  claimExpedition, pet, setNick, startExpedition, claimTowerDaily, completeTower, feedMany, setLocked, towerMult, towerUnlocked,
} from '../src/core/actions';
import { B } from '../src/core/balance';
import { bossOf, createBattle, elementMult, stepBattle } from '../src/core/battle';
import { bondHearts, creatureStats, feedCostFor, fusionResult, levelCap, powerOf } from '../src/core/creatures';
import { BOSS_SKILLS, SPECIES, SPECIES_BY_ID } from '../src/core/data';
import { placeDecor, removeDecor, themeOf, titleOf } from '../src/core/profile';
import { makeRng } from '../src/core/rng';
import { migrate } from '../src/core/state';
import type { Creature } from '../src/core/types';

const T0 = Date.UTC(2026, 0, 1, 12);
const mk = (s: ReturnType<typeof migrate>, species: Creature['species'], rarity = 0, stars = 1, level = 1) => {
  const c: Creature = { id: s.nextId++, species, rarity, stars, level };
  s.creatures.push(c);
  return c;
};

test('fusion needs the same stars, keeps the best rarity and level', () => {
  const s = migrate(null, T0); const r = makeRng(1);
  const a = mk(s, 'embit', 2, 1, 5), b = mk(s, 'embit', 0, 1, 9), x = mk(s, 'drippo', 0, 2);
  assert.equal(fuse(s, a.id, x.id, T0, r).ok, false);
  const res = fuse(s, a.id, b.id, T0, r);
  assert.ok(res.ok && res.creature);
  assert.equal(res.creature!.stars, 2);
  assert.equal(res.creature!.rarity, 2);
  assert.equal(res.creature!.level, 9);
  assert.equal(s.creatures.length, 2);
  assert.equal(s.stats.merged, 1);
});

test('auto-fuse cascades to the maximum star level', () => {
  const s = migrate(null, T0); const r = makeRng(2);
  for (let i = 0; i < 2 ** (B.maxStars - 1); i++) mk(s, 'zapkin');
  autoFuseAll(s, T0, r);
  assert.equal(s.creatures.length, 1);
  assert.equal(s.creatures[0].stars, B.maxStars);
});

test('feeding respects the level cap and the berry balance', () => {
  const s = migrate(null, T0);
  const c = mk(s, 'embit');
  s.berries = 0;
  assert.equal(feed(s, c.id, T0).reason, 'berries');
  s.berries = 1e9;
  for (let i = 0; i < 100; i++) feed(s, c.id, T0);
  assert.equal(c.level, levelCap(1));
  assert.equal(feed(s, c.id, T0).reason, 'cap');
});

test('Shiny pity guarantees Rare+ and Starry pity guarantees Epic+', () => {
  const s = migrate(null, T0); const r = makeRng(7);
  let sinceShiny = 0, maxShinyGap = 0, sinceStarry = 0, maxStarryGap = 0;
  for (let i = 0; i < 3000; i++) {
    const c = rollEgg(s, 'shiny', r);
    sinceShiny = c.rarity >= 2 ? 0 : sinceShiny + 1; maxShinyGap = Math.max(maxShinyGap, sinceShiny);
    const d = rollEgg(s, 'starry', r);
    sinceStarry = d.rarity >= 3 ? 0 : sinceStarry + 1; maxStarryGap = Math.max(maxStarryGap, sinceStarry);
  }
  assert.ok(maxShinyGap < B.pityShiny, `shiny gap ${maxShinyGap}`);
  assert.ok(maxStarryGap < B.pityStarry, `starry gap ${maxStarryGap}`);
});

test('egg odds sum to 1 and observed frequencies are close', () => {
  for (const k of ['plain', 'shiny', 'starry'] as const) assert.ok(Math.abs(B.odds[k].reduce((a, b) => a + b, 0) - 1) < 1e-9);
  const s = migrate(null, T0); const r = makeRng(99);
  const n = 20000, counts = [0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) counts[rollEgg(s, 'plain', r).rarity]++;
  assert.ok(Math.abs(counts[0] / n - B.odds.plain[0]) < 0.02);
});

test('incubation: timer, collection, roster cap and ad speed-up', () => {
  const s = migrate(null, T0); const r = makeRng(3);
  assert.ok(startHatch(s, 0, 'plain', T0).ok);
  assert.equal(collectHatch(s, 0, T0 + 1000, r).reason, 'notready');
  speedUpAd(s, 0, T0);
  assert.ok(s.incubators[0]!.readyAt <= T0 + (B.eggs.plain.seconds - B.adSpeedMinSec) * 1000 + 1);
  const ok = collectHatch(s, 0, T0 + B.eggs.plain.seconds * 1000, r);
  assert.ok(ok.ok);
  assert.equal(s.creatures.length, 1);
  s.rosterCap = 1; startHatch(s, 0, 'plain', T0);
  assert.equal(collectHatch(s, 0, T0 + 1e7, r).reason, 'full');
});

test('battle rewards: first clear unlocks the next stage, boss gives shiny egg', () => {
  const s = migrate(null, T0); const r = makeRng(5);
  const sum = completeBattle(s, 0, true, T0, r, false);
  assert.ok(sum.firstClear && s.cleared === 1 && sum.berries > 0);
  const again = completeBattle(s, 0, true, T0, r, false);
  assert.ok(!again.firstClear && s.cleared === 1);
  s.cleared = 9; const shiny = s.eggs.shiny;
  const boss = completeBattle(s, 9, true, T0, r, false);
  assert.ok(boss.bossClear && s.eggs.shiny === shiny + 1 && s.cleared === 10);
  const dbl = completeBattle(s, 0, true, T0, r, true);
  assert.ok(dbl.berries >= B.stageBerries(0) * 2 - 1);
});

test('idle loot is capped (8h, 12h VIP) and collecting resets the clock', () => {
  const s = migrate(null, T0); s.cleared = 10;
  const p = idlePreview(s, T0 + 30 * 3600 * 1000);
  assert.equal(p.minutes, B.idleCapHours * 60); assert.ok(p.capped);
  s.vip = true;
  assert.equal(idlePreview(s, T0 + 30 * 3600 * 1000).minutes, B.idleCapHoursVip * 60);
  const n = collectIdle(s, T0 + 3600 * 1000, false);
  assert.ok(n > 0);
  assert.equal(idlePreview(s, T0 + 3600 * 1000).berries, 0);
});

test('daily rollover regenerates missions and tracks login streak', () => {
  const s = migrate(null, T0);
  assert.ok(ensureDay(s, T0));
  assert.equal(s.daily.missions.length, 4);
  assert.equal(s.login.streak, 1);
  assert.ok(!ensureDay(s, T0 + 3600e3));
  assert.ok(claimLogin(s).ok); assert.ok(!claimLogin(s).ok);
  ensureDay(s, T0 + 24 * 3600e3);
  assert.equal(s.login.streak, 2);
  track(s, 'hatched', 3, T0 + 24 * 3600e3);
});

test('ad egg has a cooldown and a daily limit; release refunds berries', () => {
  const s = migrate(null, T0); ensureDay(s, T0);
  assert.ok(grantAdEgg(s, T0).ok);
  assert.ok(!canAdEgg(s, T0 + 1000).ok);
  assert.ok(canAdEgg(s, T0 + (B.adEggCooldownSec + 1) * 1000).ok);
  const c = mk(s, 'embit');
  const before = s.berries;
  assert.ok(release(s, c.id).ok && s.berries > before);
  s.gems = 0; assert.equal(buyEgg(s, 'shiny', T0).reason, 'gems');
});

test('old or corrupt saves are migrated safely', () => {
  const s = migrate({ berries: 5, creatures: [], stats: { wins: 3 } }, T0);
  assert.equal(s.berries, 5); assert.equal(s.stats.wins, 3); assert.equal(s.stats.hatched, 0);
  assert.equal(migrate('garbage', T0).berries, 60);
});

test('element eggs only hatch their element and have no pity side effects', async () => {
  const { rollEgg } = await import('../src/core/actions');
  const { SPECIES_BY_ID } = await import('../src/core/data');
  const { newState } = await import('../src/core/state');
  const { makeRng } = await import('../src/core/rng');
  const s = newState(1000);
  const rng = makeRng(7);
  for (const el of ['leaf', 'flame', 'wave', 'spark'] as const) {
    for (let i = 0; i < 60; i++) assert.equal(SPECIES_BY_ID[rollEgg(s, el, rng).species].element, el);
  }
  assert.equal(s.pity.shiny, 0); assert.equal(s.pity.starry, 0);
});

test('fusion forms: base, hybrid, secret recipe, final form, legendary kept', () => {
  const c = (species: Creature['species'], stars: number): Creature => ({ id: Math.random(), species, rarity: 0, stars, level: 1 });
  const go = (a: Creature, b: Creature) => SPECIES_BY_ID[fusionResult(a, b)];
  assert.equal(go(c('embit', 1), c('drippo', 1)).id, 'embit');
  assert.equal(go(c('foxember', 2), c('jellyp', 2)).pair, 'flame+wave');
  assert.equal(go(c('sproutle', 2), c('embit', 2)).id, 'sproutflare');
  assert.equal(go(c('embit', 2), c('sproutle', 2)).id, 'sproutflare');
  assert.equal(go(c('thornfang', 3), c('riptide', 3)).id, 'thornfang');
  assert.equal(go(c('thornfang', 4), c('petalune', 4)).id, 'thornlord');
  assert.equal(go(c('barkguard', 4), c('blazefang', 4)).id, 'autumnara');
  assert.equal(go(c('thornlord', 5), c('infernyx', 5)).id, 'thornlord');
  assert.equal(go(c('embit', 2), c('solarion', 2)).id, 'solarion');
  // toute paire d'espèces donne un résultat valide à chaque palier
  for (const a of SPECIES) for (const b of SPECIES) for (const st of [1, 2, 4, 5]) assert.ok(go(c(a.id, st), c(b.id, st)));
});

test('every evolution and final form can be obtained, and eggs never give one', () => {
  const base = SPECIES.filter((x) => !x.tier && !x.legendary);
  const c = (id: Creature['species'], stars: number): Creature => ({ id: Math.random(), species: id, rarity: 0, stars, level: 1 });
  const got = new Set<string>();
  for (const a of base) for (const b of base) got.add(fusionResult(c(a.id, 2), c(b.id, 2)));
  const evolved = SPECIES.filter((x) => x.tier === 2);
  for (const a of evolved) for (const b of evolved) got.add(fusionResult(c(a.id, 4), c(b.id, 4)));
  assert.deepEqual(SPECIES.filter((x) => x.tier && !got.has(x.id)).map((x) => x.id), []);
  const s = migrate(null, T0); const r = makeRng(11);
  for (let i = 0; i < 5000; i++) assert.ok(!SPECIES_BY_ID[rollEgg(s, 'starry', r).species].tier);
});

test('old saves: ★3+ base Hatchlets take their evolved form, unknown species are dropped', () => {
  const s = migrate({ creatures: [{ id: 1, species: 'embit', rarity: 1, stars: 3, level: 9 }, { id: 2, species: 'embit', rarity: 1, stars: 6, level: 9 }, { id: 3, species: 'embit', rarity: 0, stars: 2, level: 1 }, { id: 4, species: 'gone', rarity: 0, stars: 1, level: 1 }] }, T0);
  assert.deepEqual(s.creatures.map((x) => x.species), ['blazefang', 'infernyx', 'embit']);
  assert.equal(s.dex['blazefang:1'], 3);
});

test('elements: every element beats one and loses to one', () => {
  const E = ['leaf', 'flame', 'wave', 'spark'] as const;
  for (const e of E) {
    assert.equal(E.filter((x) => elementMult(e, x) > 1).length, 1);
    assert.equal(E.filter((x) => elementMult(e, x) < 1).length, 1);
  }
});

test('locked Hatchlets are never fused nor released', () => {
  const s = migrate(null, T0); const rng = makeRng(3);
  const a = mk(s, 'embit'), b = mk(s, 'embit');
  setLocked(s, a.id, true);
  assert.equal(autoFuseAll(s, T0, rng), 0);
  assert.equal(fuse(s, a.id, b.id, T0, rng).ok, false);
  s.team = [null, null, null, null];
  assert.equal(release(s, a.id).ok, false);
  setLocked(s, a.id, false);
  assert.equal(autoFuseAll(s, T0, rng), 1);
});

test('ascension: two ★7 give a stronger ★7, never done automatically', () => {
  const s = migrate(null, T0); const rng = makeRng(3);
  const a = mk(s, 'thornlord', 2, 7, 70), b = mk(s, 'thornlord', 2, 7, 70);
  assert.equal(autoFuseAll(s, T0, rng), 0);
  const before = powerOf(a), r = fuse(s, a.id, b.id, T0, rng);
  assert.equal(r.creature!.stars, 7); assert.equal(r.creature!.asc, 1); assert.ok(powerOf(r.creature!) > before);
});

test('tower: unlock, first-clear reward once, permanent bonus, daily tribute', () => {
  const s = migrate(null, T0); ensureDay(s, T0);
  assert.equal(towerUnlocked(s), false); s.cleared = 20; assert.equal(towerUnlocked(s), true);
  assert.equal(completeTower(s, 0, false, T0).reward, undefined); assert.equal(s.tower.best, 0);
  const g = s.gems; for (let f = 0; f < 10; f++) assert.ok(completeTower(s, f, true, T0).reward);
  assert.equal(s.tower.best, 10); assert.ok(s.gems > g); assert.equal(s.eggs.shiny, 1);
  assert.ok(Math.abs(towerMult(s) - 1.02) < 1e-9);
  const g2 = s.gems; assert.equal(completeTower(s, 3, true, T0).reward, undefined); assert.equal(s.gems, g2);
  assert.ok(claimTowerDaily(s).ok); assert.equal(claimTowerDaily(s).ok, false);
});

test('every boss has its own attack and every tower boss fight ends', () => {
  const s = migrate(null, T0);
  const team = (['worldoak', 'thornlord', 'cindermage', 'aquoria'] as const).map((x) => mk(s, x, 1, 7, 60));
  const seen = new Set<string>();
  for (let z = 0; z < 8; z++) {
    const boss = bossOf(z * 10 + 9, true)!; seen.add(BOSS_SKILLS[boss]!.skill);
    const b = createBattle(team, z * 10 + 9, 5, { tower: true }); let used = false;
    for (const u of b.allies) { u.maxHp *= 50; u.hp = u.maxHp; u.atk *= 50; }
    for (let i = 0; i < 6000 && !b.over; i++) { stepBattle(b, 0.05); if (b.wave === 2) for (const u of b.allies) u.atk = Math.min(u.atk, 1); if (b.events.some((e) => e.t === 'special' && e.name === BOSS_SKILLS[boss]!.name)) used = true; b.events.length = 0; }
    assert.ok(b.over); assert.ok(used, `${boss} n'a pas utilisé son attaque`);
  }
  assert.equal(seen.size, 8);
});

test('feeding ×n: preview cost matches what is paid, stops at the cap', () => {
  const s = migrate(null, T0); const a = mk(s, 'embit');
  s.berries = 1e6; const p = feedCostFor(a, 50); assert.equal(p.levels, 9);
  assert.equal(feedMany(s, a.id, 50, T0), 9); assert.equal(s.berries, 1e6 - p.cost);
});

test('refuge: 5 pets a day, hearts raise stats, nickname and friendship survive fusion', () => {
  const s = migrate(null, T0); ensureDay(s, T0);
  const a = mk(s, 'embit'), b = mk(s, 'embit'), hp = creatureStats(a).hp;
  for (let i = 0; i < 5; i++) assert.ok(pet(s, a.id, T0).ok);
  assert.ok(!pet(s, a.id, T0).ok); assert.equal(bondHearts(a), 2); assert.ok(creatureStats(a).hp > hp);
  setNick(s, a.id, '  Braise   de feu trop long '); assert.equal(a.nick, 'Braise de fe');
  const r = fuse(s, b.id, a.id, T0, makeRng(1)).creature!; assert.equal(r.nick, 'Braise de fe'); assert.equal(r.bond, 5);
  ensureDay(s, T0 + 864e5); assert.ok(pet(s, r.id, T0 + 864e5).ok);
});

test('expeditions: travellers are unavailable, loot only at the end, old saves stay valid', () => {
  const s = migrate(null, T0); s.cleared = 20; s.team = [null, null, null, null];
  const [a, b, c, d] = ['embit', 'embit', 'sproutle', 'sproutle'].map((x) => mk(s, x as 'embit'));
  s.team[0] = d.id;
  assert.ok(!startExpedition(s, 0, [d.id], 0, 4, T0).ok, 'membre de l’équipe');
  assert.ok(startExpedition(s, 0, [a.id, b.id, c.id], 0, 4, T0).ok);
  assert.ok(!startExpedition(s, 1, [a.id], 0, 1, T0).ok, 'déjà parti');
  assert.ok(!fuse(s, a.id, b.id, T0, makeRng(1)).ok); assert.ok(!release(s, a.id).ok);
  assert.ok(!claimExpedition(s, 0, T0 + 3.9 * 3600e3).ok);
  const s2 = migrate(JSON.parse(JSON.stringify(s)), T0), eggs = s2.eggs.plain, berries = s2.berries;
  assert.ok(claimExpedition(s2, 0, T0 + 4 * 3600e3).ok); assert.equal(s2.eggs.plain, eggs + 1); assert.ok(s2.berries > berries);
  assert.ok(s2.creatures.every((x) => !x.away));
  const old = JSON.parse(JSON.stringify(s2)); delete old.expeditions; delete old.profile; delete old.refuge;
  const s3 = migrate(old, T0); assert.deepEqual(s3.expeditions, [null, null]); assert.equal(s3.profile.theme, 'honey');
});

test('profile: locked titles and themes fall back to the default', () => {
  const s = migrate(null, T0); s.profile.title = 'tower'; s.profile.theme = 'gold';
  assert.equal(titleOf(s).id, 'warden'); assert.equal(themeOf(s).id, 'honey');
  s.tower.best = 100; assert.equal(titleOf(s).id, 'tower');
});

test('decorations: locked ones refused, kept inside the scene, one of each', () => {
  const s = migrate(null, T0);
  assert.ok(!placeDecor(s, 'windmill', 100, 200)); assert.ok(placeDecor(s, 'nest', -50, 999)); assert.ok(placeDecor(s, 'nest', 100, 200));
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(s)), T0).refuge.decor, [{ id: 'nest', x: 100, y: 200 }]);
  removeDecor(s, 'nest'); assert.equal(s.refuge.decor.length, 0);
  const old = JSON.parse(JSON.stringify(s)); old.refuge = { bg: 0 }; assert.deepEqual(migrate(old, T0).refuge.decor, []);
});
