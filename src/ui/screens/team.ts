import { B } from '../../core/balance';
import {
  autoFuseAll, autoTeam, claimDex, dexCount, dexSetComplete, expandRoster, feed, fuse, release, setTeamSlot, byId,
} from '../../core/actions';
import { canFuse, creatureStats, feedCost, fusablePairs, levelCap, powerOf } from '../../core/creatures';
import { DEX_SET_REWARD, ELEMENT_COLOR, RARITIES, SPECIES, SPECIES_BY_ID } from '../../core/data';
import type { Creature } from '../../core/types';
import { creatureImage, silhouetteImage } from '../../render/art';
import { t } from '../../i18n';
import type { Ctx, Screen } from '../ctx';
import { clear, fmt, h } from '../dom';
import { button, chip, creatureCard, ic, img, roleIcon, stars } from '../widgets';
import type { IconName } from '../icons';
import { reveal } from '../reveal';

export function teamScreen(ctx: Ctx): Screen {
  const { s } = ctx;
  let root: HTMLElement | null = null;
  let sub: 'roster' | 'book' = 'roster';

  function partnerFor(c: Creature): Creature | undefined {
    return s.creatures.filter((o) => canFuse(c, o)).sort((a, b) => Number(b.species === c.species) - Number(a.species === c.species) || a.rarity - b.rarity || a.level - b.level)[0];
  }

  function detail(id: number) {
    const m = ctx.modal((close) => {
      const body = h('div', { class: 'dlg detail' });
      const paint = () => {
        const c = byId(s, id);
        if (!c) { close(); return; }
        clear(body);
        const sp = SPECIES_BY_ID[c.species], st = creatureStats(c), rar = RARITIES[c.rarity];
        const cap = levelCap(c.stars), cost = feedCost(c);
        const partner = partnerFor(c);
        const inTeam = s.team.indexOf(c.id);
        body.append(
          h('div', { class: 'detail-top' },
            img(creatureImage(c.species, c.rarity, c.stars), 'big'),
            h('div', null,
              h('h2', null, sp.name),
              h('div', { class: 'rar', style: `color:${rar.color}` }, t(rar.name)),
              stars(c.stars),
              h('div', { class: 'tags' },
                h('span', { class: 'tag', style: `background:${ELEMENT_COLOR[sp.element]}` }, ic(sp.element as IconName), t(sp.element)),
                h('span', { class: 'tag role' }, roleIcon(sp.role), t(sp.role[0].toUpperCase() + sp.role.slice(1))),
              ))),
          h('div', { class: 'stats' },
            h('div', null, h('small', null, t('Level')), h('b', null, `${c.level}/${cap}`)),
            h('div', null, h('small', null, 'HP'), h('b', null, fmt(st.hp))),
            h('div', null, h('small', null, 'ATK'), h('b', null, fmt(st.atk))),
            h('div', null, h('small', null, t('Power')), h('b', null, fmt(powerOf(c))))),
          h('div', { class: 'btn-row wrap' },
            c.level >= cap
              ? h('div', { class: 'hint' }, t('MAX LEVEL'), ' · ', t('Fuse to raise the cap'))
              : button([t('Feed'), ' ', chip('berry', cost)], () => feedOnce(c), 'primary', false),
            button([t('Fuse'), partner ? ` (${t(RARITIES[partner.rarity].name)} ${t('Lv')} ${partner.level})` : ''], async () => {
              if (!partner) { ctx.toast(t('No pair to fuse')); ctx.sfx('error'); return; }
              const r = fuse(s, c.id, partner.id, ctx.now(), ctx.rng);
              if (!r.ok || !r.creature) return;
              ctx.sfx('fuse'); ctx.save(); close();
              await reveal(ctx, r.creature, 'fuse', { lucky: r.lucky });
              ctx.refresh();
            }, 'accent', !partner)),
          h('div', { class: 'btn-row wrap' },
            inTeam >= 0
              ? button(t('Remove from team'), () => { s.team[inTeam] = null; ctx.save(); ctx.refresh(); paint(); }, 'small')
              : button(t('Add to team'), () => { const slot = s.team.findIndex((x) => x == null); setTeamSlot(s, slot >= 0 ? slot : 3, c.id); ctx.save(); ctx.refresh(); paint(); }, 'small'),
            button(t('Release'), () => confirmRelease(c, close), 'small ghost')),
          button(t('Close'), close, 'ghost'));
      };
      const feedOnce = (c: Creature) => {
        const r = feed(s, c.id, ctx.now());
        if (r.ok) { ctx.sfx('coin'); ctx.buzz(); ctx.save(); ctx.refresh(); paint(); } else { ctx.sfx('error'); ctx.toast(t('Not enough Berries')); }
      };
      paint();
      return body;
    });
    void m;
  }

  function confirmRelease(c: Creature, closeParent: () => void) {
    if (s.team.includes(c.id)) { ctx.toast(t('It is in your team')); return; }
    ctx.modal((close) => h('div', { class: 'dlg center' },
      h('h3', null, t('Release this Hatchlet?')),
      img(creatureImage(c.species, c.rarity, c.stars), 'big'),
      h('div', { class: 'btn-row' }, button(t('Cancel'), close, 'ghost'),
        button(t('Release'), () => { const r = release(s, c.id); if (r.ok) ctx.toast(chip('berry', `+${fmt(r.berries ?? 0)}`)); close(); closeParent(); ctx.save(); ctx.refresh(); }, 'danger'))));
  }

  function renderRoster() {
    const pairs = fusablePairs(s.creatures);
    const fusable = new Set<number>();
    for (const g of pairs.values()) g.forEach((c) => fusable.add(c.id));

    const slots = h('div', { class: 'team-strip big' });
    for (let i = 0; i < 4; i++) {
      const c = byId(s, s.team[i]);
      slots.append(c ? creatureCard(c, { onclick: () => detail(c.id) }) : h('div', { class: 'ccard empty' }, h('span', null, i + 1)));
    }
    root!.append(h('h3', { class: 'h3i' }, ic('paw'), t('Team')), slots,
      h('div', { class: 'btn-row wrap' },
        button(t('Auto team'), () => { autoTeam(s); ctx.save(); ctx.refresh(); }, 'small'),
        button([t('Auto-fuse all'), pairs.size ? ` (${[...pairs.values()].reduce((a, g) => a + Math.floor(g.length / 2), 0)})` : ''], async () => {
          const before = s.stats.merged;
          const n = autoFuseAll(s, ctx.now(), ctx.rng);
          if (!n) { ctx.toast(t('No pair to fuse')); ctx.sfx('error'); return; }
          ctx.sfx('fuse'); ctx.save(); ctx.toast(`${t('Fusion complete!')} ×${s.stats.merged - before}`); ctx.refresh();
        }, 'accent small', !pairs.size)));

    root!.append(h('div', { class: 'row-between' }, h('h3', null, `${t('Roster')} ${s.creatures.length}/${s.rosterCap}`),
      button([`+${B.rosterStep} · ${B.rosterGemCost(s.rosterCap)}`, ic('gem')], () => {
        const r = expandRoster(s);
        if (r.ok) { ctx.sfx('coin'); ctx.save(); ctx.refresh(); } else ctx.toast(r.reason === 'gems' ? t('Not enough Gems') : t('Locked'));
      }, 'small ghost', s.rosterCap >= B.rosterMax)));

    const grid = h('div', { class: 'grid' });
    const sorted = [...s.creatures].sort((a, b) => powerOf(b) - powerOf(a));
    for (const c of sorted) grid.append(creatureCard(c, { selected: s.team.includes(c.id), fusable: fusable.has(c.id), onclick: () => detail(c.id) }));
    if (!sorted.length) grid.append(h('p', { class: 'muted' }, t('Hatch your first Hatchlet to start fighting!')));
    root!.append(grid);
  }

  function renderBook() {
    root!.append(h('p', { class: 'muted small' }, t('Find a species in all 5 rarities to earn Gems.')));
    for (const el of ['leaf', 'flame', 'wave', 'spark'] as const) {
      const list = SPECIES.filter((sp) => sp.element === el);
      const bestOf = (id: string) => [4, 3, 2, 1, 0].find((r) => s.dex[`${id}:${r}`]);
      const found = list.filter((sp) => bestOf(sp.id) !== undefined).length;
      const cells = h('div', { class: 'book-cells' });
      for (const sp of list) {
        const top = bestOf(sp.id);
        const known = top !== undefined;
        const claimable = !s.dexClaimed[sp.id] && dexSetComplete(s, sp.id);
        const pips = h('span', { class: 'pips' }, ...RARITIES.map((rar, r) => h('i', { style: s.dex[`${sp.id}:${r}`] ? `background:${rar.color}` : '' })));
        cells.append(h('div', { class: `bcell${known ? '' : ' unk'}`, style: known ? `--rc:${RARITIES[top].color}` : '' },
          img(known ? creatureImage(sp.id, top, 1) : silhouetteImage(sp.id), 'cimg'),
          h('small', null, known ? sp.name : '???'),
          claimable
            ? button(chip('gem', DEX_SET_REWARD.gems ?? 0), () => { if (claimDex(s, sp.id).ok) { ctx.sfx('coin'); ctx.save(); ctx.refresh(); } }, 'primary small')
            : pips));
      }
      root!.append(h('div', { class: 'row-between' }, h('h3', { class: 'h3i' }, ic(el), t(el[0].toUpperCase() + el.slice(1))), h('b', { class: 'muted' }, `${found}/${list.length}`)), cells);
    }
  }

  return {
    render(r) {
      root = r;
      clear(r);
      r.append(h('div', { class: 'subtabs' },
        h('button', { class: sub === 'roster' ? 'on' : '', onclick: () => { sub = 'roster'; ctx.refresh(); } }, t('Roster')),
        h('button', { class: sub === 'book' ? 'on' : '', onclick: () => { sub = 'book'; ctx.refresh(); } }, `${t('Book')} ${dexCount(s)}/${SPECIES.length}`)));
      if (sub === 'roster') renderRoster(); else renderBook();
    },
  };
}
