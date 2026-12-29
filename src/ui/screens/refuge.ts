/** Onglet Refuge de l'écran Combat : promenade, caresses, visiteur du jour, décor et expéditions. */
import { B, STAGES_PER_ZONE } from '../../core/balance';
import {
  byId, claimExpedition, expeditionOpen, expeditionPick, expeditionReady, expeditionReward, expeditionZones, greetVisitor, pet, petsLeft, recallExpedition, startExpedition, teamCreatures, visitorHere,
} from '../../core/actions';
import { nameOf, powerOf } from '../../core/creatures';
import { SPECIES_BY_ID, ZONE_DEFS } from '../../core/data';
import { t } from '../../i18n';
import { creatureImage, silhouetteImage } from '../../render/art';
import { artUrl } from '../../render/artUrl';
import { HabitatView } from '../../render/habitat';
import { DECORS, placeDecor, removeDecor, unlocked } from '../../core/profile';
import { needText } from '../profile';
import type { Ctx } from '../ctx';
import { fmt, fmtTime, h } from '../dom';
import { elName } from '../elements';
import { button, chip, creatureCard, ic, img, progressBar, rewardLine } from '../widgets';

export function refugePanel(ctx: Ctx) {
  const { s } = ctx;
  const view = new HabitatView();
  let petsEl: HTMLElement | null = null;
  view.onMove = (id, x, y) => { placeDecor(s, id, x, y); };
  view.onDrop = (id, moved) => { // un simple appui retourne l'objet
    if (!moved) { const d = s.refuge.decor.find((x) => x.id === id); if (d) d.flip = !d.flip; }
    ctx.sfx('tap'); ctx.save();
  };

  /** Barre d'objets du mode Décorer : un appui pose ou range. */
  function decorTray() {
    const has = (id: string) => s.refuge.decor.some((d) => d.id === id);
    const row = h('div', { class: 'tray' }, ...[...DECORS].sort((a, b) => Number(unlocked(s, b)) - Number(unlocked(s, a))).map((d) => {
      const open = unlocked(s, d);
      const el = h('button', { class: `obj${has(d.id) ? ' on' : ''}${open ? '' : ' closed'}`, 'aria-label': t(d.name), onclick: () => {
        if (!open) { ctx.sfx('error'); ctx.toast(needText(s, d)); return; }
        if (has(d.id)) removeDecor(s, d.id);
        else { // au premier endroit libre
          const spots = [[70, 196], [180, 186], [290, 200], [60, 262], [300, 268], [180, 284], [120, 230], [240, 236]];
          const free = spots.sort((a, b) => Math.min(...s.refuge.decor.map((o) => Math.hypot(o.x - b[0], o.y - b[1])), 999) - Math.min(...s.refuge.decor.map((o) => Math.hypot(o.x - a[0], o.y - a[1])), 999))[0];
          placeDecor(s, d.id, free[0], free[1]); view.selected = d.id;
        }
        view.decor = s.refuge.decor; el.classList.toggle('on', has(d.id)); ctx.sfx('tap'); ctx.save();
      } }, img(artUrl(`decor/${d.id}.webp`)), h('small', null, t(d.name)), open ? null : ic('lock'));
      return el;
    }));
    return h('div', { class: 'decorate' }, h('p', { class: 'muted small' }, t('Drag an object to move it, tap it to flip it.')), row);
  }

  view.onPet = (id, x, y) => {
    const r = pet(s, id, ctx.now());
    ctx.sfx('tap'); ctx.buzz(r.heartUp);
    view.hearts(x, y, r.ok ? 7 : 2, r.ok ? `+${fmt(r.berries!)}` : undefined);
    if (!r.ok) return;
    if (r.heartUp) { ctx.sfx('win'); ctx.toast(t('{name} loves you more! +2% HP and ATK', { name: nameOf(byId(s, id)!) })); }
    ctx.save(); paintPets();
  };
  view.onVisitor = () => {
    const r = greetVisitor(s);
    if (!r.ok || !r.species) return;
    const sp = SPECIES_BY_ID[r.species];
    const how = sp.parents ? t('Secret recipe: fuse these two species at ★2') : sp.tier === 2 ? t('Fuse two ★2 of these elements. The first one gives its role.')
      : sp.tier === 3 ? t('Fuse two ★4 of these elements. The first one decides: attack or support.') : sp.legendary ? t('Legendary: very rare in Starry Eggs and element eggs.') : t('Hatches from any egg of its element, or from Plain, Shiny and Starry Eggs.');
    const pair = sp.parents ? sp.parents.map((p) => SPECIES_BY_ID[p].name).join(' + ') : sp.pair ? sp.pair.split('+').map((e) => elName(e as 'leaf')).join(' + ') : elName(sp.element);
    ctx.sfx('coin'); ctx.save(); ctx.refresh();
    ctx.modal((close) => h('div', { class: 'dlg center' }, h('h2', null, t('A mystery visitor!')), img(silhouetteImage(sp.id), 'big'),
      h('p', null, t('It whispers how to meet it again:')), h('p', { class: 'whisper' }, h('b', null, pair), h('br'), how), rewardLine(r.reward!), button(t('Thanks!'), close, 'primary')));
  };

  /** Habitants : l'équipe, puis les surnommés, les favoris et les plus proches de toi. */
  function guests() {
    const score = (c: (typeof s.creatures)[number]) => (s.team.includes(c.id) ? 1e9 : 0) + (c.nick ? 1e8 : 0) + (c.locked ? 1e7 : 0) + (c.bond ?? 0) * 1e5 + Math.min(9e4, powerOf(c));
    return s.creatures.filter((c) => !c.away).sort((a, b) => score(b) - score(a)).slice(0, 8);
  }

  function paintPets() {
    const n = petsLeft(s);
    petsEl?.replaceChildren(ic('heart'), h('span', null, n ? t('Tap a Hatchlet to pet it') : t('Everyone is happy. Come back tomorrow!')), h('b', null, `${B.petsPerDay - n}/${B.petsPerDay}`));
  }

  function decors() {
    const open = expeditionZones(s), row = h('div', { class: 'decors' });
    ZONE_DEFS.forEach((z, i) => row.append(h('button', { class: `decor${s.refuge.bg === i ? ' on' : ''}${i < open ? '' : ' closed'}`, 'aria-label': t(z.name), onclick: () => {
      if (i >= open) { ctx.toast(`${t('Clear this zone first:')} ${t(ZONE_DEFS[i - 1].name)}`); ctx.sfx('error'); return; }
      s.refuge.bg = view.bg = i; ctx.sfx('tap'); ctx.save();
      row.querySelectorAll('.decor').forEach((el, k) => el.classList.toggle('on', k === i));
    } }, img(artUrl(`bg/z${i}.webp`)), i < open ? null : ic('lock'))));
    return row;
  }

  function expeditionCard(slot: number): HTMLElement {
    const e = s.expeditions[slot];
    if (!expeditionOpen(s, slot)) return h('div', { class: 'card exp closed' }, ic('lock'), h('span', null, t('Opens after stage {n}', { n: stageName(B.expeditionUnlock[slot]) })));
    if (!e) return h('div', { class: 'card exp' }, h('div', { class: 'grow' }, h('b', null, t('Ready to explore')), h('small', null, t('Send 1 to 3 Hatchlets that are not in your team.'))), button(t('Choose'), () => prepare(slot), 'primary small', !expeditionPick(s, 0).length));
    const now = ctx.now(), done = expeditionReady(s, slot, now), left = (e.endAt - now) / 1000;
    return h('div', { class: 'card exp', 'data-exp': slot },
      h('div', { class: 'grow' }, h('div', { class: 'row-between' }, h('b', null, t(ZONE_DEFS[e.zone].name)), done ? h('small', { class: 'ready' }, t('Back!')) : h('small', { class: 'left' }, fmtTime(left))),
        h('div', { class: 'exp-who' }, ...e.ids.map((id) => { const c = byId(s, id); return c ? img(creatureImage(c.species, c.rarity, c.stars)) : null; }), rewardLine(e.reward)),
        done ? null : progressBar(1 - left / (e.hours * 3600))),
      done ? button(t('Collect'), () => {
        const r = claimExpedition(s, slot, ctx.now()); if (!r.ok) return;
        ctx.sfx('win'); ctx.buzz(true); ctx.save(); ctx.refresh();
        ctx.modal((close) => h('div', { class: 'dlg center' }, h('h2', null, t('Expedition complete!')), rewardLine(r.reward!), h('div', { class: 'btn-row' }, button(t('OK'), close, 'ghost'), button(t('Send again'), () => {
          close();
          const ids = e.ids.filter((id) => byId(s, id) && !s.team.includes(id));
          if (startExpedition(s, slot, ids, e.zone, e.hours, ctx.now()).ok) { ctx.save(); ctx.refresh(); } else prepare(slot);
        }, 'primary'))));
      }, 'primary small pulse') : button(t('Recall'), () => {
        ctx.modal((close) => h('div', { class: 'dlg center' }, h('h3', null, t('Call them back now?')), h('p', null, t('They will come home without any loot.')), h('div', { class: 'btn-row' }, button(t('Cancel'), close, 'ghost'), button(t('Recall'), () => { recallExpedition(s, slot); close(); ctx.save(); ctx.refresh(); }, 'danger'))));
      }, 'small ghost'));
  }
  const stageName = (n: number) => `${Math.floor((n - 1) / STAGES_PER_ZONE) + 1}-${((n - 1) % STAGES_PER_ZONE) + 1}`;

  function prepare(slot: number) {
    let zone = expeditionZones(s) - 1, hours = B.expeditionHours[1];
    let ids = expeditionPick(s, zone).slice(0, B.expeditionSize).map((c) => c.id);
    ctx.modal((close) => {
      const box = h('div', { class: 'dlg' });
      const paint = () => {
        const list = expeditionPick(s, zone), el = ZONE_DEFS[zone].element, scroll = box.querySelector('.exp-list')?.scrollTop ?? 0;
        const nav = (d: number) => () => { zone += d; ids = expeditionPick(s, zone).slice(0, B.expeditionSize).map((c) => c.id); ctx.sfx('tap'); paint(); };
        const grid = h('div', { class: 'grid exp-list' }, ...list.slice(0, 40).map((c) => creatureCard(c, { small: true, selected: ids.includes(c.id), onclick: () => {
          if (ids.includes(c.id)) ids = ids.filter((x) => x !== c.id); else if (ids.length < B.expeditionSize) ids = [...ids, c.id]; else { ctx.sfx('error'); return; }
          ctx.sfx('tap'); paint();
        } })));
        box.replaceChildren(
          h('h3', null, t('Expedition')),
          h('div', { class: 'exp-zone' }, h('button', { class: 'nav', disabled: zone <= 0, onclick: nav(-1) }, '◀'), h('div', { class: 'exp-pic' }, img(artUrl(`bg/z${zone}.webp`)), h('b', null, t(ZONE_DEFS[zone].name))), h('button', { class: 'nav', disabled: zone >= expeditionZones(s) - 1, onclick: nav(1) }, '▶')),
          h('p', { class: 'muted small h3i' }, ic(el), t('{el} Hatchlets bring back 50% more here.', { el: elName(el) })),
          h('div', { class: 'subtabs' }, ...B.expeditionHours.map((x) => h('button', { class: x === hours ? 'on' : '', onclick: () => { hours = x; ctx.sfx('tap'); paint(); } }, `${x} h`))),
          grid,
          h('div', { class: 'exp-loot' }, h('b', null, `${ids.length}/${B.expeditionSize}`), ids.length ? rewardLine(expeditionReward(s, ids, zone, hours, ctx.now())) : h('small', null, t('Pick at least one Hatchlet.'))),
          ids.length && ids.length < B.expeditionSize && hours > 1 ? h('p', { class: 'muted small' }, t('A full group of 3 also brings back an egg.')) : '',
          h('div', { class: 'btn-row' }, button(t('Cancel'), close, 'ghost'), button(t('Set off!'), () => {
            if (!startExpedition(s, slot, ids, zone, hours, ctx.now()).ok) { ctx.sfx('error'); return; }
            ctx.sfx('win'); ctx.save(); close(); ctx.refresh();
          }, 'primary', !ids.length)));
        const g = box.querySelector('.exp-list'); if (g) g.scrollTop = scroll;
      };
      paint();
      return box;
    });
  }

  return {
    view,
    render(root: HTMLElement) {
      view.bg = s.refuge.bg; view.decor = s.refuge.decor; view.loadDecor();
      view.canvas.classList.toggle('editing', view.editing);
      view.setGuests(guests(), visitorHere(s) ? s.daily.visitor! : null);
      petsEl = h('div', { class: 'pets' }); paintPets();
      const wrap = h('div', { class: 'canvas-wrap refuge' }, view.canvas);
      if (!s.creatures.length) wrap.append(h('div', { class: 'overlay' }, h('p', null, t('Your Hatchlets will live here.')), button(t('Go to Hatchery'), () => ctx.goto('hatch'), 'primary')));
      const toggle = button(view.editing ? t('Done') : t('Decorate'), () => { view.editing = !view.editing; view.selected = null; ctx.sfx('tap'); ctx.refresh(); }, view.editing ? 'primary small deco-btn' : 'small deco-btn');
      if (s.creatures.length) wrap.append(toggle);
      if (view.editing) { root.append(wrap, decorTray(), h('h3', null, t('Scenery')), decors()); return; }
      root.append(wrap, petsEl, decors(), h('h3', { class: 'h3i' }, ic('paw'), t('Expeditions')), expeditionCard(0), expeditionCard(1));
      void teamCreatures; void chip;
    },
    frame(dt: number) { view.update(dt); view.draw(); },
    /** Chrono des expéditions, sans reconstruire les boutons. */
    tick(root: HTMLElement) {
      root.querySelectorAll<HTMLElement>('[data-exp]').forEach((card) => {
        const e = s.expeditions[Number(card.dataset.exp)], el = card.querySelector('.left');
        if (!e || !el) return;
        const left = (e.endAt - ctx.now()) / 1000;
        if (left <= 0) ctx.refreshSoon(); else { el.textContent = fmtTime(left); (card.querySelector('.bar > div') as HTMLElement).style.width = `${(1 - left / (e.hours * 3600)) * 100}%`; }
      });
    },
  };
}
export const refugeDot = (ctx: Ctx) => visitorHere(ctx.s) || [0, 1].some((i) => expeditionReady(ctx.s, i, ctx.now()));
