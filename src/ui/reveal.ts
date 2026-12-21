import { RARITIES, SPECIES_BY_ID } from '../core/data';
import type { Creature, EggType } from '../core/types';
import { drawCreature, drawEgg, getImage, star } from '../render/art';
import { t } from '../i18n';
import type { Ctx } from './ctx';
import { h } from './dom';
import { button, stars } from './widgets';

/** Animation d'éclosion / de fusion en plein écran. Résout quand l'utilisateur ferme. */
export function reveal(ctx: Ctx, c: Creature, kind: EggType | 'fuse', opts: { isNew?: boolean; lucky?: boolean } = {}): Promise<void> {
  return new Promise((resolve) => {
    const cv = h('canvas', { width: 320, height: 300, class: 'reveal-canvas' });
    const c2 = cv.getContext('2d')!;
    const sp = SPECIES_BY_ID[c.species], rar = RARITIES[c.rarity];
    const info = h('div', { class: 'reveal-info hidden' },
      opts.isNew ? h('div', { class: 'tag new' }, t('NEW!')) : null,
      opts.lucky ? h('div', { class: 'tag lucky' }, t('Lucky fusion! Rarity up!')) : null,
      h('h2', null, sp.name),
      h('div', { class: 'rar', style: `color:${rar.color}` }, t(rar.name)),
      stars(c.stars));
    let raf = 0, closed = false;
    const m = ctx.modal((close) => {
      const done = () => { closed = true; cancelAnimationFrame(raf); close(); resolve(); };
      info.append(button(t('OK'), done, 'primary'));
      return h('div', { class: 'reveal' }, cv, info);
    }, { dismissable: false });
    void m;
    const t0 = performance.now();
    let cracked = 0, shown = false;
    const loop = () => {
      if (closed) return;
      const t1 = (performance.now() - t0) / 1000;
      c2.clearRect(0, 0, 320, 300);
      const g = c2.createRadialGradient(160, 150, 10, 160, 150, 150);
      g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      if (t1 < 1.4) {
        c2.save(); c2.translate(160, 160); c2.scale(0.9, 0.9);
        const amp = Math.min(0.5, t1 * 0.4);
        if (kind === 'fuse') {
          c2.fillStyle = g; c2.beginPath(); c2.arc(0, 0, 70 + Math.sin(t1 * 20) * 6, 0, 7); c2.fill();
          star(c2, 0, 0, 50 + Math.sin(t1 * 18) * 6, '#ffe97a', true);
        } else drawEgg(c2, kind, Math.sin(t1 * 22) * amp);
        c2.restore();
        const k = Math.floor(t1 * 8); if (k !== cracked && t1 > 0.4) { cracked = k; ctx.sfx('crack'); ctx.buzz(); }
      } else {
        if (!shown) { shown = true; ctx.sfx('hatch'); ctx.buzz(true); info.classList.remove('hidden'); }
        const p = Math.min(1, (t1 - 1.4) * 2.2);
        const pop = p < 1 ? 1 + Math.sin(p * Math.PI) * 0.3 : 1.12;
        c2.fillStyle = g; c2.globalAlpha = Math.max(0, 1.2 - (t1 - 1.4)); c2.fillRect(0, 0, 320, 300); c2.globalAlpha = 1;
        const fx = getImage(`fx/burst${[0, 0, 1, 3, 2][c.rarity] ?? 0}`);
        if (fx) {
          const sz = 300 * (0.5 + 0.5 * Math.min(1, p * 1.4));
          c2.save(); c2.translate(160, 150); c2.rotate((t1 - 1.4) * 0.35); c2.globalAlpha = Math.min(1, p * 1.6) * 0.9;
          c2.drawImage(fx, -sz / 2, -sz / 2, sz, sz); c2.restore();
        }
        for (let i = 0; i < 8; i++) { const a = i * 0.785 + t1; star(c2, 160 + Math.cos(a) * (60 + p * 70), 140 + Math.sin(a) * (50 + p * 50), 7 * (1 - p * 0.4), rar.color, true); }
        drawCreature(c2, c.species, c.rarity, c.stars, 160, 150, 150 * pop * Math.min(1, p * 1.5 + 0.2), t1);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  });
}
