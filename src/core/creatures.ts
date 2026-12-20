import { B } from './balance';
import { SPECIES_BY_ID } from './data';
import type { Creature, Element, Role } from './types';

export interface CreatureStats { hp: number; atk: number; interval: number; armor: number; role: Role; element: Element }

export const levelCap = (stars: number) => B.levelCapPerStar * stars;

export function creatureStats(c: Creature): CreatureStats {
  const sp = SPECIES_BY_ID[c.species];
  const base = B.roles[sp.role];
  const m = B.rarityMult[c.rarity] * B.starMult[c.stars - 1] * (1 + B.levelStep * (c.level - 1));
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

export function canFuse(a: Creature, b: Creature): boolean {
  return a.id !== b.id && elementOf(a) === elementOf(b) && a.stars === b.stars && a.stars < B.maxStars;
}

/** Deux Hatchlets du même élément et du même nombre d'étoiles peuvent fusionner (le résultat garde l'espèce du premier). */
export function fusionKey(c: Creature): string { return `${elementOf(c)}:${c.stars}`; }
function elementOf(c: Creature): string { return SPECIES_BY_ID[c.species].element; }

/** Groupes de créatures qui ont au moins une paire fusionnable. */
export function fusablePairs(list: Creature[]): Map<string, Creature[]> {
  const groups = new Map<string, Creature[]>();
  for (const c of list) {
    if (c.stars >= B.maxStars) continue;
    const k = fusionKey(c);
    const g = groups.get(k) ?? [];
    g.push(c);
    groups.set(k, g);
  }
  for (const [k, g] of [...groups]) if (g.length < 2) groups.delete(k);
  return groups;
}
