import { B } from '../../core/balance';
import {
  autoFuseAll, autoTeam, claimDex, dexCount, dexSetComplete, discovered, expandRoster, feed, fuse, release, setTeamSlot, byId,
} from '../../core/actions';
import { canFuse, creatureStats, feedCost, fusablePairs, fusionResult, levelCap, powerOf } from '../../core/creatures';
import { DEX_SET_REWARD, ELEMENT_COLOR, RARITIES, SPECIES, SPECIES_BY_ID, type SpeciesDef } from '../../core/data';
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
  let page = 'base';

  /** Partenaires possibles : tous les Hatchlets de mêmes étoiles, jumeaux d'abord, légendaires en dernier. */
  function partnersFor(c: Creature): Creature[] {
    const el = SPECIES_BY_ID[c.species].element;
    const rank = (o: Creature) => (SPECIES_BY_ID[o.species].legendary ? 4 : 0) + (o.species === c.species ? 0 : SPECIES_BY_ID[o.species].element === el ? 1 : 2);
    return s.creatures.filter((o) => canFuse(c, o)).sort((x, y) => rank(x) - rank(y) || x.rarity - y.rarity || x.level - y.level);
  }

  /** Choix du partenaire, avec l'aperçu du résultat (silhouette tant qu'il n'est pas découvert). */
  function pickPartner(c: Creature, closeParent: () => void) {
    ctx.modal((close) => {
      const list = h('div', { class: 'fuse-list' });
      for (const o of partnersFor(c).slice(0, 60)) {
        const out = SPECIES_BY_ID[fusionResult(c, o)];
        const known = discovered(s, out.id);
        const rarity = Math.max(c.rarity, o.rarity);
        list.append(h('button', { class: 'fuse-row', onclick: async () => {
          const r = fuse(s, c.id, o.id, ctx.now(), ctx.rng);
          if (!r.ok || !r.creature) return;
          ctx.sfx('fuse'); ctx.save(); close(); closeParent();
          await reveal(ctx, r.creature, 'fuse', { lucky: r.lucky, isNew: r.isNew });
          ctx.refresh();
        } },
        h('span', { class: 'fuse-in', style: `--rc:${RARITIES[o.rarity].color}` }, img(creatureImage(o.species, o.rarity, o.stars), 'cimg'),
          h('small', null, SPECIES_BY_ID[o.species].name), h('small', { class: 'muted' }, `${t('Lv')} ${o.level}${s.team.includes(o.id) ? ` · ${t('Team')}` : ''}`)),
        h('b', { class: 'fuse-arrow' }, '→'),
        h('span', { class: 'fuse-in', style: `--rc:${RARITIES[rarity].color}` }, img(known ? creatureImage(out.id, rarity, c.stars + 1) : silhouetteImage(out.id), 'cimg'),
          h('small', null, known ? out.name : '???'),
          h('small', { class: out.parents && !known ? 'secret' : 'muted' }, out.parents && !known ? t('Secret recipe!') : `★${c.stars + 1}`))));
      }
      return h('div', { class: 'dlg' }, h('h3', null, `${t('Fuse')} ${SPECIES_BY_ID[c.species].name} ★${c.stars}`), h('p', { class: 'muted small' }, t('Pick a partner with the same stars.')), list, button(t('Cancel'), close, 'ghost'));
    });
  }

  function nextForm(c: Creature): HTMLElement | null {
    const sp = SPECIES_BY_ID[c.species];
    const at = sp.legendary || sp.tier === 3 ? 0 : c.stars < B.evolveStars ? B.evolveStars : B.finalStars;
    return at ? h('small', { class: 'muted next-form' }, `${t(at === B.evolveStars ? 'Evolves at' : 'Final form at')} ★${at}`) : null;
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
        const partners = partnersFor(c).length;
        const inTeam = s.team.indexOf(c.id);
        body.append(
          h('div', { class: 'detail-top' },
            img(creatureImage(c.species, c.rarity, c.stars), 'big'),
            h('div', null,
              h('h2', null, sp.name),
              h('div', { class: 'rar', style: `color:${rar.color}` }, t(rar.name)),
              stars(c.stars),
              nextForm(c),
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
            button(t('Fuse'), () => pickPartner(c, close), 'accent', !partners)),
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

  const PAGES = [
    { id: 'base', name: 'Hatchlets', hint: 'Find a species in all 5 rarities to earn Gems.', has: (sp: SpeciesDef) => !sp.tier },
    { id: 'evolved', name: 'Evolutions', hint: 'Fuse two ★2 of these elements. The first one gives its role.', has: (sp: SpeciesDef) => sp.tier === 2 && !sp.parents },
    { id: 'secret', name: 'Secret recipes', hint: 'Fuse exactly these two species at ★2. Their names appear once you have found them.', has: (sp: SpeciesDef) => !!sp.parents },
    { id: 'final', name: 'Final forms', hint: 'Fuse two ★4 of these elements. The first one decides: attack or support.', has: (sp: SpeciesDef) => sp.tier === 3 },
  ];

  /** Recette affichée sous une forme évoluée. */
  function recipe(sp: SpeciesDef): HTMLElement {
    if (sp.parents) return h('span', { class: 'recipe' }, sp.parents.map((p) => (discovered(s, p) ? SPECIES_BY_ID[p].name : '???')).join(' + '));
    const [x, y] = sp.pair!.split('+') as IconName[];
    return h('span', { class: 'recipe' }, ic(x), '+', ic(y), h('i', { class: 'sep' }), sp.tier === 3 ? ic(sp.role === 'striker' || sp.role === 'mage' ? 'sword' : 'shield') : roleIcon(sp.role));
  }

  function bookCell(sp: SpeciesDef): HTMLElement {
    const top = [4, 3, 2, 1, 0].find((r) => s.dex[`${sp.id}:${r}`]);
    const known = top !== undefined;
    let foot: HTMLElement;
    if (sp.tier) foot = recipe(sp);
    else if (!s.dexClaimed[sp.id] && dexSetComplete(s, sp.id)) foot = button(chip('gem', DEX_SET_REWARD.gems ?? 0), () => { if (claimDex(s, sp.id).ok) { ctx.sfx('coin'); ctx.save(); ctx.refresh(); } }, 'primary small');
    else foot = h('span', { class: 'pips' }, ...RARITIES.map((rar, r) => h('i', { style: s.dex[`${sp.id}:${r}`] ? `background:${rar.color}` : '' })));
    return h('div', { class: `bcell${known ? '' : ' unk'}`, style: known ? `--rc:${RARITIES[top].color}` : '' },
      img(known ? creatureImage(sp.id, top, 1) : silhouetteImage(sp.id), 'cimg'), h('small', null, known ? sp.name : '???'), foot);
  }

  function renderBook() {
    const cur = PAGES.find((p) => p.id === page)!;
    root!.append(h('div', { class: 'book-pages' }, ...PAGES.map((p) => {
      const all = SPECIES.filter(p.has);
      return h('button', { class: p.id === page ? 'on' : '', onclick: () => { page = p.id; ctx.refresh(); } }, t(p.name), h('small', null, `${all.filter((sp) => discovered(s, sp.id)).length}/${all.length}`));
    })), h('p', { class: 'muted small' }, t(cur.hint)));
    const list = SPECIES.filter(cur.has);
    if (cur.id === 'secret' || cur.id === 'final') { root!.append(h('div', { class: `book-cells${cur.id === 'secret' ? ' wide' : ''}` }, ...list.map(bookCell))); return; }
    for (const el of ['leaf', 'flame', 'wave', 'spark'] as const) {
      const part = list.filter((sp) => sp.element === el);
      root!.append(h('div', { class: 'row-between' }, h('h3', { class: 'h3i' }, ic(el), t(el[0].toUpperCase() + el.slice(1))), h('b', { class: 'muted' }, `${part.filter((sp) => discovered(s, sp.id)).length}/${part.length}`)),
        h('div', { class: 'book-cells' }, ...part.map(bookCell)));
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
