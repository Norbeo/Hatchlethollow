import { applyProduct, claimVipDaily, berryUnit } from '../../core/actions';
import { B } from '../../core/balance';
import { PRODUCTS, type ProductDef } from '../../core/data';
import { t } from '../../i18n';
import type { Ctx, Screen } from '../ctx';
import { clear, h } from '../dom';
import type { EggType } from '../../core/types';
import { button, chip, eggIcon, ic, rewardLine } from '../widgets';
import { oddsModal } from './hatch';

export function shopScreen(ctx: Ctx): Screen {
  const { s } = ctx;
  async function buy(p: ProductDef) {
    if (p.kind === 'once' && s.purchased[p.id]) { ctx.toast(t('Already owned')); return; }
    const r = await ctx.iap.purchase(p.id);
    if (r === 'ok') {
      applyProduct(s, p.id, ctx.now());
      ctx.sfx('hatch'); ctx.buzz(true); ctx.save(); ctx.toast(t('Purchase complete!')); ctx.refresh();
    } else if (r === 'error') { ctx.toast(t('Purchase failed')); ctx.sfx('error'); }
  }

  /** Petite pile illustrée : plus le pack est gros, plus la pile l'est. */
  const size = (p: ProductDef) => (p.id === 'egg_pack_l' || p.id === 'gems_1000' || p.kind === 'once' ? 3 : p.id === 'egg_pack_m' || p.id === 'gems_450' ? 2 : 1);
  function picture(p: ProductDef) {
    const n = size(p);
    if (p.id.startsWith('gems_')) return Array.from({ length: n }, () => ic('gem'));
    const eggs: EggType[] = n === 1 ? ['shiny'] : n === 2 ? ['shiny', 'starry'] : ['shiny', 'starry', 'shiny'];
    return eggs.map((e) => eggIcon(e));
  }

  function productCard(p: ProductDef) {
    const owned = p.kind === 'once' && !!s.purchased[p.id];
    const active = p.kind === 'subscription' && s.vip;
    return h('div', { class: `card product${p.kind === 'subscription' ? ' vip' : ''}` },
      p.kind === 'subscription' ? null : h('div', { class: `pic n${size(p)}` }, ...picture(p)),
      h('div', { class: 'grow' }, h('b', null, t(p.name)), h('small', null, t(p.desc)),
        p.kind === 'once' ? rewardLine(p.grant!, berryUnit(s)) : null),
      active ? h('span', { class: 'tag new' }, t('VIP active'))
        : button(owned ? t('Claimed') : ctx.iap.priceOf(p.id).replace('/mo', `/${t('month')}`), () => void buy(p), 'primary small', owned));
  }

  return {
    render(r) {
      clear(r);
      const vip = PRODUCTS.find((p) => p.kind === 'subscription')!;
      r.append(h('h3', { class: 'h3i' }, ic('crown'), t('VIP Pass')), productCard(vip));
      if (s.vip) r.append(button([ic('gem'), `${t('Claim daily gems')} · ${B.vipDailyGems}`], () => { if (claimVipDaily(s).ok) { ctx.sfx('coin'); ctx.save(); ctx.refresh(); } }, 'accent', s.daily.vipClaimed));
      r.append(h('p', { class: 'muted small' }, t('Subscriptions renew automatically until cancelled in your store account settings.')));

      const once = PRODUCTS.filter((p) => p.kind === 'once');
      if (once.length) r.append(h('h3', null, t('Offers')), ...once.map(productCard));
      r.append(h('div', { class: 'row-between' }, h('h3', null, t('Egg packs')), button(t('Odds'), () => oddsModal(ctx), 'small ghost')));
      r.append(...PRODUCTS.filter((p) => p.id.startsWith('egg_pack')).map(productCard));
      r.append(h('h3', { class: 'h3i' }, ic('gem'), t('Gem packs')), ...PRODUCTS.filter((p) => p.id.startsWith('gems_')).map(productCard));
      r.append(button(t('Restore purchases'), async () => {
        const v = await ctx.iap.restore();
        if (v) { s.vip = true; ctx.save(); ctx.refresh(); }
        ctx.toast(v ? t('Purchase complete!') : t('No purchase to restore'));
      }, 'ghost small'));
      if (ctx.iap.simulated) r.append(h('p', { class: 'muted small' }, t('Preview build: ads and purchases are simulated.')));
      void chip;
    },
  };
}
