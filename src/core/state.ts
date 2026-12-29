import { B } from './balance';
import { evolvedSpecies } from './creatures';
import { SPECIES_BY_ID } from './data';
import type { GameState } from './types';

export const SAVE_VERSION = 1;

/** Index du jour local (change à minuit local). */
export function dayIndex(now: number): number {
  return Math.floor((now - new Date(now).getTimezoneOffset() * 60000) / 86400000);
}

export function newState(now: number): GameState {
  return {
    v: SAVE_VERSION,
    berries: 60,
    gems: 30,
    eggs: { plain: 3, shiny: 0, starry: 0, leaf: 0, flame: 0, wave: 0, spark: 0 },
    creatures: [],
    nextId: 1,
    team: [null, null, null, null],
    incubators: [null, null],
    incubatorSlots: B.incubatorBase,
    rosterCap: B.rosterBase,
    cleared: 0,
    farm: 0,
    autoAdvance: true,
    idleSince: now,
    dex: {},
    dexClaimed: {},
    stats: {
      hatched: 0, merged: 0, fed: 0, wins: 0, losses: 0, ads: 0, luckyMerges: 0, berriesEarned: 0,
      eggsBought: 0, maxStars: 1, epicFound: 0, legendFound: 0, bossKills: 0, idleCollects: 0, pets: 0, expeditions: 0,
    },
    daily: { day: -1, missions: [], chestClaimed: false, adEggsToday: 0, adEggReadyAt: 0, vipClaimed: false },
    login: { streak: 0, lastDay: -1, claimedDay: -1 },
    ach: {},
    events: {},
    pity: { shiny: 0, starry: 0 },
    vip: false,
    boostUntil: 0,
    purchased: {},
    settings: { sound: true, music: true, haptics: true, speed: 1, effects: true, lang: 'auto' },
    tutorial: 0,
    guide: 0,
    tower: { best: 0 },
    profile: { name: '', avatar: null, title: 'warden', theme: 'honey' },
    refuge: { bg: 0, decor: [] },
    expeditions: [null, null],
    createdAt: now,
    lastSeen: now,
  };
}

/** Fusionne une sauvegarde (éventuellement ancienne) avec les valeurs par défaut. */
export function migrate(raw: unknown, now: number): GameState {
  const base = newState(now);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<GameState>;
  const s: GameState = {
    ...base, ...r,
    eggs: { ...base.eggs, ...(r.eggs ?? {}) },
    stats: { ...base.stats, ...(r.stats ?? {}) },
    daily: { ...base.daily, ...(r.daily ?? {}) },
    login: { ...base.login, ...(r.login ?? {}) },
    pity: { ...base.pity, ...(r.pity ?? {}) },
    settings: { ...base.settings, ...(r.settings ?? {}) },
    tower: { ...base.tower, ...(r.tower ?? {}) },
    profile: { ...base.profile, ...(r.profile ?? {}) },
    refuge: { ...base.refuge, ...(r.refuge ?? {}) },
    expeditions: [0, 1].map((i) => r.expeditions?.[i] ?? null),
    // une partie commencée avant le tutoriel guidé n'a pas à le suivre
    guide: r.guide ?? (r.creatures?.length ? -1 : 0),
    v: SAVE_VERSION,
  };
  while (s.team.length < 4) s.team.push(null);
  s.creatures = s.creatures.filter((c) => SPECIES_BY_ID[c.species]).map((c) => {
    const species = evolvedSpecies(c);
    if (species === c.species) return c;
    const k = `${species}:${c.rarity}`;
    s.dex = { ...s.dex, [k]: Math.max(s.dex[k] ?? 0, c.stars) };
    return { ...c, species };
  });
  // l'absence se déduit toujours des expéditions en cours : personne ne reste « parti » par erreur
  const out = new Set(s.expeditions.flatMap((e) => e?.ids ?? []));
  s.creatures = s.creatures.map((c) => (!!c.away === out.has(c.id) ? c : { ...c, away: out.has(c.id) || undefined }));
  s.team = s.team.map((id) => (id != null && out.has(id) ? null : id));
  return s;
}
