import { migrate, newState } from '../core/state';
import type { GameState } from '../core/types';

const KEY = 'hatchlet-hollow-save-v1';

export function loadGame(now: number): GameState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return migrate(JSON.parse(raw), now);
  } catch { /* sauvegarde corrompue : on repart de zéro */ }
  return newState(now);
}

export function saveGame(s: GameState) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* quota / navigation privée */ }
}

export function resetGame() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}
