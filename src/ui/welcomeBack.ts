/** Écran de retour : ce qui s'est passé pendant l'absence du joueur. */
import { collectIdle, effectiveSlots, idlePreview, remainingSec } from '../core/actions';
import { creatureImage } from '../render/art';
import { t } from '../i18n';
import type { Ctx } from './ctx';
import { fmt, fmtTime, h } from './dom';
import { button, chip, ic, img } from './widgets';

const MIN_AWAY = 10 * 60000;

export function showWelcomeBack(ctx: Ctx, lastSeen: number) {
  const { s } = ctx, now = ctx.now();
  if (now - lastSeen < MIN_AWAY || !s.creatures.length || document.querySelector('.modals .modal-back, .reveal, .ad-sim')) return;
  const p = idlePreview(s, now);
  if (p.berries <= 0) return;
  const ready = Array.from({ length: effectiveSlots(s) }).filter((_, i) => s.incubators[i] && remainingSec(s, i, now) <= 0).length;
  const lead = s.creatures.find((c) => c.id === s.team.find((x) => x != null)) ?? s.creatures[0];
  ctx.modal((close) => {
    const take = (double: boolean) => {
      const n = collectIdle(s, ctx.now(), double);
      close(); ctx.sfx('coin'); ctx.save(); ctx.refresh(); ctx.toast(chip('berry', `+${fmt(n)}`));
    };
    return h('div', { class: 'dlg center' },
      h('h2', null, t('Welcome back!')),
      img(creatureImage(lead.species, lead.rarity, lead.stars), 'big'),
      h('p', null, t('While you were away, your team gathered:')),
      h('div', { class: 'back-loot' }, chip('berry', p.berries)),
      h('p', { class: 'muted small' }, `${fmtTime(p.minutes * 60)}${p.capped ? ` · ${t('full!')}` : ''}`),
      ready ? h('p', { class: 'h3i back-eggs' }, ic('egg'), ready > 1 ? t('{n} eggs are ready to hatch!', { n: ready }) : t('An egg is ready to hatch!')) : null,
      button(t('Collect'), () => take(false), 'primary'),
      button([ic('play'), t('Collect ×2')], async () => { if (await ctx.watchAd()) take(true); }, 'ad'));
  });
}
