import { B } from './balance';
import { SPECIES, SPECIES_BY_ID, type SpeciesDef } from './data';
import type { Creature, Element, Role, SpeciesId } from './types';

export interface CreatureStats { hp: number; atk: number; interval: number; armor: number; role: Role; element: Element }

export const levelCap = (stars: number) => B.levelCapPerStar * stars;

/** Cœurs d'amitié, de 0 à 5. */
export const bondHearts = (c: Creature) => B.bondSteps.filter((n) => (c.bond ?? 0) >= n).length;
export const nameOf = (c: Creature) => c.nick || SPECIES_BY_ID[c.species].name;

export function creatureStats(c: Creature): CreatureStats {
  const sp = SPECIES_BY_ID[c.species];
  const base = B.roles[sp.role];
  const m = B.rarityMult[c.rarity] * B.starMult[c.stars - 1] * (1 + B.levelStep * (c.level - 1)) * (1 + B.ascBonus * (c.asc ?? 0)) * (1 + B.bondBonus * bondHearts(c));
  return { hp: Math.round(base.hp * m), atk: base.atk * m, interval: base.interval, armor: base.armor, role: sp.role, element: sp.element };
}

/** Score de puissance pour trier / composer l'équipe automatiquement. */
export function powerOf(c: Creature): number {
  const s = creatureStats(c);
  return Math.round(Math.sqrt(s.hp * s.atk * (1.4 / s.interval)) * 3);
}

export function feedCost(c: Creature): number {
  return Math.round(B.feedBase * Math.pow(B.feedGrowth, c.level - 1) * (1 + B.feedStarFactor * (c.stars - 1)));
}

/** Coût total des n prochains niveaux (n limité au niveau maximum). */
export function feedCostFor(c: Creature, n: number): { levels: number; cost: number } {
  const levels = Math.min(n, levelCap(c.stars) - c.level);
  let cost = 0;
  for (let i = 0; i < levels; i++) cost += feedCost({ ...c, level: c.level + i });
  return { levels, cost };
}
/** Nombre de niveaux payables avec ces baies. */
export function affordableLevels(c: Creature, berries: number): number {
  let n = 0;
  for (let left = berries; c.level + n < levelCap(c.stars); n++) { left -= feedCost({ ...c, level: c.level + n }); if (left < 0) break; }
  return n;
}

export function canFuse(a: Creature, b: Creature): boolean {
  return a.id !== b.id && !a.locked && !b.locked && !a.away && !b.away && a.stars === b.stars;
}

/** Groupe utilisé par « Tout fusionner » : même élément et mêmes étoiles. À la main, tous les éléments se mélangent. */
export function fusionKey(c: Creature): string { return `${elementOf(c)}:${c.stars}`; }
function elementOf(c: Creature): string { return SPECIES_BY_ID[c.species].element; }

const ELS: Element[] = ['leaf', 'flame', 'wave', 'spark'];
const pairKey = (a: Element, b: Element) => [a, b].sort((x, y) => ELS.indexOf(x) - ELS.indexOf(y)).join('+');
const find = (f: (s: SpeciesDef) => boolean) => SPECIES.find(f)!;

/**
 * Espèce obtenue en fusionnant a et b. ★2 : l'espèce de a. ★3-4 : recette secrète, sinon hybride (paire d'éléments + rôle de a).
 * ★5-7 : forme finale (paire d'éléments + camp attaque/soutien de a). Une légendaire n'évolue pas et l'emporte toujours.
 */
export function fusionResult(a: Creature, b: Creature): SpeciesId {
  const A = SPECIES_BY_ID[a.species], C = SPECIES_BY_ID[b.species];
  if (A.legendary) return A.id;
  if (C.legendary) return C.id;
  const stars = Math.min(B.maxStars, a.stars + 1);
  if (stars < B.evolveStars) return A.id;
  if (stars < B.finalStars) {
    if (A.tier) return A.id;
    if (C.tier) return C.id;
    const secret = SPECIES.find((s) => s.parents && ((s.parents[0] === A.id && s.parents[1] === C.id) || (s.parents[0] === C.id && s.parents[1] === A.id)));
    return secret ? secret.id : hybridOf(pairKey(A.element, C.element), A.role);
  }
  if (A.tier === 3) return A.id;
  if (C.tier === 3) return C.id;
  return finalOf(A.pair && A.pair === C.pair ? A.pair : pairKey(A.element, C.element), A.role);
}
const hybridOf = (pair: string, role: Role) => find((s) => s.tier === 2 && !s.parents && s.pair === pair && s.role === role).id;
const isAttack = (r: Role) => r === 'striker' || r === 'mage';
const finalOf = (pair: string, role: Role) => find((s) => s.tier === 3 && s.pair === pair && isAttack(s.role) === isAttack(role)).id;

/** Sauvegardes d'avant les évolutions : donne à une espèce de base déjà ★3+ la forme qu'elle aurait dû prendre. */
export function evolvedSpecies(c: Creature): SpeciesId {
  const sp = SPECIES_BY_ID[c.species];
  if (sp.legendary || sp.tier || c.stars < B.evolveStars) return sp.id;
  const pair = pairKey(sp.element, sp.element);
  return c.stars < B.finalStars ? hybridOf(pair, sp.role) : finalOf(pair, sp.role);
}

/** Groupes de créatures qui ont au moins une paire fusionnable (les légendaires ne sont jamais fusionnées automatiquement). */
export function fusablePairs(list: Creature[]): Map<string, Creature[]> {
  const groups = new Map<string, Creature[]>();
  for (const c of list) {
    if (c.locked || c.away || c.stars >= B.maxStars || SPECIES_BY_ID[c.species].legendary) continue;
    const k = fusionKey(c);
    const g = groups.get(k) ?? [];
    g.push(c);
    groups.set(k, g);
  }
  for (const [k, g] of [...groups]) if (g.length < 2) groups.delete(k);
  return groups;
}
