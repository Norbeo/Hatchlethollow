import { B } from '../../core/balance';
import {
  buyEgg, buyIncubator, canAdEgg, collectHatch, discovered, effectiveSlots, eggPrice, gemSkipCost, grantAdEgg,
  remainingSec, speedUpAd, speedUpGems, startHatch,
} from '../../core/actions';
import { RARITIES, SPECIES, SPECIES_BY_ID } from '../../core/data';
import type { Creature, EggType } from '../../core/types';
import { t } from '../../i18n';
import type { Ctx, Screen } from '../ctx';
import { clear, fmt, fmtTime, h } from '../dom';
import { reveal } from '../reveal';

let bump: EggType | null = null;
import { button, chip, creatureCard, eggIcon, EGG_LABEL, ic, progressBar } from '../widgets';
import { creatureImage } from '../../render/art';

export function oddsModal(ctx: Ctx) {
  const { s } = ctx;
  ctx.modal((close) => {
    const rows = (['plain', 'shiny', 'starry', 'leaf', 'flame', 'wave', 'spark'] as EggType[]).map((e) =>
      h('div', { class: 'odds' },
        h('div', { class: 'row-between' }, h('b', null, t(EGG_LABEL[e])), eggIcon(e)),
        h('div', { class: 'odds-grid' }, ...B.odds[e].map((p, i) => h('span', { style: `color:${RARITIES[i].color}` }, `${t(RARITIES[i].name)} ${(p * 100).toFixed(p < 0.01 ? 1 : 1).replace(/\.0$/, '')}%`)))));
    return h('div', { class: 'dlg' }, h('h2', null, t('Egg odds & pity')), ...rows,
      h('p', { class: 'muted' }, `${t('Pity')}: ${t('Guaranteed Rare or better in')} ${B.pityShiny - s.pity.shiny} ${t('eggs')} (${t('Shiny Egg')}) · ${t('Guaranteed Epic or better in')} ${B.pityStarry - s.pity.starry} ${t('eggs')} (${t('Starry Egg')})`),
      h('p', { class: 'muted' }, t('Element eggs only hatch Hatchlets of their element.')),
      h('p', { class: 'muted' }, `${t('Chance of a legendary creature:')} ${(B.legendaryChance.starry * 100).toFixed(0)}% (${t('Starry Egg')}), ${(B.legendaryChance.leaf * 100).toFixed(1)}% (${t('Element eggs')}). ${t('Never in Plain or Shiny Eggs.')}`),
      h('p', { class: 'muted' }, `${t('Fusing two identical-rarity Hatchlets has a chance to raise rarity:')} ${Math.round(B.luckyMergeChance * 100)}%`),
      button(t('Close'), close, 'primary'));
  });
}

export function hatchScreen(ctx: Ctx): Screen {
  const { s } = ctx;
  let root: HTMLElement | null = null;
  const busy = new Set<number>();

  async function collect(slot: number) {
    if (busy.has(slot)) return;
    busy.add(slot);
    const eggType = s.incubators[slot]?.egg ?? 'plain';
    const known = new Set(SPECIES.filter((x) => discovered(s, x.id)).map((x) => x.id));
    const r = collectHatch(s, slot, ctx.now(), ctx.rng);
    if (!r.ok || !r.creature) {
      busy.delete(slot);
      if (r.reason === 'full') { ctx.toast(t('Roster full! Fuse or release Hatchlets.')); ctx.sfx('error'); }
      return;
    }
    const isNew = !known.has(r.creature.species);
    ctx.save();
    await reveal(ctx, r.creature, eggType, { isNew });
    busy.delete(slot);
    ctx.refresh();
  }

  const readySlots = () => Array.from({ length: effectiveSlots(s) }, (_, i) => i).filter((i) => s.incubators[i] && remainingSec(s, i, ctx.now()) <= 0);
  const emptySlots = () => Array.from({ length: effectiveSlots(s) }, (_, i) => i).filter((i) => !s.incubators[i]);
  const ORDER: EggType[] = ['starry', 'leaf', 'flame', 'wave', 'spark', 'shiny', 'plain'];

  /** Éclosion groupée : une seule fenêtre avec toutes les nouvelles créatures. */
  function hatchAll() {
    const got: { c: Creature; isNew: boolean }[] = [];
    for (const i of readySlots()) {
      const known = new Set(SPECIES.filter((x) => discovered(s, x.id)).map((x) => x.id));
      const r = collectHatch(s, i, ctx.now(), ctx.rng);
      if (!r.ok || !r.creature) { if (r.reason === 'full') { ctx.toast(t('Roster full! Fuse or release Hatchlets.')); ctx.sfx('error'); } break; }
      got.push({ c: r.creature, isNew: !known.has(r.creature.species) });
    }
    if (!got.length) return;
    ctx.sfx('hatch'); ctx.buzz(true); ctx.save(); ctx.refresh();
    ctx.modal((close) => h('div', { class: 'dlg center' }, h('h2', null, t('New Hatchlets!')),
      h('div', { class: 'hatch-all' }, ...got.map((g) => h('div', { class: 'hatched' }, g.isNew ? h('span', { class: 'tag new' }, t('NEW!')) : null, creatureCard(g.c), h('b', null, SPECIES_BY_ID[g.c.species].name), h('small', { class: 'rar' }, t(RARITIES[g.c.rarity].name))))),
      button(t('OK'), close, 'primary')));
  }

  function fillAll() {
    let n = 0;
    for (const i of emptySlots()) { const e = ORDER.find((x) => s.eggs[x] > 0); if (e && startHatch(s, i, e, ctx.now()).ok) n++; }
    if (n) { ctx.sfx('tap'); ctx.save(); ctx.refresh(); }
  }

  function pickEgg(slot: number) {
    ctx.modal((close) => {
      const list = h('div', { class: 'dlg' }, h('h3', null, t('Pick an egg to incubate')));
      for (const e of (['starry', 'shiny', 'leaf', 'flame', 'wave', 'spark', 'plain'] as EggType[]).sort((a, b) => Number(s.eggs[b] > 0) - Number(s.eggs[a] > 0))) {
        list.append(h('button', { class: 'egg-row', disabled: s.eggs[e] <= 0, onclick: () => { if (startHatch(s, slot, e, ctx.now()).ok) { ctx.sfx('tap'); ctx.save(); close(); ctx.refresh(); } } },
          eggIcon(e), h('div', null, h('b', null, t(EGG_LABEL[e])), h('small', null, fmtTime(B.eggs[e].seconds))), h('b', null, `×${s.eggs[e]}`)));
      }
      list.append(button(t('Close'), close, 'ghost'));
      return list;
    });
  }

  function render() {
    if (!root) return;
    clear(root);
    const now = ctx.now();
    root.append(h('h3', { class: 'h3i' }, ic('egg'), t('Incubator')));
    const slots = effectiveSlots(s);
    const eggsLeft = Object.values(s.eggs).reduce((a, b) => a + b, 0);
    const nReady = s.stats.hatched < 2 ? 0 : readySlots().length, nFill = Math.min(emptySlots().length, eggsLeft);
    if (nReady > 1 || nFill > 1) root.append(h('div', { class: 'btn-row' },
      nReady > 1 ? button(`${t('Hatch all')} (${nReady})`, hatchAll, 'accent') : null,
      nFill > 1 ? button(`${t('Fill all')} (${nFill})`, fillAll, 'accent') : null));
    for (let i = 0; i < slots; i++) {
      const inc = s.incubators[i];
      const card = h('div', { class: 'card inc' });
      if (!inc) {
        card.append(h('div', { class: 'inc-empty' }, h('b', null, t('Empty')), button(t('Pick an egg to incubate'), () => pickEgg(i), 'primary small', !Object.values(s.eggs).some((n) => n > 0))));
      } else {
        const rem = remainingSec(s, i, now), total = (inc.readyAt - inc.startedAt) / 1000;
        card.append(
          h('div', { class: 'inc-row' }, eggIcon(inc.egg, 'egg-big'),
            h('div', { class: 'grow' }, h('b', null, t(EGG_LABEL[inc.egg])),
              rem > 0 ? h('small', { 'data-timer': i }, fmtTime(rem)) : h('small', { class: 'ready' }, t('Ready!')),
              rem > 0 ? progressBar(1 - rem / Math.max(1, total)) : null)),
          rem > 0
            ? h('div', { class: 'btn-row wrap' },
              button([ic('play'), t('Speed up (ad)')], async () => { if (await ctx.watchAd()) { speedUpAd(s, i, ctx.now()); ctx.save(); ctx.refresh(); } }, 'ad small'),
              button([ic('gem'), String(gemSkipCost(rem))], () => { const r = speedUpGems(s, i, ctx.now()); if (r.ok) { ctx.sfx('coin'); ctx.save(); ctx.refresh(); } else { ctx.toast(t('Not enough Gems')); ctx.sfx('error'); } }, 'small'))
            : button(t('Tap to hatch'), () => void collect(i), 'primary pulse'));
      }
      root.append(card);
    }
    if (s.incubatorSlots < B.incubatorMax - B.incubatorVipBonus)
      root.append(button([ic('lock'), `${t('Unlock incubator')} · ${B.incubatorGemCost}`, ic('gem')], () => { const r = buyIncubator(s); if (r.ok) { ctx.sfx('coin'); ctx.save(); ctx.refresh(); } else { ctx.toast(t('Not enough Gems')); ctx.sfx('error'); } }, 'ghost small'));

    // œufs
    root.append(h('div', { class: 'row-between' }, h('h3', null, t('Eggs')), button(t('Odds'), () => oddsModal(ctx), 'small ghost')));
    const eggs = h('div', { class: 'egg-shop' });
    for (const e of ['plain', 'shiny', 'starry'] as EggType[]) {
      const p = eggPrice(s, e);
      eggs.append(h('div', { class: bump === e ? 'card egg-card bump' : 'card egg-card' }, eggIcon(e, 'egg-big'), h('b', null, t(EGG_LABEL[e])), h('small', null, `×${s.eggs[e]}`),
        button(p.gems ? [ic('gem'), String(p.gems)] : [ic('berry'), fmt(p.berries)], () => {
          const r = buyEgg(s, e, ctx.now());
          if (r.ok) { ctx.sfx('coin'); bump = e; ctx.toast(`+1 ${t(EGG_LABEL[e])} → ×${s.eggs[e]}`); ctx.save(); ctx.refresh(); } else { ctx.toast(r.reason === 'gems' ? t('Not enough Gems') : t('Not enough Berries')); ctx.sfx('error'); }
        }, 'small')));
    }
    root.append(eggs);
    root.append(h('h3', null, t('Element eggs')));
    const elEggs = h('div', { class: 'egg-shop four' });
    for (const e of ['leaf', 'flame', 'wave', 'spark'] as EggType[]) {
      const p = eggPrice(s, e);
      elEggs.append(h('div', { class: bump === e ? 'card egg-card bump' : 'card egg-card' }, eggIcon(e, 'egg-big'), h('b', null, t(EGG_LABEL[e])), h('small', null, `×${s.eggs[e]}`),
        button([ic('gem'), String(p.gems)], () => {
          const r = buyEgg(s, e, ctx.now());
          if (r.ok) { ctx.sfx('coin'); bump = e; ctx.toast(`+1 ${t(EGG_LABEL[e])} → ×${s.eggs[e]}`); ctx.save(); ctx.refresh(); } else { ctx.toast(t('Not enough Gems')); ctx.sfx('error'); }
        }, 'small')));
    }
    root.append(elEggs);

    const ad = canAdEgg(s, now);
    root.append(button([ic('play'), ad.ok ? t('Free egg (ad)') : ad.waitSec < 0 ? t('Come back later') : `${t('Free egg (ad)')} · ${fmtTime(ad.waitSec)}`], async () => {
      if (!ad.ok) return;
      if (await ctx.watchAd()) { grantAdEgg(s, ctx.now()); ctx.sfx('coin'); ctx.save(); ctx.refresh(); }
    }, 'ad wide', !ad.ok));
    void creatureImage;
  }

  return {
    render(r) { root = r; render(); },
    tick() {
      if (!root) return;
      const now = ctx.now();
      let needFull = false;
      root.querySelectorAll<HTMLElement>('[data-timer]').forEach((el) => {
        const i = Number(el.getAttribute('data-timer'));
        const rem = remainingSec(s, i, now);
        if (rem <= 0) needFull = true; else el.textContent = fmtTime(rem);
      });
      if (needFull) { render(); ctx.refresh(); }
    },
  };
}
void chip;
