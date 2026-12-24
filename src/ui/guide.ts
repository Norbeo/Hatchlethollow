/** Tutoriel guidé : une bulle de texte et un halo sur l'élément à toucher. Ne bloque jamais le jeu. */
import { grant } from '../core/actions';
import { canFuse } from '../core/creatures';
import type { Reward } from '../core/types';
import { t } from '../i18n';
import type { Ctx, Tab } from './ctx';
import { h } from './dom';
import { button, rewardLine } from './widgets';

const GIFT: Reward = { gems: 20, eggs: { shiny: 1 } };

interface Step {
  text: string;
  /** L'étape est franchie quand c'est vrai. */
  done: (c: Ctx) => boolean;
  /** Rien n'est affiché tant que ce n'est pas vrai (ex. : pas encore deux Hatchlets à fusionner). */
  when?: (c: Ctx) => boolean;
  tab?: Tab;
  /** Cibles possibles, la première visible est entourée. */
  at: string[];
}

const STEPS: Step[] = [
  { text: 'Your eggs are ready! Tap to hatch them.', tab: 'hatch', at: ['.btn.pulse'], done: (c) => c.s.stats.hatched >= 2 },
  { text: 'Put another egg in the incubator: it keeps hatching while you play.', tab: 'hatch', at: ['.egg-row:not([disabled])', '.inc-empty .btn'], when: (c) => Object.values(c.s.eggs).some((n) => n > 0), done: (c) => c.s.incubators.some((i) => i) || c.s.stats.hatched >= 3 },
  { text: 'Fights are automatic. Watch your team win its first battle!', tab: 'home', at: ['.canvas-wrap'], done: (c) => c.s.stats.wins >= 1 },
  { text: 'Berries make your Hatchlets stronger. Open one and feed it.', tab: 'team', at: ['.detail .feed-row .btn', '.grid .ccard'], done: (c) => c.s.stats.fed >= 1 },
  { text: 'Two Hatchlets with the same stars can fuse. At ★3 they evolve into a new monster!', tab: 'team', at: ['.fuse-row', '.detail .btn.accent', '.grid .ccard'], when: (c) => c.s.creatures.length >= 3 && c.s.creatures.some((a) => c.s.creatures.some((b) => canFuse(a, b))), done: (c) => c.s.stats.merged >= 1 },
];

export function startGuide(ctx: Ctx) {
  const { s } = ctx;
  if (s.guide < 0) return;
  const halo = h('div', { class: 'guide-halo' });
  const text = h('p', null, '');
  const bubble = h('div', { class: 'guide' }, text, h('button', { class: 'guide-skip', onclick: () => finish(false) }, t('Skip')));
  document.body.append(halo, bubble);
  const timer = setInterval(update, 250);

  function finish(gift: boolean) {
    clearInterval(timer); halo.remove(); bubble.remove();
    s.guide = -1;
    if (gift) grant(s, GIFT);
    ctx.save(); ctx.refresh();
    if (gift) {
      ctx.sfx('win');
      ctx.modal((close) => h('div', { class: 'dlg center' }, h('h2', null, t('You know everything!')), h('p', null, t('Here is a gift to start your collection. The Book gives you clues for every fusion.')), rewardLine(GIFT), button(t('Thanks!'), close, 'primary')));
    }
  }

  function visible(sel: string): Element | null {
    for (const el of document.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect();
      if (r.width && r.height && getComputedStyle(el).visibility !== 'hidden' && !el.closest('.hidden')) return el;
    }
    return null;
  }

  function ring(el: Element | null) {
    if (!el) { halo.style.display = 'none'; return; }
    const r = el.getBoundingClientRect();
    halo.style.cssText = `display:block;left:${r.left - 5}px;top:${r.top - 5}px;width:${r.width + 10}px;height:${r.height + 10}px`;
  }

  function update() {
    // on saute les étapes déjà franchies (joueur en avance)
    while (s.guide < STEPS.length && STEPS[s.guide].done(ctx)) { s.guide++; ctx.save(); }
    const busy = document.querySelector('.reveal') || document.querySelector('.ad-sim');
    if (s.guide >= STEPS.length) {
      if (!busy && !document.querySelector('.modals .modal-back')) { finish(true); return; } // jamais par-dessus une autre fenêtre
      bubble.style.display = 'none'; ring(visible('.reveal-info .btn')); return;
    }
    const st = STEPS[s.guide];
    const blocked = document.querySelector('.modals .modal-back:last-child .no-guide');
    if (blocked || (st.when && !st.when(ctx)) || (busy && !visible('.reveal-info .btn'))) { bubble.style.display = halo.style.display = 'none'; return; }
    const inModal = document.querySelector('.modals .modal-back:last-child');
    let target: Element | null = null;
    if (busy) target = visible('.reveal-info .btn');
    else if (st.tab && ctx.tab() !== st.tab && !inModal) target = document.querySelector(`.tab[data-tab=${st.tab}]`);
    else for (const sel of st.at) { const el = visible(sel); if (el && (!inModal || inModal.contains(el))) { target = el; break; } }
    text.textContent = t(st.text);
    bubble.style.display = busy || (inModal && !target) ? 'none' : ''; // rien par-dessus une révélation ou une fenêtre sans rapport
    if (!target) { halo.style.display = 'none'; bubble.style.top = ''; return; }
    const r = target.getBoundingClientRect(), H = window.innerHeight;
    ring(target);
    // bulle du côté opposé à la cible, sans la recouvrir
    const bh = bubble.offsetHeight || 90;
    const below = r.bottom + 14 + bh < H - 70, above = r.top - bh - 14 > 60;
    bubble.style.top = `${below ? r.bottom + 14 : above ? r.top - bh - 14 : 62}px`;
  }
  update();
}
