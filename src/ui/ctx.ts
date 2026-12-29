import type { Rng } from '../core/rng';
import type { GameState } from '../core/types';
import type { BattleView } from '../render/battleView';
import type { AdsService } from '../services/ads';
import type { IapService } from '../services/iap';
import type { Sfx } from '../services/audio';

export type Tab = 'home' | 'team' | 'hatch' | 'shop' | 'quests';

export interface Ctx {
  s: GameState;
  rng: Rng;
  view: BattleView;
  ads: AdsService;
  iap: IapService;
  now(): number;
  save(): void;
  /** Redessine la barre du haut + l'écran actif. */
  refresh(): void;
  /** Comme refresh, mais attend que le doigt soit levé : un redessin automatique ne vole jamais un appui. */
  refreshSoon(): void;
  toast(msg: string | Node): void;
  modal(build: (close: () => void) => HTMLElement, opts?: { dismissable?: boolean }): { close: () => void };
  goto(tab: Tab): void;
  sfx(name: Sfx): void;
  buzz(strong?: boolean): void;
  /** Lance une pub récompensée ; renvoie true si la récompense est due. */
  watchAd(): Promise<boolean>;
  tab(): Tab;
}

export interface Screen {
  render(root: HTMLElement): void;
  /** appelé à chaque image pendant que l'écran est actif */
  frame?(dt: number): void;
  /** appelé ~1 fois par seconde (timers) */
  tick?(): void;
  leave?(): void;
}
