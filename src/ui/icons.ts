/** Icônes d'interface : uniquement les illustrations Canva de public/art/icons/<nom>.png. */
import { eggImage } from '../render/art';
import { artUrl } from '../render/artUrl';

type IconName = 'berry' | 'gem' | 'star' | 'paw' | 'bag' | 'scroll' | 'sword' | 'gear' | 'play' | 'lock' | 'crown' | 'bolt' | 'heart' | 'clock'
  | 'egg' | 'book' | 'chest' | 'calendar' | 'leaf' | 'flame' | 'wave' | 'spark' | 'shield' | 'claw' | 'wand' | 'heal';
export function icon(name: IconName): string {
  return artUrl(`icons/${name}.webp`);
}

export { eggImage };
export type { IconName };

export const ROLE_ICON: Record<string, IconName> = { guardian: 'shield', striker: 'claw', mage: 'wand', healer: 'heal' };
